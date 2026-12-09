import { WORDPRESS_CONFIG } from '../config/wordpressConfig.ts';
import {
  BLOG_FALLBACK_IMAGES,
  BlogPost,
  SAMPLE_BLOG_POSTS,
} from '../data/blogData.ts';

interface WPImageSize {
  source_url?: string;
}

interface WPMediaItem {
  source_url?: string;
  media_details?: {
    sizes?: {
      large?: WPImageSize;
      medium_large?: WPImageSize;
      full?: WPImageSize;
    };
  };
}

interface WPTerm {
  id?: number;
  name?: string;
  slug?: string;
  taxonomy?: string;
}

interface WPAuthor {
  name?: string;
  description?: string;
  avatar_urls?: Record<string, string>;
}

interface YoastSchemaNode {
  '@type'?: string | string[];
  '@id'?: string;
  url?: string;
  contentUrl?: string;
  caption?: string;
}

interface WPRawPost {
  id: number;
  slug: string;
  date: string;
  modified?: string;
  sticky?: boolean;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  yoast_head_json?: {
    og_image?: Array<{ url?: string }>;
    schema?: {
      '@graph'?: YoastSchemaNode[];
    };
  };
  _embedded?: {
    author?: WPAuthor[];
    'wp:featuredmedia'?: WPMediaItem[];
    'wp:term'?: WPTerm[][];
  };
}

interface CachedPostsPayload {
  timestamp: number;
  posts: BlogPost[];
}

const NAMED_HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  sbquo: '‚',
  ldquo: '“',
  rdquo: '”',
  bdquo: '„',
  hellip: '…',
  bull: '•',
  middot: '·',
  copy: '©',
  reg: '®',
  trade: '™',
  deg: '°',
  times: '×',
  divide: '÷',
  euro: '€',
  pound: '£',
  yen: '¥',
  inr: '₹',
  laquo: '«',
  raquo: '»',
};

let inFlightSync: Promise<BlogPost[]> | null = null;

/**
 * Decodes named, decimal, and hexadecimal HTML entities cleanly without DOM injection.
 */
export function decodeHtmlEntities(input: string): string {
  if (!input) return '';

  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (full, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const code = Number.parseInt(entity.slice(2), 16);
      if (!Number.isNaN(code) && code > 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code);
      }
      return full;
    }

    if (entity.startsWith('#')) {
      const code = Number.parseInt(entity.slice(1), 10);
      if (!Number.isNaN(code) && code > 0 && code <= 0x10ffff) {
        return String.fromCodePoint(code);
      }
      return full;
    }

    const mapped = NAMED_HTML_ENTITIES[entity.toLowerCase()];
    return mapped ?? full;
  });
}

/**
 * Strips HTML markup into clean plain text and decodes HTML entities.
 */
export function stripHtml(html: string): string {
  if (!html) return '';

  const withSpacing = html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(?:p|div|li|ul|ol|h[1-6]|blockquote|tr|td|th|section|article)\b[^>]*>/gi, ' ')
    .replace(/<[^>]*>/g, '');

  const cleanedEllipsis = withSpacing.replace(/\[\s*(?:&hellip;|…|\.\.\.)\s*\]/gi, '...');
  return decodeHtmlEntities(cleanedEllipsis).replace(/\s+/g, ' ').trim();
}

/**
 * Calculates approximate reading time at 200 words per minute.
 */
export function calculateReadingTime(htmlContent: string): string {
  const plainText = stripHtml(htmlContent);
  const words = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

/**
 * Formats an ISO publication timestamp into a readable editorial date.
 */
export function formatPostDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Recent Story';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

function isUsableImageUrl(url?: string | null): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/svg+xml')) return false;
  if (trimmed.includes('1x1') || trimmed.includes('pixel.')) return false;
  return /^(https?:\/\/|\/)/i.test(trimmed);
}

function isLogoImageNode(node: YoastSchemaNode): boolean {
  const id = (node['@id'] || '').toLowerCase();
  const url = (node.url || node.contentUrl || '').toLowerCase();
  const caption = (node.caption || '').toLowerCase();
  return (
    id.includes('logo') ||
    url.includes('logo') ||
    url.includes('favicon') ||
    caption.includes('logo')
  );
}

function extractFirstContentImage(html: string): string | null {
  if (!html) return null;
  const imgMatches = html.matchAll(/<img\b[^>]*>/gi);

  for (const match of imgMatches) {
    const tag = match[0];
    const dataSrc = tag.match(/\bdata-(?:lazy-)?src\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const stdSrc = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);

    const dataSrcUrl = dataSrc?.[1] || dataSrc?.[2];
    const stdSrcUrl = stdSrc?.[1] || stdSrc?.[2];

    if (isUsableImageUrl(dataSrcUrl)) return dataSrcUrl.trim();
    if (isUsableImageUrl(stdSrcUrl)) return stdSrcUrl.trim();
  }

  return null;
}

