import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Building2, Compass, Globe, Radio, Sparkles } from 'lucide-react';
import { EarthPortalCanvas, SectorFocusKey } from './three/EarthPortalCanvas';
import { ActiveDestination } from './Navbar';

interface ExplorationHubProps {
  onSelectDestination: (dest: ActiveDestination) => void;
}

interface SectorConfig {
  id: Exclude<SectorFocusKey, null>;
  dest: ActiveDestination;
  code: string;
  title: string;
  subtitle: string;
  highlights: string;
  accentHex: string;
  borderHoverClass: string;
  icon: typeof Building2;
  positionClass: string;
}

const SECTORS: SectorConfig[] = [
  {
    id: 'civilization',
    dest: 'sector-civilization',
    code: 'SECTOR 01',
    title: 'Future Civilization',
    subtitle: 'Megacities, flying sky-lanes, living homes, AI, education & preventive healthcare.',
    highlights: 'Arcologies · Sky Transit · 2126 Homes',
    accentHex: '#D4A359',
    borderHoverClass: 'hover:border-[#D4A359]/75',
    icon: Building2,
    positionClass: 'lg:col-start-1 lg:row-start-1 lg:self-start',
  },
  {
    id: 'beyond',
    dest: 'sector-beyond',
    code: 'SECTOR 02',
    title: 'Humanity Beyond Earth',
    subtitle: 'Mars biodome colonies, lunar outposts, orbital shipyards & space tourism liners.',
    highlights: 'Mars · Moon Bases · Oxygen Habitats',
    accentHex: '#B8432E',
    borderHoverClass: 'hover:border-[#B8432E]/80',
    icon: Compass,
    positionClass: 'lg:col-start-3 lg:row-start-1 lg:self-start',
  },
  {
    id: 'earth',
    dest: 'sector-earth',
    code: 'SECTOR 03',
    title: 'Earth Reimagined',
    subtitle: 'Future forests, underwater & floating ocean cities, climate restoration & vertical farms.',
    highlights: 'Underwater Cities · Floating Hubs · Forests',
    accentHex: '#2E8B57',
    borderHoverClass: 'hover:border-[#2E8B57]/80',
    icon: Globe,
    positionClass: 'lg:col-start-1 lg:row-start-2 lg:self-end',
  },
  {
    id: 'unknown',
    dest: 'sector-unknown',
    code: 'SECTOR 04',
    title: 'Unknown Future',
    subtitle: 'Advanced intelligence, alien signal discoveries, interstellar comms & message decoding.',
    highlights: 'Holographic AI · Deep-Space Cipher',
    accentHex: '#B91C2C',
    borderHoverClass: 'hover:border-[#B91C2C]/85',
    icon: Radio,
    positionClass: 'lg:col-start-3 lg:row-start-2 lg:self-end',
  },
];

