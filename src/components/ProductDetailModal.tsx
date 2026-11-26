import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Maximize2, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppSingleOrderUrl, formatUGX } from '../utils/format';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProduct,
    closeProduct,
    openProduct,
    products,
    addToBag,
    totalItems,
    setIsBagOpen,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [isImageFullscreen, setIsImageFullscreen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedProduct) {
      setSelectedSize(selectedProduct.sizes[0] ?? 'M');
      setAddedFeedback(false);
      setIsImageFullscreen(false);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedProduct]);

  // Lock body scroll when full-screen product detail is open
  useEffect(() => {
    if (!selectedProduct) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isImageFullscreen) {
          setIsImageFullscreen(false);
        } else {
          closeProduct();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProduct, isImageFullscreen, closeProduct]);

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    const sameCategory = products.filter(
      (p) => p.id !== selectedProduct.id && p.category === selectedProduct.category
    );
    const others = products.filter(
      (p) => p.id !== selectedProduct.id && p.category !== selectedProduct.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, selectedProduct]);

  if (!selectedProduct) return null;

  const activeSize = selectedSize || selectedProduct.sizes[0] || 'M';

  const handleAddToBag = () => {
    addToBag(selectedProduct, activeSize, 1);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div
      ref={scrollContainerRef}
      role="dialog"
      aria-modal="true"
      aria-label={selectedProduct.title}
      className="fixed inset-0 z-50 bg-[#FAF8F5] overflow-y-auto"
    >
      {/* Top Sticky Detail Bar */}
      <div className="sticky top-0 z-20 bg-[#FAF8F5]/92 backdrop-blur-md border-b border-[#E5E0D8]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={closeProduct}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] hover:text-[#B45309] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Boutique</span>
          </button>

          <span className="font-editorial text-xl font-semibold tracking-[0.06em] uppercase hidden sm:inline">
            Marko Fashion
          </span>

          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F2EFE9] border border-[#E5E0D8] hover:border-[#B45309] text-[#18181B] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Bag</span>
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#B45309] text-[#FAF8F5] text-[11px] font-bold inline-flex items-center justify-center">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Main Product Showcase */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-8 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* High-Resolution Image (click for full screen) */}
          <div className="lg:col-span-6">
            <button
              type="button"
              onClick={() => setIsImageFullscreen(true)}
              aria-label={`View ${selectedProduct.title} in full screen`}
              className="group relative block aspect-[3/4] w-full rounded-2xl overflow-hidden bg-[#F2EFE9] border border-[#E5E0D8] shadow-[0_18px_45px_rgba(24,24,27,0.08)] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]"
            >
              <img
                src={selectedProduct.image_url}
                alt={selectedProduct.title}
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B]/75 backdrop-blur-sm text-[#FAF8F5] text-xs font-medium tracking-wide opacity-90 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full Screen</span>
              </span>
            </button>
          </div>

          {/* Product Information & Actions */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-3">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-[0.18em] bg-[#F2EFE9] text-[#B45309] border border-[#E5E0D8]">
                {selectedProduct.category} Collection
              </span>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#18181B] leading-[1.06]">
                {selectedProduct.title}
              </h1>
              <p className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight pt-1">
                {formatUGX(selectedProduct.price)}
              </p>
            </div>

            <div className="h-px bg-[#E5E0D8]" />

            <p className="text-[#57534E] text-base leading-relaxed">
              {selectedProduct.description}
            </p>

            {/* Interactive Size Selector */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#18181B]">
                  Select Size
                </span>
                <span className="text-xs text-[#57534E]">
                  Selected: <strong className="text-[#18181B]">{activeSize}</strong>
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {selectedProduct.sizes.map((size) => {
                  const isActive = size === activeSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[54px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-[#B45309] text-[#FAF8F5] border-[#B45309] shadow-sm'
                          : 'bg-[#F2EFE9] text-[#18181B] border-[#E5E0D8] hover:border-[#B45309]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 space-y-3">
              <button
                type="button"
                onClick={handleAddToBag}
                className="w-full py-4 px-6 rounded-full bg-[#B45309] hover:bg-[#C26D2D] text-[#FAF8F5] text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Shopping Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag — {formatUGX(selectedProduct.price)}</span>
                  </>
                )}
              </button>

              <a
                href={buildWhatsAppSingleOrderUrl(selectedProduct, activeSize, 1)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-6 rounded-full bg-[#15803D] hover:bg-[#166534] text-[#FAF8F5] text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-sm transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Quick Order via WhatsApp</span>
              </a>
            </div>

            <div className="p-4 rounded-xl bg-[#F2EFE9] border border-[#E5E0D8] text-xs text-[#57534E] leading-relaxed">
              Need help with sizing or Kampala same-day delivery? Tap{' '}
              <strong className="text-[#18181B]">Quick Order via WhatsApp</strong>{' '}
              to chat directly with our stylists.
            </div>
          </div>
        </div>

        {/* You May Also Like Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 md:mt-24 pt-12 border-t border-[#E5E0D8]">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B45309]">
                  Curated For You
                </span>
                <h2 className="mt-1 font-editorial text-3xl sm:text-4xl font-semibold text-[#18181B]">
                  You May Also Like
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => openProduct(rel)}
                  className="group text-left bg-[#F2EFE9] rounded-2xl border border-[#E5E0D8] overflow-hidden flex flex-col hover:border-[#B45309]/50 transition-all cursor-pointer"
                >
                  <div className="w-full aspect-[3/4] overflow-hidden bg-[#E5E0D8]">
                    <img
                      src={rel.image_url}
                      alt={rel.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 w-full">
                    <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#18181B] line-clamp-2 group-hover:text-[#B45309] transition-colors">
                      {rel.title}
                    </h3>
                    <p className="text-sm sm:text-base font-bold text-[#18181B]">
                      {formatUGX(rel.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Image Lightbox */}
      {isImageFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProduct.title} full screen image`}
          onClick={() => setIsImageFullscreen(false)}
          className="fixed inset-0 z-[60] bg-[#18181B]/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setIsImageFullscreen(false)}
            aria-label="Close full screen image"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-[#FAF8F5] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <img
            src={selectedProduct.image_url}
            alt={selectedProduct.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] max-w-[94vw] w-auto h-auto object-contain rounded-xl shadow-2xl cursor-default"
          />
        </div>
      )}
    </div>
  );
};
