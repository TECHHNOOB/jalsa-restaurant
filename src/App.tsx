import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { Introduction } from './components/Introduction.tsx';
import { TheView } from './components/TheView.tsx';
import { FoodSection } from './components/FoodSection.tsx';
import { SignatureDishes } from './components/SignatureDishes.tsx';
import { ExperienceSection } from './components/ExperienceSection.tsx';
import { AboutSection } from './components/AboutSection.tsx';
import { GallerySection } from './components/GallerySection.tsx';
import { EventsSection } from './components/EventsSection.tsx';
import { ReviewsSection } from './components/ReviewsSection.tsx';
import { LocationSection } from './components/LocationSection.tsx';
import { FinalCTA } from './components/FinalCTA.tsx';
import { Footer } from './components/Footer.tsx';
import { ReservationModal } from './components/ReservationModal.tsx';
import { BlogListingPage } from './components/BlogListingPage.tsx';
import { SingleBlogPage } from './components/SingleBlogPage.tsx';
import { BlogPost, SAMPLE_BLOG_POSTS } from './data/blogData.ts';
import { loadBlogPostsWithRevalidation } from './services/wordpressService.ts';

type AppRoute =
  | { view: 'home'; sectionHash?: string }
  | { view: 'blogs' }
  | { view: 'post'; slug: string };

const HOME_SECTION_ALIASES: Record<string, string> = {
  '/gallery': '#gallery',
  '/explore': '#menu',
  '/menu': '#menu',
  '/about': '#our-story',
  '/our-story': '#our-story',
  '/contact': '#contact',
  '/events': '#events',
  '/experience': '#experience',
  '/reviews': '#reviews',
  '/stay': '#home',
  '/home': '#home',
  '/favorites': '#signature',
  '/signature': '#signature',
};

