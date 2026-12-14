import React from 'react';
import { Shield, Clock, MessageSquare, Lock, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { WHATSAPP_DISPLAY, WHATSAPP_PHONE_RAW } from '../utils/format';

export const StoreOfflinePage: React.FC = () => {
  const { storeMaintenanceNotice, navigateToAdmin } = useCart();

  const handleWhatsAppContact = () => {
    const text = encodeURIComponent('Assalam-o-Alaikum A.H Care! Inquiring about store reopening and custom order placement.');
    window.open(`https://wa.me/${WHATSAPP_PHONE_RAW}?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#131416] text-[#F9F8F5] flex flex-col justify-between font-clean selection:bg-[#B8935C]/30 relative overflow-hidden">
      {/* Subtle ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#B8935C]/10 blur-[130px] rounded-full pointer-events-none" />

      {/* Top Brand Bar */}
      <header className="px-6 py-6 border-b border-white/10 relative z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#B8935C] text-[#131416] flex items-center justify-center font-editorial font-bold text-lg shadow-sm">
              AH
            </div>
            <span className="font-editorial text-2xl font-medium tracking-tight text-white italic">
              A.H Care
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs uppercase tracking-widest text-white/70 font-mono">
              Store Status: Offline
            </span>
          </div>
        </div>
      </header>

      {/* Main Hero Card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12 relative z-10">
        <div className="w-full max-w-2xl bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 sm:p-12 text-center space-y-8 shadow-2xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-[#B8935C]/15 border border-[#B8935C]/30 text-[#B8935C] px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Atelier Maintenance & Catalog Refresh</span>
          </div>

          {/* Headline */}
          <div className="space-y-3">
            <h1 className="font-editorial text-3xl sm:text-5xl font-normal tracking-tight text-white leading-tight">
              {storeMaintenanceNotice.headline}
            </h1>
            <p className="text-sm sm:text-base text-white/75 max-w-lg mx-auto leading-relaxed">
              {storeMaintenanceNotice.message}
            </p>
          </div>

          {/* Estimated Reopening Pill */}
          <div className="inline-flex items-center gap-2.5 bg-black/40 border border-white/10 px-5 py-2.5 rounded-2xl text-xs sm:text-sm text-white/90">
            <Clock className="w-4 h-4 text-[#B8935C]" />
            <span className="text-white/60">Estimated Access:</span>
            <strong className="text-white font-medium">{storeMaintenanceNotice.estimatedReopen}</strong>
          </div>

          {/* Action Links */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={handleWhatsAppContact}
              className="w-full sm:w-auto bg-[#25D366] hover:bg-[#20ba59] text-white px-6 py-3 rounded-xl text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Contact via WhatsApp ({WHATSAPP_DISPLAY})</span>
            </button>

            <button
              onClick={() => navigateToAdmin()}
              className="w-full sm:w-auto bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-3 rounded-xl text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5 text-[#B8935C]" />
              <span>Staff / Admin Login</span>
            </button>
          </div>

          <div className="pt-6 border-t border-white/10 text-[11px] text-white/40 flex items-center justify-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#B8935C]" />
            <span>All existing placed orders are securely processing in the atelier.</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 border-t border-white/10 text-center text-xs text-white/40 relative z-10">
        © {new Date().getFullYear()} <span className="italic text-white/70">A.H Care</span>. Luxury Tailored Apparel & Ready-to-Wear.
      </footer>
    </div>
  );
};
