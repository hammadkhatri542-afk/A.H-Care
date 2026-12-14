import React, { useState } from 'react';
import { X } from 'lucide-react';
import { WHATSAPP_DISPLAY } from '../utils/format';

const WhatsAppLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 28.9l6.67-1.75c1.87 1.02 3.98 1.56 6.23 1.56 7.06 0 12.8-5.74 12.8-12.8 0-7.06-5.74-12.71-12.8-12.71zm0 23.36c-1.93 0-3.82-.52-5.47-1.5l-.39-.23-3.96 1.04 1.06-3.86-.25-.4a10.63 10.63 0 0 1-1.63-5.61c0-5.88 4.78-10.66 10.66-10.66 5.88 0 10.66 4.78 10.66 10.66 0 5.88-4.79 10.56-10.68 10.56zm5.85-7.98c-.32-.16-1.9-.94-2.19-1.04-.29-.11-.51-.16-.72.16-.21.32-.83 1.04-1.01 1.26-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.53-.54-.72-.55-.19-.01-.4-.01-.61-.01-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67s1.15 3.1 1.31 3.31c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.9-.78 2.17-1.53.27-.75.27-1.39.19-1.53-.08-.13-.29-.21-.61-.37z" />
  </svg>
);

export const WhatsAppSupport: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-5 left-5 z-40 font-clean">
      {/* Pop-up Chat Hint */}
      {isOpen && (
        <div className="mb-3 bg-white border border-[#E7E3D8] rounded-2xl shadow-2xl p-4 w-72 text-left animate-fadeIn">
          <div className="flex items-start justify-between gap-2 border-b border-[#E7E3D8] pb-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <strong className="text-xs font-semibold text-[#131416]">
                <em className="italic">A.H Care</em> Support
              </strong>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[#131416]/40 hover:text-[#131416] text-xs p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-[#131416]/80 leading-relaxed mb-1.5">
            Assalam-o-Alaikum! Need help with sizes, fabric details, or order tracking? Chat with us directly on WhatsApp.
          </p>
          <div className="text-[11px] font-semibold text-emerald-700 font-mono mb-3">
            📱 {WHATSAPP_DISPLAY}
          </div>

          <a
            href="https://wa.me/923203969419?text=Hi%20A.H%20Care,%20I%20have%20an%20inquiry%20about%20your%20collection."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-2 px-3 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer rounded-xl"
          >
            <WhatsAppLogo className="w-4 h-4" />
            <span>Open WhatsApp ({WHATSAPP_DISPLAY})</span>
          </a>
        </div>
      )}

      {/* Floating Trigger Icon (Logo Only) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-13 h-13 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full shadow-xl flex items-center justify-center transition-all duration-300 cursor-pointer hover:scale-105"
        aria-label="Contact on WhatsApp"
        title="WhatsApp Support"
      >
        <WhatsAppLogo className="w-7 h-7" />
      </button>
    </div>
  );
};