export function ExplorationHub({ onSelectDestination }: ExplorationHubProps) {
  const [hoveredSector, setHoveredSector] = useState<SectorFocusKey>(null);

  const activeHoverMeta = SECTORS.find((s) => s.id === hoveredSector);

  return (
    <section
      aria-label="Central 3D Exploration Hub"
      className="relative w-full bg-[#08080A] text-[#F4F4F5] overflow-hidden"
    >
      {/* Subtle Architectural Graphite Horizon Grid (static CSS, non-blurring) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 48%, rgba(217,138,67,0.14) 0%, rgba(185,28,44,0.08) 38%, transparent 72%)',
        }}
      />

      {/* ==================== DESKTOP PLANETARY COMMAND HUB (lg+) ==================== */}
      <div className="hidden lg:flex flex-col justify-between min-h-[calc(100vh-4rem)] max-w-[1440px] mx-auto px-6 xl:px-10 py-6 relative z-10">
        {/* Top Command Header */}
        <div className="flex items-end justify-between gap-6 border-b border-[#CBD0D8]/12 pb-4">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] text-[#D98A43]">
              CONNECTION ESTABLISHED · EARTH 2026 → 2126
            </p>
            <h1 className="font-display text-3xl xl:text-4xl font-bold text-[#F4F4F5] mt-1 tracking-tight">
              Planetary Exploration Hub
            </h1>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right font-mono text-xs">
              <p className="text-[#A4A8B3]">TARGET SECTOR</p>
              <p
                className="font-semibold tracking-wider mt-0.5"
                style={{ color: activeHoverMeta ? activeHoverMeta.accentHex : '#CBD0D8' }}
              >
                {activeHoverMeta ? `${activeHoverMeta.code} · ${activeHoverMeta.title.toUpperCase()}` : 'SELECT A SECTOR TO ENTER'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectDestination('comparison')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold text-[#F4F4F5] bg-[#141519] border border-[#CBD0D8]/25 hover:border-[#D98A43] rounded-md transition-colors min-h-[44px] whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D98A43]" />
              <span>2026 vs 2126 MATRIX</span>
            </button>
          </div>
        </div>

        {/* Center Planetary Stage: Left Sectors — Central 3D Earth — Right Sectors */}
        <div className="relative flex-1 grid grid-cols-12 grid-rows-2 gap-6 items-center my-4 min-h-[540px]">
          {/* Central 3D Earth spanning middle 6 columns & both rows */}
          <div className="col-start-4 col-span-6 row-start-1 row-span-2 relative h-full min-h-[520px] flex items-center justify-center">
            {/* Orbital Signal Link SVG overlay linking Earth center toward all 4 corners */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 540"
              className="pointer-events-none absolute inset-0 w-full h-full z-10"
              preserveAspectRatio="none"
            >
              {/* Outer thin orbital ellipse */}
              <ellipse
                cx="400"
                cy="270"
                rx="245"
                ry="215"
                fill="none"
                stroke="rgba(203, 208, 216, 0.14)"
                strokeWidth="1"
                strokeDasharray="6 6"
              />
              <ellipse
                cx="400"
                cy="270"
                rx="185"
                ry="165"
                fill="none"
                stroke="rgba(217, 138, 67, 0.22)"
                strokeWidth="1"
              />

              {/* Curved orbital signal lines to the 4 sector stations */}
              {/* Top-Left (Sector 01 - Gold) */}
              <path
                d="M 275 180 Q 170 115 20 75"
                fill="none"
                stroke={hoveredSector === 'civilization' ? '#D4A359' : 'rgba(212, 163, 89, 0.42)'}
                strokeWidth={hoveredSector === 'civilization' ? '2.5' : '1.4'}
                strokeDasharray="5 5"
              />
              {/* Top-Right (Sector 02 - Rust) */}
              <path
                d="M 525 180 Q 630 115 780 75"
                fill="none"
                stroke={hoveredSector === 'beyond' ? '#B8432E' : 'rgba(184, 67, 46, 0.45)'}
                strokeWidth={hoveredSector === 'beyond' ? '2.5' : '1.4'}
                strokeDasharray="5 5"
              />
              {/* Bottom-Left (Sector 03 - Forest) */}
              <path
                d="M 275 360 Q 170 425 20 465"
                fill="none"
                stroke={hoveredSector === 'earth' ? '#2E8B57' : 'rgba(46, 139, 87, 0.45)'}
                strokeWidth={hoveredSector === 'earth' ? '2.5' : '1.4'}
                strokeDasharray="5 5"
              />
              {/* Bottom-Right (Sector 04 - Crimson) */}
              <path
                d="M 525 360 Q 630 425 780 465"
                fill="none"
                stroke={hoveredSector === 'unknown' ? '#B91C2C' : 'rgba(185, 28, 44, 0.48)'}
                strokeWidth={hoveredSector === 'unknown' ? '2.5' : '1.4'}
                strokeDasharray="5 5"
              />
            </svg>

            {/* 3D Rotating Earth */}
            <div className="relative w-full h-full min-h-[500px] z-0">
              <EarthPortalCanvas hubMode focusedSector={hoveredSector} />
            </div>

            {/* Subtle Center Floor Caption */}
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-[#0D0E12]/92 border border-[#CBD0D8]/18 px-4 py-1.5 rounded">
              <p className="font-mono text-[11px] text-[#CBD0D8] tracking-[0.18em] whitespace-nowrap">
                DRAG GLOBE · HOVER OR CLICK ANY SECTOR
              </p>
            </div>
          </div>

          {/* Surrounding 4 Sector Stations */}
          {SECTORS.map((sector, idx) => {
            const Icon = sector.icon;
            const isHovered = hoveredSector === sector.id;
            const colClasses =
              idx === 0
                ? 'col-start-1 col-span-4 row-start-1 self-start'
                : idx === 1
                ? 'col-start-9 col-span-4 row-start-1 self-start'
                : idx === 2
                ? 'col-start-1 col-span-4 row-start-2 self-end'
                : 'col-start-9 col-span-4 row-start-2 self-end';

            return (
              <motion.button
                key={sector.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                onMouseEnter={() => setHoveredSector(sector.id)}
                onMouseLeave={() => setHoveredSector(null)}
                onFocus={() => setHoveredSector(sector.id)}
                onBlur={() => setHoveredSector(null)}
                onClick={() => onSelectDestination(sector.dest)}
                className={`${colClasses} relative z-20 group text-left bg-[#111216]/95 border border-[#CBD0D8]/18 ${sector.borderHoverClass} p-5 xl:p-6 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A43]`}
                style={{
                  boxShadow: isHovered ? `0 0 30px ${sector.accentHex}26` : '0 12px 32px rgba(0,0,0,0.45)',
                }}
              >
                {/* Top environment accent rule */}
                <div
                  className="h-0.5 w-14 mb-3 transition-all duration-200 group-hover:w-24"
                  style={{ backgroundColor: sector.accentHex }}
                />

                <div className="flex items-center justify-between gap-3">
                  <span
                    className="font-mono text-xs font-semibold tracking-[0.18em]"
                    style={{ color: sector.accentHex }}
                  >
                    {sector.code}
                  </span>
                  <Icon className="w-4 h-4 text-[#CBD0D8] group-hover:text-[#F4F4F5] shrink-0" />
                </div>

                <h2 className="font-display text-xl xl:text-2xl font-bold text-[#F4F4F5] mt-1.5">
                  {sector.title}
                </h2>

                <p className="text-xs xl:text-sm text-[#A4A8B3] mt-2 leading-relaxed">
                  {sector.subtitle}
                </p>

                <div className="mt-4 pt-3 border-t border-[#CBD0D8]/12 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#CBD0D8] truncate">
                    {sector.highlights}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                    style={{ color: sector.accentHex }}
                  >
                    <span>ENTER</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* ==================== MOBILE & TABLET DEDICATED LAYOUT (< lg) ==================== */}
      <div className="lg:hidden px-4 sm:px-6 pt-5 pb-10 max-w-4xl mx-auto relative z-10">
        {/* Compact Arrival Header */}
        <div className="pb-4 border-b border-[#CBD0D8]/15">
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#D98A43]">
            EARTH 2026 → 2126 · CONNECTION ACTIVE
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F5] mt-1">
            Planetary Exploration Hub
          </h1>
          <p className="text-xs sm:text-sm text-[#A4A8B3] mt-1.5 leading-relaxed">
            Inspect the rotating 2126 Earth below and choose one of four orbital sectors to explore.
          </p>
        </div>

        {/* Dedicated Responsive 3D Earth Viewport */}
        <div className="relative w-full h-[250px] sm:h-[320px] my-4 bg-[#0B0C0F] border border-[#CBD0D8]/15 overflow-hidden">
          <EarthPortalCanvas hubMode focusedSector={hoveredSector} />
          <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-[#CBD0D8]">
            <span className="bg-[#08080A]/90 px-2.5 py-1 border border-[#CBD0D8]/15">
              EARTH ORBIT · 2126
            </span>
            <span className="bg-[#08080A]/90 px-2.5 py-1 border border-[#CBD0D8]/15">
              4 SECTORS READY
            </span>
          </div>
        </div>

        {/* 1-Column (360/390px) / 2-Column (768px) Touch-Friendly Sector Destinations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {SECTORS.map((sector) => {
            const Icon = sector.icon;
            return (
              <button
                key={sector.id}
                type="button"
                onClick={() => onSelectDestination(sector.dest)}
                className="w-full text-left bg-[#111216] border border-[#CBD0D8]/18 active:scale-[0.99] p-4 sm:p-5 transition-colors min-h-[120px] flex flex-col justify-between"
                style={{ borderTopWidth: '3px', borderTopColor: sector.accentHex }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[11px] font-semibold tracking-[0.16em]"
                      style={{ color: sector.accentHex }}
                    >
                      {sector.code}
                    </span>
                    <Icon className="w-4 h-4 text-[#CBD0D8]" />
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#F4F4F5] mt-1">
                    {sector.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A4A8B3] mt-1.5 leading-relaxed">
                    {sector.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#CBD0D8]/12 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#CBD0D8] truncate">
                    {sector.highlights}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold shrink-0 min-h-[28px]"
                    style={{ color: sector.accentHex }}
                  >
                    <span>EXPLORE</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Direct 2026 vs 2126 Matrix Action on Mobile */}
        <button
          type="button"
          onClick={() => onSelectDestination('comparison')}
          className="mt-4 w-full py-3.5 px-5 bg-[#9E1B24] hover:bg-[#B91C2C] text-[#F4F4F5] border border-[#D98A43]/40 font-mono text-xs font-semibold tracking-wider flex items-center justify-center gap-2 min-h-[48px]"
        >
          <Sparkles className="w-4 h-4 text-[#D98A43]" />
          <span>OPEN 2026 VS 2126 CIVILIZATION MATRIX</span>
        </button>
      </div>
    </section>
  );
}
