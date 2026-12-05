import { useState } from 'react';
import { Eye, Orbit } from 'lucide-react';
import { TECH_MODULES } from '../../data/futureData';
import { ResilientImage } from '../ResilientImage';
import { HoloTechCanvas } from '../three/HoloTechCanvas';

const RADAR_AXES = ['Autonomy', 'Bio-Sync', 'Energy', 'Velocity', 'Scale', 'Safety'];

export function IntelligenceTechSection() {
  const [selectedId, setSelectedId] = useState(TECH_MODULES[0].id);
  const [viewMode, setViewMode] = useState<'3d' | 'render'>('3d');
  const active = TECH_MODULES.find((m) => m.id === selectedId) ?? TECH_MODULES[0];

  const cx = 130;
  const cy = 125;
  const maxR = 84;

  const polygonPoints = (scores: number[]) =>
    scores
      .map((score, i) => {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const r = (score / 100) * maxR;
        return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
      })
      .join(' ');

  return (
    <div id="section-tech" className="py-6 sm:py-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#B91C2C] mb-2">
            CHAMBER B · ADVANCED INTELLIGENCE &amp; SCIENTIFIC DISCOVERY
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F4F4F5] text-balance">
            Holographic Mind &amp; Discovery Core
          </h2>
          <p className="mt-2.5 max-w-2xl text-[#A4A8B3] text-sm sm:text-base leading-relaxed">
            Photonic artificial intelligence, non-invasive neural links, and automated scientific
            synthesis engines probing deep physics and interstellar phenomena.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setViewMode((v) => (v === '3d' ? 'render' : '3d'))}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium text-[#CBD0D8] bg-[#141519] border border-[#CBD0D8]/25 hover:border-[#B91C2C] transition-colors whitespace-nowrap min-h-[48px] shrink-0 self-start lg:self-auto"
        >
          {viewMode === '3d' ? <Eye className="w-4 h-4 text-[#B91C2C]" /> : <Orbit className="w-4 h-4 text-[#B91C2C]" />}
          <span>{viewMode === '3d' ? '2126 Lab Render' : 'Interactive 3D Core'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: 3D Hologram / Lab Visual + Selector */}
        <div className="lg:col-span-7 flex flex-col bg-[#0C0C10] border border-[#CBD0D8]/18 overflow-hidden">
          <div className="relative h-[280px] sm:h-[360px] bg-[#060608]">
            {viewMode === '3d' ? (
              <HoloTechCanvas selectedModuleId={selectedId} />
            ) : (
              <ResilientImage
                src="/src/assets/images/intelligence_lab_2126_1796476150984.jpg"
                alt="2126 holographic intelligence research laboratory"
                fallbackTitle="2126 Intelligence Laboratory"
                className="w-full h-full object-cover"
              />
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0C0C10] via-[#0C0C10]/45 to-transparent" />
            <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#D98A43]">{active.category}</p>
                <h3 className="font-display text-2xl font-bold text-[#F4F4F5] mt-0.5">
                  {active.title}
                </h3>
              </div>
              <div className="bg-[#060608]/92 border border-[#B91C2C]/45 px-3.5 py-2">
                <p className="font-mono text-[10px] text-[#A4A8B3] uppercase">{active.statLabel}</p>
                <p className="font-mono text-sm font-bold text-[#F4F4F5] tabular-nums">
                  {active.statValue}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-sm sm:text-base text-[#CBD0D8] leading-relaxed mb-5">
              {active.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TECH_MODULES.map((mod) => {
                const isSelected = mod.id === selectedId;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedId(mod.id)}
                    className={`text-left px-3.5 py-3 border transition-colors min-h-[48px] ${
                      isSelected
                        ? 'bg-[#B91C2C]/18 border-[#B91C2C] text-[#F4F4F5]'
                        : 'bg-[#121318] border-[#CBD0D8]/12 text-[#CBD0D8] hover:border-[#B91C2C]/55 hover:text-[#F4F4F5]'
                    }`}
                  >
                    <p className="text-sm font-semibold">{mod.title}</p>
                    <p className="font-mono text-[11px] text-[#A4A8B3] mt-0.5">{mod.statValue}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Spider Calibration Schematic */}
        <div className="lg:col-span-5 bg-[#0C0C10] border border-[#CBD0D8]/18 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#CBD0D8]/15">
              <h3 className="font-display text-base font-semibold text-[#F4F4F5]">
                System Capability Matrix
              </h3>
              <span className="font-mono text-xs text-[#D98A43]">2126 PROFILE</span>
            </div>

            <div className="my-4 flex justify-center">
              <svg
                viewBox="0 0 260 250"
                className="w-full max-w-[290px] h-auto"
                role="img"
                aria-label={`Capability radar chart for ${active.title}`}
              >
                {[0.33, 0.66, 1].map((scale) => (
                  <polygon
                    key={scale}
                    points={polygonPoints([
                      100 * scale,
                      100 * scale,
                      100 * scale,
                      100 * scale,
                      100 * scale,
                      100 * scale,
                    ])}
                    fill="none"
                    stroke="rgba(203,208,216,0.16)"
                    strokeWidth="1"
                  />
                ))}

                {RADAR_AXES.map((axis, i) => {
                  const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
                  const x2 = cx + Math.cos(angle) * maxR;
                  const y2 = cy + Math.sin(angle) * maxR;
                  const lx = cx + Math.cos(angle) * (maxR + 22);
                  const ly = cy + Math.sin(angle) * (maxR + 18);
                  return (
                    <g key={axis}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={x2}
                        y2={y2}
                        stroke="rgba(203,208,216,0.16)"
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#CBD0D8"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {axis}
                      </text>
                    </g>
                  );
                })}

                <polygon
                  points={polygonPoints(active.radarScores)}
                  fill="rgba(185, 28, 44, 0.24)"
                  stroke="#B91C2C"
                  strokeWidth="2.2"
                />

                {active.radarScores.map((score, i) => {
                  const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
                  const r = (score / 100) * maxR;
                  return (
                    <circle
                      key={RADAR_AXES[i]}
                      cx={cx + Math.cos(angle) * r}
                      cy={cy + Math.sin(angle) * r}
                      r="3.5"
                      fill="#D98A43"
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#CBD0D8]/15 font-mono">
            {RADAR_AXES.map((axis, i) => (
              <div key={axis}>
                <p className="text-[10px] text-[#A4A8B3] uppercase">{axis}</p>
                <p className="text-sm font-semibold text-[#F4F4F5] tabular-nums">
                  {active.radarScores[i]}%
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
