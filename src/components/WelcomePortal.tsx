import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Radio } from 'lucide-react';
import { EarthPortalCanvas } from './three/EarthPortalCanvas';

interface WelcomePortalProps {
  onEnter: () => void;
}

export function WelcomePortal({ onEnter }: WelcomePortalProps) {
  const [displayYear, setDisplayYear] = useState(2026);

  useEffect(() => {
    let raf = 0;
    const duration = 2400;
    const startDelay = 450;
    const timer = window.setTimeout(() => {
      const startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayYear(Math.round(2026 + eased * 100));
        if (progress < 1) {
          raf = window.requestAnimationFrame(step);
        }
      };
      raf = window.requestAnimationFrame(step);
    }, startDelay);

    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      aria-label="Welcome to A Message From 2126"
      className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden bg-[#08080A]"
    >
      {/* 3D Rotating Earth & Transmission Portal Background */}
      <div className="absolute inset-0 z-0">
        <EarthPortalCanvas />
      </div>

      {/* Subtle directional readability gradient scrim (no backdrop-blur over WebGL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#08080A]/80 via-[#08080A]/25 to-[#08080A]/92"
      />

      {/* Top Orbital Telemetry Strip */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#CBD0D8] tracking-wider">
        <div className="flex items-center gap-3">
          <Radio className="w-4 h-4 text-[#B91C2C] shrink-0" />
          <span>TEMPORAL RELAY · EARTH ORBIT</span>
        </div>
        <div className="flex items-center gap-3 tabular-nums text-[#A4A8B3]">
          <span>2026</span>
          <span aria-hidden="true" className="text-[#D98A43]">→</span>
          <span className="text-[#F4F4F5] font-semibold">2126</span>
          <span aria-hidden="true" className="text-[#3E424E]">/</span>
          <span className="hidden sm:inline text-[#A4A8B3]">DRAG GLOBE TO ORBIT</span>
        </div>
      </div>

      {/* Central Portal Focal Content */}
      <div className="relative z-20 w-full max-w-4xl mx-auto px-4 sm:px-6 py-12 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-4 flex items-center gap-3 font-mono text-sm sm:text-base tracking-[0.22em] text-[#D98A43]"
        >
          <span>YEAR</span>
          <span className="text-2xl sm:text-3xl font-bold text-[#F4F4F5] tabular-nums">
            {displayYear}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold tracking-tight text-[#F4F4F5] text-balance leading-[1.06]"
          style={{ fontSize: 'clamp(2.35rem, 5.4vw, 4.5rem)' }}
        >
          A MESSAGE FROM 2126
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 sm:mt-5 max-w-xl text-base sm:text-lg text-[#CBD0D8] leading-relaxed"
        >
          &ldquo;100 Years Ahead. A Different World. An Unknown Future.&rdquo;
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 sm:mt-10"
        >
          <button
            type="button"
            onClick={onEnter}
            className="group inline-flex items-center justify-center gap-3 px-8 py-4 text-sm sm:text-base font-semibold tracking-wider text-[#F4F4F5] bg-[#9E1B24] hover:bg-[#B91C2C] border border-[#D98A43]/45 rounded-md shadow-[0_0_32px_rgba(185,28,44,0.35)] transition-all duration-200 min-h-[48px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D98A43]"
          >
            <span>ENTER THE FUTURE</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </motion.div>
      </div>

      {/* Bottom Horizon Coordinate Bar */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-[#A4A8B3]">
        <span>LAT 00.00° N · LON 00.00° E · ALT 35,786 KM</span>
        <span>SPECULATIVE FUTURE ARCHIVE · 2026–2126</span>
      </div>
    </section>
  );
}