function parseLocationToRoute(pathname: string, hash: string): AppRoute {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const lowerPath = cleanPath.toLowerCase();

  // Optional hash-only fallback routes (#/blogs and #/blog/{slug})
  if (cleanPath === '/' || lowerPath === '/index.html') {
    if (hash === '#/blogs' || hash === '#/blogs/') {
      return { view: 'blogs' };
    }
    if (hash.startsWith('#/blog/')) {
      const hashSlug = decodeURIComponent(
        hash.slice('#/blog/'.length).replace(/^\/+|\/+$/g, '')
      );
      return hashSlug ? { view: 'post', slug: hashSlug } : { view: 'blogs' };
    }
    const sectionHash =
      hash && hash.startsWith('#') && !hash.startsWith('#/') ? hash : undefined;
    return { view: 'home', sectionHash };
  }

  // Primary clean SEO routes
  if (lowerPath === '/blogs' || lowerPath === '/blog') {
    return { view: 'blogs' };
  }

  // Preserve known homepage path aliases (/gallery, /explore, etc.)
  if (HOME_SECTION_ALIASES[lowerPath]) {
    return { view: 'home', sectionHash: HOME_SECTION_ALIASES[lowerPath] };
  }

  // Fallback for /blog/{slug} or /blogs/{slug}
  if (lowerPath.startsWith('/blog/') || lowerPath.startsWith('/blogs/')) {
    const nestedSlug = decodeURIComponent(
      cleanPath.replace(/^\/blogs?\//i, '').replace(/^\/+|\/+$/g, '')
    );
    return nestedSlug ? { view: 'post', slug: nestedSlug } : { view: 'blogs' };
  }

  // Root-level SEO blog post route: /{post-slug}
  const rootSlug = decodeURIComponent(cleanPath.slice(1).split('/')[0]);
  return { view: 'post', slug: rootSlug };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseLocationToRoute(window.location.pathname, window.location.hash)
  );
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(SAMPLE_BLOG_POSTS);
  const [isSyncingPosts, setIsSyncingPosts] = useState<boolean>(false);

  const [reservationModalOpen, setReservationModalOpen] = useState(false);
  const [selectedOccasion, setSelectedOccasion] = useState<string>('Casual Dining');
  const pendingScrollHashRef = useRef<string | undefined>(route.view === 'home' ? route.sectionHash : undefined);

  // Automatic internal WordPress cache check & silent background revalidation (8h TTL)
  useEffect(() => {
    let active = true;
    const { initialPosts, revalidationPromise } = loadBlogPostsWithRevalidation();

    setBlogPosts(initialPosts);
    if (revalidationPromise) {
      setIsSyncingPosts(true);
      void revalidationPromise
        .then((latest) => {
          if (active) setBlogPosts(latest);
        })
        .finally(() => {
          if (active) setIsSyncingPosts(false);
        });
    }

    return () => {
      active = false;
    };
  }, []);

  // Listen for browser back/forward navigation and hash fallbacks
  useEffect(() => {
    const handleRouteChange = () => {
      const next = parseLocationToRoute(
        window.location.pathname,
        window.location.hash
      );
      if (next.view === 'home' && next.sectionHash) {
        pendingScrollHashRef.current = next.sectionHash;
      }
      setRoute(next);
    };

    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  // Smoothly scroll to section when arriving on home with a section hash
  useEffect(() => {
    if (route.view !== 'home') return;
    const hashToScroll = pendingScrollHashRef.current || route.sectionHash;
    pendingScrollHashRef.current = undefined;

    if (!hashToScroll) return;

    const timer = window.setTimeout(() => {
      if (hashToScroll === '#home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(hashToScroll);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [route]);

  const navigateToHome = useCallback(
    (sectionHash?: string) => {
      const normalizedHash =
        sectionHash && sectionHash.startsWith('#') ? sectionHash : undefined;
      const targetUrl =
        normalizedHash && normalizedHash !== '#home' ? `/${normalizedHash}` : '/';

      if (route.view === 'home') {
        if (window.location.pathname !== '/' || window.location.hash !== (normalizedHash && normalizedHash !== '#home' ? normalizedHash : '')) {
          window.history.pushState({}, '', targetUrl);
        }
        if (!normalizedHash || normalizedHash === '#home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.querySelector(normalizedHash)?.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      pendingScrollHashRef.current = normalizedHash;
      window.history.pushState({}, '', targetUrl);
      setRoute({ view: 'home', sectionHash: normalizedHash });
      if (!normalizedHash || normalizedHash === '#home') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [route.view]
  );

  const navigateToBlog = useCallback(() => {
    if (window.location.pathname !== '/blogs') {
      window.history.pushState({}, '', '/blogs');
    }
    setRoute({ view: 'blogs' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToPost = useCallback((slug: string) => {
    const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
    const targetPath = `/${cleanSlug}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute({ view: 'post', slug: cleanSlug });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenBooking = (occasion?: string) => {
    setSelectedOccasion(occasion || 'Casual Dining');
    setReservationModalOpen(true);
  };

  const handleScrollToMenu = () => {
    navigateToHome('#menu');
  };

  const handleDiscoverStory = () => {
    navigateToHome('#our-story');
  };

  const handleExperienceClick = () => {
    navigateToHome('#experience');
  };

  const activePost = useMemo(() => {
    if (route.view !== 'post') return undefined;
    return blogPosts.find(
      (post) => post.slug.toLowerCase() === route.slug.toLowerCase()
    );
  }, [blogPosts, route]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EF] text-[#241C18] font-sans antialiased selection:bg-[#A44A29]/20 selection:text-[#451A14]">
      {/* Top Header */}
      <Header
        onOpenBooking={handleOpenBooking}
        currentView={route.view}
        onNavigateHome={navigateToHome}
        onNavigateBlog={navigateToBlog}
      />

      <main className="flex-grow">
        {route.view === 'blogs' ? (
          <BlogListingPage
            posts={blogPosts}
            onNavigateHome={navigateToHome}
            onSelectPost={navigateToPost}
            onOpenBooking={handleOpenBooking}
          />
        ) : route.view === 'post' ? (
          <SingleBlogPage
            post={activePost}
            allPosts={blogPosts}
            isLoading={isSyncingPosts && !activePost}
            onBackToBlog={navigateToBlog}
            onNavigateHome={navigateToHome}
            onSelectPost={navigateToPost}
            onOpenBooking={handleOpenBooking}
          />
        ) : (
          <>
            {/* Section 01: Hero with Real Lake View Image */}
            <Hero
              onOpenBooking={() => handleOpenBooking()}
              onScrollToMenu={handleScrollToMenu}
            />

            {/* Section 02: Introduction with Asymmetric Editorial Layout */}
            <Introduction onDiscoverStory={handleDiscoverStory} />

            {/* Section 03: The View (Cinematic lake view photograph) */}
            <TheView onExperienceClick={handleExperienceClick} />

            {/* Section 04: Food (Editorial Menu & Real Dishes) */}
            <FoodSection onOpenBooking={() => handleOpenBooking()} />

            {/* Section 05: Signature Food (Real Food Photography from WordPress) */}
            <SignatureDishes
              onOpenBooking={() => handleOpenBooking()}
              onScrollToMenu={handleScrollToMenu}
            />

            {/* Section 06: Hospitality Experience (3 Real Photography Cards) */}
            <ExperienceSection onOpenBooking={handleOpenBooking} />

            {/* Section 07: About Jalsa (Human, concise story) */}
            <AboutSection />

            {/* Section 08: Gallery (Curated Editorial Masonry Grid + Lightbox) */}
            <GallerySection />

            {/* Section 09: Events (Birthdays, Anniversaries, Gatherings) */}
            <EventsSection onPlanEvent={handleOpenBooking} />

            {/* Section 10: Genuine Customer Reviews */}
            <ReviewsSection />

            {/* Section 11: Location & Operating Hours */}
            <LocationSection />

            {/* Section 12: Final Call to Action with Sunset Image */}
            <FinalCTA
              onOpenBooking={() => handleOpenBooking()}
              onScrollToMenu={handleScrollToMenu}
            />
          </>
        )}
      </main>

      {/* Section 13: Footer */}
      <Footer
        onNavigateHome={navigateToHome}
        onNavigateBlog={navigateToBlog}
      />

      {/* Interactive Reservation Modal */}
      <ReservationModal
        isOpen={reservationModalOpen}
        onClose={() => setReservationModalOpen(false)}
        defaultOccasion={selectedOccasion}
      />
    </div>
  );
}
