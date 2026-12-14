import React, { useState, useEffect } from 'react';
import { X, Check, ShieldCheck, Truck, RefreshCw, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { RatingStars } from './RatingStars';
import { formatPrice } from '../utils/format';

interface ProductQuickViewProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductQuickView: React.FC<ProductQuickViewProps> = ({ product, onClose }) => {
  const { addToCart, navigateToProduct, setIsSizeGuideOpen } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.availableSizes[0] || 'L');
      setSelectedColor(product.colors[0] || 'Default');
      setQuantity(1);
      setIsAdded(false);
    }
  }, [product]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!product) return null;

  const handleAdd = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 1200);
  };

  const handleGoToDetails = () => {
    onClose();
    navigateToProduct(product.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs transition-opacity animate-fadeIn">
      <div
        className="relative w-full max-w-4xl bg-white border border-[#E7E3D8] rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col md:flex-row text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-[#131416]/60 hover:text-[#131416] bg-white/80 rounded-full hover:bg-white transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Garment Photo or Atelier Garment Dossier */}
        <div className="md:w-1/2 bg-[#FAF8F5] border-b md:border-b-0 md:border-r border-[#E7E3D8] overflow-hidden flex flex-col justify-between rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none">
          {product.image ? (
            <div className="relative w-full h-full min-h-[340px] md:min-h-[460px] overflow-hidden group">
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-colors" />

              {product.badge && (
                <div className="absolute top-4 left-4 bg-[#131416]/90 backdrop-blur-xs text-[#F9F8F5] text-[10px] uppercase tracking-widest font-clean px-3 py-1.5 rounded-xl border border-[#B8935C]/30 shadow-md">
                  {product.badge}
                </div>
              )}

              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-xs p-3.5 rounded-2xl border border-[#E7E3D8] flex items-center justify-between text-xs shadow-xs">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold">
                    Fabric & Cut
                  </div>
                  <div className="font-editorial text-sm font-medium text-[#131416] line-clamp-1">
                    {product.fabric}
                  </div>
                </div>
                <span className="font-mono text-[11px] bg-[#FAF8F5] border border-[#E7E3D8] px-2.5 py-1 rounded-lg font-semibold text-[#131416]">
                  Sizes {product.availableSizes?.join(' · ') || 'L · XL'}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-6 sm:p-8 flex flex-col justify-between h-full space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-[#E7E3D8] text-[#B8935C] flex items-center justify-center font-editorial font-bold text-xl shadow-xs">
                    AH
                  </div>
                  {product.badge && (
                    <div className="bg-[#131416] text-[#F9F8F5] text-[10px] uppercase tracking-widest font-clean px-3 py-1 rounded-lg">
                      {product.badge}
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold font-clean block">
                    Atelier Craftsmanship
                  </span>
                  <h3 className="font-editorial text-2xl text-[#131416] font-medium mt-0.5">
                    {product.name}
                  </h3>
                </div>

                <div className="space-y-3 pt-2 text-xs font-clean">
                  <div className="bg-white border border-[#E7E3D8] rounded-xl p-3">
                    <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold block">
                      Fabric Composition
                    </span>
                    <span className="font-medium text-[#131416]">{product.fabric}</span>
                  </div>

                  <div className="bg-white border border-[#E7E3D8] rounded-xl p-3">
                    <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold block">
                      Cut & Fit
                    </span>
                    <span className="font-medium text-[#131416]">{product.fit}</span>
                  </div>

                  <div className="bg-white border border-[#E7E3D8] rounded-xl p-3">
                    <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold block">
                      Tailored Sizes
                    </span>
                    <div className="flex gap-2 mt-1">
                      <span className="px-2 py-0.5 bg-[#FAF8F5] border border-[#E7E3D8] rounded font-mono text-[11px] font-semibold">
                        Size L (Bust 42-44")
                      </span>
                      <span className="px-2 py-0.5 bg-[#FAF8F5] border border-[#E7E3D8] rounded font-mono text-[11px] font-semibold">
                        Size XL (Bust 46-48")
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-[#131416]/60 pt-4 border-t border-[#E7E3D8] mt-4">
                French-stitched seams · Master hand-finishing · Pure breathable luxury
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Contiguous Purchase Module */}
        <div className="md:w-1/2 p-6 sm:p-8 overflow-y-auto flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category & Sku */}
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-[#B8935C] font-semibold font-clean">
                {product.categoryLabel}
              </span>
              <span className="text-[10px] text-[#131416]/40 font-mono">
                {product.sku || 'AH-GARMENT'}
              </span>
            </div>

            {/* Product Title */}
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416] font-normal leading-tight">
              {product.name}
            </h2>

            {/* Customer Rating UI */}
            <div className="flex items-center gap-2">
              <RatingStars
                rating={product.rating}
                reviewCount={product.reviewCount}
                size="xs"
                showScore={true}
                showCount={true}
              />
              <span className="text-[#131416]/30">·</span>
              <button
                onClick={handleGoToDetails}
                className="text-xs text-[#B8935C] hover:underline font-clean cursor-pointer"
              >
                {product.reviewCount} Reviews
              </button>
            </div>

            {/* Price with discount when applicable */}
            <div className="flex items-baseline gap-3">
              <span className="font-clean text-2xl font-bold text-[#131416] tabular-nums">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="font-clean text-sm text-[#131416]/40 line-through tabular-nums">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="bg-[#B8935C]/15 text-[#131416] text-[10px] font-semibold font-clean px-2 py-0.5 uppercase tracking-wider">
                  Bachat {formatPrice(product.originalPrice - product.price)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-[#131416]/75 font-clean leading-relaxed">
              {product.description}
            </p>

            {/* Color Palette Selector with Swatches */}
            <div className="pt-2">
              <div className="text-[11px] uppercase tracking-wider text-[#131416]/60 font-clean mb-2">
                Color Option: <strong className="text-[#131416] font-medium">{selectedColor}</strong>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const hex = product.colorHexMap?.[c] || '#DDD6C6';
                  return (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-clean border transition-all cursor-pointer ${
                        selectedColor === c
                          ? 'border-[#131416] bg-[#131416] text-white font-medium shadow-xs'
                          : 'border-[#E7E3D8] text-[#131416]/70 hover:border-[#131416]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: hex }}
                      />
                      <span>{c}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider font-clean mb-2">
                <span className="text-[#131416]/60 font-semibold">Select Size:</span>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-[#B8935C] cursor-pointer hover:underline hover:text-[#131416] transition-colors"
                >
                  Size Guide & Measurements (L & XL)
                </button>
              </div>
              <div className="flex gap-2">
                {product.availableSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-10 px-4 text-xs font-semibold font-clean flex items-center justify-center gap-1.5 border rounded-xl transition-all cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#131416] text-white border-[#131416]'
                        : 'border-[#E7E3D8] text-[#131416]/80 hover:border-[#131416] bg-white'
                    }`}
                  >
                    <span>Size {size}</span>
                    {size === 'L' && <span className="text-[10px] opacity-60 font-normal">(42-44")</span>}
                    {size === 'XL' && <span className="text-[10px] opacity-60 font-normal">(46-48")</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Fabric & Care Specs */}
            <div className="bg-[#F9F8F5] p-3.5 border border-[#E7E3D8] rounded-2xl space-y-1.5 text-xs font-clean">
              <div className="flex items-start justify-between">
                <span className="text-[#131416]/60">Fabric:</span>
                <span className="text-[#131416] font-medium text-right">{product.fabric}</span>
              </div>
              <div className="flex items-start justify-between">
                <span className="text-[#131416]/60">Fit:</span>
                <span className="text-[#131416] font-medium">{product.fit}</span>
              </div>
              <div className="flex items-start justify-between">
                <span className="text-[#131416]/60">Care:</span>
                <span className="text-[#131416] font-medium">{product.care}</span>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="space-y-3 pt-4 border-t border-[#E7E3D8]">
            <div className="flex gap-3">
              {/* Quantity Stepper */}
              <div className="flex items-center border border-[#E7E3D8] bg-white rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 text-xs text-[#131416] hover:bg-black/5 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="px-3 py-2 text-xs font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-2 text-xs text-[#131416] hover:bg-black/5 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {/* Add to Bag Button */}
              <button
                onClick={handleAdd}
                className="flex-1 bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] py-3.5 px-6 text-xs font-semibold uppercase tracking-widest font-clean rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {isAdded ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag · {formatPrice(product.price * quantity)}</span>
                  </>
                )}
              </button>
            </div>

            {/* Link to Full Product Details Page */}
            <button
              onClick={handleGoToDetails}
              className="w-full text-center text-xs font-medium text-[#131416] hover:text-[#B8935C] font-clean flex items-center justify-center gap-1.5 py-1 transition-colors cursor-pointer"
            >
              <span>View Full Product Details & Client Reviews</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Trust Assurances */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-[#131416]/65 font-clean">
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#B8935C] shrink-0" />
                <span>Express Courier</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#B8935C] shrink-0" />
                <span>14-Day Exchanges</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B8935C] shrink-0" />
                <span>Authentic Atelier</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
