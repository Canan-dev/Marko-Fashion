import React, { useEffect, useState } from 'react';
import { Home, ShoppingBag, Shirt, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Navbar: React.FC = () => {
  const { totalItems, setIsBagOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Desktop & Tablet Top Sticky Navigation Bar (>= 768px) */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF8F5]/92 backdrop-blur-md border-b border-[#E5E0D8] text-[#18181B] shadow-xs'
            : 'bg-gradient-to-b from-[#18181B]/65 via-[#18181B]/25 to-transparent text-[#FAF8F5]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 md:h-20 flex items-center justify-between md:justify-between">
          {/* Mobile (<768px): Minimal top bar for logo only */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="mx-auto md:mx-0 flex items-center gap-2.5 group"
            aria-label="Marko Fashion Home"
          >
            <img
              src="/images/logo.jpg"
              alt="Marko Fashion Logo"
              className="h-9 md:h-11 w-auto rounded-lg object-contain border border-[#C26D2D]/30 shadow-xs"
            />
            <span className="font-editorial text-xl md:text-[26px] font-semibold tracking-[0.06em] uppercase">
              Marko Fashion
            </span>
          </a>

          {/* Desktop & Tablet Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide"
          >
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="hover:text-[#C26D2D] transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('tops')}
              className="hover:text-[#C26D2D] transition-colors cursor-pointer"
            >
              Shirts &amp; Tops
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('bottoms')}
              className="hover:text-[#C26D2D] transition-colors cursor-pointer"
            >
              Denim &amp; Trousers
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('story')}
              className="hover:text-[#C26D2D] transition-colors cursor-pointer"
            >
              Story
            </button>
          </nav>

          {/* Desktop & Tablet Shopping Bag */}
          <div className="hidden md:flex items-center">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label={`Open shopping bag with ${totalItems} items`}
              className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full border transition-all cursor-pointer ${
                scrolled
                  ? 'border-[#E5E0D8] bg-[#F2EFE9] hover:border-[#B45309] text-[#18181B]'
                  : 'border-white/30 bg-white/10 hover:bg-white/20 text-[#FAF8F5] backdrop-blur-sm'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Bag</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold bg-[#B45309] text-[#FAF8F5]">
                {totalItems}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Navigation Dock (< 768px) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        style={{
          bottom: '16px',
          left: '16px',
          right: '16px',
          borderRadius: '9999px',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
        className="md:hidden fixed z-40 bg-[#FAF8F5]/90 border border-[#E5E0D8] shadow-[0_12px_32px_rgba(24,24,27,0.14)] px-3 py-2 flex items-center justify-around"
      >
        <button
          type="button"
          onClick={() => scrollToSection('home')}
          className="flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[#18181B] hover:text-[#B45309] transition-colors cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span className="text-[11px] font-semibold tracking-wide">Home</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection('tops')}
          className="flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[#18181B] hover:text-[#B45309] transition-colors cursor-pointer"
        >
          <Shirt className="w-4 h-4" />
          <span className="text-[11px] font-semibold tracking-wide">Tops</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection('bottoms')}
          className="flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[#18181B] hover:text-[#B45309] transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span className="text-[11px] font-semibold tracking-wide">Denim</span>
        </button>

        <button
          type="button"
          onClick={() => setIsBagOpen(true)}
          aria-label={`Open shopping bag with ${totalItems} items`}
          className="relative flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[#18181B] hover:text-[#B45309] transition-colors cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-4 h-4" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B45309] text-[#FAF8F5] text-[10px] font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </div>
          <span className="text-[11px] font-semibold tracking-wide">
            Bag {totalItems > 0 ? `(${totalItems})` : ''}
          </span>
        </button>
      </nav>
    </>
  );
};
