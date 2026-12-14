import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

export const FloatingCartBar: React.FC = () => {
  const { totalItems, subtotal, isCartOpen, setIsCartOpen, isCheckoutOpen, viewMode } = useCart();
  const [scrolledDown, setScrolledDown] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show when scrolled past hero section (> 400px)
      if (window.scrollY > 420) {
        setScrolledDown(true);
      } else {
        setScrolledDown(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Do not show if cart is empty, or drawer/checkout is already open, or in admin mode
  if (totalItems === 0 || !scrolledDown || isCartOpen || isCheckoutOpen || viewMode === 'admin') {
    return null;
  }

  return (
    <aside aria-label="Floating atelier bag" className="fixed bottom-5 right-5 z-40 animate-fadeIn font-clean">
      <button
        onClick={() => setIsCartOpen(true)}
        className="group bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] px-4.5 py-3 shadow-2xl border border-[#B8935C]/30 flex items-center gap-3 transition-all duration-300 cursor-pointer rounded-2xl"
        aria-label={`View atelier bag with ${totalItems} items`}
      >
        <div className="relative flex items-center justify-center">
          <ShoppingBag className="w-4.5 h-4.5" />
          <span className="absolute -top-2 -right-2 bg-[#B8935C] text-[#131416] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
            {totalItems}
          </span>
        </div>

        <div className="text-left hidden sm:block border-l border-white/20 pl-3">
          <div className="text-[9px] uppercase tracking-widest text-[#B8935C] group-hover:text-[#131416] font-semibold">
            Shopping Bag
          </div>
          <div className="text-xs font-semibold tabular-nums">
            {formatPrice(subtotal)}
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider pl-1">
          <span>Review</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </button>
    </aside>
  );
};
