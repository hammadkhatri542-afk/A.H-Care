import React, { useState, useEffect } from 'react';
import { ShoppingBag, Check, Eye } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { RatingStars } from './RatingStars';
import { formatPrice } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onOpenQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenQuickView }) => {
  const { addToCart, navigateToProduct } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>(product.availableSizes[0] || 'L');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] || 'Default');
  const [isAdded, setIsAdded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(true);

  useEffect(() => {
    setImageLoaded(true);
  }, [product.image]);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, selectedSize, selectedColor, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleCardClick = () => {
    navigateToProduct(product.id);
  };

  return (
    <article
      onClick={handleCardClick}
      className="group cursor-pointer bg-white border border-[#E7E3D8] hover:border-[#B8935C]/60 rounded-2xl transition-all duration-300 flex flex-col h-full overflow-hidden hover:-translate-y-1 hover:shadow-xl relative"
    >
      {/* Product Image Stage (Responsive 3:4 aspect ratio) or Atelier fallback */}
      {product.image ? (
        <div className="relative aspect-[3/4] overflow-hidden bg-[#FAF8F5] rounded-t-2xl">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-colors" />

          {/* Corner Badge */}
          {product.badge && (
            <div className="absolute top-3 left-3 bg-[#131416]/90 backdrop-blur-xs text-[#F9F8F5] text-[10px] uppercase tracking-wider font-clean px-2.5 py-1 rounded-lg border border-[#B8935C]/30 shadow-xs">
              {product.badge}
            </div>
          )}

          {/* Quick View Button */}
          {onOpenQuickView && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenQuickView(product);
              }}
              className="absolute top-3 right-3 p-2 bg-white/95 hover:bg-white text-[#131416] rounded-xl shadow-md transition-all cursor-pointer opacity-0 group-hover:opacity-100 transform translate-y-1 group-hover:translate-y-0"
              aria-label="Quick View Preview"
              title="Quick View"
            >
              <Eye className="w-4 h-4 text-[#131416]" />
            </button>
          )}

          {/* Available Sizes Pill */}
          <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-0.5 rounded-md text-[10px] font-mono font-medium text-[#131416] shadow-2xs border border-[#E7E3D8]">
            Sizes: {product.availableSizes?.join(', ') || 'L, XL'}
          </div>
        </div>
      ) : (
        /* Product Atelier Stage (No photo, pure luxury branding) */
        <div className="relative bg-[#FAF8F5] border-b border-[#E7E3D8] rounded-t-2xl p-5 overflow-hidden flex flex-col justify-between min-h-[140px] group-hover:bg-[#F6F2EB] transition-colors">
          <div className="flex items-start justify-between gap-2">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E7E3D8] text-[#B8935C] font-editorial font-bold text-base flex items-center justify-center shadow-2xs">
              AH
            </div>

            <div className="flex items-center gap-2">
              {product.badge && (
                <span className="bg-[#131416] text-[#F9F8F5] text-[10px] uppercase tracking-widest font-clean px-2.5 py-1 rounded-lg">
                  {product.badge}
                </span>
              )}
              {onOpenQuickView && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenQuickView(product);
                  }}
                  className="p-1.5 bg-white/90 hover:bg-white text-[#131416] rounded-lg border border-[#E7E3D8] shadow-2xs hover:border-[#131416] transition-all cursor-pointer"
                  aria-label="Quick View Preview"
                  title="Quick View"
                >
                  <Eye className="w-3.5 h-3.5 text-[#131416]" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-[11px] uppercase tracking-wider text-[#B8935C] font-semibold font-clean">
              {product.categoryLabel}
            </span>
            <span className="text-[10px] bg-white border border-[#E7E3D8] px-2 py-0.5 rounded-md font-mono text-[#131416]/70">
              Sizes: {product.availableSizes?.join(', ') || 'L, XL'}
            </span>
          </div>
        </div>
      )}

      {/* Product Details Section */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3.5 text-left">
        <div>
          {/* Category & Material Tag */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#131416]/55 font-clean">
            <span className="uppercase tracking-wider font-medium">{product.categoryLabel}</span>
            <span className="truncate max-w-[120px] text-right">{product.fabric.split(' ')[0]}</span>
          </div>

          {/* Product Name */}
          <h3 className="font-editorial text-lg sm:text-xl text-[#131416] font-normal leading-snug mt-1 group-hover:text-[#B8935C] transition-colors line-clamp-1">
            {product.name}
          </h3>

          {/* Customer Rating UI (Cards) */}
          <div className="mt-1.5 flex items-center gap-1.5">
            <RatingStars
              rating={product.rating}
              reviewCount={product.reviewCount}
              size="xs"
              showScore={true}
              showCount={true}
            />
          </div>
        </div>

        {/* Available Color Swatches */}
        <div
          className="space-y-1.5 pt-1"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between text-[10px] text-[#131416]/60 font-clean uppercase tracking-wider">
            <span>Color: <strong className="text-[#131416] normal-case">{selectedColor}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            {product.colors.map((colorName) => {
              const hex = product.colorHexMap?.[colorName] || '#DDD6C6';
              const isSelected = selectedColor === colorName;
              return (
                <button
                  key={colorName}
                  type="button"
                  onClick={() => setSelectedColor(colorName)}
                  title={colorName}
                  className={`w-4.5 h-4.5 rounded-full border transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-[#B8935C] ring-offset-1 scale-110 border-black/20'
                      : 'border-black/15 hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Select color ${colorName}`}
                />
              );
            })}
          </div>
        </div>

        {/* Available Sizes & Price */}
        <div
          className="pt-2.5 border-t border-[#E7E3D8]/70 flex items-center justify-between gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Price display with discount */}
          <div className="flex items-baseline gap-2">
            <span className="font-clean text-base sm:text-lg font-bold text-[#131416] tabular-nums">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="font-clean text-xs text-[#131416]/40 line-through tabular-nums">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Size Selectors on Card */}
          <div className="flex items-center gap-1">
            {product.availableSizes.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`w-6 h-6 text-[10px] font-medium font-clean rounded-md transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#131416] text-[#F9F8F5]'
                      : 'text-[#131416]/60 hover:text-[#131416] hover:bg-black/5'
                  }`}
                  aria-label={`Select size ${size}`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Add to Bag Button */}
        <div className="pt-2">
          <button
            onClick={handleQuickAdd}
            className="w-full bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] py-2.5 px-3 text-xs font-semibold uppercase tracking-wider font-clean rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add to Bag · Size {selectedSize}</span>
              </>
            )}
          </button>
        </div>

      </div>
    </article>
  );
};
