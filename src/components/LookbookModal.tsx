import React from 'react';
import { X, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

interface LookbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (productId: string) => void;
}

export const LookbookModal: React.FC<LookbookModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
}) => {
  const { products, addToCart } = useCart();

  if (!isOpen) return null;

  const looks = [
    {
      number: 'Look 01',
      title: 'The Modern Festive Silhouette',
      garment: products[3] || products[0],
      caption: 'Pure silk organza layered over hammered silk with hand couched gold wire work.',
    },
    {
      number: 'Look 02',
      title: 'Artisanal Daytime Pret',
      garment: products[0],
      caption: 'Hand-worked tonal thread embroidery on raw mulberry silk with relaxed ease.',
    },
    {
      number: 'Look 03',
      title: 'Architectural Tailoring',
      garment: products[2] || products[0],
      caption: 'Virgin Italian wool trench with custom tortoiseshell buttons and detachable sash.',
    },
    {
      number: 'Look 04',
      title: 'Minimalist Resort Co-Ord',
      garment: products[1] || products[0],
      caption: 'Washed European flax linen cut in a boxy dropped-shoulder silhouette.',
    },
  ].filter((item) => Boolean(item.garment));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div
        className="relative bg-[#F9F8F5] border border-[#E7E3D8] rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 sm:p-8 bg-white border-b border-[#E7E3D8] flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-[#B8935C] font-semibold font-clean">
              Seasonal Editorial Lookbook
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#131416] font-normal mt-1">
              <em className="italic">A.H Care</em> · Volume IV
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#131416]/60 hover:text-[#131416] transition-colors cursor-pointer"
            aria-label="Close lookbook"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Looks Grid */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[75vh] overflow-y-auto">
          {looks.map((look) => (
            <div
              key={look.number}
              className="bg-white border border-[#E7E3D8] rounded-2xl overflow-hidden flex flex-col group shadow-sm hover:shadow-md"
            >
              {/* Look Image / Header */}
              <div className="relative aspect-[16/10] overflow-hidden bg-[#FAF8F5] border-b border-[#E7E3D8]">
                {look.garment.image ? (
                  <img
                    src={look.garment.image}
                    alt={look.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#B8935C] font-editorial font-bold text-2xl">
                    AH
                  </div>
                )}
                <div className="absolute inset-0 bg-black/15 pointer-events-none" />

                <div className="absolute top-3 left-3 bg-[#131416]/90 backdrop-blur-xs text-white text-[10px] uppercase tracking-widest px-3 py-1 font-clean rounded-lg">
                  {look.number}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-editorial text-xl text-[#131416] font-medium">
                    {look.title}
                  </h3>
                  <p className="text-xs text-[#131416]/70 mt-1 font-clean leading-relaxed">
                    {look.caption}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-white border-t border-[#E7E3D8]/60 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold font-clean">
                    Featured Piece · Sizes L & XL
                  </div>
                  <div className="font-editorial text-base text-[#131416] font-medium line-clamp-1">
                    {look.garment.name}
                  </div>
                  <div className="text-xs font-semibold text-[#131416] font-clean tabular-nums">
                    {formatPrice(look.garment.price)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onClose();
                      onSelectProduct(look.garment.id);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#131416] hover:text-[#B8935C] font-clean transition-colors cursor-pointer px-3 py-2 border border-[#E7E3D8] rounded-xl hover:border-[#131416]"
                  >
                    <span>View Piece</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      addToCart(look.garment, 'L');
                    }}
                    className="bg-[#131416] hover:bg-[#B8935C] text-white p-2.5 rounded-xl transition-colors cursor-pointer"
                    aria-label="Add to bag"
                    title="Add to bag (Size L)"
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-[#E7E3D8] text-center text-xs text-[#131416]/60 font-clean">
          Shot in natural ambient light at the A.H Garments Flagship Atelier.
        </div>
      </div>
    </div>
  );
};
