import { useState } from 'react';
import { COMPARISON_DOMAINS } from '../../data/futureData';
import { SectorTopBar } from './SectorTopBar';

interface ComparisonSectionProps {
  onBackToHub?: () => void;
}

export function ComparisonSection({ onBackToHub }: ComparisonSectionProps) {
  const [selectedEra, setSelectedEra] = useState<'both' | '2026' | '2126'>('both');
  const [activeDomainId, setActiveDomainId] = useState(COMPARISON_DOMAINS[0].id);

  const activeDomain =
    COMPARISON_DOMAINS.find((d) => d.id === activeDomainId) ?? COMPARISON_DOMAINS[0];

  return (
    <section
      id="section-comparison"
      aria-label="2026 vs 2126 Civilization Matrix"
      className="min-h-screen bg-[#08080A] text-[#F4F4F5]"
    >
      {onBackToHub && (
        <SectorTopBar
          sectorCode="CENTURY MATRIX"
          sectorTitle="2026 vs 2126 Comparison"
          accentColor="#D98A43"
          onBackToHub={onBackToHub}
        />
      )}

      <div className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#D98A43] mb-2">
              CENTURY SHIFT COMPARISON · 8 CIVILIZATION DOMAINS
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F4F4F5] text-balance tracking-tight">
              2026 vs 2126 Civilization Matrix
            </h1>
            <p className="mt-3 max-w-2xl text-[#A4A8B3] text-sm sm:text-base leading-relaxed">
              Compare eight pillars of human progress across one hundred years — switch focus between
              2026, 2126, or inspect both eras side by side.
            </p>
          </div>

          {/* Era Filter Segmented Control */}
          <div
            role="group"
            aria-label="Comparison Era Filter"
            className="inline-flex items-center p-1 bg-[#141519] border border-[#CBD0D8]/20 shrink-0"
          >
            {(['both', '2026', '2126'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSelectedEra(mode)}
                className={`px-4 py-2 text-xs font-mono font-semibold transition-colors min-h-[40px] whitespace-nowrap ${
                  selectedEra === mode
                    ? 'bg-[#D98A43] text-[#08080A]'
                    : 'text-[#CBD0D8] hover:text-[#F4F4F5]'
                }`}
              >
                {mode === 'both' ? 'SIDE BY SIDE' : mode}
              </button>
            ))}
          </div>
        </div>

        {/* 8-Domain Selector Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-8">
          {COMPARISON_DOMAINS.map((item) => {
            const active = item.id === activeDomainId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveDomainId(item.id)}
                className={`px-3 py-3 text-xs sm:text-sm font-medium border text-center transition-colors min-h-[48px] ${
                  active
                    ? 'bg-[#9E1B24]/25 border-[#B91C2C] text-[#F4F4F5] font-semibold'
                    : 'bg-[#111216] border-[#CBD0D8]/15 text-[#CBD0D8] hover:border-[#D98A43] hover:text-[#F4F4F5]'
                }`}
              >
                {item.domain}
              </button>
            );
          })}
        </div>

        {/* Comparison Focus Panel */}
        <div className="bg-[#111216] border border-[#CBD0D8]/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#CBD0D8]/15 flex items-center justify-between">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F4F5]">
              {activeDomain.domain}
            </h2>
            <span className="font-mono text-xs text-[#D98A43] tabular-nums">100-YEAR DELTA</span>
          </div>

          <div
            className={`grid grid-cols-1 ${
              selectedEra === 'both' ? 'md:grid-cols-2 md:divide-x divide-y md:divide-y-0 divide-[#CBD0D8]/15' : ''
            }`}
          >
            {(selectedEra === 'both' || selectedEra === '2026') && (
              <div className="p-6 sm:p-8">
                <p className="font-mono text-xs tracking-widest text-[#A4A8B3] mb-2">YEAR 2026</p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#CBD0D8]">
                  {activeDomain.y2026.headline}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#A4A8B3] leading-relaxed">
                  {activeDomain.y2026.detail}
                </p>
                <p className="mt-5 font-mono text-xs text-[#A4A8B3] pt-4 border-t border-[#CBD0D8]/15">
                  BENCHMARK · <span className="text-[#F4F4F5]">{activeDomain.y2026.metric}</span>
                </p>
              </div>
            )}

            {(selectedEra === 'both' || selectedEra === '2126') && (
              <div className="p-6 sm:p-8 bg-[#15171D]">
                <p className="font-mono text-xs tracking-widest text-[#D98A43] mb-2">YEAR 2126</p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F4F5]">
                  {activeDomain.y2126.headline}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#CBD0D8] leading-relaxed">
                  {activeDomain.y2126.detail}
                </p>
                <p className="mt-5 font-mono text-xs text-[#D98A43] pt-4 border-t border-[#CBD0D8]/15">
                  BENCHMARK · <span className="text-[#F4F4F5]">{activeDomain.y2126.metric}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
