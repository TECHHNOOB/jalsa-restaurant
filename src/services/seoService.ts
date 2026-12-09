import { WORDPRESS_CONFIG } from '../config/wordpressConfig.ts';
import { BlogPost } from '../data/blogData.ts';

interface BaselineSeoState {
  title: string;
  description: string;
  canonicalHref: string | null;
  metaValues: Record<string, string | null>;
}

const TRACKED_META_KEYS: Array<{ attr: 'name' | 'property'; key: string }> = [
  { attr: 'property', key: 'og:type' },
  { attr: 'property', key: 'og:title' },
  { attr: 'property', key: 'og:description' },
  { attr: 'property', key: 'og:image' },
  { attr: 'property', key: 'og:url' },
  { attr: 'property', key: 'og:site_name' },
  { attr: 'property', key: 'article:published_time' },
  { attr: 'property', key: 'article:modified_time' },
  { attr: 'property', key: 'article:section' },
  { attr: 'name', key: 'twitter:card' },
  { attr: 'name', key: 'twitter:title' },
  { attr: 'name', key: 'twitter:description' },
  { attr: 'name', key: 'twitter:image' },
];

const JSON_LD_SCRIPT_ID = 'jalsa-blog-post-jsonld';

let baselineSeo: BaselineSeoState | null = null;

function getMetaContent(attr: 'name' | 'property', key: string): string | null {
  const el = document.head.querySelector(`meta[${attr}="${key}"]`);
  return el?.getAttribute('content') ?? null;
}

function captureBaselineSeo(): BaselineSeoState {
  if (baselineSeo) return baselineSeo;

  const canonicalEl = document.head.querySelector('link[rel="canonical"]');
  const metaValues: Record<string, string | null> = {};

  for (const { attr, key } of TRACKED_META_KEYS) {
    metaValues[`${attr}:${key}`] = getMetaContent(attr, key);
  }

  baselineSeo = {
    title: document.title || 'Jalsa Udaipur – Lake View Pure Veg Restaurant',
    description:
      getMetaContent('name', 'description') ||
      'Pure vegetarian rooftop dining overlooking Lake Pichola in Udaipur. Authentic Rajasthani delicacies, sunset ambience, and warm hospitality.',
    canonicalHref: canonicalEl?.getAttribute('href') ?? null,
    metaValues,
  };

  return baselineSeo;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeOrRestoreMetaTag(
  attr: 'name' | 'property',
  key: string,
  originalValue: string | null
): void {
  const el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (originalValue === null) {
    el?.remove();
  } else if (el) {
    el.setAttribute('content', originalValue);
  } else {
    setMetaTag(attr, key, originalValue);
  }
}

function setCanonicalLink(href: string): void {
  let linkEl = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!linkEl) {
    linkEl = document.createElement('link');
    linkEl.setAttribute('rel', 'canonical');
    document.head.appendChild(linkEl);
  }
  linkEl.setAttribute('href', href);
}

function restoreCanonicalLink(originalHref: string | null): void {
  const linkEl = document.head.querySelector('link[rel="canonical"]');
  if (originalHref === null) {
    linkEl?.remove();
  } else if (linkEl) {
    linkEl.setAttribute('href', originalHref);
  } else {
    setCanonicalLink(originalHref);
  }
}

