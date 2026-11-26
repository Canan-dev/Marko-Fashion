import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import { GLIDE_LOOKBOOK_IMAGE, HERO_LOOKBOOK_SLIDES } from '../data/seedProducts';

interface HeroSectionProps {
  dockTargetRef: React.RefObject<HTMLDivElement | null>;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ dockTargetRef }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const heroCardOriginRef = useRef<HTMLDivElement | null>(null);
  const [glideStyle, setGlideStyle] = useState<{
    dx: number;
    dy: number;
    scale: number;
    rotate: number;
    docked: boolean;
  }>({ dx: 0, dy: 0, scale: 1, rotate: -2, docked: false });

  // 1. Continuous Idle Crossfade every 5 seconds
  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_LOOKBOOK_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, []);

  // 2 & 3. Scroll-driven parallax + Scroll-Glide Lookbook Image docking
  useEffect(() => {
    let rafId = 0;

    const updateOnScroll = () => {
      const y = window.scrollY;
      setScrollY(y);

      const originEl = heroCardOriginRef.current;
      const targetEl = dockTargetRef.current;

      if (originEl && targetEl) {
        const originRect = originEl.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();

        // Origin's natural document top/left (without our current transform)
        // Since originEl is inside hero, we measure relative to its wrapper
        const originCenterX = originRect.left + originRect.width / 2;
        const originCenterY = originRect.top + originRect.height / 2;
        const targetCenterX = targetRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top + targetRect.height / 2;

        // Distance between origin's resting position and target's resting position
        // We compute progress from scrollY = 0 to scrollY = heroHeight * 0.85
        const travelRange = Math.max(window.innerHeight * 0.82, 420);
        const progress = Math.min(Math.max(y / travelRange, 0), 1);
        // Smooth cubic ease-in-out
        const eased =
          progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;

        // Calculate delta from current transformed origin back to resting + target
        const wrapperRect = originEl.parentElement?.getBoundingClientRect();
        if (wrapperRect) {
          const restCenterX = wrapperRect.left + wrapperRect.width / 2;
          const restCenterY = wrapperRect.top + wrapperRect.height / 2;

          const totalDx = targetCenterX - restCenterX;
          const totalDy = targetCenterY - restCenterY;

          const targetScale =
            wrapperRect.width > 0 ? targetRect.width / wrapperRect.width : 1;

          setGlideStyle({
            dx: totalDx * eased,
            dy: totalDy * eased,
            scale: 1 + (targetScale - 1) * eased,
            rotate: -2.5 * (1 - eased),
            docked: progress >= 0.98,
          });
        } else {
          void originCenterX;
          void originCenterY;
        }
      }
    };

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateOnScroll);
    };

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [dockTargetRef]);

  const heroFade = Math.max(0, 1 - scrollY / 520);
  const heroLift = Math.min(scrollY * 0.25, 110);
  const bgParallax = Math.min(scrollY * 0.32, 220);

  const scrollToCollections = () => {
    const el = document.getElementById('collections');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative w-full h-[100dvh] min-h-[640px] overflow-visible bg-[#18181B]"
    >
      {/* Full-bleed 100vw x 100vh Background Slideshow with Ken Burns + Parallax */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 will-change-transform"
          style={{ transform: `translate3d(0, ${bgParallax}px, 0)` }}
        >
          {HERO_LOOKBOOK_SLIDES.map((slide, idx) => (
            <div
              key={slide.url}
              className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${
                idx === activeSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              <img
                src={slide.url}
                alt={slide.caption}
                className="w-full h-full object-cover object-center animate-ken-burns"
              />
            </div>
          ))}
        </div>

        {/* Subtle Dark Gradient Overlay for Crisp Typography */}
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#18181B]/82 via-[#18181B]/48 to-[#18181B]/25" />
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#18181B]/75 via-transparent to-[#18181B]/40" />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-30 max-w-7xl mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-10">
        {/* Left Editorial Headline & CTA */}
        <div
          className="max-w-2xl pt-12 md:pt-0 will-change-transform"
          style={{
            opacity: heroFade,
            transform: `translate3d(0, -${heroLift}px, 0)`,
          }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F5]/12 backdrop-blur-md border border-white/20 text-[#FAF8F5] text-xs font-medium tracking-[0.16em] uppercase mb-6 animate-float-gentle">
            <Sparkles className="w-3.5 h-3.5 text-[#C26D2D]" />
            <span>Kampala Editorial · Casual &amp; Smart-Casual</span>
          </div>

          <h1 className="font-editorial text-5xl sm:text-6xl md:text-7xl lg:text-[82px] font-semibold text-[#FAF8F5] leading-[0.98] tracking-tight">
            Effortless Fits.
            <span className="block italic font-medium text-[#F2EFE9]/90 mt-1">
              Every Day.
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[#F2EFE9]/85 max-w-lg leading-relaxed">
            Waffle knit polos, relaxed linen shirts, tailored chinos, and heritage denim crafted for breathable comfort and clean everyday style across Uganda.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToCollections}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#B45309] hover:bg-[#C26D2D] text-[#FAF8F5] text-sm font-semibold uppercase tracking-wider shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#tops"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('tops')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 text-[#FAF8F5] text-sm font-semibold uppercase tracking-wider backdrop-blur-sm transition-all"
            >
              <span>Explore Lookbook</span>
            </a>
          </div>

          {/* Slide Indicators */}
          <div className="mt-10 flex items-center gap-2.5">
            {HERO_LOOKBOOK_SLIDES.map((slide, idx) => (
              <button
                key={slide.url}
                type="button"
                aria-label={`View lookbook slide ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-1 rounded-full transition-all duration-500 cursor-pointer ${
                  idx === activeSlide
                    ? 'w-10 bg-[#C26D2D]'
                    : 'w-4 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 3. Scroll-Glide Lookbook Showcase Card (travels down & docks into Featured Collections) */}
        <div className="hidden lg:flex items-center justify-center relative w-[270px] xl:w-[300px] aspect-[3/4] shrink-0">
          <div
            ref={heroCardOriginRef}
            style={{
              transform: `translate3d(${glideStyle.dx}px, ${glideStyle.dy}px, 0) scale(${glideStyle.scale}) rotate(${glideStyle.rotate}deg)`,
              opacity: glideStyle.docked ? 0 : 1,
            }}
            className="w-full h-full rounded-2xl overflow-hidden border border-white/30 shadow-[0_24px_60px_rgba(0,0,0,0.45)] bg-[#F2EFE9] will-change-transform pointer-events-none"
          >
            <img
              src={GLIDE_LOOKBOOK_IMAGE}
              alt="Marko Fashion Featured Editorial Look"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#18181B]/85 via-[#18181B]/40 to-transparent text-[#FAF8F5]">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#F2EFE9]/80">
                Look 01 · Featured
              </p>
              <p className="font-editorial text-lg font-semibold">
                Signature Atelier Edit
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Gentle Animated Scroll Indicator */}
      <button
        type="button"
        onClick={scrollToCollections}
        aria-label="Scroll to collections"
        style={{ opacity: heroFade }}
        className="absolute bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 text-[#FAF8F5]/85 hover:text-[#FAF8F5] transition-colors cursor-pointer animate-scroll-pulse"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
          Scroll
        </span>
        <ArrowDown className="w-4 h-4" />
      </button>
    </section>
  );
};
