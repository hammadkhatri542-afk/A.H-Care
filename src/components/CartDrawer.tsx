import React, { useState } from 'react';
import { X, Trash2, ArrowRight, ShoppingBag, ShieldCheck, Tag, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    discount,
    discountCode,
    applyDiscountCode,
    setIsCheckoutOpen,
  } = useCart();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState(false);

  if (!isCartOpen) return null;

  const FREE_SHIPPING_THRESHOLD = 4000;
  const progressToFreeShipping = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || items.length === 0 ? 0 : 250;
  const finalTotal = Math.max(0, subtotal - discount + shippingFee);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput) return;
    const success = applyDiscountCode(promoInput);
    if (!success) {
      setPromoError(true);
    } else {
      setPromoError(false);
      setPromoInput('');
    }
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-md bg-[#F9F8F5] border-l border-[#E7E3D8] shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-[#E7E3D8] bg-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#131416]" />
              <h2 className="font-editorial text-2xl text-[#131416] font-normal">
                Your Shopping Bag
              </h2>
              <span className="text-xs font-clean font-medium text-[#B8935C] tabular-nums">
                ({items.reduce((acc, i) => acc + i.quantity, 0)})
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-[#131416]/60 hover:text-[#131416] transition-colors cursor-pointer"
              aria-label="Close bag"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="bg-[#131416] text-[#F9F8F5] px-6 py-3 text-xs font-clean">
            <div className="flex justify-between items-center mb-1.5">
              <span>
                {remainingForFreeShipping === 0
                  ? '🎉 Free Shipping Unlocked!'
                  : `Add ${formatPrice(remainingForFreeShipping)} more for Free Nationwide Delivery`}
              </span>
              <span className="font-semibold tabular-nums text-[#B8935C]">
                {Math.round(progressToFreeShipping)}%
              </span>
            </div>
            <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#B8935C] h-full transition-all duration-500 ease-out"
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>

          {/* Items Container */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#EBE7DF] flex items-center justify-center text-[#131416]/40">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-editorial text-2xl text-[#131416]">Your Shopping Bag is Empty</h3>
                  <p className="text-xs text-[#131416]/65 font-clean max-w-xs mt-1.5 leading-relaxed">
                    Explore our latest ready-to-wear pret tunics, luxury linen co-ords, and festive ensembles.
                  </p>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="bg-[#131416] text-[#F9F8F5] px-7 py-3 text-xs uppercase tracking-wider font-semibold font-clean hover:bg-[#B8935C] hover:text-[#131416] transition-colors cursor-pointer shadow-xs"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}-${item.color}`}
                  className="flex gap-4 p-3.5 bg-white border border-[#E7E3D8] rounded-2xl shadow-2xs transition-all"
                >
                  {/* Garment Image or Atelier Monogram Badge */}
                  {item.product.image ? (
                    <div className="w-16 h-20 bg-[#FAF8F5] border border-[#E7E3D8] shrink-0 rounded-xl overflow-hidden relative">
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
                    <div className="w-16 h-20 bg-[#FAF8F5] border border-[#E7E3D8] shrink-0 rounded-xl flex flex-col items-center justify-center text-[#B8935C] font-editorial p-1 text-center">
                      <span className="font-bold text-sm tracking-widest">AH</span>
                      <span className="text-[9px] uppercase tracking-wider text-[#131416]/60 font-mono mt-0.5">Size {item.size}</span>
                    </div>
                  )}

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-editorial text-base text-[#131416] line-clamp-1">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.product.id, item.size, item.color)}
                          className="text-[#131416]/40 hover:text-red-600 transition-colors p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[11px] text-[#131416]/60 font-clean mt-0.5 space-x-2">
                        <span>Size: <strong className="text-[#131416]">{item.size}</strong></span>
                        <span>·</span>
                        <span>Tone: {item.color}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-[#E7E3D8] rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.size, item.color, -1)}
                          className="px-2.5 py-1 text-xs text-[#131416]/70 hover:bg-black/5 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="px-2.5 py-1 text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.size, item.color, 1)}
                          className="px-2.5 py-1 text-xs text-[#131416]/70 hover:bg-black/5 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      {/* Product Subtotal per item line */}
                      <div className="text-right">
                        <div className="font-clean text-sm font-semibold text-[#131416] tabular-nums">
                          {formatPrice(item.product.price * item.quantity)}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-[10px] text-[#131416]/50 tabular-nums">
                            ({formatPrice(item.product.price)} each)
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {items.length > 0 && (
            <div className="p-5 sm:p-6 bg-white border-t border-[#E7E3D8] space-y-4">
              {/* Promo code form */}
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#131416]/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Promo code (e.g. AH10)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl pl-8 pr-3 py-2 text-xs text-[#131416] uppercase placeholder:normal-case focus:outline-none focus:border-[#131416]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#131416] hover:bg-[#B8935C] text-white px-3.5 py-2 text-xs uppercase tracking-wider font-clean rounded-xl transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>
              {promoError && (
                <div className="text-[11px] text-red-600 font-clean">
                  Invalid coupon. Try <span className="font-mono font-bold">AH10</span> for 10% off.
                </div>
              )}

              {/* Subtotal & Breakdown */}
              <div className="space-y-1.5 text-xs font-clean text-[#131416]/75">
                <div className="flex justify-between">
                  <span>Product Subtotal</span>
                  <span className="font-semibold text-[#131416] tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#B8935C]">
                    <span>Promo Discount ({discountCode})</span>
                    <span className="tabular-nums">-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Nationwide Courier Shipping</span>
                  <span className="tabular-nums">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-700 font-medium">Free</span>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E7E3D8] text-base font-semibold text-[#131416]">
                  <span>Total Amount</span>
                  <span className="tabular-nums">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              {/* Action Buttons: Proceed to Checkout & Continue Shopping */}
              <div className="space-y-2">
                <button
                  onClick={handleCheckout}
                  className="w-full bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] py-3.5 text-xs font-semibold uppercase tracking-widest font-clean rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-full bg-[#F9F8F5] hover:bg-[#EBE7DF] border border-[#E7E3D8] text-[#131416] py-2.5 text-xs font-medium uppercase tracking-wider font-clean rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Continue Shopping</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#131416]/50 uppercase tracking-wider font-clean pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B8935C]" />
                <span>Secure Checkout · Cash on Delivery & Credit/Debit Cards</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
