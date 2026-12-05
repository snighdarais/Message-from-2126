import { useState } from 'react';
import { Compass, Orbit } from 'lucide-react';
import { MARS_ZONES } from '../../data/futureData';
import { MarsColonyCanvas } from '../three/MarsColonyCanvas';
import { SectorTopBar } from './SectorTopBar';

interface MarsBeyondSectionProps {
  onBackToHub?: () => void;
}

export function MarsBeyondSection({ onBackToHub }: MarsBeyondSectionProps) {
  const [exploreMode, setExploreMode] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState(MARS_ZONES[0].id);

  const activeZone = MARS_ZONES.find((z) => z.id === selectedZoneId) ?? MARS_ZONES[0];

  const handleExploreClick = () => {
    setExploreMode(true);
    setSelectedZoneId(MARS_ZONES[0].id);
  };

  return (
    <section
      id="section-mars"
      aria-label="Sector 02 Humanity Beyond Earth"
      className="min-h-screen bg-[#0B0707] text-[#F4F4F5]"
    >
      {onBackToHub && (
        <SectorTopBar
          sectorCode="SECTOR 02"
          sectorTitle="Humanity Beyond Earth"
          accentColor="#B8432E"
          onBackToHub={onBackToHub}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#B8432E] mb-2">
              RUST RED · DARK BROWN · CHARCOAL
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F4F4F5] text-balance tracking-tight">
              Humanity Beyond Earth
            </h1>
            <p className="mt-2.5 max-w-2xl text-[#CBD0D8]/80 text-sm sm:text-base leading-relaxed">
              Explore Martian biodome colonies, pressurized oxygen habitats, lunar research bases,
              orbital space stations, and civilian interplanetary tourism liners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExploreClick}
              className={`inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold tracking-wider transition-all min-h-[48px] whitespace-nowrap ${
                exploreMode
                  ? 'bg-[#D98A43] text-[#08080A]'
                  : 'bg-[#B8432E] hover:bg-[#cc4e37] text-[#F4F4F5] shadow-[0_0_24px_rgba(184,67,46,0.35)]'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>EXPLORE MARS</span>
            </button>

            {exploreMode && (
              <button
                type="button"
                onClick={() => setExploreMode(false)}
                className="inline-flex items-center gap-2 px-4 py-3 text-xs font-mono text-[#CBD0D8] bg-[#1D1210] border border-[#B8432E]/40 hover:border-[#D98A43] min-h-[48px] whitespace-nowrap"
              >
                <Orbit className="w-4 h-4 text-[#D98A43]" />
                <span>ORBITAL OVERVIEW</span>
              </button>
            )}
          </div>
        </div>

        {/* 3D Mars Viewport + Settlement Control Deck */}
        <div className="relative overflow-hidden border border-[#B8432E]/30 bg-[#170D0B]">
          <div className="relative w-full h-[340px] sm:h-[440px] lg:h-[500px]">
            <MarsColonyCanvas exploreMode={exploreMode} selectedZoneId={selectedZoneId} />

            {/* Clean Top-Left Caption (no backdrop-blur over WebGL) */}
            <div className="pointer-events-none absolute top-4 left-4 bg-[#0B0707]/92 border border-[#B8432E]/40 px-3.5 py-2">
              <p className="font-mono text-[11px] text-[#D98A43] tracking-wider">
                {exploreMode ? activeZone.category : 'JEZERO CRATER · ORBITAL APPROACH'}
              </p>
              <p className="text-sm font-semibold text-[#F4F4F5]">
                {exploreMode ? activeZone.name : 'Click EXPLORE MARS to descend into the colony'}
              </p>
            </div>
          </div>

          {/* Bottom Docked Colony & Deep-Space Settlements Explorer */}
          <div className="bg-[#140C0A] border-t border-[#B8432E]/25 p-5 sm:p-6">
            <div className="flex flex-wrap gap-2 mb-5">
              {MARS_ZONES.map((zone) => {
                const active = exploreMode && zone.id === selectedZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => {
                      setExploreMode(true);
                      setSelectedZoneId(zone.id);
                    }}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium border transition-colors min-h-[44px] whitespace-nowrap ${
                      active
                        ? 'bg-[#B8432E] text-[#F4F4F5] border-[#D98A43] font-semibold'
                        : 'bg-[#211310] text-[#CBD0D8] border-[#B8432E]/25 hover:border-[#D98A43] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {zone.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F4F5]">
                  {activeZone.name}
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-[#CBD0D8]/85 leading-relaxed">
                  {activeZone.description}
                </p>
              </div>
              <div className="md:col-span-4 grid grid-cols-2 gap-4 pt-4 md:pt-0 md:pl-6 border-t md:border-t-0 md:border-l border-[#B8432E]/25">
                {activeZone.metrics.map((m) => (
                  <div key={m.label}>
                    <p className="font-mono text-[11px] text-[#A4A8B3] uppercase">{m.label}</p>
                    <p className="font-mono text-lg sm:text-xl font-bold text-[#D98A43] tabular-nums mt-0.5">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