/**
 * 5-step cover image extraction fallback chain:
 * 1) _embedded['wp:featuredmedia'][0].source_url (or large size)
 * 2) yoast_head_json.og_image[0].url
 * 3) yoast_head_json.schema['@graph'] ImageObject (excluding logos)
 * 4) First <img src="..."> extracted from content.rendered
 * 5) Curated local fallback image from project assets
 */
export function extractCoverImage(post: WPRawPost, fallbackIndex: number): string {
  // 1) WordPress featured media
  const featuredMedia = post._embedded?.['wp:featuredmedia']?.[0];
  const featuredCandidates = [
    featuredMedia?.source_url,
    featuredMedia?.media_details?.sizes?.large?.source_url,
    featuredMedia?.media_details?.sizes?.full?.source_url,
    featuredMedia?.media_details?.sizes?.medium_large?.source_url,
  ];
  for (const candidate of featuredCandidates) {
    if (isUsableImageUrl(candidate)) return candidate.trim();
  }

  // 2) Yoast Open Graph image
  const ogImage = post.yoast_head_json?.og_image?.[0]?.url;
  if (isUsableImageUrl(ogImage)) {
    return ogImage.trim();
  }

  // 3) Yoast JSON-LD @graph ImageObject (excluding logo images)
  const graph = post.yoast_head_json?.schema?.['@graph'];
  if (Array.isArray(graph)) {
    for (const node of graph) {
      const nodeTypes = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
      if (!nodeTypes.includes('ImageObject')) continue;
      if (isLogoImageNode(node)) continue;

      const candidate = node.url || node.contentUrl;
      if (isUsableImageUrl(candidate)) {
        return candidate.trim();
      }
    }
  }

  // 4) First <img> inside content.rendered
  const contentImg = extractFirstContentImage(post.content?.rendered || '');
  if (contentImg) {
    return contentImg;
  }

  // 5) Curated local asset fallback
  return BLOG_FALLBACK_IMAGES[fallbackIndex % BLOG_FALLBACK_IMAGES.length];
}

function extractCategoriesAndTags(post: WPRawPost): {
  categories: string[];
  tags: string[];
} {
  const flatTerms = (post._embedded?.['wp:term'] || []).flat();

  const rawCategories = flatTerms
    .filter((t) => t?.taxonomy === 'category' && t.name)
    .map((t) => decodeHtmlEntities(t.name!.trim()))
    .filter(Boolean);

  const uniqueCategories = Array.from(new Set(rawCategories));
  const nonUncategorized = uniqueCategories.filter(
    (cat) => cat.toLowerCase() !== 'uncategorized'
  );

  const categories =
    nonUncategorized.length > 0
      ? nonUncategorized
      : uniqueCategories.length > 0
      ? uniqueCategories
      : ['Culinary Journal'];

  const rawTags = flatTerms
    .filter((t) => t?.taxonomy === 'post_tag' && t.name)
    .map((t) => decodeHtmlEntities(t.name!.trim()))
    .filter(Boolean);

  return {
    categories,
    tags: Array.from(new Set(rawTags)),
  };
}

