import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useReveal } from '../hooks/useReveal';
import { ProductCard } from './ProductCard';

export const BestSellersSection: React.FC = () => {
  const { products } = useStore();
  const [filter, setFilter] = useState<'All' | 'Shirts & Tops' | 'Denim & Trousers'>('All');
  const { ref, isVisible } = useReveal<HTMLDivElement>();

  const filtered =
    filter === 'All'
      ? products.slice(0, 6)
      : products.filter((p) => p.category === filter).slice(0, 6);

  return (
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-24">
      <div
        ref={ref}
        className={`reveal-up ${isVisible ? 'is-visible' : ''} flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10`}
      >
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B45309]">
            Most Requested
          </span>
          <h2 className="mt-1 font-editorial text-4xl sm:text-5xl font-semibold text-[#18181B]">
            Best Sellers
          </h2>
        </div>

        {/* Category Filter Pills */}
        <div className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-full bg-[#F2EFE9] border border-[#E5E0D8] self-start md:self-auto">
          {(['All', 'Shirts & Tops', 'Denim & Trousers'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                filter === tab
                  ? 'bg-[#B45309] text-[#FAF8F5] shadow-xs'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {filtered.map((product, idx) => (
          <ProductCard key={`${filter}-${product.id}`} product={product} index={idx} />
        ))}
      </div>
    </section>
  );
};
