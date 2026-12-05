import { useState } from 'react';
import { Eye, Layers } from 'lucide-react';
import { CITY_SYSTEMS } from '../../data/futureData';
import { FutureCityCanvas } from '../three/FutureCityCanvas';
import { ResilientImage } from '../ResilientImage';

export function FutureCitiesSection() {
  const [era, setEra] = useState<'2026' | '2126'>('2126');
  const [selectedId, setSelectedId] = useState<string>(CITY_SYSTEMS[0].id);
  const [viewMode, setViewMode] = useState<'3d' | 'render'>('3d');

  const activeSystem = CITY_SYSTEMS.find((s) => s.id === selectedId) ?? CITY_SYSTEMS[0];

  return (
    <div id="section-cities" className="py-6 sm:py-8">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#D4A359] mb-2">
            CHAPTER A · MEGACITIES &amp; FLYING INFRASTRUCTURE
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F4F4F5] text-balance">
            Future Cities of 2126
          </h2>
          <p className="mt-2.5 max-w-2xl text-[#A4A8B3] text-sm sm:text-base leading-relaxed">
            Inspect how vertical graphene arcologies, flying tilt-pod corridors, floating marine
            districts, and subterranean maglev tubes replace congested 2026 grids.
          </p>
        </div>

        {/* Era Switcher + Viewport Mode */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="City Era Comparison"
            className="inline-flex items-center p-1 bg-[#141519] border border-[#CBD0D8]/20"
          >
            <button
              type="button"
              onClick={() => setEra('2026')}
              className={`px-4 py-2 text-xs font-mono font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                era === '2026'
                  ? 'bg-[#CBD0D8] text-[#08080A]'
                  : 'text-[#A4A8B3] hover:text-[#F4F4F5]'
              }`}
            >
              2026 BASELINE
            </button>
            <button
              type="button"
              onClick={() => setEra('2126')}
              className={`px-4 py-2 text-xs font-mono font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                era === '2126'
                  ? 'bg-[#D4A359] text-[#08080A]'
                  : 'text-[#A4A8B3] hover:text-[#F4F4F5]'
              }`}
            >
              2126 ARCOLOGY
            </button>
          </div>

          <button
            type="button"
            onClick={() => setViewMode((v) => (v === '3d' ? 'render' : '3d'))}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium text-[#CBD0D8] bg-[#141519] border border-[#CBD0D8]/25 hover:border-[#D4A359] transition-colors whitespace-nowrap min-h-[48px]"
          >
            {viewMode === '3d' ? <Eye className="w-4 h-4 text-[#D4A359]" /> : <Layers className="w-4 h-4 text-[#D4A359]" />}
            <span>{viewMode === '3d' ? 'Architectural Render' : 'Interactive 3D City'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Stage: 3D City Viewport + 7 Interactive Systems */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: 3D City / Visual Viewport */}
        <div className="lg:col-span-8 flex flex-col bg-[#111216] border border-[#CBD0D8]/18 overflow-hidden">
          <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[480px] bg-[#08080A]">
            {viewMode === '3d' ? (
              <FutureCityCanvas era={era} selectedSystemId={selectedId} />
            ) : (
              <div className="relative w-full h-full">
                <ResilientImage
                  src="/src/assets/images/future_city_2126_1796476148984.jpg"
                  alt="2126 Coastal Megacity with vertical forests, flying public transit pods, and floating ocean district"
                  fallbackTitle="2126 Coastal Megacity"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-transparent to-transparent" />
              </div>
            )}

            {/* Clean static top-left caption (no backdrop-blur over WebGL) */}
            <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
              <div className="bg-[#08080A]/92 border border-[#D4A359]/35 px-3.5 py-2">
                <p className="font-mono text-[11px] text-[#D4A359] tracking-wider">
                  {era === '2126' ? 'YEAR 2126 · LIVING ARCOLOGY' : 'YEAR 2026 · CONVENTIONAL GRID'}
                </p>
                <p className="text-sm font-semibold text-[#F4F4F5]">{activeSystem.title}</p>
              </div>
              <div className="hidden sm:block bg-[#08080A]/92 border border-[#CBD0D8]/20 px-3.5 py-2 text-right">
                <p className="font-mono text-[11px] text-[#A4A8B3]">{activeSystem.metricLabel}</p>
                <p className="font-mono text-sm font-semibold text-[#D4A359] tabular-nums">
                  {activeSystem.metricValue}
                </p>
              </div>
            </div>
          </div>

          {/* 2026 vs 2126 Comparison Strip for Active City System */}
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#CBD0D8]/15 bg-[#141519]">
            <div className="p-5">
              <p className="font-mono text-xs text-[#A4A8B3] mb-1.5">2026 CONDITION</p>
              <p className="text-sm text-[#CBD0D8] leading-relaxed">{activeSystem.year2026}</p>
            </div>
            <div className="p-5">
              <p className="font-mono text-xs text-[#D4A359] mb-1.5">2126 TRANSFORMATION</p>
              <p className="text-sm text-[#F4F4F5] leading-relaxed">{activeSystem.year2126}</p>
            </div>
          </div>
        </div>

        {/* Right: Interactive City Systems Selector */}
        <div className="lg:col-span-4 flex flex-col justify-between bg-[#111216] border border-[#CBD0D8]/18 p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#CBD0D8]/15">
              <h3 className="font-display text-base font-semibold text-[#F4F4F5]">
                Explore City Systems
              </h3>
              <span className="font-mono text-xs text-[#D4A359] tabular-nums">7 ZONES</span>
            </div>

            <div className="space-y-2">
              {CITY_SYSTEMS.map((sys, idx) => {
                const isSelected = sys.id === selectedId;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(sys.id);
                      if (viewMode !== '3d') setViewMode('3d');
                    }}
                    className={`w-full text-left px-3.5 py-3 border transition-colors duration-150 min-h-[48px] ${
                      isSelected
                        ? 'bg-[#D4A359]/12 border-[#D4A359] text-[#F4F4F5]'
                        : 'bg-[#16181E] border-[#CBD0D8]/12 text-[#CBD0D8] hover:border-[#D4A359]/50 hover:text-[#F4F4F5]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold">
                        0{idx + 1}. {sys.title}
                      </span>
                      <span className="font-mono text-[11px] text-[#D4A359] shrink-0 tabular-nums">
                        {sys.metricValue}
                      </span>
                    </div>
                    <p className="text-xs text-[#A4A8B3] mt-0.5">{sys.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-[#CBD0D8]/12 text-xs text-[#A4A8B3] font-mono">
            Select any layer to glide the 3D camera directly to that district.
          </p>
        </div>
      </div>
    </div>
  );
}
