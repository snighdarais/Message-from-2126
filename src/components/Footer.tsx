import { ArrowUp } from 'lucide-react';

interface FooterProps {
  onBackToTop: () => void;
}

export function Footer({ onBackToTop }: FooterProps) {
  return (
    <footer className="bg-[#08080A] border-t border-[#CBD0D8]/15 py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-start justify-between gap-8">
        <div className="space-y-4 text-sm">
          <p className="font-display text-base font-bold tracking-wider text-[#F4F4F5]">
            PROJECT: A MESSAGE FROM 2126
          </p>

          <div className="font-mono text-xs sm:text-sm text-[#CBD0D8] space-y-1">
            <p>TEAM NAME: PIXEL PIONEERS</p>
            <p className="pt-2 text-[#A4A8B3]">TEAM MEMBERS:</p>
            <p>RASHMITHA PU</p>
            <p>SNIGDHA RAI S</p>
          </div>

          <div className="pt-2 font-mono text-xs text-[#D98A43] space-y-0.5">
            <p>COGNEX UI/UX DESIGN BATTLE</p>
            <p>KVG COLLEGE OF ENGINEERING</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between gap-4">
          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-mono font-semibold text-[#CBD0D8] bg-[#141519] border border-[#CBD0D8]/20 hover:border-[#D98A43] hover:text-[#F4F4F5] rounded-md transition-colors min-h-[44px] whitespace-nowrap"
          >
            <ArrowUp className="w-4 h-4 text-[#D98A43]" />
            <span>BACK TO TOP</span>
          </button>
          <p className="text-xs text-[#A4A8B3]">
            Speculative Journey · Earth 2026 to 2126
          </p>
        </div>
      </div>
    </footer>
  );
}
