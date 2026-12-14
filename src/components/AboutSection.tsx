import React from 'react';
import { Scissors, ShieldCheck, Truck } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-16 sm:py-24 bg-white border-b border-[#E7E3D8] font-clean">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Story Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Craftsmanship Image */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[4/3] bg-[#ECE8DF] border border-[#E7E3D8] rounded-3xl overflow-hidden shadow-md">
              <img
                src="/src/assets/images/atelier_craftsmanship_1790240230979.jpg"
                alt="A.H Care artisans hand-cutting pure silk fabrics"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-black/15" />

              <div className="absolute bottom-4 left-4 right-4 bg-[#131416]/90 backdrop-blur-xs p-4 text-[#F9F8F5] border border-[#B8935C]/30 rounded-2xl">
                <div className="text-[10px] tracking-widest uppercase font-clean text-[#B8935C] font-semibold">
                  Handcrafted with Care
                </div>
                <div className="font-editorial text-base text-white mt-0.5">
                  Hand-finished hems, authentic mother-of-pearl buttons, and pure natural textiles.
                </div>
              </div>
            </div>
          </div>

          {/* Story Prose */}
          <div className="lg:col-span-6 space-y-5 text-left">
            <div className="text-xs uppercase tracking-[0.2em] text-[#B8935C] font-semibold">
              Our Brand Story
            </div>

            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#131416] font-normal tracking-tight leading-tight">
              Master Tailoring & Pure Textiles.
            </h2>

            <p className="text-sm sm:text-base text-[#131416]/80 leading-relaxed">
              <strong className="text-[#131416] italic font-semibold">A.H Care</strong> was founded to offer authentic high-quality apparel: pure raw mulberry silks, fine European flax linen, and combed Egyptian cottons tailored for everyday ease and festive celebrations.
            </p>

            <p className="text-sm text-[#131416]/70 leading-relaxed">
              Every design is crafted with durable internal stitching, reinforced side seams, and delicate needlework by generational artisans in Lahore and Karachi.
            </p>

            {/* Proof Metrics */}
            <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 border-t border-[#E7E3D8]">
              <div>
                <div className="font-editorial text-3xl font-medium text-[#131416] tabular-nums">
                  15k+
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[#131416]/60 mt-1">
                  Happy Customers
                </div>
              </div>

              <div>
                <div className="font-editorial text-3xl font-medium text-[#131416] tabular-nums">
                  100%
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[#131416]/60 mt-1">
                  Pure Tested Fabrics
                </div>
              </div>

              <div>
                <div className="font-editorial text-3xl font-medium text-[#131416] tabular-nums">
                  3–5 Days
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[#131416]/60 mt-1">
                  Fast Nationwide Delivery
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* 3 Pillars of A.H Care */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16">
          <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 space-y-2.5 shadow-xs hover:shadow-md transition-shadow">
            <Scissors className="w-5 h-5 text-[#B8935C]" />
            <h3 className="font-editorial text-xl text-[#131416] font-medium">
              Hand-Embroidered Detailing
            </h3>
            <p className="text-xs text-[#131416]/70 leading-relaxed">
              Intricate neckline, sleeve, and border needlework hand-crafted by skilled generational artisans.
            </p>
          </div>

          <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 space-y-2.5 shadow-xs hover:shadow-md transition-shadow">
            <ShieldCheck className="w-5 h-5 text-[#B8935C]" />
            <h3 className="font-editorial text-xl text-[#131416] font-medium">
              100% Guaranteed Fabric Purity
            </h3>
            <p className="text-xs text-[#131416]/70 leading-relaxed">
              We never compromise on material quality. Every fabric batch is tested to guarantee color fastness and zero shrinkage.
            </p>
          </div>

          <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 space-y-2.5 shadow-xs hover:shadow-md transition-shadow">
            <Truck className="w-5 h-5 text-[#B8935C]" />
            <h3 className="font-editorial text-xl text-[#131416] font-medium">
              Cash on Delivery & Exchanges
            </h3>
            <p className="text-xs text-[#131416]/70 leading-relaxed">
              Order with complete confidence. Pay upon receiving your parcel with our hassle-free 7-day size exchange policy.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
