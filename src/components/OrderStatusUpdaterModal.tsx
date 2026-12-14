import React, { useState, useEffect } from 'react';
import {
  X,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  MessageSquare,
  FileText,
  Hash,
  Building2,
  User,
  MapPin,
  Calendar
} from 'lucide-react';
import { OrderRecord, OrderStatus } from '../types';
import { formatPrice } from '../utils/format';

interface OrderStatusUpdaterModalProps {
  order: OrderRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (
    orderRef: string,
    newStatus: OrderStatus,
    details?: {
      trackingNumber?: string;
      courierName?: string;
      statusNotes?: string;
    }
  ) => Promise<void>;
  availableCouriers?: string[];
}

export const OrderStatusUpdaterModal: React.FC<OrderStatusUpdaterModalProps> = ({
  order,
  isOpen,
  onClose,
  onUpdateStatus,
  availableCouriers = ['TCS Express', 'Leopards Courier', 'Trax Logistics', 'M&P Express', 'Rider'],
}) => {
  if (!isOpen || !order) return null;

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(order.status);
  const [courierName, setCourierName] = useState<string>(
    order.courierName || availableCouriers[0] || 'TCS Express'
  );
  const [trackingNumber, setTrackingNumber] = useState<string>(
    order.trackingNumber || ''
  );
  const [statusNotes, setStatusNotes] = useState<string>(
    order.statusNotes || ''
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setSelectedStatus(order.status);
    setCourierName(order.courierName || availableCouriers[0] || 'TCS Express');
    setTrackingNumber(order.trackingNumber || '');
    setStatusNotes(order.statusNotes || '');
  }, [order, availableCouriers]);

  const handleGenerateTracking = () => {
    const courierPrefix = courierName.split(' ')[0].toUpperCase();
    const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
    setTrackingNumber(`${courierPrefix}-${randomDigits}`);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onUpdateStatus(order.orderReference, selectedStatus, {
        trackingNumber: trackingNumber.trim() || undefined,
        courierName: courierName.trim() || undefined,
        statusNotes: statusNotes.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  // WhatsApp tracking message link for client
  const sanitizedCustomerPhone = order.customerPhone.replace(/[^0-9]/g, '');
  const whatsAppPhone = sanitizedCustomerPhone.startsWith('0')
    ? '92' + sanitizedCustomerPhone.slice(1)
    : sanitizedCustomerPhone;

  const statusLabelMap: Record<OrderStatus, string> = {
    received: 'Order Received / Pending',
    tailoring: 'In Tailoring & Processing',
    dispatched: 'Shipped & Out for Delivery',
    delivered: 'Successfully Delivered',
    cancelled: 'Cancelled / Returned',
  };

  const whatsAppText = encodeURIComponent(
    `Assalam-o-Alaikum ${order.customerName},\n\nUpdate on your A.H Care order *${order.orderReference}*:\nStatus: *${statusLabelMap[selectedStatus]}*` +
      (trackingNumber ? `\nCourier: *${courierName}*\nTracking Number: *${trackingNumber}*` : '') +
      (statusNotes ? `\nNote: ${statusNotes}` : '') +
      `\nTotal: ${formatPrice(order.totalAmount)} (${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Paid'})\n\nThank you for choosing A.H Care!`
  );

  const whatsAppUrl = `https://wa.me/${whatsAppPhone}?text=${whatsAppText}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn font-clean">
      <div
        className="bg-white border border-[#E7E3D8] rounded-3xl w-full max-w-xl shadow-2xl p-6 sm:p-8 my-8 text-left space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-4">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#B8935C]" />
              <span>Order Dispatch & Status Management</span>
            </div>
            <h3 className="font-editorial text-2xl text-[#131416] mt-0.5">
              Update Order {order.orderReference}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#131416]/50 hover:text-[#131416] rounded-full hover:bg-black/5 cursor-pointer transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Customer & Order Summary Snapshot */}
        <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-4 text-xs space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-[#E7E3D8]/70 pb-2">
            <div className="flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-[#B8935C]" />
              <strong className="text-[#131416] font-semibold">{order.customerName}</strong>
              <span className="text-[#131416]/50">({order.customerPhone})</span>
            </div>
            <div className="font-mono font-bold text-[#131416]">
              {formatPrice(order.totalAmount)} · {order.paymentMethod === 'cod' ? 'COD' : 'Card'}
            </div>
          </div>
          <div className="flex items-start gap-2 text-[#131416]/75">
            <MapPin className="w-3.5 h-3.5 text-[#B8935C] shrink-0 mt-0.5" />
            <span>
              {order.deliveryAddress}, {order.city}
            </span>
          </div>
        </div>

        {/* Status Selection Buttons */}
        <form onSubmit={handleSave} className="space-y-5 text-xs font-clean">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-2">
              Select New Order Status *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {/* Received */}
              <button
                type="button"
                onClick={() => setSelectedStatus('received')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedStatus === 'received'
                    ? 'border-[#131416] bg-[#131416] text-white shadow-xs'
                    : 'border-[#E7E3D8] bg-white hover:border-[#131416]/40 text-[#131416]'
                }`}
              >
                <Clock className="w-4 h-4 mb-2 opacity-80" />
                <span className="font-semibold text-xs">Pending / Received</span>
                <span className="text-[10px] opacity-70">Awaiting dispatch</span>
              </button>

              {/* Tailoring */}
              <button
                type="button"
                onClick={() => setSelectedStatus('tailoring')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedStatus === 'tailoring'
                    ? 'border-amber-700 bg-amber-700 text-white shadow-xs'
                    : 'border-[#E7E3D8] bg-white hover:border-amber-600/40 text-[#131416]'
                }`}
              >
                <Package className="w-4 h-4 mb-2 opacity-80" />
                <span className="font-semibold text-xs">Processing / Tailoring</span>
                <span className="text-[10px] opacity-70">Quality inspection</span>
              </button>

              {/* Dispatched */}
              <button
                type="button"
                onClick={() => setSelectedStatus('dispatched')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedStatus === 'dispatched'
                    ? 'border-blue-700 bg-blue-700 text-white shadow-xs'
                    : 'border-[#E7E3D8] bg-white hover:border-blue-600/40 text-[#131416]'
                }`}
              >
                <Truck className="w-4 h-4 mb-2 opacity-80" />
                <span className="font-semibold text-xs">Shipped / Dispatched</span>
                <span className="text-[10px] opacity-70">Handed to courier</span>
              </button>

              {/* Delivered */}
              <button
                type="button"
                onClick={() => setSelectedStatus('delivered')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedStatus === 'delivered'
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                    : 'border-[#E7E3D8] bg-white hover:border-emerald-600/40 text-[#131416]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 mb-2 opacity-80" />
                <span className="font-semibold text-xs">Delivered</span>
                <span className="text-[10px] opacity-70">Completed delivery</span>
              </button>

              {/* Cancelled */}
              <button
                type="button"
                onClick={() => setSelectedStatus('cancelled')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between col-span-2 sm:col-span-1 ${
                  selectedStatus === 'cancelled'
                    ? 'border-red-700 bg-red-700 text-white shadow-xs'
                    : 'border-[#E7E3D8] bg-white hover:border-red-600/40 text-[#131416]'
                }`}
              >
                <AlertTriangle className="w-4 h-4 mb-2 opacity-80" />
                <span className="font-semibold text-xs">Cancelled</span>
                <span className="text-[10px] opacity-70">Voided / returned</span>
              </button>
            </div>
          </div>

          {/* Courier & Tracking Section (Especially when Dispatched/Delivered) */}
          <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-4.5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-[#131416]/80 font-semibold flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#B8935C]" />
                <span>Courier & Logistics Details</span>
              </span>
              <button
                type="button"
                onClick={handleGenerateTracking}
                className="text-[10px] text-[#B8935C] hover:underline font-semibold cursor-pointer"
              >
                + Auto-Generate Tracking
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#131416]/60 mb-1">
                  Courier Partner
                </label>
                <select
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="w-full bg-white border border-[#E7E3D8] rounded-xl px-3 py-2 text-xs text-[#131416] focus:outline-none focus:border-[#131416] cursor-pointer"
                >
                  {availableCouriers.map((courier) => (
                    <option key={courier} value={courier}>
                      {courier}
                    </option>
                  ))}
                  <option value="Self Handover / Rider">Self Handover / Studio Rider</option>
                  <option value="Pakistan Post">Pakistan Post</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#131416]/60 mb-1">
                  Tracking Number (Airway Bill)
                </label>
                <div className="relative">
                  <Hash className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#131416]/40" />
                  <input
                    type="text"
                    placeholder="e.g. TCS-7819234"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full bg-white border border-[#E7E3D8] rounded-xl pl-8 pr-3 py-2 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#131416]/60 mb-1">
                Dispatch / Tracking Note (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Dispatched via morning courier run. Rider will call upon arrival."
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                className="w-full bg-white border border-[#E7E3D8] rounded-xl px-3 py-2 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
              />
            </div>
          </div>

          {/* Quick WhatsApp Notification to Client */}
          {sanitizedCustomerPhone && (
            <div className="flex items-center justify-between border border-emerald-500/30 bg-emerald-50/50 rounded-2xl p-3 text-xs">
              <div className="flex items-center gap-2 text-emerald-800">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span className="text-[11px]">
                  Inform client about status change via WhatsApp
                </span>
              </div>
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>Send WhatsApp</span>
              </a>
            </div>
          )}

          {/* CTAs */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E7E3D8]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="border border-[#E7E3D8] hover:bg-black/5 px-5 py-2.5 rounded-xl uppercase tracking-wider text-xs font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-[#131416] hover:bg-[#B8935C] text-white px-7 py-2.5 rounded-xl uppercase tracking-widest text-xs font-semibold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isSaving ? 'Updating...' : 'Save Status Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
