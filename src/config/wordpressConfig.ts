/**
 * Internal WordPress REST API & Brand SEO Configuration.
 * Kept strictly internal — no public sync buttons or settings UI are exposed.
 */

const env = (import.meta as { env?: Record<string, string | undefined> }).env;

const rawWpUrl =
  env?.VITE_WORDPRESS_URL?.trim() ||
  'https://cordial-steelblue-hamster-51.hostingersite.com';

const rawSiteUrl =
  env?.VITE_SITE_URL?.trim() ||
  'https://cordial-steelblue-hamster-51.hostingersite.com';

const normalizeBaseUrl = (url: string): string => url.replace(/\/+$/, '');

export const WORDPRESS_CONFIG = {
  baseUrl: normalizeBaseUrl(rawWpUrl),
  siteUrl: normalizeBaseUrl(rawSiteUrl),
  brandName: 'Jalsa Restaurant',
  brandDisplayName: 'Jalsa Udaipur',
  brandTagline: 'Lake View Pure Veg Restaurant · Udaipur',
  primaryCtaLabel: 'Book Your Table',
  postsPerPage: 30,
  cacheKey: 'jalsa_wp_blog_posts_cache_v1',
  /** 8 hours in milliseconds (revalidates automatically ~3 times per day) */
  cacheTtlMs: 8 * 60 * 60 * 1000,
  get postsEndpoint(): string {
    return `${this.baseUrl}/wp-json/wp/v2/posts?_embed=true&per_page=${this.postsPerPage}`;
  },
} as const;