function buildCleanExcerpt(rawExcerptHtml: string, rawContentHtml: string): string {
  const excerptPlain = stripHtml(rawExcerptHtml);
  const source = excerptPlain || stripHtml(rawContentHtml);
  if (!source) {
    return 'Stories, recipes, and rooftop dining experiences overlooking Lake Pichola at Jalsa Restaurant, Udaipur.';
  }
  if (source.length <= 185) return source;
  const sliced = source.slice(0, 182);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 120 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

function isDefaultStarterHelloWorld(post: WPRawPost): boolean {
  const slug = (post.slug || '').toLowerCase();
  const contentText = stripHtml(post.content?.rendered || '').toLowerCase();
  return (
    slug === 'hello-world' &&
    contentText.includes('welcome to wordpress') &&
    contentText.includes('this is your first post')
  );
}

function mapWpPostToBlogPost(raw: WPRawPost, index: number): BlogPost {
  const title = decodeHtmlEntities(stripHtml(raw.title?.rendered || '')) || 'Story from Jalsa';
  const content = raw.content?.rendered || '';
  const excerpt = buildCleanExcerpt(raw.excerpt?.rendered || '', content);
  const { categories, tags } = extractCategoriesAndTags(raw);
  const rawAuthor = raw._embedded?.author?.[0];
  const rawAuthorName = rawAuthor?.name
    ? decodeHtmlEntities(rawAuthor.name.trim())
    : '';
  const authorName =
    !rawAuthorName || rawAuthorName.toLowerCase() === 'admin'
      ? 'Jalsa Editorial Team'
      : rawAuthorName;

  const authorBio = rawAuthor?.description
    ? decodeHtmlEntities(stripHtml(rawAuthor.description))
    : 'Storytellers and culinary hosts at Jalsa Lake View Pure Veg Restaurant overlooking Lake Pichola, Udaipur.';

  return {
    id: raw.id,
    slug: raw.slug,
    title,
    excerpt,
    content,
    coverImage: extractCoverImage(raw, index),
    category: categories[0],
    categories,
    tags,
    date: raw.date,
    formattedDate: formatPostDate(raw.date),
    modifiedDate: raw.modified || raw.date,
    readTime: calculateReadingTime(content),
    featured: Boolean(raw.sticky) || index === 0,
    isFallback: false,
    author: {
      name: authorName,
      role: 'Jalsa Restaurant · Udaipur',
      avatar:
        rawAuthor?.avatar_urls?.['96'] ||
        rawAuthor?.avatar_urls?.['48'] ||
        '/assets/cropped-Jalsa-2-180x180.png',
      bio: authorBio,
    },
  };
}

function readCache(): CachedPostsPayload | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(WORDPRESS_CONFIG.cacheKey);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as CachedPostsPayload;
    if (
      !parsed ||
      typeof parsed.timestamp !== 'number' ||
      !Array.isArray(parsed.posts) ||
      parsed.posts.length === 0
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(posts: BlogPost[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const payload: CachedPostsPayload = {
      timestamp: Date.now(),
      posts,
    };
    window.localStorage.setItem(WORDPRESS_CONFIG.cacheKey, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private-browsing errors silently
  }
}

function isCacheFresh(cache: CachedPostsPayload | null): boolean {
  if (!cache) return false;
  return Date.now() - cache.timestamp < WORDPRESS_CONFIG.cacheTtlMs;
}

/**
 * Fetches live posts from WordPress REST API, updates localStorage cache,
 * and falls back safely to cached or curated sample posts if unreachable.
 */
export async function syncWordPressPosts(): Promise<BlogPost[]> {
  if (inFlightSync) {
    return inFlightSync;
  }

  inFlightSync = (async () => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(WORDPRESS_CONFIG.postsEndpoint, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`WordPress REST API responded with ${response.status}`);
      }

      const rawData = (await response.json()) as unknown;
      if (!Array.isArray(rawData)) {
        throw new Error('Unexpected WordPress posts payload');
      }

      // Skip unmodified default WordPress "Hello world!" installer placeholder
      // so fresh installs seamlessly display curated restaurant stories until real posts exist.
      const publishablePosts = (rawData as WPRawPost[]).filter(
        (post) => post && post.slug && !isDefaultStarterHelloWorld(post)
      );

      if (publishablePosts.length === 0) {
        const existingCache = readCache();
        return existingCache?.posts?.length ? existingCache.posts : SAMPLE_BLOG_POSTS;
      }

      const mapped = publishablePosts.map((raw, index) => mapWpPostToBlogPost(raw, index));
      // Ensure exactly one primary featured flag if sticky was not set
      const hasSticky = mapped.some((p, i) => i > 0 && p.featured);
      if (!hasSticky && mapped.length > 0) {
        mapped[0].featured = true;
      }

      writeCache(mapped);
      return mapped;
    } catch {
      const existingCache = readCache();
      return existingCache?.posts?.length ? existingCache.posts : SAMPLE_BLOG_POSTS;
    } finally {
      window.clearTimeout(timeoutId);
      inFlightSync = null;
    }
  })();

  return inFlightSync;
}

/**
 * Returns immediately available posts (fresh cache, stale cache, or sample posts)
 * and silently revalidates against WordPress in the background when cache is missing or >= 8 hours old.
 */
export function loadBlogPostsWithRevalidation(): {
  initialPosts: BlogPost[];
  revalidationPromise: Promise<BlogPost[]> | null;
} {
  const cache = readCache();
  const initialPosts = cache?.posts?.length ? cache.posts : SAMPLE_BLOG_POSTS;
  const fresh = isCacheFresh(cache);

  return {
    initialPosts,
    revalidationPromise: fresh ? null : syncWordPressPosts(),
  };
}

/**
 * Strips potentially unsafe script/handler attributes from WordPress HTML before rendering.
 */
export function sanitizePostHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
}
