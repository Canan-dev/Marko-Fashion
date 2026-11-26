import React from 'react';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { WHATSAPP_CHAT_URL, WHATSAPP_DISPLAY } from '../utils/format';

export const Footer: React.FC = () => {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#18181B] text-[#FAF8F5] pt-16 pb-28 md:pb-12 border-t border-[#E5E0D8]/15">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/logo.jpg"
                alt="Marko Fashion Logo"
                className="h-14 w-auto rounded-xl object-contain border border-[#C26D2D]/35"
              />
              <h2 className="font-editorial text-3xl font-semibold tracking-[0.06em] uppercase">
                Marko Fashion
              </h2>
            </div>
            <p className="text-sm text-[#F2EFE9]/75 max-w-sm leading-relaxed">
              Modern casual and smart-casual clothing boutique in Kampala. Waffle knit polos, relaxed shirts, tailored chinos, heritage denim, and everyday essentials.
            </p>
            <a
              href={WHATSAPP_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-[#FAF8F5] text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp {WHATSAPP_DISPLAY}</span>
            </a>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D2D]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F2EFE9]/80">
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('home')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('tops')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Shirts &amp; Tops
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('bottoms')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Denim &amp; Trousers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollTo('story')}
                  className="hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Our Story
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D2D]">
              Boutique &amp; Orders
            </h3>
            <ul className="space-y-3 text-sm text-[#F2EFE9]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C26D2D] shrink-0 mt-0.5" />
                <span>Kampala, Uganda · Nationwide Delivery</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C26D2D] shrink-0" />
                <a
                  href={WHATSAPP_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  {WHATSAPP_DISPLAY}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F2EFE9]/55">
          <p>© {new Date().getFullYear()} Marko Fashion. All rights reserved.</p>
          <p>Prices displayed in Ugandan Shillings (UGX)</p>
        </div>
      </div>
    </footer>
  );
};
