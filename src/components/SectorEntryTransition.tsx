import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Compass, Crosshair } from 'lucide-react';
import { SectorTransitCanvas, TransitSectorId } from './three/SectorTransitCanvas';

interface SectorEntryTransitionProps {
  targetSector: TransitSectorId;
  onComplete: () => void;
}

const SECTOR_FLIGHT_COPY: Record<
  TransitSectorId,
  {
    code: string;
    title: string;
    routeLabel: string;
    suitMode: string;
    accent: string;
  }
> = {
  'sector-civilization': {
    code: 'SECTOR 01',
    title: 'Future Civilization',
    routeLabel: 'EARTH ORBIT → SKYLINE ARCOLOGY CORRIDOR',
    suitMode: 'EXO-TRANSIT SUITE · ALTITUDE DESCENT',
    accent: '#D4A359',
  },
  'sector-beyond': {
    code: 'SECTOR 02',
    title: 'Humanity Beyond Earth',
    routeLabel: 'EARTH ORBIT → JEZERO CRATER, MARS',
    suitMode: 'DEEP-SPACE EVA SUIT · INTERPLANETARY TRANSFER',
    accent: '#B8432E',
  },
  'sector-earth': {
    code: 'SECTOR 03',
    title: 'Earth Reimagined',
    routeLabel: 'EARTH ORBIT → BIOSPHERE & MARINE SANCTUARY',
    suitMode: 'AMPHIBIOUS ECO-RIG · HYDRO-ATMOSPHERIC DIVE',
    accent: '#2E8B57',
  },
  'sector-unknown': {
    code: 'SECTOR 04',
    title: 'Unknown Future',
    routeLabel: 'EARTH ORBIT → DEEP HELIOSPHERE RELAY CHAMBER',
    suitMode: 'SIGNAL-SHIELD VISOR · ANOMALY LOCK',
    accent: '#B91C2C',
  },
};

const DURATION_MS = 1950;

export function SectorEntryTransition({
  targetSector,
  onComplete,
}: SectorEntryTransitionProps) {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const meta = SECTOR_FLIGHT_COPY[targetSector];

  useEffect(() => {
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const ratio = Math.min((now - start) / DURATION_MS, 1);
      setProgress(Math.round(ratio * 100));
      if (ratio < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        onCompleteRef.current();
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [targetSector]);

  const phaseText =
    progress < 32
      ? 'DEPARTING EARTH ORBIT'
      : progress < 72
      ? 'TRAVERSING TRANSIT CORRIDOR'
      : `ENTERING ${meta.code}`;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Entering ${meta.title}`}
      className="fixed inset-0 z-50 bg-[#070709] text-[#F4F4F5] overflow-hidden flex flex-col justify-between"
    >
      {/* Full-screen 3D Flight Canvas */}
      <div className="absolute inset-0 z-0">
        <SectorTransitCanvas targetSector={targetSector} durationMs={DURATION_MS} />
      </div>

      {/* Helmet / Suit Visor Structural Framing Overlay (no backdrop-blur over WebGL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 border-[10px] sm:border-[16px] border-[#08080A]/85"
      >
        {/* Inner visor perimeter ticks */}
        <div
          className="w-full h-full border border-[#CBD0D8]/15 relative"
          style={{
            boxShadow: `inset 0 0 90px rgba(0, 0, 0, 0.72), inset 0 0 28px ${meta.accent}24`,
          }}
        >
          {/* Left & Right Visor Altitude Reticles */}
          <div className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 flex-col gap-3 opacity-60">
            <span className="w-4 h-px bg-[#CBD0D8]" />
            <span className="w-2 h-px bg-[#CBD0D8]" />
            <span className="w-6 h-px" style={{ backgroundColor: meta.accent }} />
            <span className="w-2 h-px bg-[#CBD0D8]" />
            <span className="w-4 h-px bg-[#CBD0D8]" />
          </div>
          <div className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 flex-col items-end gap-3 opacity-60">
            <span className="w-4 h-px bg-[#CBD0D8]" />
            <span className="w-2 h-px bg-[#CBD0D8]" />
            <span className="w-6 h-px" style={{ backgroundColor: meta.accent }} />
            <span className="w-2 h-px bg-[#CBD0D8]" />
            <span className="w-4 h-px bg-[#CBD0D8]" />
          </div>
        </div>
      </div>

      {/* Top Suit Visor Telemetry Bar */}
      <div className="relative z-20 px-5 sm:px-10 pt-5 sm:pt-8 flex items-center justify-between gap-4">
        <div className="bg-[#0B0C10]/90 border border-[#CBD0D8]/20 px-3.5 py-2 flex items-center gap-2.5">
          <Crosshair className="w-4 h-4 shrink-0" style={{ color: meta.accent }} />
          <span className="font-mono text-[11px] sm:text-xs tracking-wider text-[#CBD0D8]">
            {meta.suitMode}
          </span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-semibold text-[#F4F4F5] bg-[#141519]/95 border border-[#CBD0D8]/25 hover:border-[#D98A43] min-h-[40px] whitespace-nowrap"
        >
          <span>SKIP</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center Minimal Alignment Crosshair */}
      <motion.div
        initial={{ scale: 1.25, opacity: 0.3 }}
        animate={{ scale: 0.92, opacity: 0.9 }}
        transition={{ duration: DURATION_MS / 1000, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
        className="pointer-events-none relative z-20 mx-auto w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center"
      >
        <div
          className="absolute inset-0 border border-dashed rounded-full opacity-45"
          style={{ borderColor: meta.accent }}
        />
        <Compass className="w-6 h-6 opacity-80" style={{ color: meta.accent }} />
      </motion.div>

      {/* Bottom Visor Arrival Readout */}
      <div className="relative z-20 px-5 sm:px-10 pb-6 sm:pb-10 max-w-2xl w-full mx-auto">
        <div className="bg-[#0B0C10]/92 border border-[#CBD0D8]/20 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <span style={{ color: meta.accent }} className="font-semibold tracking-[0.18em]">
              {phaseText}
            </span>
            <span className="text-[#CBD0D8] tabular-nums">{progress}% LOCK</span>
          </div>

          <p className="font-display text-xl sm:text-3xl font-bold text-[#F4F4F5] mt-1">
            {meta.code} · {meta.title}
          </p>
          <p className="font-mono text-[11px] text-[#A4A8B3] mt-1 tracking-wider">
            {meta.routeLabel}
          </p>

          <div className="mt-3 w-full h-1.5 bg-[#1B1D23] overflow-hidden">
            <div
              className="h-full transition-all duration-75"
              style={{
                width: `${progress}%`,
                backgroundColor: meta.accent,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
