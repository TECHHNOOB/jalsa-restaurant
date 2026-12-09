import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Search,
  Sparkles,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { BLOG_FALLBACK_IMAGES, BlogPost } from '../data/blogData.ts';
import { WORDPRESS_CONFIG } from '../config/wordpressConfig.ts';
import { updateBlogListingSeo } from '../services/seoService.ts';

interface BlogListingPageProps {
  posts: BlogPost[];
  onNavigateHome: (sectionHash?: string) => void;
  onSelectPost: (slug: string) => void;
  onOpenBooking: (occasion?: string) => void;
}

export const BlogListingPage: React.FC<BlogListingPageProps> = ({
  posts,
  onNavigateHome,
  onSelectPost,
  onOpenBooking,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    return updateBlogListingSeo();
  }, []);

  const categories = useMemo(() => {
    const found = new Set<string>();
    for (const post of posts) {
      if (post.category) found.add(post.category);
      for (const cat of post.categories || []) {
        if (cat) found.add(cat);
      }
    }
    return ['All', ...Array.from(found)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        post.category === selectedCategory ||
        (post.categories || []).includes(selectedCategory);

      if (!matchesCategory) return false;
      if (!q) return true;

      const inTitle = post.title.toLowerCase().includes(q);
      const inExcerpt = post.excerpt.toLowerCase().includes(q);
      const inCategory = post.category.toLowerCase().includes(q);
      const inTags = post.tags.some((tag) => tag.toLowerCase().includes(q));
      const inAuthor = post.author.name.toLowerCase().includes(q);

      return inTitle || inExcerpt || inCategory || inTags || inAuthor;
    });
  }, [posts, selectedCategory, searchQuery]);

  const isDefaultView = selectedCategory === 'All' && searchQuery.trim() === '';

  const featuredPost = useMemo(() => {
    if (!isDefaultView || filteredPosts.length === 0) return null;
    return filteredPosts.find((p) => p.featured) || filteredPosts[0];
  }, [filteredPosts, isDefaultView]);

  const gridPosts = useMemo(() => {
    if (!featuredPost) return filteredPosts;
    return filteredPosts.filter((p) => p.slug !== featuredPost.slug);
  }, [filteredPosts, featuredPost]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onSelectPost(slug);
    }
  };

  return (
    <div className="bg-[#FAF6EF] text-[#241C18] min-h-[80vh]">
      {/* Editorial Hero & Breadcrumb Header */}
      <section className="pt-8 sm:pt-12 pb-10 sm:pb-14 border-b border-[#EFE7DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Breadcrumb: Back to Home / Blog */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-sans text-[#7A6C62] mb-8"
          >
            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigateHome();
                }
              }}
              className="inline-flex items-center gap-1.5 text-[#5E5147] hover:text-[#A44A29] font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </a>
            <span className="text-[#C8B9AA]">/</span>
            <span className="text-[#A44A29] font-semibold tracking-wide uppercase">
              Blog
            </span>
          </nav>

          {/* Editorial Hero Heading & Subtitle */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl text-left">
              <div className="inline-flex items-center gap-2 mb-3 text-[#A44A29] font-medium text-xs tracking-[0.25em] uppercase">
                <span className="w-5 h-[1.5px] bg-[#A44A29]" />
                <span>CULINARY JOURNAL &amp; STORIES</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#241C18] leading-[1.08] mb-4">
                Stories from the{' '}
                <span className="italic font-normal text-[#A44A29]">Lakefront.</span>
              </h1>

              <p className="font-sans text-sm sm:text-base text-[#5E5147] leading-relaxed">
                Notes from our pure vegetarian kitchen overlooking Lake Pichola—Mewari culinary
                traditions, sunset rooftop rituals, and dining guides for exploring Old Udaipur.
              </p>
            </div>

            {/* Live Search Input */}
            <div className="w-full lg:w-80">
              <label htmlFor="blog-search-input" className="sr-only">
                Search stories
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#8A7B70] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="blog-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stories, recipes, guides..."
                  className="w-full pl-11 pr-10 py-3 bg-white border border-[#ECE2D5] rounded-full text-xs sm:text-sm font-sans text-[#241C18] placeholder:text-[#9B8C80] focus:outline-none focus:border-[#A44A29] shadow-xs transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#8A7B70] hover:text-[#241C18] hover:bg-[#FAF3E8] transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-8">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2 text-xs font-sans tracking-wider uppercase transition-all rounded-full cursor-pointer font-medium ${
                    active
                      ? 'bg-[#451A14] text-white shadow-md'
                      : 'bg-white text-[#5E5147] hover:text-[#241C18] border border-[#ECE2D5] hover:border-[#A44A29]/40'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content Area: Featured Story + 3-Column Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Compact Featured Story Card (5:7 Split Grid on md+) */}
          {featuredPost && (
            <div className="mb-12 sm:mb-16">
              <div className="max-w-5xl mx-auto">
                <a
                  href={`/${featuredPost.slug}`}
                  onClick={(e) => handleLinkClick(e, featuredPost.slug)}
                  className="group block bg-white rounded-[2rem] border border-[#ECE2D5] hover:border-[#A44A29]/45 shadow-[0_12px_32px_-12px_rgba(40,25,18,0.12)] hover:shadow-[0_20px_44px_-12px_rgba(40,25,18,0.18)] overflow-hidden transition-all duration-300"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                    {/* Strictly Constrained Image Height (5 cols) */}
                    <div className="md:col-span-5 relative overflow-hidden bg-[#2E241F]">
                      <img
                        src={featuredPost.coverImage}
                        alt={featuredPost.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = BLOG_FALLBACK_IMAGES[0];
                        }}
                        className="w-full h-52 sm:h-60 md:h-72 object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 bg-[#451A14]/90 backdrop-blur-sm text-[#FAF6EF] text-[10px] tracking-widest uppercase font-semibold px-3 py-1 rounded-full">
                        <Sparkles className="w-3 h-3 text-[#D9875F]" />
                        <span>Featured Story</span>
                      </div>
                    </div>

                    {/* Editorial Summary (7 cols) */}
                    <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between text-left">
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-sans text-[#7A6C62] mb-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3E8] border border-[#ECE2D5] text-[#A44A29] font-semibold uppercase tracking-wider text-[10px]">
                            {featuredPost.category}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#A44A29]" />
                            {featuredPost.formattedDate}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#A44A29]" />
                            {featuredPost.readTime}
                          </span>
                        </div>

                        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#241C18] group-hover:text-[#A44A29] transition-colors leading-snug mb-3 line-clamp-2">
                          {featuredPost.title}
                        </h2>

                        <p className="font-sans text-xs sm:text-sm text-[#5E5147] leading-relaxed line-clamp-2 sm:line-clamp-3">
                          {featuredPost.excerpt}
                        </p>
                      </div>

                      <div className="pt-5 mt-5 border-t border-[#F2ECE3] flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={featuredPost.author.avatar}
                            alt={featuredPost.author.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = '/assets/cropped-Jalsa-2-180x180.png';
                            }}
                            className="w-7 h-7 rounded-full object-cover border border-[#ECE2D5] bg-[#FAF3E8]"
                          />
                          <span className="text-xs font-medium text-[#241C18] truncate">
                            {featuredPost.author.name}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1.5 text-xs font-sans tracking-wider uppercase font-semibold text-[#A44A29] group-hover:text-[#451A14] transition-colors shrink-0">
                          <span>Read Story</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          )}

          {/* Responsive 3-Column Grid */}
          {gridPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {gridPosts.map((post, idx) => (
                <article
                  key={post.id}
                  className="bg-white border border-[#ECE2D5] hover:border-[#A44A29]/45 rounded-[1.75rem] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group"
                >
                  <a
                    href={`/${post.slug}`}
                    onClick={(e) => handleLinkClick(e, post.slug)}
                    className="flex flex-col flex-1 text-left"
                  >
                    {/* Thumbnail */}
                    <div className="relative h-52 w-full overflow-hidden bg-[#2E241F]">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src =
                            BLOG_FALLBACK_IMAGES[(idx + 1) % BLOG_FALLBACK_IMAGES.length];
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-[#A44A29] text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full shadow-xs border border-[#ECE2D5]">
                        {post.category}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex items-center gap-3 text-[11px] font-sans text-[#7A6C62] mb-2.5">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#A44A29]" />
                            {post.formattedDate}
                          </span>
                          <span className="text-[#D8CEBE]">•</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#A44A29]" />
                            {post.readTime}
                          </span>
                        </div>

                        <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#241C18] group-hover:text-[#A44A29] transition-colors leading-snug mb-2.5 line-clamp-2">
                          {post.title}
                        </h3>

                        <p className="font-sans text-xs sm:text-[13px] text-[#63554B] leading-relaxed line-clamp-3 mb-5">
                          {post.excerpt}
                        </p>
                      </div>

                      {/* Card Footer */}
                      <div className="pt-4 border-t border-[#F2ECE3] flex items-center justify-between gap-3 mt-auto">
                        <div className="flex items-center gap-2 min-w-0">
                          <User className="w-3.5 h-3.5 text-[#A44A29] shrink-0" />
                          <span className="text-xs font-medium text-[#3E322A] truncate">
                            {post.author.name}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[11px] font-sans tracking-wider uppercase font-semibold text-[#A44A29] group-hover:text-[#451A14] transition-colors shrink-0">
                          <span>Read Story</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          ) : (
            !featuredPost && (
              <div className="max-w-xl mx-auto text-center bg-white border border-[#ECE2D5] rounded-[2rem] p-10 shadow-xs">
                <h3 className="font-serif text-2xl text-[#241C18] mb-2">
                  No matching stories found
                </h3>
                <p className="font-sans text-sm text-[#63554B] mb-6">
                  Try adjusting your search keywords or switching back to all categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#451A14] hover:bg-[#2F110D] text-white text-xs font-sans tracking-wider uppercase font-medium transition-colors cursor-pointer"
                >
                  Show All Stories
                </button>
              </div>
            )
          )}

          {/* Bottom Brand Conversion / CTA Banner */}
          <div className="mt-16 sm:mt-20 bg-[#241A16] text-[#FAF6EF] rounded-[2rem] border border-[#3D2E27] p-8 sm:p-12 lg:p-14 relative overflow-hidden shadow-[0_20px_50px_-15px_rgba(30,20,14,0.3)]">
            <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#A44A29]/15 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 text-left">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 mb-3 text-[#D9875F] font-medium text-xs tracking-[0.25em] uppercase">
                  <span className="w-5 h-[1.5px] bg-[#D9875F]" />
                  <span>LAKE PICHOLA ROOFTOP · UDAIPUR</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white leading-tight mb-3">
                  Dine with the sunset at{' '}
                  <span className="italic font-normal text-[#D9875F]">Jalsa Restaurant.</span>
                </h2>
                <p className="font-sans text-sm sm:text-base text-[#B3A295] leading-relaxed">
                  Join us for 100% pure vegetarian Mewari classics, Jain-friendly preparations,
                  and tranquil views of Lake Pichola and the Aravalli hills.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Sunset Watching & Chai')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#BA704F] hover:bg-[#A45E40] text-white text-xs font-sans tracking-wider uppercase font-medium shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer"
                >
                  <span>{WORDPRESS_CONFIG.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateHome('#menu')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-sans tracking-wider uppercase font-medium transition-all duration-300 cursor-pointer"
                >
                  <Utensils className="w-3.5 h-3.5 text-[#D9875F]" />
                  <span>View Menu</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
