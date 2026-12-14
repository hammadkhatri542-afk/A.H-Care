import React, { useState, useEffect } from 'react';
import { X, Ruler, Check, HelpCircle, MessageSquare, Sparkles, Scissors, Info } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface MeasurementItem {
  attribute: string;
  lInches: string;
  xlInches: string;
  lCm: string;
  xlCm: string;
  tip: string;
}

const MEASUREMENTS_DATA: MeasurementItem[] = [
  {
    attribute: 'Chest / Bust',
    lInches: '42" – 44"',
    xlInches: '46" – 48"',
    lCm: '107 – 112 cm',
    xlCm: '117 – 122 cm',
    tip: 'Measured around the fullest part of the bust keeping tape level',
  },
  {
    attribute: 'Shoulder Width',
    lInches: '15.5" – 16"',
    xlInches: '16.5" – 17.5"',
    lCm: '39.5 – 40.5 cm',
    xlCm: '42 – 44.5 cm',
    tip: 'From one shoulder edge across the back to the other edge',
  },
  {
    attribute: 'Shirt / Kurta Length',
    lInches: '40" – 41"',
    xlInches: '41" – 42"',
    lCm: '101.5 – 104 cm',
    xlCm: '104 – 106.5 cm',
    tip: 'From high shoulder seam down to the lower hemline',
  },
  {
    attribute: 'Sleeve Length',
    lInches: '22" – 22.5"',
    xlInches: '22.5" – 23"',
    lCm: '56 – 57 cm',
    xlCm: '57 – 58.5 cm',
    tip: 'From shoulder seam down to wrist cuff',
  },
  {
    attribute: 'Shirt Waist',
    lInches: '38" – 40"',
    xlInches: '42" – 44"',
    lCm: '96.5 – 101.5 cm',
    xlCm: '106.5 – 112 cm',
    tip: 'Measured flat across narrowest torso section, doubled',
  },
  {
    attribute: 'Shirt Hip',
    lInches: '44" – 46"',
    xlInches: '48" – 50"',
    lCm: '112 – 117 cm',
    xlCm: '122 – 127 cm',
    tip: 'Measured across hip line just above the side chalk slits',
  },
  {
    attribute: 'Trouser Length',
    lInches: '38" – 39"',
    xlInches: '39" – 40"',
    lCm: '96.5 – 99 cm',
    xlCm: '99 – 101.5 cm',
    tip: 'From waistband down outer seam to ankle bottom',
  },
  {
    attribute: 'Trouser Waist (Elasticated)',
    lInches: '30" – 36" (Relaxed/Stretched)',
    xlInches: '34" – 40" (Relaxed/Stretched)',
    lCm: '76 – 91.5 cm',
    xlCm: '86.5 – 101.5 cm',
    tip: 'Flexible elasticated waistband accommodating various fits',
  },
  {
    attribute: 'Trouser Hip',
    lInches: '44" – 46"',
    xlInches: '48" – 50"',
    lCm: '112 – 117 cm',
    xlCm: '122 – 127 cm',
    tip: 'Fullest part of trouser seat for comfortable sitting',
  },
  {
    attribute: 'Trouser Hem / Bottom (Panjha)',
    lInches: '7" – 7.5"',
    xlInches: '7.5" – 8"',
    lCm: '17.8 – 19 cm',
    xlCm: '19 – 20.3 cm',
    tip: 'Straight cigarette / palazzo cuff opening width',
  },
];

