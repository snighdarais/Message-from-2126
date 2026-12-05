import { ArrowLeft } from 'lucide-react';

interface SectorTopBarProps {
  sectorCode: string;
  sectorTitle: string;
  accentColor: string;
  onBackToHub: () => void;
}

export function SectorTopBar({
  sectorCode,
  sectorTitle,
  accentColor,
  onBackToHub,
}: SectorTopBarProps) {
  return (
    <div className="border-b border-[#CBD0D8]/12 bg-[#0B0C0F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 text-xs font-mono font-semibold tracking-wider text-[#F4F4F5] bg-[#141519] border border-[#CBD0D8]/25 hover:border-[#D98A43] transition-colors min-h-[44px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A43]"
        >
          <ArrowLeft className="w-4 h-4" style={{ color: accentColor }} />
          <span>RETURN TO EARTH / BACK TO HUB</span>
        </button>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span style={{ color: accentColor }} className="font-semibold tracking-[0.18em]">
            {sectorCode}
          </span>
          <span className="text-[#4B4F5C]" aria-hidden="true">/</span>
          <span className="text-[#CBD0D8] uppercase tracking-wider">{sectorTitle}</span>
        </div>
      </div>
    </div>
  );
}
