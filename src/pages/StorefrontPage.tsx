import React, { useRef } from 'react';
import { BestSellersSection } from '../components/BestSellersSection';
import { BrandStory } from '../components/BrandStory';
import { FeaturedCollections } from '../components/FeaturedCollections';
import { Footer } from '../components/Footer';
import { HeroSection } from '../components/HeroSection';
import { Navbar } from '../components/Navbar';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { ShoppingBagDrawer } from '../components/ShoppingBagDrawer';

export const StorefrontPage: React.FC = () => {
  const dockTargetRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#18181B]">
      <Navbar />
      <main>
        <HeroSection dockTargetRef={dockTargetRef} />
        <FeaturedCollections dockTargetRef={dockTargetRef} />
        <BestSellersSection />
        <BrandStory />
      </main>
      <Footer />
      <ProductDetailModal />
      <ShoppingBagDrawer />
    </div>
  );
};
