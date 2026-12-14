import React, { useState } from 'react';
import { ShoppingBag, Search, Menu, X, ArrowRight, Ruler } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  searchQuery,
  setSearchQuery,
}) => {
  const { totalItems, setIsCartOpen, deliverySettings, setIsSizeGuideOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop' },
    { id: 'categories', label: 'Categories' },
    { id: 'delivery', label: 'Delivery' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7E3D8] transition-all">
      {/* Slim Top Announcement Banner (<= 40px) */}
      {!bannerDismissed && (
        <div className="bg-[#131416] text-[#F9F8F5] text-[11px] tracking-wider uppercase py-2 px-4 flex items-center justify-between font-clean border-b border-black/20">
          <div className="mx-auto flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
            {deliverySettings.freeDeliveryEnabled ? (
              <span>
                Free Nationwide Delivery on Orders Over{' '}
                <strong className="text-[#B8935C] font-semibold">
                  {formatPrice(deliverySettings.freeDeliveryThreshold)}
                </strong>
              </span>
            ) : (
              <span>Standard Courier Delivery Across Pakistan · {deliverySettings.estimatedDeliveryDays}</span>
            )}
            <span className="hidden md:inline opacity-40">·</span>
            <span className="hidden md:inline text-white/70">Cash on Delivery Available</span>
          </div>
          <button
            onClick={() => setBannerDismissed(true)}
            className="text-white/60 hover:text-white text-xs px-1 cursor-pointer shrink-0"
            aria-label="Dismiss banner"
          >
            ×
          </button>
        </div>
      )}

      {/* Top Bar Contract (3 Zones) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleNavClick('home')}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <span className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-[#131416] group-hover:text-[#B8935C] transition-colors italic">
              A.H Care
            </span>
          </button>
        </div>

        {/* Zone 2: 4-6 clean text navigation links */}
        <nav className="hidden md:flex items-center space-x-8 text-[13px] tracking-wide uppercase font-medium font-clean text-[#131416]/80">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`transition-colors py-1 relative cursor-pointer ${
                  isActive
                    ? 'text-[#131416] font-semibold'
                    : 'text-[#131416]/70 hover:text-[#131416]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-[#B8935C]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1-2 primary actions (Search & Cart) */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Search Trigger */}
          <div className="relative">
            {searchOpen ? (
              <div className="flex items-center bg-white border border-[#E7E3D8] rounded-xl px-3 py-1.5 shadow-xs w-48 sm:w-64 transition-all">
                <Search className="w-4 h-4 text-[#131416]/50 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Search garments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full text-xs text-[#131416] bg-transparent focus:outline-none"
                />
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="text-xs text-[#131416]/40 hover:text-[#131416] ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-[#131416]/80 hover:text-[#131416] hover:bg-black/5 rounded-full transition-colors cursor-pointer"
                aria-label="Open search"
              >
                <Search className="w-4.5 h-4.5" />
              </button>
            )}
          </div>

          {/* Cart Icon with Item Count */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center justify-center p-2 text-[#131416] hover:text-[#B8935C] rounded-full transition-colors cursor-pointer focus:outline-none"
            aria-label="Shopping Bag"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#131416] text-[#F9F8F5] text-[10px] font-semibold font-clean rounded-full w-5 h-5 flex items-center justify-center tabular-nums shadow-xs">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#131416] hover:bg-black/5 rounded-full cursor-pointer focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E7E3D8] px-6 py-6 animate-fadeIn">
          <div className="flex flex-col space-y-4">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`text-left text-base tracking-wide uppercase font-clean py-2 border-b border-[#E7E3D8]/50 flex items-center justify-between ${
                  activeSection === link.id
                    ? 'text-[#B8935C] font-semibold'
                    : 'text-[#131416]/80'
                }`}
              >
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 opacity-40" />
              </button>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setIsSizeGuideOpen(true);
              }}
              className="text-left text-base tracking-wide uppercase font-clean py-2 border-b border-[#E7E3D8]/50 flex items-center justify-between text-[#131416]/80 hover:text-[#B8935C]"
            >
              <span className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-[#B8935C]" />
                <span>Size Guide (L & XL)</span>
              </span>
              <ArrowRight className="w-4 h-4 opacity-40" />
            </button>
            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsCartOpen(true);
                }}
                className="w-full bg-[#131416] text-[#F9F8F5] py-3 text-xs tracking-wider uppercase font-medium hover:bg-[#131416]/90 transition-colors flex items-center justify-center gap-2 rounded-xl"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>View Bag ({totalItems} items)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
