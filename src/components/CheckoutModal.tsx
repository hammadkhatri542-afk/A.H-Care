import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Printer,
  ChevronRight,
  Plus,
  Minus,
  Trash2,
  Tag,
  Clock,
  MapPin,
  Phone,
  Mail,
  User,
  Lock,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { createOrderInSupabase, SaveOrderResult } from '../services/supabaseService';
import { CheckoutFormState, CheckoutValidationErrors } from '../types';
import { formatPrice } from '../utils/format';

type CheckoutStep = 'review-cart' | 'customer-info' | 'payment-summary' | 'confirmation';

export const CheckoutModal: React.FC = () => {
  const {
    items,
    subtotal,
    discount,
    discountCode,
    applyDiscountCode,
    updateQuantity,
    removeFromCart,
    clearCart,
    isCheckoutOpen,
    setIsCheckoutOpen,
    showNotification,
    deliverySettings,
    calculateShippingFee,
  } = useCart();

  const [currentStep, setCurrentStep] = useState<CheckoutStep>('review-cart');
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState<CheckoutFormState>({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    notes: '',
    paymentMethod: 'cod',
  });

  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Confirmed order data
  const [orderResult, setOrderResult] = useState<SaveOrderResult | null>(null);
  const [completedOrderItems, setCompletedOrderItems] = useState(items);
  const [completedOrderTotal, setCompletedOrderTotal] = useState(0);

  if (!isCheckoutOpen) return null;

  const shippingFee = items.length === 0 ? 0 : calculateShippingFee(subtotal);
  const finalTotal = Math.max(0, subtotal - discount + shippingFee);

  // Validation functions
  const validateCustomerInfo = (): boolean => {
    const newErrors: CheckoutValidationErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Please enter your full name.';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required for courier delivery.';
    } else if (!/^[+0-9\s\-()]{7,20}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid contact number.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required for order confirmation.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email address.';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Complete delivery address is required.';
    } else if (formData.address.trim().length < 5) {
      newErrors.address = 'Please provide house/apartment number and street name.';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'Please enter your city.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    if (!promoInput.trim()) return;
    const success = applyDiscountCode(promoInput);
    if (!success) {
      setPromoError('Coupon not found. Try "AH10" for 10% off');
    } else {
      setPromoInput('');
    }
  };

  const handleNextToCustomerInfo = () => {
    if (items.length === 0) {
      showNotification('Your shopping bag is currently empty.');
      return;
    }
    setCurrentStep('customer-info');
  };

  const handleNextToPaymentSummary = () => {
    if (validateCustomerInfo()) {
      setCurrentStep('payment-summary');
    }
  };

  const handlePlaceOrder = async () => {
    if (!validateCustomerInfo()) {
      setCurrentStep('customer-info');
      return;
    }

    if (items.length === 0) {
      setSubmitError('Your cart is empty. Please add items before placing an order.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const snapshotItems = [...items];
    const snapshotTotal = finalTotal;

    try {
      const result = await createOrderInSupabase({
        customer: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
          notes: formData.notes,
        },
        cartItems: snapshotItems,
        subtotal,
        discount,
        discountCode: discount > 0 ? discountCode : undefined,
        shippingFee,
        totalAmount: snapshotTotal,
        paymentMethod: formData.paymentMethod,
      });

      if (result.success) {
        setCompletedOrderItems(snapshotItems);
        setCompletedOrderTotal(snapshotTotal);
        setOrderResult(result);
        clearCart();
        setCurrentStep('confirmation');
      } else {
        setSubmitError(
          result.error ||
            'There was an issue processing your order. Please check your connection and try again.'
        );
      }
    } catch (err: any) {
      setSubmitError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    if (currentStep === 'confirmation') {
      setCurrentStep('review-cart');
      setOrderResult(null);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn font-clean">
      <div
        className="relative bg-white border border-[#E7E3D8] rounded-3xl overflow-hidden w-full max-w-3xl shadow-2xl my-6 text-left flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="border-b border-[#E7E3D8] p-5 sm:p-6 flex items-center justify-between bg-[#FDFCFA]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#131416] text-[#F9F8F5] flex items-center justify-center font-editorial font-bold text-base">
              AH
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-[#B8935C]" />
                <span>Secure SSL Checkout</span>
                <span className="w-1 h-1 rounded-full bg-[#B8935C]" />
                <span className="text-[#131416]/70 italic font-medium">A.H Care</span>
              </div>
              <h2 className="font-editorial text-xl sm:text-2xl text-[#131416] font-normal leading-tight">
                {currentStep === 'confirmation' ? 'Order Confirmation' : 'Complete Your Order'}
              </h2>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 text-[#131416]/50 hover:text-[#131416] transition-colors rounded-xs hover:bg-[#F9F8F5] cursor-pointer"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Tabs */}
        {currentStep !== 'confirmation' && (
          <div className="border-b border-[#E7E3D8] bg-[#F9F8F5] px-5 py-3">
            <nav className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setCurrentStep('review-cart')}
                className={`flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                  currentStep === 'review-cart'
                    ? 'text-[#131416] font-bold border-b-2 border-[#131416] pb-0.5'
                    : 'text-[#131416]/50 hover:text-[#131416]'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-[#131416] text-white text-[9px] flex items-center justify-center">
                  1
                </span>
                <span>Review Cart ({items.reduce((s, i) => s + i.quantity, 0)})</span>
              </button>

              <ChevronRight className="w-3.5 h-3.5 text-[#131416]/30" />

              <button
                type="button"
                onClick={() => items.length > 0 && setCurrentStep('customer-info')}
                className={`flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                  currentStep === 'customer-info'
                    ? 'text-[#131416] font-bold border-b-2 border-[#131416] pb-0.5'
                    : 'text-[#131416]/50 hover:text-[#131416]'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-[#131416] text-white text-[9px] flex items-center justify-center">
                  2
                </span>
                <span>Delivery Address</span>
              </button>

              <ChevronRight className="w-3.5 h-3.5 text-[#131416]/30" />

              <button
                type="button"
                onClick={() => validateCustomerInfo() && setCurrentStep('payment-summary')}
                className={`flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                  currentStep === 'payment-summary'
                    ? 'text-[#131416] font-bold border-b-2 border-[#131416] pb-0.5'
                    : 'text-[#131416]/50 hover:text-[#131416]'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-[#131416] text-white text-[9px] flex items-center justify-center">
                  3
                </span>
                <span>Payment & Confirm</span>
              </button>
            </nav>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 text-xs">
          {/* STEP 1: REVIEW CART */}
          {currentStep === 'review-cart' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#131416]">
                    1. Review Your Items
                  </h3>
                  <p className="text-xs text-[#131416]/60 mt-0.5">
                    Check your sizes, colors, and quantities before continuing.
                  </p>
                </div>
                <span className="text-xs text-[#B8935C] font-semibold">
                  {items.length} {items.length === 1 ? 'Item' : 'Items'}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="py-12 text-center space-y-4 bg-[#F9F8F5] border border-dashed border-[#E7E3D8] p-6">
                  <ShoppingBag className="w-10 h-10 text-[#131416]/30 mx-auto" />
                  <p className="text-sm text-[#131416]/70">Your shopping bag is empty.</p>
                  <button
                    onClick={handleClose}
                    className="bg-[#131416] text-[#F9F8F5] px-6 py-2.5 text-xs uppercase tracking-widest hover:bg-[#B8935C] transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Item List */}
                  <div className="divide-y divide-[#E7E3D8] border border-[#E7E3D8] rounded-2xl overflow-hidden">
                    {items.map((item, idx) => (
                      <div
                        key={`${item.product.id}-${item.size}-${item.color}-${idx}`}
                        className="p-4 flex gap-4 items-center bg-white hover:bg-[#FDFDFC] transition-colors"
                      >
                        {item.product.image ? (
                          <div className="w-14 h-16 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl shrink-0 overflow-hidden relative">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-full h-full object-cover object-top"
                            />
                            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[8px] font-mono px-1 rounded">
                              {item.size}
                            </span>
                          </div>
                        ) : (
                          <div className="w-14 h-16 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl shrink-0 flex flex-col items-center justify-center text-[#B8935C] font-editorial p-1 text-center">
                            <span className="font-bold text-sm tracking-widest">AH</span>
                            <span className="text-[9px] uppercase tracking-wider text-[#131416]/60 font-mono mt-0.5">Size {item.size}</span>
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold">
                                {item.product.categoryLabel}
                              </div>
                              <h4 className="font-editorial text-base text-[#131416] truncate font-medium">
                                {item.product.name}
                              </h4>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-semibold text-sm text-[#131416] tabular-nums">
                                {formatPrice(item.product.price * item.quantity)}
                              </span>
                              <div className="text-[10px] text-[#131416]/50">
                                ({formatPrice(item.product.price)} each)
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-[#131416]/70 mt-2">
                            <span className="inline-flex items-center gap-1 bg-[#F9F8F5] px-2 py-0.5 border border-[#E7E3D8] rounded-md">
                              Size: <strong className="text-[#131416]">{item.size}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1.5 bg-[#F9F8F5] px-2 py-0.5 border border-[#E7E3D8] rounded-md">
                              Color: <strong className="text-[#131416]">{item.color}</strong>
                            </span>
                          </div>

                          {/* Quantity & Delete */}
                          <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#F0ECE1]">
                            <div className="flex items-center border border-[#E7E3D8] bg-[#F9F8F5] rounded-lg overflow-hidden">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.product.id, item.size, item.color, -1)}
                                className="p-1 hover:bg-[#E7E3D8] text-[#131416] transition-colors cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-3 text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.product.id, item.size, item.color, 1)}
                                className="p-1 hover:bg-[#E7E3D8] text-[#131416] transition-colors cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id, item.size, item.color)}
                              className="text-[11px] text-red-600/80 hover:text-red-700 flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Promo Code Box */}
                  <div className="bg-[#F9F8F5] border border-[#E7E3D8] rounded-2xl p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-between">
                    <div className="flex items-center gap-2 text-xs text-[#131416]/70">
                      <Tag className="w-4 h-4 text-[#B8935C]" />
                      <span>Have a discount coupon?</span>
                    </div>

                    <form onSubmit={handleApplyPromo} className="flex gap-2 flex-1 max-w-xs">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="e.g. AH10"
                        className="bg-white border border-[#E7E3D8] rounded-xl px-3 py-1.5 text-xs text-[#131416] uppercase focus:outline-none focus:border-[#131416] flex-1"
                      />
                      <button
                        type="submit"
                        className="bg-[#131416] hover:bg-[#B8935C] text-white rounded-xl px-3.5 py-1.5 text-xs uppercase tracking-wider transition-colors cursor-pointer shrink-0 font-semibold"
                      >
                        Apply
                      </button>
                    </form>
                  </div>
                  {promoError && (
                    <p className="text-[11px] text-red-600">{promoError}</p>
                  )}

                  {/* Summary Breakdown */}
                  <div className="bg-[#F9F8F5] border border-[#E7E3D8] rounded-2xl p-4 space-y-2">
                    <div className="flex justify-between text-[#131416]/70">
                      <span>Subtotal:</span>
                      <span className="font-semibold text-[#131416] tabular-nums">{formatPrice(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[#B8935C]">
                        <span>Discount ({discountCode}):</span>
                        <span className="tabular-nums font-semibold">-{formatPrice(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#131416]/70">
                      <span>Shipping Fee:</span>
                      <span>
                        {shippingFee === 0
                          ? `Free Shipping (Over ${formatPrice(deliverySettings.freeDeliveryThreshold)})`
                          : formatPrice(shippingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#E7E3D8] text-sm font-bold text-[#131416]">
                      <span>Estimated Total:</span>
                      <span className="tabular-nums">{formatPrice(finalTotal)}</span>
                    </div>
                  </div>

                  {/* Next Step CTA */}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={handleNextToCustomerInfo}
                      className="w-full sm:w-auto bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] px-8 py-3.5 text-xs uppercase tracking-widest font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>Continue to Delivery Address</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: CUSTOMER CONTACT & DELIVERY */}
          {currentStep === 'customer-info' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#131416]">
                  2. Shipping & Contact Information
                </h3>
                <p className="text-xs text-[#131416]/60 mt-0.5">
                  Enter the address where you want your parcel delivered.
                </p>
              </div>

              <div className="space-y-4">
                {/* Full Name & Phone Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1 flex items-center gap-1">
                      <User className="w-3 h-3 text-[#B8935C]" />
                      <span>Full Name *</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ayesha Khan"
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData({ ...formData, fullName: e.target.value });
                        if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                      }}
                      className={`w-full bg-[#F9F8F5] border rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none transition-colors ${
                        errors.fullName ? 'border-red-500 bg-red-50/20' : 'border-[#E7E3D8] focus:border-[#131416]'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#B8935C]" />
                      <span>Phone / Mobile Number *</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="0300-1234567 or +92 300 1234567"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (errors.phone) setErrors({ ...errors, phone: undefined });
                      }}
                      className={`w-full bg-[#F9F8F5] border rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none transition-colors ${
                        errors.phone ? 'border-red-500 bg-red-50/20' : 'border-[#E7E3D8] focus:border-[#131416]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Email Address & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-[#B8935C]" />
                      <span>Email Address (for order tracking) *</span>
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. ayesha@example.com"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      className={`w-full bg-[#F9F8F5] border rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none transition-colors ${
                        errors.email ? 'border-red-500 bg-red-50/20' : 'border-[#E7E3D8] focus:border-[#131416]'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#B8935C]" />
                      <span>City *</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Karachi, Lahore, Islamabad, London..."
                      value={formData.city}
                      onChange={(e) => {
                        setFormData({ ...formData, city: e.target.value });
                        if (errors.city) setErrors({ ...errors, city: undefined });
                      }}
                      className={`w-full bg-[#F9F8F5] border rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none transition-colors ${
                        errors.city ? 'border-red-500 bg-red-50/20' : 'border-[#E7E3D8] focus:border-[#131416]'
                      }`}
                    />
                    {errors.city && (
                      <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.city}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Complete Street Address */}
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#B8935C]" />
                    <span>Complete Street Address (House/Apartment #, Street, Area) *</span>
                  </label>
                  <input
                    type="text"
                    placeholder="House # 12-B, Street 4, Block 5, Clifton"
                    value={formData.address}
                    onChange={(e) => {
                      setFormData({ ...formData, address: e.target.value });
                      if (errors.address) setErrors({ ...errors, address: undefined });
                    }}
                    className={`w-full bg-[#F9F8F5] border rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none transition-colors ${
                      errors.address ? 'border-red-500 bg-red-50/20' : 'border-[#E7E3D8] focus:border-[#131416]'
                    }`}
                  />
                  {errors.address && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{errors.address}</span>
                    </p>
                  )}
                </div>

                {/* Postal Code & Courier Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                      Postal Code (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 75600"
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                      Delivery Instructions (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Call before arrival"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex items-center justify-between pt-4 border-t border-[#E7E3D8]">
                <button
                  type="button"
                  onClick={() => setCurrentStep('review-cart')}
                  className="text-xs text-[#131416]/70 hover:text-[#131416] flex items-center gap-1.5 uppercase tracking-wider font-semibold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextToPaymentSummary}
                  className="bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] px-7 py-3 text-xs uppercase tracking-widest font-semibold transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>Proceed to Payment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT METHOD & FINAL ORDER SUMMARY */}
          {currentStep === 'payment-summary' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#131416]">
                  3. Select Payment Method
                </h3>
                <p className="text-xs text-[#131416]/60 mt-0.5">
                  Choose your preferred payment method to finalize your order.
                </p>
              </div>

              {/* Payment Option Selector */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentMethod: 'cod' })}
                    className={`p-4 border rounded-2xl text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                      formData.paymentMethod === 'cod'
                        ? 'border-[#131416] bg-[#F9F8F5] shadow-xs'
                        : 'border-[#E7E3D8] hover:border-[#131416]/50'
                    }`}
                  >
                    <div className="p-2 bg-white border border-[#E7E3D8] rounded-xl text-[#B8935C] shrink-0 mt-0.5">
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#131416]">
                        Cash on Delivery (COD)
                      </div>
                      <div className="text-[11px] text-[#131416]/70 mt-1">
                        Pay cash when the rider delivers your parcel to your doorstep.
                      </div>
                      <span className="inline-block mt-2 text-[10px] font-semibold text-[#B8935C] uppercase tracking-wider">
                        Most Popular Choice
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentMethod: 'card' })}
                    className={`p-4 border rounded-2xl text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                      formData.paymentMethod === 'card'
                        ? 'border-[#131416] bg-[#F9F8F5] shadow-xs'
                        : 'border-[#E7E3D8] hover:border-[#131416]/50'
                    }`}
                  >
                    <div className="p-2 bg-white border border-[#E7E3D8] rounded-xl text-[#B8935C] shrink-0 mt-0.5">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#131416]">
                        Debit / Credit Card
                      </div>
                      <div className="text-[11px] text-[#131416]/70 mt-1">
                        Visa, MasterCard, or UnionPay. Secure & Contactless.
                      </div>
                      <span className="inline-block mt-2 text-[10px] font-semibold text-[#131416]/60 uppercase tracking-wider">
                        Instant Online Processing
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Delivery Destination Snapshot */}
              <div className="bg-[#F9F8F5] border border-[#E7E3D8] rounded-2xl p-4 text-xs space-y-1.5 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-2">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[#131416]/70">
                    Delivering To:
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep('customer-info')}
                    className="text-[11px] text-[#B8935C] hover:underline font-semibold cursor-pointer"
                  >
                    Change
                  </button>
                </div>
                <div className="text-[#131416]">
                  <strong className="font-semibold">{formData.fullName}</strong> · {formData.phone}
                </div>
                <div className="text-[#131416]/70">
                  {formData.address}, {formData.city} {formData.postalCode ? `(${formData.postalCode})` : ''}
                </div>
                <div className="text-[#131416]/70 text-[11px]">
                  Order updates sent to: <span className="font-medium text-[#131416]">{formData.email}</span>
                </div>
              </div>

              {/* Order Summary */}
              <div className="border border-[#E7E3D8] rounded-2xl p-4 space-y-3 bg-white shadow-xs">
                <div className="text-[11px] uppercase tracking-wider font-bold text-[#131416] border-b border-[#E7E3D8] pb-2">
                  Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[#131416]/80">
                    <span>Items Subtotal:</span>
                    <span className="font-semibold tabular-nums">{formatPrice(subtotal)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-[#B8935C]">
                      <span>Discount ({discountCode}):</span>
                      <span className="tabular-nums font-semibold">-{formatPrice(discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#131416]/80">
                    <span>Delivery Charges:</span>
                    <span>
                      {shippingFee === 0 ? (
                        <span className="text-emerald-700 font-semibold">Free Delivery</span>
                      ) : (
                        formatPrice(shippingFee)
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between pt-2.5 border-t border-[#E7E3D8] text-base font-bold text-[#131416]">
                    <span>Total Payable:</span>
                    <span className="tabular-nums text-lg">{formatPrice(finalTotal)}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F0ECE1] flex items-center justify-between text-[11px] text-[#131416]/60">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#B8935C]" />
                    <span>Estimated delivery time: {deliverySettings.estimatedDeliveryDays}</span>
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Secure Checkout</span>
                  </span>
                </div>
              </div>

              {/* Error Callout */}
              {submitError && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <strong className="font-bold">Error:</strong> {submitError}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep('customer-info')}
                  disabled={isSubmitting}
                  className="text-xs text-[#131416]/70 hover:text-[#131416] flex items-center gap-1.5 uppercase tracking-wider font-semibold cursor-pointer disabled:opacity-50"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting}
                  className="bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] px-8 py-3.5 text-xs uppercase tracking-widest font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Placing Order...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm & Place Order · {formatPrice(finalTotal)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: ORDER CONFIRMATION */}
          {currentStep === 'confirmation' && orderResult && (
            <div className="py-2 space-y-6">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div>
                  <div className="text-xs uppercase tracking-widest text-[#B8935C] font-semibold">
                    Order Placed Successfully
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-4xl text-[#131416] font-normal mt-1">
                    Thank You, {formData.fullName.split(' ')[0]}!
                  </h2>
                  <p className="text-xs sm:text-sm text-[#131416]/70 mt-1 max-w-md mx-auto">
                    We have received your order. A confirmation has been sent to{' '}
                    <strong className="text-[#131416]">{formData.email}</strong>.
                  </p>
                </div>
              </div>

              {/* Order Card */}
              <div className="bg-[#F9F8F5] border border-[#E7E3D8] rounded-2xl p-5 space-y-3 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E7E3D8] pb-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#131416]/60">
                      Order Number
                    </span>
                    <div className="font-mono text-xl font-bold text-[#131416]">
                      {orderResult.orderReference}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase tracking-wider text-[#131416]/60 block">
                      Status
                    </span>
                    <span className="inline-block px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-semibold rounded-md mt-0.5">
                      Confirmed & In Process
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                  <div>
                    <span className="text-[#131416]/60 block text-[10px] uppercase tracking-wider">
                      Estimated Delivery
                    </span>
                    <strong className="text-[#131416] flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-[#B8935C]" />
                      <span>3 to 5 Working Days</span>
                    </strong>
                  </div>

                  <div>
                    <span className="text-[#131416]/60 block text-[10px] uppercase tracking-wider">
                      Payment Mode
                    </span>
                    <strong className="text-[#131416] uppercase mt-0.5 block">
                      {formData.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Debit / Credit Card'}
                    </strong>
                  </div>

                  <div>
                    <span className="text-[#131416]/60 block text-[10px] uppercase tracking-wider">
                      Total Amount
                    </span>
                    <strong className="text-[#131416] text-sm tabular-nums mt-0.5 block">
                      {formatPrice(completedOrderTotal)}
                    </strong>
                  </div>
                </div>

                <div className="border-t border-[#E7E3D8] pt-2 text-[#131416]/70 text-[11px]">
                  <strong>Shipping Address:</strong> {formData.fullName}, {formData.address}, {formData.city}. Contact: {formData.phone}
                </div>
              </div>

              {/* Garment Manifest */}
              <div className="border border-[#E7E3D8] rounded-2xl overflow-hidden divide-y divide-[#E7E3D8]">
                <div className="bg-[#FAF8F5] px-4 py-2 text-[11px] uppercase tracking-wider font-semibold text-[#131416]">
                  Order Items
                </div>
                {completedOrderItems.map((item, idx) => (
                  <div
                    key={`receipt-${item.product.id}-${idx}`}
                    className="p-3 flex items-center justify-between gap-3 text-xs bg-white"
                  >
                    <div className="flex items-center gap-3">
                      {item.product.image ? (
                        <div className="w-12 h-14 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl shrink-0 overflow-hidden relative">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-14 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl shrink-0 flex flex-col items-center justify-center text-[#B8935C] font-editorial p-1 text-center">
                          <span className="font-bold text-xs tracking-widest">AH</span>
                          <span className="text-[8px] uppercase tracking-wider text-[#131416]/60 font-mono mt-0.5">{item.size}</span>
                        </div>
                      )}
                      <div>
                        <h5 className="font-editorial text-sm font-semibold text-[#131416]">
                          {item.product.name}
                        </h5>
                        <div className="text-[11px] text-[#131416]/60 mt-0.5">
                          Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-semibold tabular-nums text-[#131416]">
                      {formatPrice(item.product.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="w-full sm:w-auto border border-[#131416] hover:bg-[#F9F8F5] text-[#131416] px-6 py-3 text-xs uppercase tracking-widest font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto bg-[#131416] hover:bg-[#B8935C] text-white px-8 py-3 text-xs uppercase tracking-widest font-semibold rounded-xl transition-colors cursor-pointer shadow-sm"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
