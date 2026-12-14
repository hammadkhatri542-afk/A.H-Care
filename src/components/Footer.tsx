import React, { useState } from 'react';
import { ArrowRight, Check, MessageSquare, Phone, Mail } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface FooterProps {
  onNavigate: (section: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { setIsSizeGuideOpen } = useCart();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  return (
    <footer className="bg-[#131416] text-[#F9F8F5] pt-14 pb-10 font-clean border-t border-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main 4-Column Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-white/10 text-left">
          
          {/* Brand Col (4 cols) */}
          <div className="lg:col-span-4 space-y-3.5">
            <span className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-white block italic">
              A.H Care
            </span>
            <p className="text-xs text-[#F9F8F5]/70 max-w-sm leading-relaxed">
              Premium garments e-commerce store specializing in pure raw silk pret tunics, linen co-ords, and handcrafted festive formals.
            </p>
            <div className="text-[11px] text-[#B8935C] font-medium pt-1 space-y-1">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5" />
                <span>WhatsApp / Helpline: 0320-3969419 (+92 320 3969419)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" />
                <span>Email: support@ahcare.com</span>
              </div>
            </div>
          </div>

          {/* Quick Navigation (2 cols) */}
          <div className="lg:col-span-2 space-y-2.5">
            <div className="text-xs uppercase tracking-wider text-[#B8935C] font-semibold">
              Collections
            </div>
            <ul className="space-y-2 text-xs text-[#F9F8F5]/70">
              <li>
                <button
                  onClick={() => onNavigate('shop')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Pret Ready-to-Wear
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Festive Formals
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Luxury Co-Ord Sets
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Shawls & Capes
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care (2 cols) */}
          <div className="lg:col-span-2 space-y-2.5">
            <div className="text-xs uppercase tracking-wider text-[#B8935C] font-semibold">
              Customer Care
            </div>
            <ul className="space-y-2 text-xs text-[#F9F8F5]/70">
              <li>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Size Guide & Measurements (L & XL)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('delivery')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Shipping & Delivery Info
                </button>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  7-Day Return & Exchange
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Track Your Order
                </span>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Contact & Store Locations
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter (4 cols) */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="text-xs uppercase tracking-wider text-[#B8935C] font-semibold">
              Get 10% Off Your Next Order
            </div>
            <p className="text-xs text-[#F9F8F5]/70 leading-relaxed">
              Subscribe to receive updates on new collection drops, festive discount codes, and secret sales.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-2 text-xs text-emerald-400 bg-white/5 p-3 border border-emerald-500/30 rounded-xl">
                <Check className="w-4 h-4" />
                <span>Thank you! Your 10% discount code is <strong>WELCOME10</strong>.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 pt-1">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#B8935C] flex-1"
                />
                <button
                  type="submit"
                  className="bg-[#B8935C] text-[#131416] rounded-xl px-4 py-2.5 text-xs uppercase tracking-wider font-semibold hover:bg-white transition-colors cursor-pointer flex items-center justify-center shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
            <div className="text-[10px] text-white/40">
              Cash on Delivery available nationwide across Pakistan & worldwide courier.
            </div>
          </div>

        </div>

        {/* Sub-footer */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#F9F8F5]/50 gap-3">
          <div>
            © {new Date().getFullYear()} <span className="italic">A.H Care</span>. All rights reserved.
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
            <span>·</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms of Service</span>
            <span>·</span>
            <span className="hover:text-white cursor-pointer transition-colors">Shipping Policy</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
