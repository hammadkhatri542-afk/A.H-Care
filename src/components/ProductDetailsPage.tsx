import React, { useState } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  Check,
  ShieldCheck,
  Truck,
  RefreshCw,
  Sparkles,
  Scissors,
  MessageSquare,
  ChevronRight,
  Share2,
  Ruler,
} from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { RatingStars } from './RatingStars';
import { ProductCard } from './ProductCard';
import { formatPrice } from '../utils/format';

interface ProductDetailsPageProps {
  product: Product;
  onBackToShop: () => void;
}

export const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({
  product,
  onBackToShop,
}) => {
  const { addToCart, products, addProductReview, setSelectedProductForQuickView, setIsSizeGuideOpen } = useCart();

  const [activeImage, setActiveImage] = useState<string>(product.image);
  const [selectedSize, setSelectedSize] = useState<string>(product.availableSizes[0] || 'L');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] || 'Default');
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Review submission state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newAuthor, setNewAuthor] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [newFitFeedback, setNewFitFeedback] = useState<
    'Runs True to Size' | 'Slightly Generous' | 'Slightly Snug'
  >('Runs True to Size');

  const galleryImages = [
    product.image,
    product.secondaryImage || '/src/assets/images/atelier_craftsmanship_1790240230979.jpg',
  ].filter(Boolean);

  const handleAddToCart = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !newAuthor.trim()) return;

    addProductReview(product.id, {
      author: newAuthor,
      location: newLocation,
      rating: newRating,
      title: newTitle || 'Atelier Excellence',
      comment: newComment,
      fitFeedback: newFitFeedback,
    });

    // Reset form
    setNewAuthor('');
    setNewLocation('');
    setNewTitle('');
    setNewComment('');
    setNewRating(5);
    setShowReviewForm(false);
  };

  // Rating breakdown statistics
  const ratingCounts = {
    5: product.reviews.filter((r) => r.rating === 5).length,
    4: product.reviews.filter((r) => r.rating === 4).length,
    3: product.reviews.filter((r) => r.rating === 3).length,
    2: product.reviews.filter((r) => r.rating === 2).length,
    1: product.reviews.filter((r) => r.rating === 1).length,
  };

  // Related products from same category or atelier
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .concat(products.filter((p) => p.id !== product.id && p.category !== product.category))
    .slice(0, 4);

  return (
    <div className="bg-white min-h-screen pb-24 text-left">
      
      {/* Top Breadcrumb Navigation */}
      <div className="border-b border-[#E7E3D8] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <nav className="flex items-center space-x-2 text-xs font-clean text-[#131416]/60 truncate">
            <button
              onClick={onBackToShop}
              className="hover:text-[#131416] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#131416]/30 shrink-0" />
            <button
              onClick={onBackToShop}
              className="hover:text-[#131416] transition-colors cursor-pointer"
            >
              Shop
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#131416]/30 shrink-0" />
            <span className="uppercase text-[11px] tracking-wider text-[#B8935C] font-semibold">
              {product.categoryLabel}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#131416]/30 shrink-0 hidden sm:inline" />
            <span className="text-[#131416] font-medium truncate hidden sm:inline">
              {product.name}
            </span>
          </nav>

          <button
            onClick={onBackToShop}
            className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold font-clean text-[#131416] hover:text-[#B8935C] transition-colors cursor-pointer shrink-0 ml-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collection</span>
          </button>
        </div>
      </div>

      {/* Main Product Showcase Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          
          {/* Left Column: Garment Image & Atelier Craftsmanship Dossier (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Primary Garment Image Stage (Maintaining responsive 3:4 / 4:5 aspect ratio) */}
            {product.image && (
              <div className="relative aspect-[3/4] sm:aspect-[4/5] bg-[#FAF8F5] border border-[#E7E3D8] rounded-3xl overflow-hidden shadow-sm group">
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-102"
                />
                <div className="absolute inset-0 bg-black/5 pointer-events-none" />

                {product.badge && (
                  <div className="absolute top-4 left-4 bg-[#131416]/90 backdrop-blur-xs text-[#F9F8F5] text-xs uppercase tracking-widest font-clean px-3.5 py-1.5 rounded-xl border border-[#B8935C]/30 shadow-md">
                    {product.badge}
                  </div>
                )}

                <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-[#E7E3D8] text-xs font-mono font-medium text-[#131416] shadow-xs">
                  Available Sizes: {product.availableSizes?.join(' · ') || 'L · XL'}
                </div>
              </div>
            )}

            {/* Primary Atelier Stage */}
            <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-6">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-[#E7E3D8] text-[#B8935C] flex items-center justify-center font-editorial font-bold text-xl shadow-xs">
                    AH
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-[0.25em] text-[#B8935C] font-semibold font-clean block">
                      Master Atelier Specifications
                    </span>
                    <h2 className="font-editorial text-2xl text-[#131416] font-medium mt-0.5">
                      {product.name}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {product.badge && (
                    <span className="bg-[#131416] text-[#F9F8F5] text-[10px] uppercase tracking-widest font-clean px-3 py-1.5 rounded-xl border border-[#B8935C]/30">
                      {product.badge}
                    </span>
                  )}
                  <button
                    onClick={handleShare}
                    className="p-2.5 bg-white hover:bg-[#FAF8F5] text-[#131416] rounded-xl border border-[#E7E3D8] shadow-xs cursor-pointer transition-colors"
                    aria-label="Share product"
                    title="Share link"
                  >
                    {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Garment Highlights & Fabric Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-[#E7E3D8] rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold font-clean">
                    Fabric Composition
                  </span>
                  <div className="text-sm font-semibold text-[#131416] font-clean">
                    {product.fabric}
                  </div>
                  <p className="text-[11px] text-[#131416]/65 leading-relaxed">
                    100% genuine breathable luxury weave curated for softness, thermal comfort, and long-lasting shape retention.
                  </p>
                </div>

                <div className="bg-white border border-[#E7E3D8] rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold font-clean">
                    Cut & Silhouette
                  </span>
                  <div className="text-sm font-semibold text-[#131416] font-clean">
                    {product.fit}
                  </div>
                  <p className="text-[11px] text-[#131416]/65 leading-relaxed">
                    Tailored with fluid drape and relaxed ease, perfectly proportional for both L and XL sizing standards.
                  </p>
                </div>

                <div className="bg-white border border-[#E7E3D8] rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold font-clean">
                    Available Sizing
                  </span>
                  <div className="text-sm font-semibold text-[#131416] font-clean flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#FAF8F5] border border-[#E7E3D8] rounded font-mono text-xs">Size L</span>
                    <span className="px-2 py-0.5 bg-[#FAF8F5] border border-[#E7E3D8] rounded font-mono text-xs">Size XL</span>
                  </div>
                  <p className="text-[11px] text-[#131416]/65 leading-relaxed">
                    Standardized exclusively in Pakistan L (Bust 42-44") and XL (Bust 46-48") fits.
                  </p>
                </div>

                <div className="bg-white border border-[#E7E3D8] rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold font-clean">
                    Garment Care & Longevity
                  </span>
                  <div className="text-sm font-semibold text-[#131416] font-clean">
                    {product.care}
                  </div>
                  <p className="text-[11px] text-[#131416]/65 leading-relaxed">
                    Gentle cycle or dry clean. Low temperature iron recommended to preserve fiber luster.
                  </p>
                </div>
              </div>

              {/* Garment Description */}
              <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold font-clean block">
                  Design Narrative
                </span>
                <p className="font-clean text-xs sm:text-sm text-[#131416]/80 leading-relaxed">
                  {product.description}
                </p>
              </div>
            </div>

            {/* Quality & Stitching Note */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 flex items-start gap-4 shadow-xs">
              <Scissors className="w-5 h-5 text-[#B8935C] shrink-0 mt-0.5" />
              <div className="text-xs font-clean text-[#131416]/75 leading-relaxed">
                <strong className="text-[#131416] block font-semibold mb-0.5">
                  French Seams & Master Stitching
                </strong>
                Each garment is individually cut and crafted in small batches. All interior seams are neatly French-stitched to ensure long-lasting durability and skin comfort.
              </div>
            </div>
          </div>

          {/* Right Column: Commercial Specifications & Purchase Module (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Header info */}
            <div className="space-y-2 border-b border-[#E7E3D8] pb-5">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.2em] text-[#B8935C] font-semibold font-clean">
                  {product.categoryLabel}
                </span>
                <span className="text-[11px] text-[#131416]/45 font-mono">
                  {product.sku || 'AH-GARMENT'}
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl text-[#131416] font-normal leading-tight">
                {product.name}
              </h1>

              {/* Customer Rating Summary (Interactive Scroll Anchor) */}
              <div className="flex items-center gap-3 pt-1">
                <RatingStars
                  rating={product.rating}
                  reviewCount={product.reviewCount}
                  size="sm"
                  showScore={true}
                  showCount={true}
                />
                <span className="text-[#131416]/30">·</span>
                <a
                  href="#customer-reviews"
                  className="text-xs text-[#B8935C] hover:underline font-clean font-medium cursor-pointer"
                >
                  Read all {product.reviewCount} client reviews
                </a>
              </div>

              {/* Price Block */}
              <div className="flex items-baseline gap-3 pt-3">
                <span className="font-clean text-3xl font-bold text-[#131416] tabular-nums">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="font-clean text-lg text-[#131416]/40 line-through tabular-nums">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="bg-[#B8935C]/15 text-[#131416] text-[11px] font-semibold font-clean px-2 py-0.5 uppercase tracking-wider">
                    Bachat {formatPrice(product.originalPrice - product.price)}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#131416]/60 font-clean">
                Free nationwide delivery on orders over Rs. 4,000 · Cash on Delivery available across Pakistan.
              </div>
            </div>

            {/* Description */}
            <p className="text-sm font-clean text-[#131416]/80 leading-relaxed">
              {product.description}
            </p>

            {/* Color Swatch Selection */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs font-clean">
                <span className="text-[#131416]/70 uppercase tracking-wider">
                  Colorway:
                </span>
                <span className="font-semibold text-[#131416]">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((colorName) => {
                  const hex = product.colorHexMap?.[colorName] || '#DDD6C6';
                  const isSelected = selectedColor === colorName;
                  return (
                    <button
                      key={colorName}
                      type="button"
                      onClick={() => setSelectedColor(colorName)}
                      className={`flex items-center gap-2 px-3 py-1.5 border text-xs font-clean transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#131416] bg-[#131416] text-white shadow-xs'
                          : 'border-[#E7E3D8] bg-white text-[#131416]/80 hover:border-[#131416]/60'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: hex }}
                      />
                      <span>{colorName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-clean">
                <span className="text-[#131416]/70 uppercase tracking-wider font-semibold">
                  Select Garment Size:
                </span>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-[#B8935C] hover:text-[#131416] transition-colors hover:underline cursor-pointer font-medium flex items-center gap-1.5"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide (L & XL Chart)</span>
                </button>
              </div>
              <div className="flex gap-2.5 items-center">
                {product.availableSizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-14 h-11 px-4 text-xs font-semibold font-clean border rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-[#131416] text-white border-[#131416] shadow-sm'
                          : 'bg-white border-[#E7E3D8] text-[#131416]/80 hover:border-[#131416]'
                      }`}
                    >
                      <span>Size {size}</span>
                      {size === 'L' && <span className="text-[10px] opacity-60 font-normal">(42-44")</span>}
                      {size === 'XL' && <span className="text-[10px] opacity-60 font-normal">(46-48")</span>}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#131416]/60 font-clean">
                All garments exclusively tailored in standard luxury Pakistani fit <strong>L</strong> and <strong>XL</strong>.
              </p>
            </div>

            {/* Quantity Stepper & Add to Bag CTA */}
            <div className="pt-3 space-y-3">
              <div className="flex gap-3">
                {/* Stepper */}
                <div className="flex items-center border border-[#E7E3D8] bg-white rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3.5 py-3 text-sm text-[#131416] hover:bg-black/5 cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="px-4 py-3 text-xs font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3.5 py-3 text-sm text-[#131416] hover:bg-black/5 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Primary Add to Bag Action */}
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] py-3.5 px-6 text-xs font-semibold uppercase tracking-widest font-clean rounded-xl transition-colors flex items-center justify-center gap-2.5 shadow-sm cursor-pointer"
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Added to Shopping Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Bag · {formatPrice(product.price * quantity)}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Instant Trust Pillars */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E7E3D8] text-[11px] text-[#131416]/70 font-clean">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#B8935C] shrink-0" />
                  <span>Express Delivery</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 text-[#B8935C] shrink-0" />
                  <span>7-Day Exchange</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B8935C] shrink-0" />
                  <span>100% Original Brand</span>
                </div>
              </div>
            </div>

            {/* Specifications Tab Card */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 space-y-2.5 text-xs font-clean shadow-xs">
              <h4 className="font-editorial text-base text-[#131416] font-medium mb-1">
                Fabric & Product Details
              </h4>
              <div className="flex items-start justify-between py-1 border-b border-[#E7E3D8]/60">
                <span className="text-[#131416]/60">Fabric:</span>
                <span className="font-medium text-[#131416] text-right">{product.fabric}</span>
              </div>
              <div className="flex items-start justify-between py-1 border-b border-[#E7E3D8]/60">
                <span className="text-[#131416]/60">Fit & Cut:</span>
                <span className="font-medium text-[#131416]">{product.fit}</span>
              </div>
              <div className="flex items-start justify-between py-1 border-b border-[#E7E3D8]/60">
                <span className="text-[#131416]/60">Washing Care:</span>
                <span className="font-medium text-[#131416]">{product.care}</span>
              </div>

              {product.detailsList && product.detailsList.length > 0 && (
                <div className="pt-2">
                  <span className="text-[#131416]/60 block mb-1 font-medium">Design Highlights:</span>
                  <ul className="space-y-1 text-[#131416]/80 list-disc list-inside">
                    {product.detailsList.map((detail, dIdx) => (
                      <li key={dIdx}>{detail}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* CUSTOMER RATING & REVIEW SYSTEM */}
        <section id="customer-reviews" className="mt-20 pt-12 border-t border-[#E7E3D8]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-[#B8935C] font-semibold font-clean mb-1.5">
                Verified Feedback
              </div>
              <h3 className="font-editorial text-3xl sm:text-4xl text-[#131416] font-normal">
                Customer Reviews & Ratings
              </h3>
              <p className="text-xs sm:text-sm text-[#131416]/70 font-clean mt-1">
                Real feedback from customers wearing <em className="italic font-medium">A.H Care</em> worldwide.
              </p>
            </div>

            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="inline-flex items-center gap-2 bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] px-6 py-3 text-xs font-semibold uppercase tracking-wider font-clean rounded-xl transition-colors cursor-pointer self-start md:self-auto"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{showReviewForm ? 'Cancel Review' : 'Write a Client Review'}</span>
            </button>
          </div>

          {/* Review Stats Snapshot */}
          <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-8 mb-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center shadow-xs">
            
            {/* Overall Score */}
            <div className="md:col-span-4 text-center md:text-left md:border-r md:border-[#E7E3D8] md:pr-8">
              <div className="font-editorial text-5xl sm:text-6xl text-[#131416] font-normal leading-none tabular-nums">
                {product.rating.toFixed(1)}
              </div>
              <div className="mt-3">
                <RatingStars
                  rating={product.rating}
                  size="md"
                  showCount={false}
                />
              </div>
              <div className="text-xs text-[#131416]/60 font-clean mt-2">
                Based on <strong className="text-[#131416]">{product.reviewCount}</strong> verified client ratings
              </div>
              <div className="text-[11px] text-emerald-800 font-clean mt-1 font-medium">
                ✓ 98% of clients recommend this design
              </div>
            </div>

            {/* 5-Star Breakdown Bars */}
            <div className="md:col-span-8 space-y-2 text-xs font-clean text-[#131416]/75">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = ratingCounts[stars as keyof typeof ratingCounts] || 0;
                const percentage = product.reviews.length
                  ? Math.round((count / product.reviews.length) * 100)
                  : 0;

                return (
                  <div key={stars} className="flex items-center gap-3">
                    <span className="w-12 text-[#131416]/70 tabular-nums">{stars} stars</span>
                    <div className="flex-1 bg-[#F9F8F5] border border-[#E7E3D8] h-2.5 overflow-hidden">
                      <div
                        className="bg-[#B8935C] h-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-10 text-right tabular-nums text-[#131416]/50">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Interactive Review Form */}
          {showReviewForm && (
            <div className="bg-white border border-[#B8935C]/60 rounded-2xl p-6 sm:p-8 mb-10 shadow-md animate-fadeIn">
              <div className="border-b border-[#E7E3D8] pb-3 mb-6">
                <h4 className="font-editorial text-2xl text-[#131416]">
                  Share Your Experience With "{product.name}"
                </h4>
                <p className="text-xs text-[#131416]/60 font-clean mt-0.5">
                  Your feedback helps our atelier tailors maintain uncompromising quality standards.
                </p>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-5">
                {/* 5-Star Rating Picker */}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#131416]/70 font-clean mb-2">
                    Your Rating *
                  </label>
                  <div className="flex items-center gap-3">
                    <RatingStars
                      rating={newRating}
                      size="lg"
                      showCount={false}
                      interactive={true}
                      onRatingChange={(r) => setNewRating(r)}
                    />
                    <span className="text-xs font-clean font-semibold text-[#131416]">
                      {newRating} / 5 Stars
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-clean mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Charlotte Bronte"
                      value={newAuthor}
                      onChange={(e) => setNewAuthor(e.target.value)}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-4 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-clean mb-1.5">
                      City & Country (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Milan, Italy"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-4 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-clean mb-1.5">
                      Review Headline *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Stunning fabric and perfect shoulder cut"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-4 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-clean mb-1.5">
                      Fit Assessment
                    </label>
                    <select
                      value={newFitFeedback}
                      onChange={(e) => setNewFitFeedback(e.target.value as any)}
                      className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-4 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416] cursor-pointer"
                    >
                      <option value="Runs True to Size">Runs True to Size</option>
                      <option value="Slightly Generous">Slightly Generous (Relaxed)</option>
                      <option value="Slightly Snug">Slightly Snug (Tailored)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-clean mb-1.5">
                    Your Review *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe the fabric weight, fit, stitching, and overall impression..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-4 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416] resize-none"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="bg-[#131416] hover:bg-[#B8935C] text-white px-8 py-3 text-xs uppercase tracking-widest font-semibold font-clean rounded-xl transition-colors cursor-pointer"
                  >
                    Submit Verified Review
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="border border-[#E7E3D8] px-5 py-3 text-xs uppercase tracking-wider font-clean rounded-xl text-[#131416]/70 hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {product.reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#E7E3D8] rounded-2xl p-6 space-y-3 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E7E3D8]/50 pb-3">
                  <div className="flex items-center gap-3">
                    <RatingStars
                      rating={rev.rating}
                      size="xs"
                      showCount={false}
                    />
                    <h5 className="font-editorial text-lg text-[#131416] font-medium">
                      {rev.title}
                    </h5>
                  </div>

                  <div className="text-[11px] text-[#131416]/50 font-clean">
                    {rev.date}
                  </div>
                </div>

                <p className="text-xs sm:text-sm font-clean text-[#131416]/80 leading-relaxed">
                  "{rev.comment}"
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] font-clean text-[#131416]/65">
                  <strong className="text-[#131416] font-semibold">{rev.author}</strong>
                  {rev.location && <span>({rev.location})</span>}
                  {rev.verifiedPurchase && (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 text-[10px] uppercase tracking-wider font-medium rounded-md">
                      ✓ Verified Buyer
                    </span>
                  )}
                  {rev.fitFeedback && (
                    <span className="text-[#131416]/60">
                      Fit: <strong className="text-[#131416]">{rev.fitFeedback}</strong>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RELATED ATELIER PIECES */}
        <section className="mt-20 pt-12 border-t border-[#E7E3D8]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-[#B8935C] font-semibold font-clean mb-1">
                Complementary Pieces
              </div>
              <h3 className="font-editorial text-2xl sm:text-3xl text-[#131416] font-normal">
                You May Also Admire
              </h3>
            </div>
            <button
              onClick={onBackToShop}
              className="text-xs font-semibold uppercase tracking-wider font-clean text-[#131416] hover:text-[#B8935C] transition-colors cursor-pointer"
            >
              Browse All →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relProduct) => (
              <ProductCard
                key={relProduct.id}
                product={relProduct}
                onOpenQuickView={setSelectedProductForQuickView}
              />
            ))}
          </div>
        </section>

      </div>

    </div>
  );
};
