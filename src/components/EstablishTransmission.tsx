import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Radio, Waves } from 'lucide-react';
import { EarthPortalCanvas } from './three/EarthPortalCanvas';

interface EstablishTransmissionProps {
  onConnected: () => void;
}

export function EstablishTransmission({ onConnected }: EstablishTransmissionProps) {
  const [phase, setPhase] = useState<'disconnected' | 'connecting' | 'established'>('disconnected');
  const [progress, setProgress] = useState(0);
  const [timelineYear, setTimelineYear] = useState(2026);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);

  // Live scanning & signal wave canvas (crimson + bronze + metallic silver)
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle graphite centerline
      ctx.strokeStyle = 'rgba(203, 208, 216, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const amp = phase === 'disconnected' ? 8 : phase === 'connecting' ? 24 : 16;
      const freq = phase === 'connecting' ? 0.045 : 0.025;

      // Primary crimson / warm bronze signal wave
      ctx.strokeStyle = phase === 'established' ? '#D98A43' : '#B91C2C';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const envelope = Math.sin((x / w) * Math.PI);
        const y =
          h / 2 +
          Math.sin(x * freq + t) * amp * envelope +
          Math.cos(x * freq * 1.9 - t * 1.4) * (amp * 0.35) * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary metallic silver harmonic wave
      ctx.strokeStyle = 'rgba(203, 208, 216, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const envelope = Math.sin((x / w) * Math.PI);
        const y = h / 2 + Math.cos(x * freq * 1.4 - t * 1.1) * (amp * 0.6) * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      t += phase === 'connecting' ? 0.14 : 0.045;
      raf = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(raf);
  }, [phase]);

  const handleEstablish = () => {
    if (phase !== 'disconnected') return;
    setPhase('connecting');

    const startTime = performance.now();
    const duration = 2600;

    const tick = (now: number) => {
      const ratio = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setProgress(Math.round(eased * 100));
      setTimelineYear(Math.round(2026 + eased * 100));

      if (ratio < 1) {
        window.requestAnimationFrame(tick);
      } else {
        setPhase('established');
        window.setTimeout(() => {
          onConnected();
        }, 900);
      }
    };

    window.requestAnimationFrame(tick);
  };

  return (
    <section
      aria-label="Establish Transmission"
      className="relative w-full min-h-screen flex items-center justify-center px-4 sm:px-6 py-12 overflow-hidden bg-[#08080A]"
    >
      {/* 3D Orbital Relay Background */}
      <div className="absolute inset-0 z-0">
        <EarthPortalCanvas
          transmissionActive={phase === 'connecting' || phase === 'established'}
          transmissionProgress={progress}
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[#08080A]/70"
      />

      {/* Solid Graphite Transmission Console (no backdrop-blur over WebGL) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 w-full max-w-2xl bg-[#111216]/94 border border-[#CBD0D8]/20 rounded-xl p-6 sm:p-10 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#CBD0D8]/15">
          <div className="flex items-center gap-2.5 text-xs font-mono tracking-wider text-[#D98A43]">
            <Waves className="w-4 h-4 text-[#B91C2C]" />
            <span>TEMPORAL LINK CONSOLE</span>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#A4A8B3]">
            CHANNEL 2126-ALPHA
          </span>
        </div>

        {/* Origin / Destination / Status Readouts */}
        <div className="mt-6 space-y-4 font-mono text-sm sm:text-base">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5 border-b border-[#252730]">
            <span className="text-[#A4A8B3] text-xs sm:text-sm tracking-wider">ORIGIN</span>
            <span className="text-[#F4F4F5] font-medium">EARTH – 2026</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5 border-b border-[#252730]">
            <span className="text-[#A4A8B3] text-xs sm:text-sm tracking-wider">DESTINATION</span>
            <span className="text-[#D98A43] font-medium">EARTH – 2126</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-2.5 border-b border-[#252730]">
            <span className="text-[#A4A8B3] text-xs sm:text-sm tracking-wider">
              TRANSMISSION STATUS
            </span>
            {phase === 'disconnected' && (
              <span className="inline-flex items-center gap-2 text-[#E11D48] font-semibold">
                <Radio className="w-4 h-4" />
                <span>DISCONNECTED</span>
              </span>
            )}
            {phase === 'connecting' && (
              <span className="inline-flex items-center gap-2 text-[#D98A43] font-semibold">
                <Waves className="w-4 h-4" />
                <span>SCANNING SIGNAL WAVE</span>
              </span>
            )}
            {phase === 'established' && (
              <span className="inline-flex items-center gap-2 text-[#CBD0D8] font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#D98A43]" />
                <span>CONNECTION ESTABLISHED</span>
              </span>
            )}
          </div>
        </div>

        {/* Signal Waveform + 2026 -> 2126 Timeline Animation */}
        <div className="mt-6 bg-[#08080A] border border-[#CBD0D8]/15 rounded-lg p-4">
          <div className="flex items-center justify-between text-xs font-mono mb-2">
            <span className="text-[#A4A8B3]">TIMELINE LOCK</span>
            <span className="text-[#F4F4F5] font-semibold tabular-nums text-base">
              {timelineYear}
            </span>
          </div>

          <canvas
            ref={waveCanvasRef}
            width={560}
            height={78}
            className="w-full h-20 block"
          />

          <div className="mt-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#A4A8B3] mb-1.5">
              <span>SIGNAL LOCK PROGRESS</span>
              <span className="tabular-nums text-[#D98A43]">{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#1C1E26] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#9E1B24] via-[#B91C2C] to-[#D98A43] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleEstablish}
            disabled={phase !== 'disconnected'}
            className={`w-full sm:w-auto flex-1 py-3.5 px-6 rounded-md font-semibold text-sm tracking-wider transition-all duration-200 min-h-[48px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A43] ${
              phase === 'disconnected'
                ? 'bg-[#9E1B24] hover:bg-[#B91C2C] text-[#F4F4F5] border border-[#D98A43]/40 shadow-[0_0_24px_rgba(185,28,44,0.3)]'
                : phase === 'connecting'
                ? 'bg-[#1B1D23] text-[#D98A43] border border-[#D98A43]/40 cursor-wait'
                : 'bg-[#D98A43] text-[#08080A]'
            }`}
          >
            {phase === 'disconnected'
              ? 'ESTABLISH CONNECTION'
              : phase === 'connecting'
              ? 'LOCKING TEMPORAL CARRIER...'
              : 'CONNECTION ESTABLISHED — ENTERING 2126 HUB'}
          </button>

          {phase === 'established' && (
            <button
              type="button"
              onClick={onConnected}
              className="w-full sm:w-auto py-3.5 px-5 rounded-md text-sm font-medium text-[#CBD0D8] border border-[#CBD0D8]/30 hover:bg-[#1B1D23] min-h-[48px] whitespace-nowrap"
            >
              Proceed Now
            </button>
          )}
        </div>
      </motion.div>
    </section>
  );
}