export function toAbsoluteAssetUrl(url: string): string {
  if (!url) return `${WORDPRESS_CONFIG.siteUrl}/assets/IMG_4389-1-scaled.jpg`;
  if (/^https?:\/\//i.test(url)) return url;
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  return `${WORDPRESS_CONFIG.siteUrl}${normalizedPath}`;
}

export function getCanonicalPostUrl(slug: string): string {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  return `${WORDPRESS_CONFIG.siteUrl}/${cleanSlug}`;
}

function restoreBaselineSeo(baseline: BaselineSeoState): void {
  document.title = baseline.title;
  setMetaTag('name', 'description', baseline.description);
  restoreCanonicalLink(baseline.canonicalHref);

  for (const { attr, key } of TRACKED_META_KEYS) {
    removeOrRestoreMetaTag(attr, key, baseline.metaValues[`${attr}:${key}`] ?? null);
  }

  document.getElementById(JSON_LD_SCRIPT_ID)?.remove();
}

/**
 * Dynamically updates document title, meta description, canonical link,
 * Open Graph, Twitter Card, and Schema.org BlogPosting JSON-LD for a single post.
 * Returns a cleanup function restoring homepage SEO defaults.
 */
export function updatePostSeo(post: BlogPost): () => void {
  if (typeof document === 'undefined') return () => {};

  const baseline = captureBaselineSeo();
  const canonicalUrl = getCanonicalPostUrl(post.slug);
  const absoluteImageUrl = toAbsoluteAssetUrl(post.coverImage);
  const logoUrl = toAbsoluteAssetUrl('/assets/cropped-Jalsa-2-180x180.png');
  const fullTitle = `${post.title} | ${WORDPRESS_CONFIG.brandName}`;

  document.title = fullTitle;
  setMetaTag('name', 'description', post.excerpt);
  setCanonicalLink(canonicalUrl);

  // Open Graph
  setMetaTag('property', 'og:type', 'article');
  setMetaTag('property', 'og:title', post.title);
  setMetaTag('property', 'og:description', post.excerpt);
  setMetaTag('property', 'og:image', absoluteImageUrl);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:site_name', WORDPRESS_CONFIG.brandName);
  setMetaTag('property', 'article:published_time', post.date);
  setMetaTag('property', 'article:modified_time', post.modifiedDate || post.date);
  setMetaTag('property', 'article:section', post.category);

  // Twitter Card
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', post.title);
  setMetaTag('name', 'twitter:description', post.excerpt);
  setMetaTag('name', 'twitter:image', absoluteImageUrl);

  // JSON-LD BlogPosting Structured Data
  document.getElementById(JSON_LD_SCRIPT_ID)?.remove();
  const script = document.createElement('script');
  script.id = JSON_LD_SCRIPT_ID;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: [absoluteImageUrl],
    datePublished: post.date,
    dateModified: post.modifiedDate || post.date,
    articleSection: post.category,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    author: {
      '@type': 'Person',
      name: post.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: WORDPRESS_CONFIG.brandName,
      url: WORDPRESS_CONFIG.siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: logoUrl,
      },
    },
  });
  document.head.appendChild(script);

  return () => {
    restoreBaselineSeo(baseline);
  };
}

/**
 * Updates SEO metadata for the Blog Listing page (/blogs) and restores homepage SEO on unmount.
 */
export function updateBlogListingSeo(): () => void {
  if (typeof document === 'undefined') return () => {};

  const baseline = captureBaselineSeo();
  const listingUrl = `${WORDPRESS_CONFIG.siteUrl}/blogs`;
  const listingTitle = `Culinary Journal & Stories | ${WORDPRESS_CONFIG.brandName}`;
  const listingDescription =
    'Stories, traditional Mewari recipes, pure vegetarian & Jain dining guides, and sunset rooftop reflections from Jalsa Restaurant overlooking Lake Pichola, Udaipur.';
  const ogImage = toAbsoluteAssetUrl('/assets/IMG_4389-1-scaled.jpg');

  document.title = listingTitle;
  setMetaTag('name', 'description', listingDescription);
  setCanonicalLink(listingUrl);

  setMetaTag('property', 'og:type', 'website');
  setMetaTag('property', 'og:title', listingTitle);
  setMetaTag('property', 'og:description', listingDescription);
  setMetaTag('property', 'og:image', ogImage);
  setMetaTag('property', 'og:url', listingUrl);
  setMetaTag('property', 'og:site_name', WORDPRESS_CONFIG.brandName);

  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', listingTitle);
  setMetaTag('name', 'twitter:description', listingDescription);
  setMetaTag('name', 'twitter:image', ogImage);

  return () => {
    restoreBaselineSeo(baseline);
  };
}
