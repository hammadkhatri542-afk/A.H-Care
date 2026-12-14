import React, { useState } from 'react';
import {
  Truck,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShoppingBag,
  Sparkles,
  DollarSign,
  MapPin,
  HelpCircle,
  Phone,
  ArrowRight,
  ChevronRight,
  Check,
  Package,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

interface DeliveryPageProps {
  onBackToShop: () => void;
}

export const DeliveryPage: React.FC<DeliveryPageProps> = ({ onBackToShop }) => {
  const { deliverySettings, subtotal, setIsCartOpen } = useCart();
  const [calcAmount, setCalcAmount] = useState<number>(subtotal > 0 ? subtotal : 4500);
  const [selectedCity, setSelectedCity] = useState<string>('Karachi');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const PAKISTAN_CITIES = [
    { name: 'Karachi', days: '1 to 2 Working Days', cod: true, express: true },
    { name: 'Lahore', days: '2 to 3 Working Days', cod: true, express: true },
    { name: 'Islamabad', days: '2 to 3 Working Days', cod: true, express: true },
    { name: 'Rawalpindi', days: '2 to 3 Working Days', cod: true, express: true },
    { name: 'Faisalabad', days: '3 to 4 Working Days', cod: true, express: false },
    { name: 'Multan', days: '3 to 4 Working Days', cod: true, express: false },
    { name: 'Peshawar', days: '3 to 4 Working Days', cod: true, express: false },
    { name: 'Quetta', days: '4 to 5 Working Days', cod: true, express: false },
    { name: 'Sialkot', days: '3 to 4 Working Days', cod: true, express: false },
    { name: 'Gujranwala', days: '3 to 4 Working Days', cod: true, express: false },
    { name: 'Hyderabad', days: '2 to 3 Working Days', cod: true, express: false },
    { name: 'Other Cities & Towns', days: deliverySettings.estimatedDeliveryDays, cod: true, express: false },
  ];

  const qualifiesForFree =
    deliverySettings.freeDeliveryEnabled && calcAmount >= deliverySettings.freeDeliveryThreshold;
  const remainingForFree = Math.max(0, deliverySettings.freeDeliveryThreshold - calcAmount);
  const progressPercent = Math.min(
    100,
    Math.round((calcAmount / (deliverySettings.freeDeliveryThreshold || 1)) * 100)
  );

  const faqs = [
    {
      q: 'How does Free Nationwide Delivery work?',
      a: deliverySettings.freeDeliveryEnabled
        ? `Orders with a total cart value equal to or above ${formatPrice(deliverySettings.freeDeliveryThreshold)} automatically qualify for 100% Free Nationwide Delivery across Pakistan. No coupon code required.`
        : `Free delivery is currently inactive. Standard courier delivery is charged at ${formatPrice(deliverySettings.standardShippingFee)} nationwide.`,
    },
    {
      q: 'What are the delivery charges for smaller orders?',
      a: `For orders under ${formatPrice(deliverySettings.freeDeliveryThreshold)}, a flat shipping fee of ${formatPrice(deliverySettings.standardShippingFee)} is applied at checkout.`,
    },
    {
      q: 'Is Cash on Delivery (COD) available in my city?',
      a: 'Yes, Cash on Delivery (COD) is available across all major cities, towns, and postal districts in Pakistan for orders up to Rs. 50,000.',
    },
    {
      q: 'Which courier services deliver my parcel?',
      a: `We partner with Pakistan's premier courier networks including ${deliverySettings.courierPartners.join(', ')}. You will receive an SMS and tracking link once your parcel is dispatched.`,
    },
    {
      q: 'How long does stitching and delivery take?',
      a: `Ready-to-wear pret garments are dispatched within 24 to 48 hours. Tailored/custom formal orders take 3 to 7 working days for master artisan finishing before courier dispatch. Transit timeline is typically ${deliverySettings.estimatedDeliveryDays}.`,
    },
    {
      q: 'Can I request urgent same-day or express delivery?',
      a: 'Yes! For urgent wedding or event deliveries in Karachi, Lahore, and Islamabad, please contact our WhatsApp concierge directly at 0320-3969419 (+92 320 3969419).',
    },
  ];

  const cityInfo = PAKISTAN_CITIES.find((c) => c.name === selectedCity) || PAKISTAN_CITIES[0];

  return (
    <div className="bg-white min-h-screen text-[#131416] font-clean selection:bg-[#B8935C]/20 selection:text-[#131416]">
      {/* Breadcrumb & Navigation Header */}
      <div className="border-b border-[#E7E3D8] bg-white sticky top-18 sm:top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <button
            onClick={onBackToShop}
            className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#131416]/70 hover:text-[#131416] transition-colors font-semibold cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Store & Shop</span>
          </button>

          <div className="text-xs text-[#131416]/60 flex items-center gap-1.5 font-medium">
            <span className="text-[#131416] italic">A.H Care</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            <span className="text-[#B8935C] font-semibold">Delivery & Shipping</span>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-white border-b border-[#E7E3D8] py-12 sm:py-16 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 bg-[#FAF8F5] border border-[#E7E3D8] text-[#B8935C] px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-widest font-semibold mb-4">
            <Truck className="w-3.5 h-3.5 text-[#B8935C]" />
            <span>Nationwide Express Logistics</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-5xl lg:text-6xl text-[#131416] font-normal tracking-tight">
            Delivery & Shipping Policy
          </h1>

          <p className="text-sm sm:text-base text-[#131416]/75 mt-4 max-w-2xl mx-auto leading-relaxed">
            Swift, secure, and insured doorstep delivery across Karachi, Lahore, Islamabad, and 200+ cities throughout Pakistan with live SMS tracking and Cash on Delivery.
          </p>

          {/* Active Free Delivery Banner */}
          <div className="mt-8 max-w-2xl mx-auto">
            {deliverySettings.freeDeliveryEnabled ? (
              <div className="bg-[#FAF8F5] border-2 border-emerald-500/40 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-600 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md">
                        Active Offer
                      </span>
                      <strong className="text-sm text-[#131416] font-semibold">
                        Free Nationwide Delivery
                      </strong>
                    </div>
                    <p className="text-xs text-[#131416]/70 mt-1">
                      Applicable on all orders of <strong className="text-emerald-700 font-bold">{formatPrice(deliverySettings.freeDeliveryThreshold)}</strong> or above.
                    </p>
                  </div>
                </div>

                <button
                  onClick={onBackToShop}
                  className="bg-[#131416] hover:bg-[#B8935C] text-white px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-colors shrink-0 cursor-pointer shadow-xs"
                >
                  Shop Qualifying Garments
                </button>
              </div>
            ) : (
              <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-4 text-xs text-[#131416]/80 flex items-center justify-between">
                <span>Standard Delivery: <strong>{formatPrice(deliverySettings.standardShippingFee)}</strong> nationwide</span>
                <span className="text-[#B8935C] font-semibold">{deliverySettings.estimatedDeliveryDays}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">

        {/* 1. Interactive Delivery Rate & Free Shipping Calculator */}
        <section className="bg-white border border-[#E7E3D8] rounded-3xl p-6 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 text-left">
              <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5" />
                <span>Instant Shipping Estimator</span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416]">
                Check Your Delivery Charges
              </h2>
              <p className="text-xs sm:text-sm text-[#131416]/75 leading-relaxed">
                Enter your anticipated order total and destination city to immediately calculate your delivery fee and see how close you are to free courier shipping.
              </p>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#131416]/80 mb-1.5">
                    Order Subtotal (Rs.)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-xs font-bold text-[#131416]/40">Rs.</span>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      value={calcAmount}
                      onChange={(e) => setCalcAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl pl-12 pr-4 py-2.5 text-xs text-[#131416] font-semibold tabular-nums focus:outline-none focus:border-[#131416]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#131416]/80 mb-1.5">
                    Destination City
                  </label>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none cursor-pointer"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} — ({c.days})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Result Box */}
            <div className="lg:col-span-6 bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-6 sm:p-8 space-y-6 text-left">
              <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-4">
                <span className="text-xs uppercase tracking-wider text-[#131416]/60 font-semibold">
                  Delivery Assessment
                </span>
                <span className="text-xs font-semibold text-[#B8935C]">
                  Destination: {selectedCity}
                </span>
              </div>

              {qualifiesForFree ? (
                <div className="bg-emerald-50 border border-emerald-500/30 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>You Qualify for 100% FREE Delivery!</span>
                  </div>
                  <p className="text-xs text-emerald-700/90 leading-relaxed">
                    Your order meets the {formatPrice(deliverySettings.freeDeliveryThreshold)} threshold. You will pay Rs. 0 for courier delivery.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#131416]/70">Delivery Fee:</span>
                    <strong className="text-base text-[#131416] font-bold">
                      {formatPrice(deliverySettings.standardShippingFee)}
                    </strong>
                  </div>

                  {deliverySettings.freeDeliveryEnabled && (
                    <div className="space-y-1.5 bg-white border border-[#E7E3D8] p-3.5 rounded-xl">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#131416]/80 text-[11px]">
                          Add <strong>{formatPrice(remainingForFree)}</strong> more for Free Delivery
                        </span>
                        <span className="text-emerald-700 font-bold text-[11px]">{progressPercent}%</span>
                      </div>
                      <div className="w-full bg-[#E7E3D8] h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                <div className="bg-white border border-[#E7E3D8] p-3 rounded-xl">
                  <span className="text-[10px] uppercase text-[#131416]/50 block font-semibold">
                    Estimated Transit
                  </span>
                  <span className="font-semibold text-[#131416] mt-0.5 block">
                    {cityInfo.days}
                  </span>
                </div>
                <div className="bg-white border border-[#E7E3D8] p-3 rounded-xl">
                  <span className="text-[10px] uppercase text-[#131416]/50 block font-semibold">
                    Payment Method
                  </span>
                  <span className="font-semibold text-[#131416] mt-0.5 block">
                    Cash on Delivery & Card
                  </span>
                </div>
              </div>

              <button
                onClick={onBackToShop}
                className="w-full bg-[#131416] hover:bg-[#B8935C] text-white py-3 rounded-xl text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Explore Pret & Festive Garments</span>
              </button>
            </div>
          </div>
        </section>

        {/* 2. City Coverage & Transit Timelines Table */}
        <section className="space-y-6 text-left">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold">
              Nationwide Reach
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416]">
              Delivery Timelines by Region
            </h2>
            <p className="text-xs sm:text-sm text-[#131416]/70 max-w-2xl">
              We dispatch daily from our primary central hubs in Karachi and Lahore to guarantee the fastest possible delivery to your doorstep.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 space-y-3 shadow-xs hover:border-[#131416] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#E7E3D8] flex items-center justify-center text-[#B8935C]">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="font-editorial text-lg text-[#131416] font-medium">Karachi Metro</h3>
              <div className="text-xs space-y-1 text-[#131416]/80">
                <p><strong>Timeline:</strong> 1 to 2 Working Days</p>
                <p><strong>Courier:</strong> Trax / Rider / TCS</p>
                <p><strong>Express:</strong> Same-day available on request</p>
              </div>
            </div>

            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 space-y-3 shadow-xs hover:border-[#131416] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#E7E3D8] flex items-center justify-center text-[#B8935C]">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="font-editorial text-lg text-[#131416] font-medium">Lahore & Punjab</h3>
              <div className="text-xs space-y-1 text-[#131416]/80">
                <p><strong>Timeline:</strong> 2 to 3 Working Days</p>
                <p><strong>Courier:</strong> Leopards / TCS Express</p>
                <p><strong>COD:</strong> Available across all districts</p>
              </div>
            </div>

            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 space-y-3 shadow-xs hover:border-[#131416] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#E7E3D8] flex items-center justify-center text-[#B8935C]">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="font-editorial text-lg text-[#131416] font-medium">Islamabad & Rawalpindi</h3>
              <div className="text-xs space-y-1 text-[#131416]/80">
                <p><strong>Timeline:</strong> 2 to 3 Working Days</p>
                <p><strong>Courier:</strong> TCS / M&P Express</p>
                <p><strong>COD:</strong> Available across twin cities</p>
              </div>
            </div>

            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 space-y-3 shadow-xs hover:border-[#131416] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#E7E3D8] flex items-center justify-center text-[#B8935C]">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="font-editorial text-lg text-[#131416] font-medium">Rest of Pakistan</h3>
              <div className="text-xs space-y-1 text-[#131416]/80">
                <p><strong>Timeline:</strong> {deliverySettings.estimatedDeliveryDays}</p>
                <p><strong>Courier:</strong> TCS / Trax / Leopards</p>
                <p><strong>Coverage:</strong> 200+ towns & postal codes</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. 5-Step Order & Delivery Lifecycle */}
        <section className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-3xl p-6 sm:p-10 space-y-8 text-left">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold">
              Transparency & Care
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416]">
              How Your Order Is Processed & Delivered
            </h2>
            <p className="text-xs sm:text-sm text-[#131416]/70 max-w-2xl">
              From our cutting table to your front door, every garment passes thorough quality checks to arrive in immaculate condition.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              {
                step: '01',
                title: 'Order Placed',
                desc: 'Instant SMS & Email confirmation with your unique order reference.',
              },
              {
                step: '02',
                title: 'Atelier Tailoring',
                desc: 'Garment inspect, finishing hems, button audit, and gentle pressing.',
              },
              {
                step: '03',
                title: 'Luxury Bagging',
                desc: 'Packed inside our signature dust cover garment bag and moisture seal.',
              },
              {
                step: '04',
                title: 'Courier Dispatch',
                desc: 'Handed over to courier with live tracking number and SMS notification.',
              },
              {
                step: '05',
                title: 'Doorstep Delivery',
                desc: 'Cash on Delivery payment collection or contactless safe handover.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="bg-white border border-[#E7E3D8] rounded-2xl p-4 sm:p-5 space-y-2 shadow-xs"
              >
                <span className="font-editorial text-2xl font-bold text-[#B8935C]">{s.step}</span>
                <h3 className="font-semibold text-xs text-[#131416]">{s.title}</h3>
                <p className="text-[11px] text-[#131416]/70 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Active Courier Partners */}
        <section className="bg-white border border-[#E7E3D8] rounded-3xl p-6 sm:p-8 space-y-6 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E7E3D8] pb-4">
            <div>
              <h3 className="font-editorial text-xl sm:text-2xl text-[#131416]">
                Our Authorized Logistics Partners
              </h3>
              <p className="text-xs text-[#131416]/70 mt-0.5">
                Reliable trackable deliveries handled by top Pakistani couriers.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#B8935C] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Insured In-Transit Protection</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {deliverySettings.courierPartners.map((partner) => (
              <div
                key={partner}
                className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl px-4 py-3 flex items-center gap-2 text-xs font-semibold text-[#131416]"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{partner}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 5. FAQs Accordion */}
        <section className="space-y-6 text-left">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold">
              Got Questions?
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416]">
              Frequently Asked Questions About Delivery
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={faq.q}
                className="bg-white border border-[#E7E3D8] rounded-2xl overflow-hidden shadow-xs transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left text-xs sm:text-sm font-semibold text-[#131416] hover:bg-[#FAF8F5] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="text-[#B8935C] text-lg font-bold ml-3 shrink-0">
                    {openFaq === idx ? '−' : '+'}
                  </span>
                </button>
                {openFaq === idx && (
                  <div className="px-4 sm:px-5 pb-5 pt-1 text-xs text-[#131416]/75 leading-relaxed border-t border-[#E7E3D8]/50">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 6. Direct WhatsApp Concierge Help */}
        <section className="bg-[#131416] text-[#F9F8F5] rounded-3xl p-8 sm:p-12 text-center space-y-5">
          <span className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold">
            Urgent Inquiry or Live Tracking?
          </span>
          <h2 className="font-editorial text-2xl sm:text-4xl text-white font-normal max-w-xl mx-auto">
            Need urgent assistance or same-day dispatch?
          </h2>
          <p className="text-xs sm:text-sm text-[#F9F8F5]/70 max-w-lg mx-auto leading-relaxed">
            Our WhatsApp customer service team is on call to provide instant consignment tracking numbers, coordinate delivery times, or expedite rush orders.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href="https://wa.me/923203969419?text=Hello%20A.H%20Care%2C%20I%20have%20an%20inquiry%20regarding%20my%20delivery."
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20ba59] text-white px-6 py-3 rounded-xl text-xs uppercase tracking-wider font-semibold transition-colors flex items-center gap-2 shadow-md"
            >
              <Phone className="w-4 h-4" />
              <span>Chat on WhatsApp (0320-3969419)</span>
            </a>

            <button
              onClick={onBackToShop}
              className="border border-white/30 hover:border-white text-white px-6 py-3 rounded-xl text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </section>

      </div>
    </div>
  );
};
