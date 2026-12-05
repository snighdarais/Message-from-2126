import { useState } from 'react';
import { Building2, Home } from 'lucide-react';
import { SectorTopBar } from './SectorTopBar';
import { FutureCitiesSection } from './FutureCitiesSection';
import { HumanLifeSection } from './HumanLifeSection';

interface SectorCivilizationProps {
  onBackToHub: () => void;
}

export function SectorCivilization({ onBackToHub }: SectorCivilizationProps) {
  const [activeTab, setActiveTab] = useState<'cities' | 'life'>('cities');

  return (
    <section
      aria-label="Sector 01 Future Civilization"
      className="min-h-screen bg-[#08080A] text-[#F4F4F5]"
    >
      <SectorTopBar
        sectorCode="SECTOR 01"
        sectorTitle="Future Civilization"
        accentColor="#D4A359"
        onBackToHub={onBackToHub}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Dedicated Sector Banner & Instant Sub-Experience Switcher (No long scroll) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#CBD0D8]/15">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#D4A359] mb-2">
              CHARCOAL · METALLIC SILVER · WARM GOLD
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F4F4F5] tracking-tight">
              Future Civilization
            </h1>
            <p className="mt-2.5 max-w-2xl text-[#A4A8B3] text-sm sm:text-base leading-relaxed">
              Switch directly between 3D megacity infrastructure and daily human life inside smart
              bioclimatic sanctuaries, virtual classrooms, and preventive healthcare homes.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Sector 01 Views"
            className="inline-flex flex-wrap sm:flex-nowrap gap-2 bg-[#141519] p-1.5 border border-[#CBD0D8]/20 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cities'}
              onClick={() => setActiveTab('cities')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                activeTab === 'cities'
                  ? 'bg-[#D4A359] text-[#08080A]'
                  : 'text-[#CBD0D8] hover:text-[#F4F4F5]'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>MEGACITIES &amp; TRANSIT</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'life'}
              onClick={() => setActiveTab('life')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                activeTab === 'life'
                  ? 'bg-[#D4A359] text-[#08080A]'
                  : 'text-[#CBD0D8] hover:text-[#F4F4F5]'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>HOMES, AI &amp; HEALTHCARE</span>
            </button>
          </div>
        </div>

        {/* Active Sub-View */}
        {activeTab === 'cities' ? <FutureCitiesSection /> : <HumanLifeSection />}
      </div>
    </section>
  );
}
