import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, ArrowUpDown, Search, X, RotateCcw, Ruler } from 'lucide-react';
import { Product } from '../types';
import { CATEGORIES } from '../data/products';
import { ProductCard } from './ProductCard';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

interface ShopSectionProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onOpenQuickView: (product: Product) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const ShopSection: React.FC<ShopSectionProps> = ({
  selectedCategory,
  onSelectCategory,
  onOpenQuickView,
  searchQuery,
  setSearchQuery,
}) => {
  const { products, setIsSizeGuideOpen } = useCart();
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating-desc'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);

  // Compute available price range in PKR
  const minAllowedPrice = 4000;
  const maxAllowedPrice = 25000;

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Category filter
        const matchesCategory =
          selectedCategory === 'all' || product.category === selectedCategory;

        // Price filter
        const matchesPrice = product.price <= maxPrice;

        // Search filter
        const term = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !term ||
          product.name.toLowerCase().includes(term) ||
          product.categoryLabel.toLowerCase().includes(term) ||
          product.fabric.toLowerCase().includes(term) ||
          product.colors.some((c) => c.toLowerCase().includes(term)) ||
          product.description.toLowerCase().includes(term);

        return matchesCategory && matchesPrice && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating-desc') return b.rating - a.rating;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [products, selectedCategory, searchQuery, maxPrice, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'all' || searchQuery.trim() !== '' || maxPrice < maxAllowedPrice;

  const resetAllFilters = () => {
    onSelectCategory('all');
    setSearchQuery('');
    setMaxPrice(maxAllowedPrice);
    setSortBy('featured');
  };

  return (
    <section id="shop" className="py-16 sm:py-24 bg-white border-b border-[#E7E3D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="text-xs uppercase tracking-[0.25em] text-[#B8935C] font-semibold font-clean mb-2.5">
            New Festive & Pret 2026
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#131416] font-normal tracking-tight">
            Ready-to-Wear & Festive Collections
          </h2>
          <p className="text-sm sm:text-base font-clean text-[#131416]/75 mt-3 max-w-xl mx-auto leading-relaxed">
            From relaxed everyday linens to hand-worked festive formals, each design is tailored with attention to cut, comfort, and fabric purity.
          </p>
        </div>

        {/* Master Shop Toolbar */}
        <div className="bg-white border border-[#E7E3D8] rounded-2xl p-4 sm:p-6 mb-8 space-y-4 shadow-sm">
          
          {/* Top Row: Categories & Search Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            {/* Category Segmented Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => onSelectCategory(cat.id)}
                    className={`px-3.5 py-2 text-xs font-clean uppercase tracking-wider whitespace-nowrap rounded-xl transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#131416] text-[#F9F8F5] font-semibold'
                        : 'bg-[#F9F8F5] border border-[#E7E3D8] text-[#131416]/75 hover:text-[#131416] hover:border-[#131416]/40'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="ml-1.5 opacity-50 tabular-nums">({cat.count})</span>
                  </button>
                );
              })}
            </div>

            {/* Quick In-Shop Search Field */}
            <div className="relative min-w-[240px] sm:min-w-[280px]">
              <Search className="w-4 h-4 text-[#131416]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by silk, cut, or color..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl pl-10 pr-8 py-2 text-xs text-[#131416] placeholder:text-[#131416]/40 focus:outline-none focus:border-[#131416]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#131416]/40 hover:text-[#131416]"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>

          {/* Bottom Filter & Sorting Controls Row */}
          <div className="pt-3 border-t border-[#E7E3D8]/70 flex flex-wrap items-center justify-between gap-4 text-xs font-clean text-[#131416]/75">
            
            {/* Left: Price Filter & Toggle */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              {/* Price Filter Slider */}
              <div className="flex items-center gap-3">
                <span className="text-[11px] uppercase tracking-wider text-[#131416]/60 font-medium">
                  Max Price:
                </span>
                <input
                  type="range"
                  min={minAllowedPrice}
                  max={maxAllowedPrice}
                  step={500}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-28 sm:w-36 accent-[#B8935C] cursor-pointer"
                  aria-label="Price range filter"
                />
                <span className="font-semibold text-[#131416] tabular-nums font-clean min-w-[70px]">
                  {formatPrice(maxPrice)}
                </span>
              </div>

              {/* Reset Filters CTA if active */}
              {hasActiveFilters && (
                <button
                  onClick={resetAllFilters}
                  className="flex items-center gap-1.5 text-xs text-[#B8935C] hover:text-[#131416] font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset All Filters</span>
                </button>
              )}
            </div>

            {/* Right: Sort Options & Item Count */}
            <div className="flex items-center gap-3 ml-auto flex-wrap">
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF8F5] border border-[#E7E3D8] hover:border-[#131416] text-[#131416] text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-2xs"
                title="View L and XL Garment Size Guide"
              >
                <Ruler className="w-3.5 h-3.5 text-[#B8935C]" />
                <span>Size Guide (L & XL)</span>
              </button>

              <span className="hidden sm:inline tabular-nums">
                Showing <strong className="text-[#131416] font-semibold">{filteredProducts.length}</strong> creations
              </span>

              <div className="flex items-center gap-2 bg-[#F9F8F5] border border-[#E7E3D8] px-3 py-1.5 rounded-xl">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#131416]/50" />
                <label htmlFor="shop-sort-select" className="sr-only">
                  Sort garments by
                </label>
                <select
                  id="shop-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-xs text-[#131416] font-medium focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured Atelier Picks</option>
                  <option value="rating-desc">Highest Customer Rating (5★)</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

          </div>

        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenQuickView={onOpenQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white border border-[#E7E3D8] p-8 max-w-lg mx-auto shadow-xs">
            <SlidersHorizontal className="w-10 h-10 text-[#B8935C] mx-auto mb-3" />
            <h3 className="font-editorial text-2xl text-[#131416]">No Matching Garments</h3>
            <p className="text-xs sm:text-sm text-[#131416]/65 font-clean mt-2 max-w-sm mx-auto leading-relaxed">
              We couldn't find pieces matching your criteria ({searchQuery ? `"${searchQuery}"` : ''} up to {formatPrice(maxPrice)}). Try clearing your filters to explore our full collection.
            </p>
            <button
              onClick={resetAllFilters}
              className="mt-6 inline-flex items-center gap-2 bg-[#131416] text-[#F9F8F5] px-6 py-3 text-xs uppercase tracking-wider font-semibold font-clean hover:bg-[#B8935C] hover:text-[#131416] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters & View All</span>
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
