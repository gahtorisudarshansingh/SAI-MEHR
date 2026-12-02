import { useCallback, useEffect, useState } from 'react';
import { CartProvider } from './context/CartContext';
import type { Category, Product } from './data/products';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { LookbookSection } from './components/LookbookSection';
import { FestiveBand } from './components/FestiveBand';
import { Story } from './components/Story';
import { ReviewsSection } from './components/ReviewsSection';
import { Visit } from './components/Visit';
import { Footer } from './components/Footer';
import { QuickView } from './components/QuickView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { GalleryLightbox } from './components/GalleryLightbox';
import { ChatWidget } from './components/ChatWidget';
import { GlobalChrome } from './components/GlobalChrome';

export default function App() {
  // Architectural Daylight Gallery by default, with optional Evening obsidian ambiance
  const [theme, setTheme] = useState<'day' | 'night'>('day');

  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Sync data-theme on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Pause subtle animations when tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      document.documentElement.classList.toggle('tab-hidden', document.hidden);
    };
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'day' ? 'night' : 'day'));
  }, []);

  const scrollToSection = useCallback((selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectCategoryAndScroll = useCallback(
    (category: Category) => {
      setMaxPrice(null);
      setSelectedCategory(category);
      scrollToSection('#shop');
    },
    [scrollToSection]
  );

  const handleFilterUnder2000 = useCallback(() => {
    setSelectedCategory('All');
    setMaxPrice(2000);
  }, []);

  return (
    <CartProvider>
      <div className="relative min-h-screen bg-[var(--surface-bg)] text-[var(--surface-text)] transition-colors duration-500">
        {/* Luxury Maison Fixed Navigation */}
        <Navbar theme={theme} />

        <main>
          {/* Full-Bleed Architectural Film Hero */}
          <Hero
            onExploreCollection={() => scrollToSection('#shop')}
            onExploreLookbook={() => scrollToSection('#lookbook')}
          />

          {/* Curated Product Catalogue */}
          <ProductGrid
            theme={theme}
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              setMaxPrice(null);
            }}
            maxPrice={maxPrice}
            onClearMaxPrice={() => setMaxPrice(null)}
            onQuickView={setQuickViewProduct}
          />

          {/* Editorial Shop-the-Room Lookbook & Material Pillars */}
          <LookbookSection
            theme={theme}
            onSelectCategoryAndScroll={handleSelectCategoryAndScroll}
            onQuickView={setQuickViewProduct}
            onOpenLightbox={setLightboxIndex}
          />

          {/* Ceremonial Festive Capsule */}
          <FestiveBand onShopFestive={handleSelectCategoryAndScroll} />

          {/* The Atelier Story */}
          <Story onOpenLightbox={setLightboxIndex} />

          {/* Dedicated Google & Verified Client Reviews Section */}
          <ReviewsSection theme={theme} />

          {/* Visit the Ludhiana Boutique */}
          <Visit
            onOpenLightbox={setLightboxIndex}
            onOpenConcierge={() => setConciergeOpen(true)}
          />
        </main>

        {/* Architectural Footer */}
        <Footer />

        {/* Quick-View Product Dialog */}
        <QuickView
          product={quickViewProduct}
          theme={theme}
          onClose={() => setQuickViewProduct(null)}
        />

        {/* Slide-Over Shopping Bag Drawer */}
        <CartDrawer
          theme={theme}
          onProceedToCheckout={() => setCheckoutOpen(true)}
        />

        {/* Delivery Address & Online Payment Checkout Modal (Razorpay & UPI) */}
        <CheckoutModal
          isOpen={checkoutOpen}
          theme={theme}
          onClose={() => setCheckoutOpen(false)}
        />

        {/* Full-Resolution Boutique Gallery Lightbox */}
        <GalleryLightbox
          activeIndex={lightboxIndex}
          onChangeIndex={setLightboxIndex}
        />

        {/* Quiet Private Concierge Drawer */}
        <ChatWidget
          theme={theme}
          isOpen={conciergeOpen}
          onToggleOpen={setConciergeOpen}
          onFilterCategory={(cat) => {
            setMaxPrice(null);
            setSelectedCategory(cat);
          }}
          onFilterUnder2000={handleFilterUnder2000}
        />

        {/* Minimal Scroll Progress Line & Daylight/Evening Toggle */}
        <GlobalChrome theme={theme} onToggleTheme={handleToggleTheme} />
      </div>
    </CartProvider>
  );
}
