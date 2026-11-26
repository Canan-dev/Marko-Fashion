import React from 'react';
import { ArrowRight } from 'lucide-react';
import { GLIDE_LOOKBOOK_IMAGE } from '../data/seedProducts';
import { useStore } from '../context/StoreContext';
import { useReveal } from '../hooks/useReveal';
import { ProductCard } from './ProductCard';

interface FeaturedCollectionsProps {
  dockTargetRef: React.RefObject<HTMLDivElement | null>;
}

export const FeaturedCollections: React.FC<FeaturedCollectionsProps> = ({
  dockTargetRef,
}) => {
  const { products } = useStore();
  const spotlightReveal = useReveal<HTMLDivElement>();
  const topsReveal = useReveal<HTMLDivElement>();
  const bottomsReveal = useReveal<HTMLDivElement>();

  const topsProducts = products.filter((p) => p.category === 'Shirts & Tops');
  const bottomsProducts = products.filter((p) => p.category === 'Denim & Trousers');

  return (
    <div id="collections" className="bg-[#FAF8F5] relative z-10">
      {/* Editorial Lookbook Spotlight (Where Hero Scroll-Glide Image Docks) */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-24 border-b border-[#E5E0D8]">
        <div
          ref={spotlightReveal.ref}
          className={`reveal-up ${spotlightReveal.isVisible ? 'is-visible' : ''} grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center`}
        >
          {/* Left Editorial Narrative */}
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#B45309]">
              Seasonal Lookbook · 2026
            </span>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-semibold text-[#18181B] leading-[1.04]">
              Designed for Clean Silhouettes &amp; Everyday Ease.
            </h2>
            <p className="text-[#57534E] text-base sm:text-lg leading-relaxed max-w-xl">
              From breathable waffle knit polos, relaxed linen button-downs, and utility overshirts to pleated chinos and washed heritage denim, every Marko Fashion piece is selected for lasting comfort and effortless daily style.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 max-w-lg">
              <a
                href="#tops"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('tops')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group p-4 rounded-2xl bg-[#F2EFE9] border border-[#E5E0D8] hover:border-[#B45309] transition-all"
              >
                <p className="text-xs uppercase tracking-widest text-[#57534E]">
                  Collection 01
                </p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-editorial text-2xl font-semibold text-[#18181B]">
                    Shirts &amp; Tops
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#B45309] group-hover:translate-x-1 transition-transform" />
                </div>
              </a>

              <a
                href="#bottoms"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('bottoms')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group p-4 rounded-2xl bg-[#F2EFE9] border border-[#E5E0D8] hover:border-[#B45309] transition-all"
              >
                <p className="text-xs uppercase tracking-widest text-[#57534E]">
                  Collection 02
                </p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-editorial text-2xl font-semibold text-[#18181B]">
                    Denim &amp; Trousers
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#B45309] group-hover:translate-x-1 transition-transform" />
                </div>
              </a>
            </div>
          </div>

          {/* Right Lookbook Spotlight Frame (Docking Target) */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[420px]">
              <div className="absolute -inset-3 rounded-3xl bg-[#F2EFE9] border border-[#E5E0D8] -z-10" />
              <div
                ref={dockTargetRef}
                className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-[#E5E0D8] bg-[#F2EFE9] shadow-[0_20px_50px_rgba(24,24,27,0.1)]"
              >
                <img
                  src={GLIDE_LOOKBOOK_IMAGE}
                  alt="Marko Fashion Signature Casual Edit"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#18181B]/85 via-[#18181B]/35 to-transparent text-[#FAF8F5]">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#F2EFE9]/80">
                    Everyday Spotlight
                  </p>
                  <p className="font-editorial text-2xl font-semibold">
                    The Casual Edit — Kampala
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shirts & Tops Collection */}
      <section id="tops" className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-24">
        <div
          ref={topsReveal.ref}
          className={`reveal-up ${topsReveal.isVisible ? 'is-visible' : ''} flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10`}
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B45309]">
              Polos, Shirts &amp; Layers
            </span>
            <h2 className="mt-1 font-editorial text-4xl sm:text-5xl font-semibold text-[#18181B]">
              Shirts &amp; Tops
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#57534E] max-w-md">
            Waffle knit polos, relaxed cotton-linen button-downs, utility overshirts, and collared fleece sets built for everyday wear.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topsProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      </section>

      {/* Denim & Trousers Collection */}
      <section
        id="bottoms"
        className="bg-[#F2EFE9]/70 border-y border-[#E5E0D8] py-16 md:py-24"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div
            ref={bottomsReveal.ref}
            className={`reveal-up ${bottomsReveal.isVisible ? 'is-visible' : ''} flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10`}
          >
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B45309]">
                Chinos, Jeans &amp; Joggers
              </span>
              <h2 className="mt-1 font-editorial text-4xl sm:text-5xl font-semibold text-[#18181B]">
                Denim &amp; Trousers
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#57534E] max-w-md">
              Tailored pleated chinos, heritage-wash straight denim, and heavyweight fleece joggers cut for a clean, comfortable fit.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bottomsProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