export const SizeGuideModal: React.FC = () => {
  const { isSizeGuideOpen, setIsSizeGuideOpen } = useCart();
  const [unit, setUnit] = useState<'inches' | 'cm'>('inches');
  const [activeTab, setActiveTab] = useState<'all' | 'L' | 'XL'>('all');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSizeGuideOpen) {
        setIsSizeGuideOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSizeGuideOpen, setIsSizeGuideOpen]);

  if (!isSizeGuideOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fadeIn"
      onClick={() => setIsSizeGuideOpen(false)}
    >
      <div
        className="bg-white border border-[#E7E3D8] rounded-3xl w-full max-w-4xl shadow-2xl p-5 sm:p-8 my-6 text-left max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E7E3D8] pb-4 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E7E3D8] text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold mb-2">
              <Ruler className="w-3 h-3 text-[#B8935C]" />
              <span>Official Atelier Sizing · L & XL</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416]">
              Garment Size Guide & Measurements
            </h2>
            <p className="text-xs sm:text-sm text-[#131416]/65 mt-1 font-clean">
              All <em className="italic font-medium">A.H Care</em> garments are tailored exclusively in two refined, modest Pakistani sizes: <strong>L</strong> and <strong>XL</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsSizeGuideOpen(false)}
            className="p-2 rounded-full hover:bg-black/5 text-[#131416]/50 hover:text-[#131416] transition-colors cursor-pointer shrink-0"
            aria-label="Close size guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar: Unit Toggle & Size Highlighting */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-[#E7E3D8]/70">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#131416]/70 uppercase tracking-wider font-clean">
              View Sizing:
            </span>
            <div className="flex bg-[#F9F8F5] p-1 rounded-xl border border-[#E7E3D8]">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-[#131416] text-white shadow-xs'
                    : 'text-[#131416]/70 hover:text-[#131416]'
                }`}
              >
                Both Sizes (L & XL)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('L')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'L'
                    ? 'bg-[#131416] text-white shadow-xs'
                    : 'text-[#131416]/70 hover:text-[#131416]'
                }`}
              >
                Size L (Large)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('XL')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'XL'
                    ? 'bg-[#131416] text-white shadow-xs'
                    : 'text-[#131416]/70 hover:text-[#131416]'
                }`}
              >
                Size XL (Extra Large)
              </button>
            </div>
          </div>

          {/* Unit Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#131416]/70 uppercase tracking-wider font-clean">
              Measurement Unit:
            </span>
            <div className="flex bg-[#F9F8F5] p-1 rounded-xl border border-[#E7E3D8]">
              <button
                type="button"
                onClick={() => setUnit('inches')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  unit === 'inches'
                    ? 'bg-[#B8935C] text-white shadow-xs'
                    : 'text-[#131416]/70 hover:text-[#131416]'
                }`}
              >
                Inches (")
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  unit === 'cm'
                    ? 'bg-[#B8935C] text-white shadow-xs'
                    : 'text-[#131416]/70 hover:text-[#131416]'
                }`}
              >
                Centimeters (cm)
              </button>
            </div>
          </div>
        </div>

        {/* Quick Size Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-5">
          {/* Card Size L */}
          <div
            className={`p-4 rounded-2xl border transition-all ${
              activeTab === 'L' || activeTab === 'all'
                ? 'bg-[#FAF8F5] border-[#B8935C]/60 shadow-xs'
                : 'bg-white border-[#E7E3D8] opacity-60'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="px-3 py-1 bg-[#131416] text-white text-xs font-bold rounded-lg tracking-wider">
                SIZE L
              </span>
              <span className="text-xs font-semibold text-[#B8935C]">
                {unit === 'inches' ? 'Bust 42" – 44"' : 'Bust 107 – 112 cm'}
              </span>
            </div>
            <h4 className="font-editorial text-lg text-[#131416] font-medium">
              Large (Relaxed Tailored Fit)
            </h4>
            <p className="text-xs text-[#131416]/70 mt-1 leading-relaxed">
              Ideal for customers with natural chest circumference between 38" to 42". Provides an elegant, breathable drape with adequate ease through bust, waist, and hips.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-clean">
              <span className="px-2 py-0.5 bg-white border border-[#E7E3D8] rounded-md text-[#131416]">
                Length: {unit === 'inches' ? '40" – 41"' : '101.5 – 104 cm'}
              </span>
              <span className="px-2 py-0.5 bg-white border border-[#E7E3D8] rounded-md text-[#131416]">
                Trouser: {unit === 'inches' ? '38" – 39"' : '96.5 – 99 cm'}
              </span>
              <span className="px-2 py-0.5 bg-white border border-[#E7E3D8] rounded-md text-[#131416]">
                Shoulder: {unit === 'inches' ? '15.5" – 16"' : '39.5 – 40.5 cm'}
              </span>
            </div>
          </div>

          {/* Card Size XL */}
          <div
            className={`p-4 rounded-2xl border transition-all ${
              activeTab === 'XL' || activeTab === 'all'
                ? 'bg-[#FAF8F5] border-[#B8935C]/60 shadow-xs'
                : 'bg-white border-[#E7E3D8] opacity-60'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="px-3 py-1 bg-[#131416] text-white text-xs font-bold rounded-lg tracking-wider">
                SIZE XL
              </span>
              <span className="text-xs font-semibold text-[#B8935C]">
                {unit === 'inches' ? 'Bust 46" – 48"' : 'Bust 117 – 122 cm'}
              </span>
            </div>
            <h4 className="font-editorial text-lg text-[#131416] font-medium">
              Extra Large (Comfortable Modest Drape)
            </h4>
            <p className="text-xs text-[#131416]/70 mt-1 leading-relaxed">
              Ideal for customers with natural chest circumference between 42" to 46". Crafted with extra room in the arms, armholes, and hips for unrestricted movement and regal luxury comfort.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-clean">
              <span className="px-2 py-0.5 bg-white border border-[#E7E3D8] rounded-md text-[#131416]">
                Length: {unit === 'inches' ? '41" – 42"' : '104 – 106.5 cm'}
              </span>
              <span className="px-2 py-0.5 bg-white border border-[#E7E3D8] rounded-md text-[#131416]">
                Trouser: {unit === 'inches' ? '39" – 40"' : '99 – 101.5 cm'}
              </span>
              <span className="px-2 py-0.5 bg-white border border-[#E7E3D8] rounded-md text-[#131416]">
                Shoulder: {unit === 'inches' ? '16.5" – 17.5"' : '42 – 44.5 cm'}
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Measurement Table */}
        <div className="border border-[#E7E3D8] rounded-2xl overflow-hidden mb-6 shadow-xs">
          <div className="bg-[#131416] text-[#F9F8F5] px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider font-clean">
              Complete Garment Measurement Chart ({unit === 'inches' ? 'Inches' : 'Centimeters'})
            </span>
            <span className="text-[11px] text-[#B8935C] font-clean">
              Tailored Garment Dimensions (Not Body Snug)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-clean">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-[#E7E3D8] text-[#131416]/70 text-[11px] uppercase tracking-wider">
                  <th className="p-3.5 font-semibold">Measurement</th>
                  <th className="p-3.5 font-semibold text-center bg-[#F3EFE7]/50 w-36">
                    Size L (Large)
                  </th>
                  <th className="p-3.5 font-semibold text-center bg-[#ECE6D8]/50 w-36">
                    Size XL (Extra Large)
                  </th>
                  <th className="p-3.5 font-semibold hidden sm:table-cell">How to Measure / Fit Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E3D8]">
                {MEASUREMENTS_DATA.map((row, idx) => (
                  <tr
                    key={row.attribute}
                    className={`hover:bg-black/2 transition-colors ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-[#FAF8F5]/50'
                    }`}
                  >
                    <td className="p-3.5 font-semibold text-[#131416]">{row.attribute}</td>
                    <td className="p-3.5 text-center font-bold text-[#131416] bg-[#F3EFE7]/30">
                      {unit === 'inches' ? row.lInches : row.lCm}
                    </td>
                    <td className="p-3.5 text-center font-bold text-[#131416] bg-[#ECE6D8]/30">
                      {unit === 'inches' ? row.xlInches : row.xlCm}
                    </td>
                    <td className="p-3.5 text-[#131416]/65 hidden sm:table-cell text-[11px]">
                      {row.tip}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* How to Measure Instructions */}
        <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-5 mb-6 space-y-4">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-[#B8935C]" />
            <h3 className="font-editorial text-lg text-[#131416] font-medium">
              Atelier Measuring Guide
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-clean">
            <div className="space-y-1 bg-white p-3.5 rounded-xl border border-[#E7E3D8]/80">
              <div className="font-bold text-[#131416]">1. Chest / Bust</div>
              <p className="text-[#131416]/70 leading-relaxed text-[11px]">
                Wrap a flexible measuring tape comfortably around the fullest point of your bust. Keep the tape straight across your shoulder blades without pulling too tight.
              </p>
            </div>

            <div className="space-y-1 bg-white p-3.5 rounded-xl border border-[#E7E3D8]/80">
              <div className="font-bold text-[#131416]">2. Waist & Hips</div>
              <p className="text-[#131416]/70 leading-relaxed text-[11px]">
                Measure natural waistline and fullest part of hips. All trousers feature tailored elastic comfort, providing flexibility across varying waistlines.
              </p>
            </div>

            <div className="space-y-1 bg-white p-3.5 rounded-xl border border-[#E7E3D8]/80">
              <div className="font-bold text-[#131416]">3. Length Preference</div>
              <p className="text-[#131416]/70 leading-relaxed text-[11px]">
                Standard shirt length is 40" – 42", landing gracefully just below the knee for an elongated, flattering Pakistani silhouette.
              </p>
            </div>
          </div>
        </div>

        {/* WhatsApp Personal Fitting Assistance & Close Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#E7E3D8]">
          <div className="flex items-center gap-2 text-xs text-[#131416]/70 font-clean text-center sm:text-left">
            <Info className="w-4 h-4 text-[#B8935C] shrink-0" />
            <span>Unsure which size suits you best? Our atelier fitting consultants are available on WhatsApp.</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <a
              href="https://wa.me/923001234567?text=Assalam-o-Alaikum!%20I%20need%20help%20choosing%20between%20Size%20L%20and%20XL%20for%20A.H%20Care%20garments."
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-4 py-2.5 rounded-xl text-xs font-semibold font-clean transition-colors shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp Fitting Help</span>
            </a>

            <button
              type="button"
              onClick={() => setIsSizeGuideOpen(false)}
              className="bg-[#131416] hover:bg-[#B8935C] text-white px-6 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold font-clean transition-colors cursor-pointer shadow-xs"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
