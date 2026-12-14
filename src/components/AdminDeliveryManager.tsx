import React, { useState } from 'react';
import {
  Truck,
  Check,
  ShieldCheck,
  Sparkles,
  DollarSign,
  Clock,
  Building2,
  RefreshCw,
  Info,
  CheckCircle2,
  Package,
  ShoppingBag
} from 'lucide-react';
import { DeliverySettings } from '../types';
import { formatPrice } from '../utils/format';

interface AdminDeliveryManagerProps {
  currentSettings: DeliverySettings;
  onSaveSettings: (settings: DeliverySettings) => void;
  ordersCount: number;
}

export const AdminDeliveryManager: React.FC<AdminDeliveryManagerProps> = ({
  currentSettings,
  onSaveSettings,
  ordersCount,
}) => {
  const [settings, setSettings] = useState<DeliverySettings>(currentSettings);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const ALL_COURIER_OPTIONS = [
    'TCS Express',
    'Leopards Courier',
    'Trax Logistics',
    'M&P Express',
    'Rider Logistics',
    'Pakistan Post EMS',
    'Call Courier',
  ];

  const handleToggleCourier = (courier: string) => {
    if (settings.courierPartners.includes(courier)) {
      if (settings.courierPartners.length > 1) {
        setSettings({
          ...settings,
          courierPartners: settings.courierPartners.filter((c) => c !== courier),
        });
      }
    } else {
      setSettings({
        ...settings,
        courierPartners: [...settings.courierPartners, courier],
      });
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(settings);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  const handleResetToDefaults = () => {
    const defaults: DeliverySettings = {
      freeDeliveryEnabled: true,
      freeDeliveryThreshold: 4000,
      standardShippingFee: 250,
      estimatedDeliveryDays: '3 to 5 Working Days',
      expressDeliveryEnabled: true,
      expressDeliveryFee: 500,
      courierPartners: ['TCS Express', 'Leopards Courier', 'Trax Logistics', 'M&P Express'],
      deliveryNote:
        'Free nationwide courier delivery on orders over Rs. 4,000. Cash on delivery available across Pakistan.',
    };
    setSettings(defaults);
    onSaveSettings(defaults);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-8 animate-fadeIn text-left text-xs font-clean">
      {/* Top Banner / Intro */}
      <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-[#B8935C]" />
            <span>Nationwide Logistics Engine</span>
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416] font-normal">
            Delivery & Shipping Management
          </h2>
          <p className="text-xs text-[#131416]/70 max-w-2xl leading-relaxed">
            Configure free delivery criteria, courier fees, and active logistics partners. Any adjustments made here are immediately applied to the customer cart, storefront announcements, and checkout calculation.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="border border-[#E7E3D8] hover:border-[#131416] text-[#131416] px-4 py-2.5 rounded-xl uppercase tracking-wider text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 border border-emerald-500/30 text-emerald-800 p-4 rounded-2xl flex items-center gap-3 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <strong className="font-semibold block">Delivery Settings Successfully Saved!</strong>
            <span className="text-[11px] opacity-90">
              Free delivery threshold set to {formatPrice(settings.freeDeliveryThreshold)} and standard courier fee updated to {formatPrice(settings.standardShippingFee)}.
            </span>
          </div>
        </div>
      )}

      {/* Main Form Grid */}
      <form onSubmit={handleFormSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Delivery Parameters (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* 1. Free Delivery Criteria Card */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-lg text-[#131416] font-medium">
                      Free Nationwide Delivery Offer
                    </h3>
                    <p className="text-[11px] text-[#131416]/60">
                      Incentivize higher cart values by waiving delivery charges.
                    </p>
                  </div>
                </div>

                {/* Toggle switch */}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.freeDeliveryEnabled}
                    onChange={(e) =>
                      setSettings({ ...settings, freeDeliveryEnabled: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/75 font-semibold mb-1.5">
                    Free Delivery Order Threshold (PKR / Rs.) *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-2.5 text-[#131416]/50 font-bold">
                      Rs.
                    </div>
                    <input
                      type="number"
                      required
                      min="0"
                      step="100"
                      value={settings.freeDeliveryThreshold}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          freeDeliveryThreshold: Math.max(0, Number(e.target.value)),
                        })
                      }
                      disabled={!settings.freeDeliveryEnabled}
                      className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl pl-12 pr-4 py-2.5 text-xs text-[#131416] font-semibold tabular-nums focus:outline-none focus:border-[#131416] disabled:opacity-50"
                    />
                  </div>
                  <p className="text-[11px] text-[#131416]/60 mt-1">
                    Orders with total cart value equal to or above{' '}
                    <strong className="text-[#131416]">
                      {formatPrice(settings.freeDeliveryThreshold)}
                    </strong>{' '}
                    will automatically get zero delivery fee.
                  </p>
                </div>

                {/* Preset quick buttons */}
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <span className="text-[10px] text-[#131416]/50 uppercase tracking-wider font-semibold">
                    Quick Presets:
                  </span>
                  {[3000, 4000, 5000, 6000, 8000].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() =>
                        setSettings({ ...settings, freeDeliveryThreshold: amount })
                      }
                      className={`px-2.5 py-1 text-[11px] rounded-lg border transition-colors cursor-pointer ${
                        settings.freeDeliveryThreshold === amount
                          ? 'border-[#131416] bg-[#131416] text-white font-medium'
                          : 'border-[#E7E3D8] hover:border-[#131416]/40 text-[#131416]'
                      }`}
                    >
                      Rs. {amount.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Standard Courier Fee & Timeline */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs">
              <div className="flex items-center gap-2.5 border-b border-[#E7E3D8] pb-3">
                <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-editorial text-lg text-[#131416] font-medium">
                    Standard Courier Charges & Timeframes
                  </h3>
                  <p className="text-[11px] text-[#131416]/60">
                    Applied when cart value is beneath the free delivery threshold.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/75 font-semibold mb-1.5">
                    Standard Delivery Fee (PKR) *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-2.5 text-[#131416]/50 font-bold">
                      Rs.
                    </div>
                    <input
                      type="number"
                      required
                      min="0"
                      step="50"
                      value={settings.standardShippingFee}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          standardShippingFee: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl pl-12 pr-4 py-2.5 text-xs text-[#131416] font-semibold tabular-nums focus:outline-none focus:border-[#131416]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/75 font-semibold mb-1.5">
                    Estimated Delivery Time *
                  </label>
                  <div className="relative">
                    <Clock className="w-3.5 h-3.5 absolute left-3.5 top-3 text-[#131416]/40" />
                    <input
                      type="text"
                      required
                      value={settings.estimatedDeliveryDays}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          estimatedDeliveryDays: e.target.value,
                        })
                      }
                      placeholder="e.g. 3 to 5 Working Days"
                      className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#131416]/75 font-semibold mb-1.5">
                  Storefront Delivery Note & Policy Announcement
                </label>
                <textarea
                  rows={2}
                  value={settings.deliveryNote}
                  onChange={(e) =>
                    setSettings({ ...settings, deliveryNote: e.target.value })
                  }
                  className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl p-3 text-xs text-[#131416] focus:outline-none focus:border-[#131416] resize-none"
                />
              </div>
            </div>

            {/* 3. Partner Logistics Couriers */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-7 space-y-4 shadow-xs">
              <div className="flex items-center gap-2.5 border-b border-[#E7E3D8] pb-3">
                <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-editorial text-lg text-[#131416] font-medium">
                    Integrated Courier Networks
                  </h3>
                  <p className="text-[11px] text-[#131416]/60">
                    Select the courier partners available for parcel dispatches.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {ALL_COURIER_OPTIONS.map((courier) => {
                  const isChecked = settings.courierPartners.includes(courier);
                  return (
                    <button
                      key={courier}
                      type="button"
                      onClick={() => handleToggleCourier(courier)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                        isChecked
                          ? 'border-[#131416] bg-[#131416]/5 text-[#131416] font-medium'
                          : 'border-[#E7E3D8] text-[#131416]/60 hover:border-[#131416]/30'
                      }`}
                    >
                      <span className="text-xs">{courier}</span>
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center ${
                          isChecked ? 'bg-[#131416] text-white' : 'border border-[#E7E3D8]'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                className="bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] px-8 py-3.5 rounded-xl text-xs uppercase tracking-widest font-semibold cursor-pointer transition-colors shadow-sm flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>Save & Activate Delivery Settings</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Storefront Customer Preview (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs sticky top-24">
              <div className="flex items-center gap-2 border-b border-[#E7E3D8] pb-3">
                <Info className="w-4 h-4 text-[#B8935C]" />
                <h3 className="font-editorial text-lg text-[#131416] font-medium">
                  Live Customer Experience Preview
                </h3>
              </div>

              {/* Preview 1: Header Announcement Bar */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase tracking-wider text-[#131416]/60 font-semibold">
                  1. Top Announcement Header Bar:
                </span>
                <div className="bg-[#131416] text-[#F9F8F5] p-3 rounded-xl text-[11px] uppercase tracking-wider text-center font-clean shadow-xs">
                  <span>
                    Free Nationwide Delivery on Orders Over{' '}
                    <strong className="text-[#B8935C]">
                      {formatPrice(settings.freeDeliveryThreshold)}
                    </strong>
                  </span>
                  <span className="mx-2 opacity-40">·</span>
                  <span>Cash on Delivery Available</span>
                </div>
              </div>

              {/* Preview 2: Cart Drawer Shipping Meter */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase tracking-wider text-[#131416]/60 font-semibold">
                  2. Cart Drawer Free Shipping Progress Meter:
                </span>
                <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#131416]/70">Add Rs. 1,200 more for Free Delivery</span>
                    <strong className="text-emerald-700 font-semibold">
                      {formatPrice(settings.freeDeliveryThreshold)}
                    </strong>
                  </div>
                  <div className="w-full bg-[#E7E3D8] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all"
                      style={{ width: '70%' }}
                    />
                  </div>
                </div>
              </div>

              {/* Preview 3: Checkout Shipping Calculation Box */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase tracking-wider text-[#131416]/60 font-semibold">
                  3. Checkout Calculation Breakdown:
                </span>
                <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between text-[#131416]/70">
                    <span>Order Subtotal:</span>
                    <span className="font-semibold text-[#131416]">Rs. 5,200</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Nationwide Shipping:</span>
                    <span>
                      {settings.freeDeliveryEnabled ? (
                        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] uppercase font-bold">
                          Free (Over {formatPrice(settings.freeDeliveryThreshold)})
                        </span>
                      ) : (
                        formatPrice(settings.standardShippingFee)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E7E3D8] font-bold text-[#131416]">
                    <span>Estimated Delivery:</span>
                    <span>{settings.estimatedDeliveryDays}</span>
                  </div>
                </div>
              </div>

              {/* Preview 4: Active Couriers */}
              <div className="pt-2 border-t border-[#E7E3D8]">
                <span className="text-[10px] uppercase tracking-wider text-[#131416]/60 font-semibold block mb-2">
                  Active Dispatch Channels ({settings.courierPartners.length}):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {settings.courierPartners.map((courier) => (
                    <span
                      key={courier}
                      className="bg-neutral-100 border border-[#E7E3D8] text-[#131416] px-2.5 py-1 rounded-lg text-[10px] font-medium"
                    >
                      ✓ {courier}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
