import React from 'react';
import { MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { BRAND_STORY_IMAGE } from '../data/seedProducts';
import { useReveal } from '../hooks/useReveal';
import { WHATSAPP_CHAT_URL } from '../utils/format';

export const BrandStory: React.FC = () => {
  const { ref, isVisible } = useReveal<HTMLDivElement>();

  return (
    <section
      id="story"
      className="bg-[#F2EFE9] border-t border-[#E5E0D8] py-16 md:py-24"
    >
      <div
        ref={ref}
        className={`reveal-up ${isVisible ? 'is-visible' : ''} max-w-7xl mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center`}
      >
        {/* Editorial Image */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-[#E5E0D8] shadow-[0_20px_50px_rgba(24,24,27,0.08)]">
            <img
              src={BRAND_STORY_IMAGE}
              alt="Marko Fashion Craftsmanship & Tailoring"
              loading="lazy"
              className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>

        {/* Story Content */}
        <div className="lg:col-span-7 space-y-6">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B45309]">
            Our Story
          </span>
          <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#18181B] leading-[1.06]">
            Built on Craft, Fit &amp; Effortless Everyday Style.
          </h2>
          <p className="text-[#57534E] text-base sm:text-lg leading-relaxed">
            Marko Fashion was founded with a simple standard: everyday essentials should feel well-cut, breathe naturally in warm climates, and carry quiet confidence from casual weekdays to weekend plans.
          </p>
          <p className="text-[#57534E] text-base leading-relaxed">
            Every piece in our boutique is hand-inspected for fabric weight, clean stitching, and timeless colorways. Ordering is personal and direct—add your selections to your bag and confirm directly with our Kampala stylists on WhatsApp.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8]">
              <Sparkles className="w-5 h-5 text-[#B45309] mb-2" />
              <h3 className="text-sm font-semibold text-[#18181B]">Curated Fabrics</h3>
              <p className="text-xs text-[#57534E] mt-1">
                Breathable cotton-linen, waffle knits &amp; heritage denim.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8]">
              <Truck className="w-5 h-5 text-[#B45309] mb-2" />
              <h3 className="text-sm font-semibold text-[#18181B]">Fast Delivery</h3>
              <p className="text-xs text-[#57534E] mt-1">
                Same-day dispatch across Kampala &amp; nationwide courier.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8]">
              <ShieldCheck className="w-5 h-5 text-[#B45309] mb-2" />
              <h3 className="text-sm font-semibold text-[#18181B]">Direct Styling</h3>
              <p className="text-xs text-[#57534E] mt-1">
                Instant sizing advice via WhatsApp before dispatch.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <a
              href={WHATSAPP_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-[#FAF8F5] text-sm font-semibold tracking-wide shadow-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat with a Stylist on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
