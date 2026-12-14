import React from 'react';
import {
  X,
  Truck,
  ShieldCheck,
  Clock,
  Banknote,
  CheckCircle2,
  PackageCheck,
  Building2,
  PhoneCall
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice, WHATSAPP_DISPLAY } from '../utils/format';

interface DeliveryInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeliveryInfoModal: React.FC<DeliveryInfoModalProps> = ({ isOpen, onClose }) => {
  const { deliverySettings, setIsCartOpen } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn font-clean">
      <div
        className="bg-white border border-[#E7E3D8] rounded-3xl w-full max-w-2xl shadow-2xl p-6 sm:p-8 my-8 text-left space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-4">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#B8935C]" />
              <span><em className="italic font-medium">A.H Care</em> Shipping Policy</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416] mt-0.5">
              Nationwide Delivery & Dispatch
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#131416]/50 hover:text-[#131416] rounded-full hover:bg-black/5 cursor-pointer transition-colors"
            aria-label="Close delivery information"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Banner Card */}
        {deliverySettings.freeDeliveryEnabled && (
          <div className="bg-gradient-to-r from-emerald-900 to-[#131416] text-[#F9F8F5] p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-widest text-emerald-300 font-semibold">
                Free Nationwide Delivery
              </div>
              <div className="font-editorial text-xl sm:text-2xl font-normal text-white">
                Orders Above {formatPrice(deliverySettings.freeDeliveryThreshold)}
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                Enjoy zero shipping charges on all luxury pret, formals, and co-ords across Pakistan.
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                setIsCartOpen(true);
              }}
              className="bg-white hover:bg-[#B8935C] text-[#131416] hover:text-white px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer shrink-0 self-start sm:self-center"
            >
              View Shopping Bag
            </button>
          </div>
        )}

        {/* 4 Pillars of Delivery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {/* Timeline */}
          <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-[#B8935C]">
              <Clock className="w-4 h-4" />
              <strong className="text-xs uppercase tracking-wider text-[#131416]">
                Delivery Timelines
              </strong>
            </div>
            <p className="text-[#131416]/75 leading-relaxed">
              Standard delivery takes <strong>{deliverySettings.estimatedDeliveryDays}</strong> for major metropolitan cities (Karachi, Lahore, Islamabad, Rawalpindi) and 3 to 5 days for rest of Pakistan.
            </p>
          </div>

          {/* Standard Rates */}
          <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-[#B8935C]">
              <Banknote className="w-4 h-4" />
              <strong className="text-xs uppercase tracking-wider text-[#131416]">
                Flat Courier Charges
              </strong>
            </div>
            <p className="text-[#131416]/75 leading-relaxed">
              Orders beneath {formatPrice(deliverySettings.freeDeliveryThreshold)} are charged a minimal courier fee of <strong>{formatPrice(deliverySettings.standardShippingFee)}</strong> nationwide.
            </p>
          </div>

          {/* Payment Mode */}
          <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-[#B8935C]">
              <PackageCheck className="w-4 h-4" />
              <strong className="text-xs uppercase tracking-wider text-[#131416]">
                Cash on Delivery (COD)
              </strong>
            </div>
            <p className="text-[#131416]/75 leading-relaxed">
              Pay in cash directly to the courier rider upon parcel arrival at your doorstep. No advance payment required for standard prêt orders.
            </p>
          </div>

          {/* Courier Partners */}
          <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-4.5 space-y-2">
            <div className="flex items-center gap-2 text-[#B8935C]">
              <Building2 className="w-4 h-4" />
              <strong className="text-xs uppercase tracking-wider text-[#131416]">
                Trusted Logistics
              </strong>
            </div>
            <p className="text-[#131416]/75 leading-relaxed">
              Parcels are insured and dispatched via {deliverySettings.courierPartners.join(', ')} with live SMS tracking.
            </p>
          </div>
        </div>

        {/* WhatsApp Helpline Bar */}
        <div className="border border-[#E7E3D8] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white">
          <div className="space-y-0.5">
            <div className="text-xs font-semibold text-[#131416]">
              Have questions regarding an ongoing dispatch?
            </div>
            <div className="text-[11px] text-[#131416]/60">
              Our concierge team is available on WhatsApp daily from 10 AM to 10 PM.
            </div>
          </div>
          <a
            href="https://wa.me/923203969419?text=Hi%20A.H%20Care,%20I%20have%20an%20inquiry%20regarding%20delivery%20and%20shipping."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Chat: {WHATSAPP_DISPLAY}</span>
          </a>
        </div>

        {/* Close Button */}
        <div className="flex justify-end pt-2 border-t border-[#E7E3D8]">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#131416] hover:bg-[#B8935C] text-white px-7 py-2.5 rounded-xl uppercase tracking-widest text-xs font-semibold cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
