import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Facebook,
  MessageCircle,
  Share2,
  Sparkles,
  Tag,
} from 'lucide-react';
import { BLOG_FALLBACK_IMAGES, BlogPost } from '../data/blogData.ts';
import { WORDPRESS_CONFIG } from '../config/wordpressConfig.ts';
import { getCanonicalPostUrl, updatePostSeo } from '../services/seoService.ts';
import { sanitizePostHtml } from '../services/wordpressService.ts';

interface SingleBlogPageProps {
  post: BlogPost | undefined;
  allPosts: BlogPost[];
  isLoading?: boolean;
  onBackToBlog: () => void;
  onNavigateHome: (sectionHash?: string) => void;
  onSelectPost: (slug: string) => void;
  onOpenBooking: (occasion?: string) => void;
}

export const SingleBlogPage: React.FC<SingleBlogPageProps> = ({
  post,
  allPosts,
  isLoading = false,
  onBackToBlog,
  onNavigateHome,
  onSelectPost,
  onOpenBooking,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!post) return;
    return updatePostSeo(post);
  }, [post]);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    const others = allPosts.filter((candidate) => candidate.slug !== post.slug);
    const scored = others
      .map((candidate) => {
        let score = 0;
        if (candidate.category === post.category) score += 3;
        const sharedTags = (candidate.tags || []).filter((t) =>
          (post.tags || []).includes(t)
        );
        score += sharedTags.length;
        return { candidate, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.candidate);

    return scored;
  }, [allPosts, post]);

  const sanitizedContent = useMemo(() => {
    return post ? sanitizePostHtml(post.content) : '';
  }, [post]);

  if (!post) {
    if (isLoading) {
      return (
        <section className="py-16 sm:py-24 bg-[#FAF6EF] min-h-[75vh]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
            <div className="h-4 w-36 bg-[#EAE0D3] rounded-full mb-8" />
            <div className="h-10 sm:h-14 w-3/4 mx-auto bg-[#EAE0D3] rounded-2xl mb-4" />
            <div className="h-6 w-1/2 mx-auto bg-[#EFE7DC] rounded-full mb-10" />
            <div className="h-80 sm:h-[460px] w-full bg-[#EAE0D3] rounded-[2rem] mb-10" />
            <div className="space-y-4 max-w-3xl mx-auto">
              <div className="h-4 bg-[#EFE7DC] rounded-full w-full" />
              <div className="h-4 bg-[#EFE7DC] rounded-full w-11/12" />
              <div className="h-4 bg-[#EFE7DC] rounded-full w-4/5" />
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="py-20 sm:py-28 bg-[#FAF6EF] text-[#241C18] min-h-[70vh] flex items-center">
        <div className="max-w-xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 mb-3 text-[#A44A29] font-medium text-xs tracking-[0.25em] uppercase">
            <span className="w-5 h-[1.5px] bg-[#A44A29]" />
            <span>STORY UNAVAILABLE</span>
            <span className="w-5 h-[1.5px] bg-[#A44A29]" />
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#241C18] mb-4">
            We couldn&apos;t find that story.
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#5E5147] mb-8 leading-relaxed">
            The article you&apos;re looking for may have moved or is no longer published.
            Explore our latest stories from Jalsa Restaurant below.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="/blogs"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onBackToBlog();
                }
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#451A14] hover:bg-[#2F110D] text-white text-xs font-sans tracking-wider uppercase font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Stories</span>
            </a>
            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigateHome();
                }
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#DCD0C0] hover:border-[#A44A29] text-[#241C18] text-xs font-sans tracking-wider uppercase font-medium transition-colors"
            >
              <span>Return Home</span>
            </a>
          </div>
        </div>
      </section>
    );
  }

  const shareUrl = getCanonicalPostUrl(post.slug);
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${post.title} — ${shareUrl}`
  )}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl
  )}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    post.title
  )}&url=${encodeURIComponent(shareUrl)}`;

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = shareUrl;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handlePostNavigation = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onSelectPost(slug);
    }
  };

  return (
    <article className="bg-[#FAF6EF] text-[#241C18] pt-8 sm:pt-12 pb-16 sm:pb-24">
      {/* Top Bar: Back to All Stories & 1-Click Copy Link */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EFE7DC]">
          <a
            href="/blogs"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onBackToBlog();
              }
            }}
            className="inline-flex items-center gap-2 text-xs font-sans tracking-wider uppercase font-semibold text-[#5E5147] hover:text-[#A44A29] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Stories</span>
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-sans tracking-wider uppercase font-medium transition-all cursor-pointer ${
              copied
                ? 'bg-[#451A14] border-[#451A14] text-white'
                : 'bg-white border-[#ECE2D5] hover:border-[#A44A29] text-[#241C18] hover:text-[#A44A29]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Centered Article Header */}
      <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FAF3E8] border border-[#ECE2D5] text-[#A44A29] text-[11px] font-sans tracking-widest uppercase font-semibold mb-5">
          <span>{post.category}</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.5rem] tracking-tight text-[#241C18] leading-[1.1] mb-6">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs sm:text-sm font-sans text-[#5E5147]">
          <div className="flex items-center gap-2.5">
            <img
              src={post.author.avatar}
              alt={post.author.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = '/assets/cropped-Jalsa-2-180x180.png';
              }}
              className="w-8 h-8 rounded-full object-cover border border-[#ECE2D5] bg-white"
            />
            <div className="text-left leading-tight">
              <div className="font-semibold text-[#241C18] text-xs">
                {post.author.name}
              </div>
              <div className="text-[11px] text-[#7A6C62]">{post.author.role}</div>
            </div>
          </div>

          <span className="hidden sm:inline text-[#D8CEBE]">•</span>

          <span className="inline-flex items-center gap-1.5 text-xs text-[#5E5147]">
            <Calendar className="w-3.5 h-3.5 text-[#A44A29]" />
            {post.formattedDate}
          </span>

          <span className="inline-flex items-center gap-1.5 text-xs text-[#5E5147]">
            <Clock className="w-3.5 h-3.5 text-[#A44A29]" />
            {post.readTime}
          </span>
        </div>
      </header>

      {/* Constrained Hero Cover Image */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-14">
        <div className="relative rounded-[2rem] overflow-hidden border-4 border-white shadow-[0_16px_40px_-10px_rgba(40,25,18,0.16)] bg-[#2E241F]">
          <img
            src={post.coverImage}
            alt={post.title}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = BLOG_FALLBACK_IMAGES[0];
            }}
            className="w-full h-80 sm:h-[460px] md:h-[520px] object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-6 bg-black/55 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/15 text-[11px] font-sans text-[#FAF6EF] tracking-wide">
            {WORDPRESS_CONFIG.brandName} · Lake Pichola, Udaipur
          </div>
        </div>
      </div>

      {/* Article Body + Sticky Share Sidebar */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop Sticky Share Sidebar */}
          <aside
            aria-label="Share this story"
            className="hidden lg:flex lg:col-span-1 flex-col items-center gap-3 sticky top-28"
          >
            <span className="text-[10px] font-sans tracking-widest uppercase text-[#8A7B70] font-semibold mb-1">
              Share
            </span>

            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Share on WhatsApp"
              aria-label="Share on WhatsApp"
              className="w-10 h-10 rounded-full bg-white border border-[#ECE2D5] hover:border-[#A44A29] text-[#5E5147] hover:text-[#A44A29] flex items-center justify-center shadow-xs transition-all"
            >
              <MessageCircle className="w-4 h-4" />
            </a>

            <a
              href={facebookShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Share on Facebook"
              aria-label="Share on Facebook"
              className="w-10 h-10 rounded-full bg-white border border-[#ECE2D5] hover:border-[#A44A29] text-[#5E5147] hover:text-[#A44A29] flex items-center justify-center shadow-xs transition-all"
            >
              <Facebook className="w-4 h-4" />
            </a>

            <a
              href={xShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Share on X"
              aria-label="Share on X"
              className="w-10 h-10 rounded-full bg-white border border-[#ECE2D5] hover:border-[#A44A29] text-[#5E5147] hover:text-[#A44A29] flex items-center justify-center shadow-xs transition-all font-sans text-xs font-bold"
            >
              𝕏
            </a>

            <button
              type="button"
              onClick={handleCopyLink}
              title="Copy clean article URL"
              aria-label="Copy article link"
              className={`w-10 h-10 rounded-full border flex items-center justify-center shadow-xs transition-all cursor-pointer ${
                copied
                  ? 'bg-[#451A14] border-[#451A14] text-white'
                  : 'bg-white border-[#ECE2D5] hover:border-[#A44A29] text-[#5E5147] hover:text-[#A44A29]'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </aside>

          {/* Main Story Content Column */}
          <div className="lg:col-span-10">
            {/* Mobile Share Bar */}
            <div className="lg:hidden flex flex-wrap items-center justify-between gap-3 py-3 px-4 bg-white rounded-2xl border border-[#ECE2D5] mb-8 shadow-xs">
              <div className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-wider text-[#5E5147]">
                <Share2 className="w-3.5 h-3.5 text-[#A44A29]" />
                <span>Share Story</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on WhatsApp"
                  className="px-3 py-1.5 rounded-full bg-[#FAF6EF] border border-[#ECE2D5] text-xs font-medium text-[#241C18] hover:border-[#A44A29] transition-colors"
                >
                  WhatsApp
                </a>
                <a
                  href={facebookShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Facebook"
                  className="px-3 py-1.5 rounded-full bg-[#FAF6EF] border border-[#ECE2D5] text-xs font-medium text-[#241C18] hover:border-[#A44A29] transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={xShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on X"
                  className="px-3 py-1.5 rounded-full bg-[#FAF6EF] border border-[#ECE2D5] text-xs font-medium text-[#241C18] hover:border-[#A44A29] transition-colors"
                >
                  X
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 rounded-full bg-[#451A14] text-white text-xs font-medium cursor-pointer"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            {/* WordPress HTML Body with Scoped Tailwind Typography */}
            <div
              className="max-w-3xl text-left [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:sm:text-3xl [&_h2]:font-medium [&_h2]:text-[#241C18] [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:leading-snug [&_h3]:font-serif [&_h3]:text-xl [&_h3]:sm:text-2xl [&_h3]:font-medium [&_h3]:text-[#241C18] [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:leading-snug [&_p]:font-sans [&_p]:text-base [&_p]:sm:text-[17px] [&_p]:text-[#4B3F37] [&_p]:leading-[1.85] [&_p]:mb-5 [&_ul]:my-5 [&_ul]:space-y-2.5 [&_ul]:pl-5 [&_ul]:list-disc [&_ul]:marker:text-[#A44A29] [&_ol]:my-5 [&_ol]:space-y-2.5 [&_ol]:pl-5 [&_ol]:list-decimal [&_ol]:marker:text-[#A44A29] [&_li]:font-sans [&_li]:text-base [&_li]:text-[#4B3F37] [&_li]:leading-relaxed [&_blockquote]:my-8 [&_blockquote]:px-6 [&_blockquote]:py-5 [&_blockquote]:bg-[#FAF3E8] [&_blockquote]:border-l-4 [&_blockquote]:border-[#A44A29] [&_blockquote]:rounded-r-2xl [&_blockquote]:font-serif [&_blockquote]:text-xl [&_blockquote]:italic [&_blockquote]:text-[#241C18] [&_blockquote]:leading-relaxed [&_img]:my-8 [&_img]:rounded-[1.5rem] [&_img]:w-full [&_img]:max-h-[480px] [&_img]:object-cover [&_img]:border [&_img]:border-[#ECE2D5] [&_img]:shadow-sm [&_figure]:my-8 [&_figcaption]:text-xs [&_figcaption]:text-[#7A6C62] [&_figcaption]:text-center [&_figcaption]:mt-2 [&_a]:text-[#A44A29] [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-[#451A14] [&_strong]:font-semibold [&_strong]:text-[#241C18]"
              dangerouslySetInnerHTML={{ __html: sanitizedContent }}
            />

            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="max-w-3xl pt-6 mt-8 border-t border-[#EFE7DC] flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold uppercase tracking-wider text-[#7A6C62] mr-1">
                  <Tag className="w-3.5 h-3.5 text-[#A44A29]" />
                  Tags:
                </span>
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3.5 py-1 rounded-full bg-white border border-[#ECE2D5] text-xs font-sans text-[#5E5147]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* In-Article CTA Highlight Card */}
            <div className="max-w-3xl my-10 bg-[#241A16] text-[#FAF6EF] rounded-[2rem] border border-[#3D2E27] p-7 sm:p-9 text-left relative overflow-hidden shadow-md">
              <div className="inline-flex items-center gap-2 mb-2.5 text-[#D9875F] font-medium text-[11px] tracking-[0.22em] uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>RESERVE YOUR LAKE-VIEW TABLE</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-white mb-2.5 leading-snug">
                Taste authentic Mewari flavors by{' '}
                <span className="italic font-normal text-[#D9875F]">Lake Pichola.</span>
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#B3A295] leading-relaxed mb-6 max-w-xl">
                Open daily from 10:00 AM to 11:00 PM at 302, Purohit Ji Ka Khurra. Reserve a
                sunset terrace table for 100% pure vegetarian and Jain dining.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#BA704F] hover:bg-[#A45E40] text-white text-xs font-sans tracking-wider uppercase font-medium transition-colors cursor-pointer shadow-sm"
                >
                  <span>{WORDPRESS_CONFIG.primaryCtaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateHome('#menu')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-sans tracking-wider uppercase font-medium transition-colors cursor-pointer"
                >
                  <span>Explore Menu</span>
                </button>
              </div>
            </div>

            {/* Author Bio Box */}
            <div className="max-w-3xl bg-white rounded-[1.75rem] border border-[#ECE2D5] p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-5 text-left shadow-xs">
              <img
                src={post.author.avatar}
                alt={post.author.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = '/assets/cropped-Jalsa-2-180x180.png';
                }}
                className="w-16 h-16 rounded-full object-cover border-2 border-[#FAF3E8] shrink-0 bg-[#FAF3E8]"
              />
              <div>
                <span className="text-[10px] tracking-widest uppercase font-semibold text-[#A44A29] block mb-0.5">
                  Written By
                </span>
                <h4 className="font-serif text-xl text-[#241C18] font-medium leading-tight">
                  {post.author.name}
                </h4>
                <div className="text-xs text-[#7A6C62] mb-2">{post.author.role}</div>
                <p className="font-sans text-xs sm:text-sm text-[#5E5147] leading-relaxed">
                  {post.author.bio}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Stories 3-Card Grid */}
      {relatedPosts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-20 pt-14 border-t border-[#EFE7DC]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 text-left">
            <div>
              <div className="inline-flex items-center gap-2 mb-2 text-[#A44A29] font-medium text-xs tracking-[0.25em] uppercase">
                <span className="w-5 h-[1.5px] bg-[#A44A29]" />
                <span>CONTINUE READING</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#241C18]">
                Related <span className="italic font-normal text-[#A44A29]">Stories.</span>
              </h2>
            </div>

            <a
              href="/blogs"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onBackToBlog();
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-sans tracking-wider uppercase font-semibold text-[#A44A29] hover:text-[#451A14] transition-colors"
            >
              <span>View All Stories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {relatedPosts.map((related, idx) => (
              <article
                key={related.id}
                className="bg-white border border-[#ECE2D5] hover:border-[#A44A29]/45 rounded-[1.75rem] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group"
              >
                <a
                  href={`/${related.slug}`}
                  onClick={(e) => handlePostNavigation(e, related.slug)}
                  className="flex flex-col flex-1 text-left"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-[#2E241F]">
                    <img
                      src={related.coverImage}
                      alt={related.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src =
                          BLOG_FALLBACK_IMAGES[(idx + 2) % BLOG_FALLBACK_IMAGES.length];
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-[#A44A29] text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full shadow-xs border border-[#ECE2D5]">
                      {related.category}
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-sans text-[#7A6C62] mb-2">
                        <span>{related.formattedDate}</span>
                        <span>•</span>
                        <span>{related.readTime}</span>
                      </div>
                      <h3 className="font-serif text-xl font-medium text-[#241C18] group-hover:text-[#A44A29] transition-colors leading-snug mb-2 line-clamp-2">
                        {related.title}
                      </h3>
                      <p className="font-sans text-xs text-[#63554B] leading-relaxed line-clamp-2">
                        {related.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#F2ECE3] flex items-center justify-between text-xs">
                      <span className="font-medium text-[#3E322A] truncate">
                        {related.author.name}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-[11px] text-[#A44A29] group-hover:text-[#451A14]">
                        <span>Read</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
