import { useState } from 'react';
import { Cpu, Radio } from 'lucide-react';
import { SectorTopBar } from './SectorTopBar';
import { TransmissionChamberSection } from './TransmissionChamberSection';
import { IntelligenceTechSection } from './IntelligenceTechSection';

interface SectorUnknownFutureProps {
  onBackToHub: () => void;
}

export function SectorUnknownFuture({ onBackToHub }: SectorUnknownFutureProps) {
  const [activeTab, setActiveTab] = useState<'transmission' | 'intelligence'>('transmission');

  return (
    <section
      aria-label="Sector 04 Unknown Future"
      className="min-h-screen bg-[#060608] text-[#F4F4F5]"
    >
      <SectorTopBar
        sectorCode="SECTOR 04"
        sectorTitle="Unknown Future"
        accentColor="#B91C2C"
        onBackToHub={onBackToHub}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#CBD0D8]/15">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#B91C2C] mb-2">
              OBSIDIAN BLACK · DARK CRIMSON · SUBTLE SILVER
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F4F4F5] tracking-tight">
              Unknown Future
            </h1>
            <p className="mt-2.5 max-w-2xl text-[#A4A8B3] text-sm sm:text-base leading-relaxed">
              Enter the transmission &amp; discovery chamber to decode alien carrier waves, inspect
              unknown interstellar coordinates, and examine 2126 holographic intelligence cores.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Sector 04 Chambers"
            className="inline-flex flex-wrap sm:flex-nowrap gap-2 bg-[#101015] p-1.5 border border-[#B91C2C]/35 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'transmission'}
              onClick={() => setActiveTab('transmission')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                activeTab === 'transmission'
                  ? 'bg-[#B91C2C] text-[#F4F4F5]'
                  : 'text-[#CBD0D8] hover:text-[#F4F4F5]'
              }`}
            >
              <Radio className="w-4 h-4" />
              <span>SIGNAL &amp; DECODER CHAMBER</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'intelligence'}
              onClick={() => setActiveTab('intelligence')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                activeTab === 'intelligence'
                  ? 'bg-[#B91C2C] text-[#F4F4F5]'
                  : 'text-[#CBD0D8] hover:text-[#F4F4F5]'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>ADVANCED INTELLIGENCE</span>
            </button>
          </div>
        </div>

        {activeTab === 'transmission' ? (
          <TransmissionChamberSection />
        ) : (
          <IntelligenceTechSection />
        )}
      </div>
    </section>
  );
}
