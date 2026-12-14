import React, { useState } from 'react';
import { ArrowRight, Check, Eye, ShoppingBag, Sparkles, Feather, Scissors, Shirt } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

interface HeroProps {
  onShopClick: () => void;
  onExploreLookbook: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onShopClick, onExploreLookbook }) => {
  const { products, addToCart, setSelectedProductForQuickView, navigateToProduct, heroImage } = useCart();
  const [modelImageLoaded, setModelImageLoaded] = useState(true);
  const [isAdded, setIsAdded] = useState(false);

  // The featured garment worn by the model
  const featuredGarment = products[0] || products[3];

  const handleQuickAdd = () => {
    if (!featuredGarment) return;
    addToCart(featuredGarment, 'L', featuredGarment.colors[0], 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2200);
  };

  if (!featuredGarment) return null;

  return (
    <section className="relative bg-white pt-6 pb-14 sm:pt-10 sm:pb-20 border-b border-[#E7E3D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Brand Headline & Story (7 Cols) */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 text-left">
            {/* Season Badge */}
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#B8935C] font-semibold font-clean">
              <span className="italic">Ah care</span>
              <span className="text-[#131416]/80">2026 Collection</span>
              <span className="w-1 h-1 rounded-full bg-[#B8935C]" />
              <span className="text-[#131416]/60">Pure Lawn Cotton Edit</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.12] tracking-tight text-[#131416] max-w-2xl text-balance">
              Pure Lawn Cotton, <span className="italic text-[#B8935C]">Classic Collar Piping</span> & Breathable Comfort.
            </h1>

            {/* Natural Commercial Description */}
            <p className="font-clean text-sm sm:text-base text-[#131416]/75 leading-relaxed max-w-xl">
              Tailored from 100% soft & breathable lawn cotton with signature contrast white piping on classic collar, cuffs, and trousers. Reinforced with durable stitching for effortless daily luxury.
            </p>

            {/* Feature Highlights Chips */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs bg-[#FAF8F5] border border-[#E7E3D8] text-[#131416] px-3 py-1.5 rounded-xl font-medium">
                <Feather className="w-3.5 h-3.5 text-[#B8935C]" />
                <span>Soft & Breathable</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-[#FAF8F5] border border-[#E7E3D8] text-[#131416] px-3 py-1.5 rounded-xl font-medium">
                <Scissors className="w-3.5 h-3.5 text-[#B8935C]" />
                <span>Durable Stitching</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-[#FAF8F5] border border-[#E7E3D8] text-[#131416] px-3 py-1.5 rounded-xl font-medium">
                <Shirt className="w-3.5 h-3.5 text-[#B8935C]" />
                <span>Fabric: Lawn Cotton</span>
              </span>
            </div>

            {/* Featured Product Preview Card near CTA (No product picture) */}
            <div
              onClick={() => navigateToProduct(featuredGarment.id)}
              className="bg-white border border-[#E7E3D8] rounded-2xl p-3.5 sm:p-4 max-w-lg flex items-center justify-between gap-4 cursor-pointer hover:border-[#131416] transition-all group shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-14 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl shrink-0 overflow-hidden flex flex-col items-center justify-center text-[#B8935C] font-editorial font-bold text-sm">
                  {featuredGarment.image ? (
                    <img
                      src={featuredGarment.image}
                      alt={featuredGarment.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <>
                      <span>AH</span>
                      <span className="text-[8px] font-clean tracking-widest text-[#131416]/50 uppercase font-mono">L · XL</span>
                    </>
                  )}
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold font-clean">
                    Featured Outfit on Model
                  </div>
                  <h3 className="font-editorial text-base sm:text-lg text-[#131416] font-medium group-hover:text-[#B8935C] transition-colors leading-snug line-clamp-1">
                    {featuredGarment.name}
                  </h3>
                  <div className="text-[11px] text-[#131416]/60 font-clean mt-0.5">
                    100% Lawn Cotton · Available Sizes: L, XL
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="flex items-baseline gap-1.5 justify-end">
                  <span className="font-clean text-lg sm:text-xl font-bold text-[#131416] tabular-nums">
                    {formatPrice(featuredGarment.price)}
                  </span>
                  {featuredGarment.originalPrice && (
                    <span className="font-clean text-xs text-[#131416]/40 line-through tabular-nums">
                      {formatPrice(featuredGarment.originalPrice)}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-emerald-700 font-semibold block uppercase tracking-wider">
                  In Stock · L & XL
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                onClick={onShopClick}
                className="bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] px-8 py-3.5 text-xs font-semibold uppercase tracking-widest font-clean rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreLookbook}
                className="border border-[#131416] hover:bg-[#131416] text-[#131416] hover:text-white px-7 py-3.5 text-xs font-semibold uppercase tracking-widest font-clean rounded-xl transition-all cursor-pointer"
              >
                <span>View Lookbook</span>
              </button>
            </div>

            {/* Realistic Trust Badges */}
            <div className="flex flex-wrap items-center gap-5 pt-3 text-xs text-[#131416]/70 font-clean border-t border-[#E7E3D8]">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8935C]" />
                <span>Cash on Delivery Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8935C]" />
                <span>Free Shipping over Rs. 4,000</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B8935C]" />
                <span>7-Day Easy Exchange</span>
              </div>
            </div>
          </div>

          {/* Right Column: Model Photography with Clean Floating Price Tag & Feature Badges (5 Cols) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Main Model Photography Container */}
              <div className="relative overflow-hidden bg-[#ECE8DF] aspect-[3/4] border border-[#E7E3D8] rounded-3xl shadow-xl group">
                {modelImageLoaded ? (
                  <img
                    src={heroImage}
                    alt="Ah care Collection Model - Lawn Cotton Luxury Apparel"
                    referrerPolicy="no-referrer"
                    onError={() => setModelImageLoaded(false)}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-103"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#F4EFEA] text-[#131416]">
                    <span className="font-editorial text-2xl font-medium italic">Ah care</span>
                    <span className="text-xs uppercase tracking-widest text-[#131416]/60 mt-1">Lawn Cotton Collection</span>
                  </div>
                )}

                {/* Top Badge: Brand Crown Tag */}
                <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 bg-[#131416]/90 backdrop-blur-xs text-white text-[11px] font-medium font-clean px-3 py-1.5 rounded-xl border border-[#B8935C]/30 shadow-md">
                  <span className="text-[#B8935C]">👑</span>
                  <span className="font-editorial text-xs tracking-wider italic">Ah care</span>
                </div>

                {/* Floating Feature Badges over image matching user's reference */}
                <div className="absolute top-16 left-4 z-20 space-y-2 pointer-events-none hidden sm:block">
                  <div className="bg-white/90 backdrop-blur-md border border-[#E7E3D8] text-[#131416] px-2.5 py-1.5 rounded-xl shadow-md text-[10px] font-semibold flex items-center gap-1.5">
                    <Feather className="w-3.5 h-3.5 text-[#B8935C]" />
                    <span>Soft & Breathable</span>
                  </div>
                  <div className="bg-white/90 backdrop-blur-md border border-[#E7E3D8] text-[#131416] px-2.5 py-1.5 rounded-xl shadow-md text-[10px] font-semibold flex items-center gap-1.5">
                    <Scissors className="w-3.5 h-3.5 text-[#B8935C]" />
                    <span>Durable Stitching</span>
                  </div>
                </div>

                <div className="absolute top-4 right-4 z-20 pointer-events-none">
                  <div className="bg-[#131416]/90 backdrop-blur-md border border-white/20 text-white px-2.5 py-1.5 rounded-xl shadow-md text-[10px] font-semibold">
                    Fabric: Lawn Cotton
                  </div>
                </div>

                {/* Clean Floating Price Tag Over Model */}
                <div className="absolute bottom-4 left-4 right-4 z-20">
                  <div className="bg-white/95 backdrop-blur-md border border-[#E7E3D8] rounded-2xl p-3.5 sm:p-4 text-[#131416] shadow-lg flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold font-clean">
                        Worn by Model
                      </div>
                      <h4
                        onClick={() => navigateToProduct(featuredGarment.id)}
                        className="font-editorial text-base sm:text-lg font-medium text-[#131416] truncate cursor-pointer hover:text-[#B8935C] transition-colors"
                      >
                        {featuredGarment.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-bold text-base tabular-nums text-[#131416]">
                          {formatPrice(featuredGarment.price)}
                        </span>
                        {featuredGarment.originalPrice && (
                          <span className="text-xs text-[#131416]/40 line-through tabular-nums">
                            {formatPrice(featuredGarment.originalPrice)}
                          </span>
                        )}
                        <span className="text-[10px] bg-neutral-100 text-[#131416]/80 px-1.5 py-0.5 rounded font-mono">
                          L · XL
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={handleQuickAdd}
                        className="bg-[#131416] hover:bg-[#B8935C] text-white px-3.5 py-2 text-xs uppercase tracking-wider font-semibold font-clean rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Bag</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setSelectedProductForQuickView(featuredGarment)}
                        className="p-2 border border-[#E7E3D8] hover:border-[#131416] text-[#131416] rounded-xl transition-colors cursor-pointer"
                        title="Quick View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
