import { useState } from 'react';
import { Eye, Globe, ShieldAlert, Sprout } from 'lucide-react';
import { EARTH_SCENARIOS } from '../../data/futureData';
import { ResilientImage } from '../ResilientImage';
import { FutureNatureCanvas } from '../three/FutureNatureCanvas';
import { SectorTopBar } from './SectorTopBar';

interface EarthNatureSectionProps {
  onBackToHub?: () => void;
}

const YEARS = ['2026', '2045', '2065', '2085', '2100', '2115', '2126'];

const FOCUS_MODES: { id: 'overview' | 'underwater' | 'floating' | 'forest'; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'underwater', label: 'Underwater Cities' },
  { id: 'floating', label: 'Floating Cities' },
  { id: 'forest', label: 'Forests & Vertical Ag' },
];

export function EarthNatureSection({ onBackToHub }: EarthNatureSectionProps) {
  const [scenario, setScenario] = useState<'restored' | 'challenged'>('restored');
  const [viewMode, setViewMode] = useState<'3d' | 'render'>('3d');
  const [focusMode, setFocusMode] = useState<'overview' | 'underwater' | 'floating' | 'forest'>('overview');
  const active = EARTH_SCENARIOS[scenario];

  const toPoints = (curve: number[]) =>
    curve
      .map((val, idx) => {
        const x = 32 + (idx / (curve.length - 1)) * 316;
        const y = 132 - ((val - 0.8) / 2.6) * 108;
        return `${x},${y}`;
      })
      .join(' ');

  return (
    <section
      id="section-earth"
      aria-label="Sector 03 Earth Reimagined"
      className="min-h-screen bg-[#07100C] text-[#F4F4F5]"
    >
      {onBackToHub && (
        <SectorTopBar
          sectorCode="SECTOR 03"
          sectorTitle="Earth Reimagined"
          accentColor="#2E8B57"
          onBackToHub={onBackToHub}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#2E8B57] mb-2">
              DEEP FOREST GREEN · CHARCOAL · CLIMATE ECOLOGY
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F4F4F5] text-balance tracking-tight">
              Earth Reimagined
            </h1>
            <p className="mt-2.5 max-w-2xl text-[#CBD0D8]/85 text-sm sm:text-base leading-relaxed">
              Navigate 3D future forests, submerged underwater geodesic cities, floating marine
              platforms, and vertical aeroponic agriculture across two diverging climate futures.
            </p>
          </div>

          {/* Scenario Switcher + 3D/Render Switcher */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Environmental Future Scenario"
              className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-[#0C1B15] border border-[#2E8B57]/35"
            >
              <button
                type="button"
                onClick={() => setScenario('restored')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                  scenario === 'restored'
                    ? 'bg-[#2E8B57] text-[#F4F4F5]'
                    : 'text-[#CBD0D8] hover:text-[#F4F4F5]'
                }`}
              >
                <Sprout className="w-4 h-4" />
                <span>FUTURE 1 · RESTORED EARTH</span>
              </button>
              <button
                type="button"
                onClick={() => setScenario('challenged')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                  scenario === 'challenged'
                    ? 'bg-[#D98A43] text-[#08080A]'
                    : 'text-[#CBD0D8] hover:text-[#F4F4F5]'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>FUTURE 2 · CHALLENGED EARTH</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setViewMode((v) => (v === '3d' ? 'render' : '3d'))}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium text-[#CBD0D8] bg-[#0C1B15] border border-[#2E8B57]/40 hover:border-[#2E8B57] transition-colors min-h-[48px] whitespace-nowrap"
            >
              {viewMode === '3d' ? <Eye className="w-4 h-4 text-[#2E8B57]" /> : <Globe className="w-4 h-4 text-[#2E8B57]" />}
              <span>{viewMode === '3d' ? 'Ecological Render' : 'Interactive 3D Biosphere'}</span>
            </button>
          </div>
        </div>

        {/* Main Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col bg-[#0B1510] border border-[#2E8B57]/30 overflow-hidden">
            <div className="relative h-[320px] sm:h-[410px] bg-[#060D0A]">
              {viewMode === '3d' ? (
                <FutureNatureCanvas scenario={scenario} focusMode={focusMode} />
              ) : (
                <div className="relative w-full h-full">
                  <ResilientImage
                    key={active.image}
                    src={active.image}
                    alt={active.title}
                    fallbackTitle={active.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1510] via-transparent to-transparent" />
                </div>
              )}

              {/* Static caption */}
              <div className="pointer-events-none absolute top-4 left-4 bg-[#07100C]/92 border border-[#2E8B57]/40 px-3.5 py-2">
                <p
                  className="font-mono text-[11px] tracking-wider"
                  style={{ color: scenario === 'restored' ? '#58B982' : '#D98A43' }}
                >
                  {active.subtitle}
                </p>
                <p className="text-sm font-semibold text-[#F4F4F5]">{active.title}</p>
              </div>
            </div>

            {/* 3D Camera Focus Selector Strip */}
            <div className="px-4 py-3 bg-[#09120E] border-t border-[#2E8B57]/20 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-[#A4A8B3] mr-2">CAMERA FOCUS:</span>
              {FOCUS_MODES.map((m) => {
                const activeFocus = viewMode === '3d' && focusMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setFocusMode(m.id);
                      if (viewMode !== '3d') setViewMode('3d');
                    }}
                    className={`px-3 py-1.5 text-xs font-mono border transition-colors min-h-[38px] ${
                      activeFocus
                        ? 'bg-[#2E8B57] text-[#F4F4F5] border-[#58B982]'
                        : 'bg-[#0F1F18] text-[#CBD0D8] border-[#2E8B57]/25 hover:border-[#2E8B57]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <p className="text-[#CBD0D8] text-sm sm:text-base leading-relaxed">{active.summary}</p>

              {/* 3 Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#2E8B57]/20">
                {active.metrics.map((m) => (
                  <div key={m.label}>
                    <p className="font-mono text-[11px] text-[#A4A8B3] uppercase">{m.label}</p>
                    <p
                      className={`font-mono text-xl font-bold tabular-nums mt-0.5 ${
                        scenario === 'restored' ? 'text-[#58B982]' : 'text-[#D98A43]'
                      }`}
                    >
                      {m.value}
                    </p>
                    <p className="text-xs text-[#A4A8B3] mt-0.5">{m.delta}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Ecological Pillars + Temperature Trajectory SVG */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="bg-[#0B1510] border border-[#2E8B57]/30 p-5 space-y-4">
              <h2 className="font-display text-base font-semibold text-[#F4F4F5] pb-2 border-b border-[#2E8B57]/20">
                {scenario === 'restored' ? 'Ecological Restoration Pillars' : 'Adaptation & Survival Systems'}
              </h2>
              {active.pillars.map((p, idx) => (
                <div key={p.title} className="space-y-1">
                  <p className="text-sm font-semibold text-[#F4F4F5]">
                    0{idx + 1}. {p.title}
                  </p>
                  <p className="text-xs sm:text-sm text-[#CBD0D8]/85 leading-relaxed">{p.detail}</p>
                </div>
              ))}
            </div>

            {/* Dual-Curve Planetary Trajectory SVG */}
            <div className="bg-[#0B1510] border border-[#2E8B57]/30 p-5">
              <div className="flex items-center justify-between text-xs font-mono mb-3">
                <span className="text-[#CBD0D8]">MEAN TEMPERATURE DELTA (°C)</span>
                <span className="text-[#A4A8B3]">2026 – 2126</span>
              </div>

              <svg
                viewBox="0 0 380 160"
                className="w-full h-40 overflow-visible"
                role="img"
                aria-label="Global temperature projection chart comparing Restored Earth and Challenged Earth from 2026 to 2126"
              >
                {[36, 72, 108, 132].map((y) => (
                  <line
                    key={y}
                    x1="32"
                    y1={y}
                    x2="348"
                    y2={y}
                    stroke="rgba(203,208,216,0.14)"
                    strokeDasharray="3 3"
                  />
                ))}

                <polyline
                  fill="none"
                  stroke={scenario === 'restored' ? 'rgba(217,138,67,0.38)' : 'rgba(88,185,130,0.38)'}
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  points={toPoints(
                    scenario === 'restored'
                      ? EARTH_SCENARIOS.challenged.tempCurve
                      : EARTH_SCENARIOS.restored.tempCurve
                  )}
                />

                <polyline
                  fill="none"
                  stroke={scenario === 'restored' ? '#58B982' : '#D98A43'}
                  strokeWidth="3"
                  points={toPoints(active.tempCurve)}
                />

                {YEARS.map((yr, idx) => {
                  const x = 32 + (idx / (YEARS.length - 1)) * 316;
                  return (
                    <text
                      key={yr}
                      x={x}
                      y="152"
                      textAnchor="middle"
                      fill="#A4A8B3"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {yr}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
