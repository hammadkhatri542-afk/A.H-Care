import React, { useState } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CategorySection } from './components/CategorySection';
import { ShopSection } from './components/ShopSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProductQuickView } from './components/ProductQuickView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { LookbookModal } from './components/LookbookModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { DeliveryPage } from './components/DeliveryPage';
import { AdminPortal } from './components/AdminPortal';
import { StoreOfflinePage } from './components/StoreOfflinePage';
import { FloatingCartBar } from './components/FloatingCartBar';
import { WhatsAppSupport } from './components/WhatsAppSupport';
import { Product } from './types';
import { Check, Lock, Eye, EyeOff, AlertCircle, X } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const {
    products,
    selectedProductForQuickView,
    setSelectedProductForQuickView,
    notification,
    viewMode,
    activeProduct,
    navigateToProduct,
    navigateToShop,
    navigateToAdmin,
    navigateToDelivery,
    isStoreOnline,
  } = useCart();

  const [activeSection, setActiveSection] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLookbookOpen, setIsLookbookOpen] = useState(false);

  // Admin secret search trigger (#//admin) password prompt state
  const [isAdminPromptOpen, setIsAdminPromptOpen] = useState(false);
  const [adminPromptPassword, setAdminPromptPassword] = useState('');
  const [showAdminPromptPassword, setShowAdminPromptPassword] = useState(false);
  const [adminPromptError, setAdminPromptError] = useState<string | null>(null);

  const handleSearchQueryChange = (query: string, source: 'navbar' | 'shop' = 'shop') => {
    if (query.trim().toLowerCase() === '#//admin') {
      setSearchQuery('');
      setAdminPromptPassword('');
      setShowAdminPromptPassword(false);
      setAdminPromptError(null);
      setIsAdminPromptOpen(true);
      return;
    }

    setSearchQuery(query);
    if (source === 'navbar' && query.trim() && !query.trim().startsWith('#')) {
      handleNavigation('shop');
    }
  };

  const handleAdminPromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminPromptError(null);

    if (adminPromptPassword === 'a.h-care.com') {
      try {
        sessionStorage.setItem('ah_admin_auth', 'true');
      } catch {
        // ignore storage errors
      }
      setIsAdminPromptOpen(false);
      setAdminPromptPassword('');
      setShowAdminPromptPassword(false);
      navigateToAdmin();
    } else {
      setAdminPromptError('Invalid password. Please try again.');
    }
  };

  const handleNavigation = (sectionId: string) => {
    if (sectionId === 'admin') {
      navigateToAdmin();
      return;
    }

    if (sectionId === 'delivery') {
      setActiveSection('delivery');
      navigateToDelivery();
      return;
    }

    setActiveSection(sectionId);
    if (viewMode === 'product-details' || viewMode === 'admin' || viewMode === 'delivery') {
      navigateToShop();
    }

    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    handleNavigation('shop');
  };

  const handleSelectProductFromLookbook = (productId: string) => {
    navigateToProduct(productId);
  };

  // If in dedicated Admin Portal view
  if (viewMode === 'admin') {
    return (
      <div className="min-h-screen bg-white text-[#131416] flex flex-col font-clean selection:bg-[#B8935C]/20 selection:text-[#131416]">
        {/* Toast Notification */}
        {notification && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#131416] text-[#F9F8F5] px-4 py-3 shadow-xl border border-[#B8935C]/40 flex items-center gap-3 animate-fadeIn text-xs font-clean">
            <div className="w-5 h-5 rounded-full bg-[#B8935C]/20 text-[#B8935C] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{notification}</span>
          </div>
        )}
        <AdminPortal />
      </div>
    );
  }

  // If store is turned OFF by admin, render the boutique offline / maintenance page
  if (!isStoreOnline) {
    return (
      <div className="min-h-screen bg-[#131416] text-[#F9F8F5] flex flex-col font-clean selection:bg-[#B8935C]/20 selection:text-[#F9F8F5]">
        {/* Toast Notification */}
        {notification && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#131416] text-[#F9F8F5] px-4 py-3 shadow-xl border border-[#B8935C]/40 flex items-center gap-3 animate-fadeIn text-xs font-clean">
            <div className="w-5 h-5 rounded-full bg-[#B8935C]/20 text-[#B8935C] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{notification}</span>
          </div>
        )}
        <StoreOfflinePage />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#131416] flex flex-col font-clean selection:bg-[#B8935C]/20 selection:text-[#131416]">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#131416] text-[#F9F8F5] px-4 py-3 shadow-xl border border-[#B8935C]/40 flex items-center gap-3 animate-fadeIn text-xs font-clean">
          <div className="w-5 h-5 rounded-full bg-[#B8935C]/20 text-[#B8935C] flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span>{notification}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigation}
        searchQuery={searchQuery}
        setSearchQuery={(query) => handleSearchQueryChange(query, 'navbar')}
      />

      <main className="flex-1 bg-white">
        {viewMode === 'delivery' ? (
          /* Dedicated Public Delivery & Shipping Page */
          <DeliveryPage onBackToShop={navigateToShop} />
        ) : viewMode === 'product-details' && activeProduct ? (
          /* Dedicated Product Details Page */
          <ProductDetailsPage
            product={activeProduct}
            onBackToShop={navigateToShop}
          />
        ) : (
          /* Full Atelier Homepage & Shop View */
          <>
            {/* Homepage Hero Section */}
            <Hero
              onShopClick={() => handleNavigation('shop')}
              onExploreLookbook={() => setIsLookbookOpen(true)}
            />

            {/* Categories Section */}
            <CategorySection onSelectCategory={handleCategorySelect} />

            {/* Complete Shop Section */}
            <ShopSection
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onOpenQuickView={(product: Product) => setSelectedProductForQuickView(product)}
              searchQuery={searchQuery}
              setSearchQuery={(query) => handleSearchQueryChange(query, 'shop')}
            />

            {/* Atelier Heritage & Craftsmanship Section */}
            <AboutSection />

            {/* Appointments & Contact Section */}
            <ContactSection />
          </>
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigation} />

      {/* Floating Cart Pill (Sticky when scrolled with items) */}
      <FloatingCartBar />

      {/* Floating WhatsApp Customer Care */}
      <WhatsAppSupport />

      {/* Modals and Drawers */}
      <ProductQuickView
        product={selectedProductForQuickView}
        onClose={() => setSelectedProductForQuickView(null)}
      />

      <CartDrawer />

      <CheckoutModal />

      <SizeGuideModal />

      <LookbookModal
        isOpen={isLookbookOpen}
        onClose={() => setIsLookbookOpen(false)}
        onSelectProduct={handleSelectProductFromLookbook}
      />

      {/* Admin Access Password Verification Modal (Triggered via #//admin in search) */}
      {isAdminPromptOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn font-clean"
          onClick={() => setIsAdminPromptOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#E7E3D8] rounded-2xl shadow-2xl p-7 sm:p-8 text-left space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsAdminPromptOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[#131416]/50 hover:text-[#131416] rounded-full hover:bg-black/5 cursor-pointer transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-11 h-11 bg-[#131416] text-[#F9F8F5] flex items-center justify-center mx-auto rounded-xl">
                <Lock className="w-5 h-5 text-[#B8935C]" />
              </div>
              <h3 className="font-editorial text-2xl text-[#131416] font-normal">
                Admin Access Verification
              </h3>
              <p className="text-xs text-[#131416]/60">
                Enter the security password to open <em className="italic font-medium">A.H Care</em> Admin Panel.
              </p>
            </div>

            {adminPromptError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{adminPromptError}</span>
              </div>
            )}

            <form onSubmit={handleAdminPromptSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1.5">
                  Admin Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-[#131416]/40" />
                  <input
                    type={showAdminPromptPassword ? 'text' : 'password'}
                    required
                    autoFocus
                    placeholder="Enter password"
                    value={adminPromptPassword}
                    onChange={(e) => setAdminPromptPassword(e.target.value)}
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl pl-9.5 pr-10 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPromptPassword(!showAdminPromptPassword)}
                    className="absolute right-3 top-2.5 text-[#131416]/40 hover:text-[#131416] p-0.5 cursor-pointer transition-colors"
                    aria-label={showAdminPromptPassword ? 'Hide password' : 'Show password'}
                  >
                    {showAdminPromptPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdminPromptOpen(false)}
                  className="flex-1 border border-[#E7E3D8] hover:border-[#131416] text-[#131416] py-3 text-xs uppercase tracking-wider font-semibold rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] py-3 text-xs uppercase tracking-wider font-semibold rounded-xl cursor-pointer transition-colors shadow-sm"
                >
                  Open Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <CartProvider>
      <MainAppContent />
    </CartProvider>
  );
}
