import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CategorySectionProps {
  onSelectCategory: (categoryId: string) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({ onSelectCategory }) => {
  const { categoryImages } = useCart();

  const categories = [
    {
      id: 'pret',
      title: 'Pret Ready-to-Wear',
      subtitle: 'Effortless Daily Sophistication',
      image: categoryImages['pret'] || '/src/assets/images/garment_embroidered_pret_1790240203765.jpg',
      itemCount: '3 Designs',
      tag: 'Core Collection',
    },
    {
      id: 'coords',
      title: 'Co-ord Sets',
      subtitle: 'Monochromatic Fluid Silhouettes',
      image: categoryImages['coords'] || '/src/assets/images/garment_luxury_coord_1790240187922.jpg',
      itemCount: '2 Sets',
      tag: 'Contemporary Fit',
    },
    {
      id: 'outerwear',
      title: 'Tailored Outerwear',
      subtitle: 'Virgin Wool & Cashmere Blends',
      image: categoryImages['outerwear'] || '/src/assets/images/garment_tailored_jacket_1790240217165.jpg',
      itemCount: '2 Styles',
      tag: 'Atelier Tailored',
    },
    {
      id: 'formals',
      title: 'Luxury Formals',
      subtitle: 'Festive Organza & Gilded Wire Work',
      image: categoryImages['formals'] || '/src/assets/images/hero_young_girl_model_1790240167601.jpg',
      itemCount: '2 Creations',
      tag: 'Limited Couture',
    },
  ];

  return (
    <section id="categories" className="py-16 sm:py-24 bg-white border-b border-[#E7E3D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-6">
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.25em] text-[#B8935C] font-semibold font-clean">
              Curated Wardrobe
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#131416] font-normal tracking-tight">
              Collections by Silhouette
            </h2>
          </div>
          <p className="text-sm font-clean text-[#131416]/70 max-w-md leading-relaxed">
            From relaxed everyday hand-spun breathable linens to structured formal evening wear, each category is curated for timeless longevity.
          </p>
        </div>

        {/* 4-Column Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className="group cursor-pointer bg-white border border-[#E7E3D8] hover:border-[#B8935C]/60 rounded-2xl transition-all duration-300 flex flex-col overflow-hidden hover:shadow-xl hover:-translate-y-1"
            >
              {/* Category Image (Responsive 3:4) */}
              <div className="relative aspect-[3/4] overflow-hidden bg-[#ECE8DF] rounded-t-2xl">
                <img
                  src={cat.image}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />

                {/* Corner Tag */}
                <div className="absolute top-3 left-3 bg-[#131416]/90 backdrop-blur-xs text-[#F9F8F5] text-[10px] tracking-wider uppercase font-clean px-2.5 py-1 rounded-lg">
                  {cat.tag}
                </div>

                {/* Hover arrow button */}
                <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white text-[#131416] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0 duration-300 shadow-md">
                  <ArrowUpRight className="w-4 h-4 text-[#131416]" />
                </div>
              </div>

              {/* Category Details */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#131416]/50 font-clean mb-1">
                    {cat.itemCount}
                  </div>
                  <h3 className="font-editorial text-xl text-[#131416] font-medium group-hover:text-[#B8935C] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-[#131416]/65 font-clean mt-1">
                    {cat.subtitle}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#E7E3D8]/60 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#131416] font-clean group-hover:text-[#B8935C] transition-colors">
                  <span>Explore Pieces</span>
                  <span className="text-sm font-sans">→</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
