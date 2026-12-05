import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type ActiveDestination =
  | 'hub'
  | 'sector-civilization'
  | 'sector-beyond'
  | 'sector-earth'
  | 'sector-unknown'
  | 'comparison';

interface NavbarProps {
  currentView: ActiveDestination;
  onSelectView: (view: ActiveDestination) => void;
}

const NAV_ITEMS: { id: ActiveDestination; label: string }[] = [
  { id: 'hub', label: 'Earth Hub' },
  { id: 'sector-civilization', label: 'Future Civilization' },
  { id: 'sector-beyond', label: 'Beyond Earth' },
  { id: 'sector-earth', label: 'Earth Reimagined' },
  { id: 'sector-unknown', label: 'Unknown Future' },
];

export function Navbar({ currentView, onSelectView }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (view: ActiveDestination) => {
    setMobileOpen(false);
    onSelectView(view);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#08080A]/95 border-b border-[#CBD0D8]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('hub')}
          className="font-display text-base sm:text-lg font-bold tracking-wider text-[#F4F4F5] hover:text-[#D98A43] transition-colors whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A43] rounded"
        >
          A MESSAGE FROM 2126
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#A4A8B3]">
          {NAV_ITEMS.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`transition-colors duration-150 whitespace-nowrap shrink-0 py-1.5 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A43] ${
                  active
                    ? 'text-[#F4F4F5] border-[#B91C2C]'
                    : 'border-transparent hover:text-[#F4F4F5] hover:border-[#D98A43]/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('comparison')}
            className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A43] ${
              currentView === 'comparison'
                ? 'bg-[#D98A43] text-[#08080A]'
                : 'bg-[#9E1B24] hover:bg-[#B91C2C] text-[#F4F4F5] border border-[#D98A43]/35'
            }`}
          >
            2026 vs 2126
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#CBD0D8]/20 text-[#CBD0D8] hover:text-[#F4F4F5] hover:border-[#D98A43]/60 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0E0F13] border-t border-[#CBD0D8]/15 px-4 py-4 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3.5 py-3 text-base font-medium rounded-md transition-colors min-h-[44px] ${
                  active
                    ? 'bg-[#9E1B24]/25 text-[#F4F4F5] border border-[#B91C2C]/60'
                    : 'text-[#CBD0D8] hover:text-[#F4F4F5] hover:bg-[#1B1D23]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleSelect('comparison')}
              className="w-full py-3 px-4 text-sm font-semibold text-[#F4F4F5] bg-[#9E1B24] hover:bg-[#B91C2C] border border-[#D98A43]/35 rounded-md transition-colors min-h-[44px]"
            >
              Compare 2026 vs 2126
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
