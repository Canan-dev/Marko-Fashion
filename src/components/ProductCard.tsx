import React from 'react';
import { useStore } from '../context/StoreContext';
import { useReveal } from '../hooks/useReveal';
import type { Product } from '../types';
import { formatUGX } from '../utils/format';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { openProduct } = useStore();
  const { ref, isVisible } = useReveal<HTMLButtonElement>();

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => openProduct(product)}
      style={{ transitionDelay: `${Math.min(index * 70, 350)}ms` }}
      className={`reveal-up ${isVisible ? 'is-visible' : ''} group text-left w-full bg-[#F2EFE9] rounded-2xl border border-[#E5E0D8] overflow-hidden flex flex-col transition-all duration-300 hover:border-[#B45309]/50 hover:shadow-[0_14px_34px_rgba(24,24,27,0.08)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]`}
    >
      {/* Full-bleed top edge product photo with zero top padding or borders */}
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#E5E0D8]">
        <img
          src={product.image_url}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-widest bg-[#FAF8F5]/90 text-[#18181B] backdrop-blur-xs border border-[#E5E0D8]">
          {product.category}
        </span>
      </div>

      {/* Product Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3 w-full">
        <div>
          <h3 className="font-editorial text-xl sm:text-[22px] font-semibold text-[#18181B] leading-snug line-clamp-2 group-hover:text-[#B45309] transition-colors">
            {product.title}
          </h3>

          {/* Size Tags */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {product.sizes.slice(0, 4).map((size) => (
              <span
                key={size}
                className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#FAF8F5] text-[#57534E] border border-[#E5E0D8]"
              >
                {size}
              </span>
            ))}
            {product.sizes.length > 4 && (
              <span className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#FAF8F5] text-[#57534E] border border-[#E5E0D8]">
                +{product.sizes.length - 4}
              </span>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-[#E5E0D8] flex items-center justify-between">
          <span className="text-base sm:text-lg font-bold text-[#18181B] tracking-tight">
            {formatUGX(product.price)}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#B45309] group-hover:translate-x-0.5 transition-transform">
            View →
          </span>
        </div>
      </div>
    </button>
  );
};
