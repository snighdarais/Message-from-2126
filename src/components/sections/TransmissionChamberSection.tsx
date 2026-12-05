import { useEffect, useRef, useState } from 'react';
import { LockOpen, Radio, RefreshCw } from 'lucide-react';
import { INITIAL_SIGNALS, SignalPreset } from '../../data/futureData';

const GLYPHS = '◈⌖Ξ⋮⋈⊹⟡Ψ⌬ΩΛΦΣΔ0123456789';

export function TransmissionChamberSection() {
  const [signals, setSignals] = useState<SignalPreset[]>(INITIAL_SIGNALS);
  const [activeId, setActiveId] = useState<string>(INITIAL_SIGNALS[0].id);
  const [decoding, setDecoding] = useState(false);
  const [decodedMap, setDecodedMap] = useState<Record<string, boolean>>({});
  const [renderedText, setRenderedText] = useState<string>(INITIAL_SIGNALS[0].cipher);
  const [scanningNew, setScanningNew] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const activeSignal = signals.find((s) => s.id === activeId) ?? signals[0];
  const isDecoded = Boolean(decodedMap[activeSignal.id]);

  useEffect(() => {
    setDecoding(false);
    setRenderedText(decodedMap[activeSignal.id] ? activeSignal.decoded : activeSignal.cipher);
  }, [activeSignal, decodedMap]);

  // Live obsidian + dark crimson + metallic silver spectrum visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let phase = 0;

    const renderWave = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(203, 208, 216, 0.12)';
      ctx.lineWidth = 1;
      for (let gy = 24; gy < h; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const bars = 42;
      const barW = w / bars;
      for (let i = 0; i < bars; i++) {
        const amp =
          0.25 +
          0.55 *
            Math.abs(Math.sin(phase * 1.4 + i * 0.35)) *
            Math.abs(Math.cos(phase * 0.6 - i * 0.2));
        const bh = amp * (h * 0.45);
        ctx.fillStyle = decoding
          ? 'rgba(217, 138, 67, 0.48)'
          : isDecoded
          ? 'rgba(203, 208, 216, 0.35)'
          : 'rgba(185, 28, 44, 0.38)';
        ctx.fillRect(i * barW + 2, h - bh, barW - 4, bh);
      }

      ctx.strokeStyle = decoding ? '#D98A43' : isDecoded ? '#CBD0D8' : '#B91C2C';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const env = Math.sin((x / w) * Math.PI);
        const y =
          h * 0.42 +
          Math.sin(x * 0.032 + phase * 2.2) * (decoding ? 24 : 16) * env +
          Math.sin(x * 0.08 - phase * 1.6) * 7 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += decoding ? 0.08 : 0.035;
      raf = window.requestAnimationFrame(renderWave);
    };

    renderWave();
    return () => window.cancelAnimationFrame(raf);
  }, [decoding, isDecoded]);

  const handleDecode = () => {
    if (decoding) return;
    const target = activeSignal.decoded;
    setDecoding(true);

    const totalSteps = 28;
    let step = 0;

    const interval = window.setInterval(() => {
      step += 1;
      const revealCount = Math.floor((step / totalSteps) * target.length);

      let output = '';
      for (let i = 0; i < target.length; i++) {
        if (target[i] === ' ') {
          output += ' ';
        } else if (i < revealCount) {
          output += target[i];
        } else {
          output += GLYPHS[(i * 7 + step * 3) % GLYPHS.length];
        }
      }
      setRenderedText(output);

      if (step >= totalSteps) {
        window.clearInterval(interval);
        setRenderedText(target);
        setDecoding(false);
        setDecodedMap((prev) => ({ ...prev, [activeSignal.id]: true }));
      }
    }, 55);
  };

  const handleScanDeepSpace = async () => {
    if (scanningNew) return;
    setScanningNew(true);
    setScanError(null);
    const freq = `${(1420 + Math.random() * 2800).toFixed(3)} MHz`;
    const sectors = [
      'Vega Optical Array',
      'Proxima Relay 07',
      'Kepler-442 Corridor',
      'Oort Cloud Listening Post',
    ];
    const sector = sectors[Math.floor(Math.random() * sectors.length)];

    try {
      const res = await fetch('/api/gemini/decode-signal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frequency: freq, sector }),
      });
      const data = (await res.json()) as {
        decodedMessage?: string;
        originCoordinates?: string;
        scientificNote?: string;
        error?: string;
      };
      if (!res.ok || !data.decodedMessage) {
        throw new Error(data.error || 'No coherent signal locked.');
      }

      const newId = `deep-${Date.now()}`;
      const newSignal: SignalPreset = {
        id: newId,
        label: `Signal · ${sector}`,
        frequency: freq,
        sector,
        cipher: '◈ ⌖9Ξ ⋮ ⋈4Ψ ⊹ ⟡7Ω ⌖ ⌬1Σ ⋮ ⊹6Δ ◈',
        decoded: data.decodedMessage,
        coordinates: data.originCoordinates ?? 'RA 19h 51m · Dec +22° 14′',
        note: data.scientificNote ?? 'Coherent narrowband phase modulation detected.',
      };

      setSignals((prev) => [...prev, newSignal]);
      setActiveId(newId);
    } catch (err: unknown) {
      setScanError(err instanceof Error ? err.message : 'Unable to scan deep-space frequency.');
    } finally {
      setScanningNew(false);
    }
  };

  return (
    <div id="section-signal" className="py-6 sm:py-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#B91C2C] mb-2">
            CHAMBER A · INTERSTELLAR SIGNAL &amp; ALIEN DECODING
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F4F4F5] text-balance">
            Incoming Deep-Space Signals
          </h2>
          <p className="mt-2.5 max-w-2xl text-[#A4A8B3] text-sm sm:text-base leading-relaxed">
            In 2126, orbital arrays detect structured prime-interval carrier waves from unknown
            civilizations beyond the heliosphere. Lock onto a carrier and decode the transmission.
          </p>
        </div>

        <button
          type="button"
          onClick={handleScanDeepSpace}
          disabled={scanningNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold text-[#F4F4F5] bg-[#141519] border border-[#B91C2C]/60 hover:border-[#D98A43] transition-colors min-h-[44px] whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-4 h-4 text-[#D98A43] ${scanningNew ? 'animate-spin' : ''}`} />
          <span>{scanningNew ? 'SCANNING DEEP SPACE...' : 'SCAN NEW DEEP-SPACE CHANNEL'}</span>
        </button>
      </div>

      {scanError && (
        <p className="mb-4 text-xs font-mono text-[#D98A43]">{scanError}</p>
      )}

      {/* Channel Tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {signals.map((sig) => (
          <button
            key={sig.id}
            type="button"
            onClick={() => setActiveId(sig.id)}
            className={`px-3.5 py-2 text-xs font-mono border transition-colors min-h-[42px] whitespace-nowrap ${
              sig.id === activeSignal.id
                ? 'bg-[#B91C2C]/20 border-[#B91C2C] text-[#F4F4F5]'
                : 'bg-[#101115] border-[#CBD0D8]/15 text-[#A4A8B3] hover:text-[#F4F4F5]'
            }`}
          >
            {sig.label}
          </button>
        ))}
      </div>

      {/* Main Chamber Console */}
      <div className="bg-[#0C0C10] border border-[#B91C2C]/35 p-5 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-5 border-b border-[#CBD0D8]/15 font-mono text-xs">
          <div>
            <p className="text-[#A4A8B3]">CARRIER FREQUENCY</p>
            <p className="text-[#CBD0D8] font-semibold text-sm tabular-nums mt-0.5">
              {activeSignal.frequency}
            </p>
          </div>
          <div>
            <p className="text-[#A4A8B3]">ORIGIN COORDINATES</p>
            <p className="text-[#F4F4F5] font-semibold text-sm tabular-nums mt-0.5">
              {activeSignal.coordinates}
            </p>
          </div>
          <div>
            <p className="text-[#A4A8B3]">SIGNAL STATE</p>
            <p
              className={`font-semibold text-sm mt-0.5 ${
                decoding ? 'text-[#D98A43]' : isDecoded ? 'text-[#CBD0D8]' : 'text-[#B91C2C]'
              }`}
            >
              {decoding ? 'DECRYPTING CIPHER...' : isDecoded ? 'DECODED' : 'ENCRYPTED CARRIER'}
            </p>
          </div>
        </div>

        {/* Animated Signal Wave Display */}
        <div className="my-6 bg-[#060608] border border-[#CBD0D8]/15 p-3 sm:p-4">
          <canvas ref={canvasRef} width={760} height={128} className="w-full h-28 sm:h-32 block" />
        </div>

        {/* Encrypted / Decoded Output Box */}
        <div className="bg-[#060608] border border-[#B91C2C]/30 p-5 sm:p-7 text-center">
          <p className="font-mono text-xs text-[#A4A8B3] tracking-widest mb-3">
            {isDecoded ? 'TRANSLATED HUMAN TEXT' : 'INTERCEPTED SYMBOL STREAM'}
          </p>
          <p
            className={`font-mono text-lg sm:text-2xl lg:text-3xl font-semibold tracking-wide leading-snug text-balance ${
              isDecoded ? 'text-[#F4F4F5]' : decoding ? 'text-[#D98A43]' : 'text-[#CBD0D8]'
            }`}
          >
            &ldquo;{renderedText}&rdquo;
          </p>
          <p className="mt-4 text-xs sm:text-sm text-[#A4A8B3] max-w-2xl mx-auto">
            {activeSignal.note}
          </p>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleDecode}
            disabled={decoding || isDecoded}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 font-semibold text-sm tracking-wider transition-all min-h-[48px] whitespace-nowrap ${
              isDecoded
                ? 'bg-[#1D1E24] text-[#CBD0D8] border border-[#CBD0D8]/35 cursor-default'
                : decoding
                ? 'bg-[#D98A43]/25 text-[#D98A43] border border-[#D98A43]/40 cursor-wait'
                : 'bg-[#9E1B24] hover:bg-[#B91C2C] text-[#F4F4F5] border border-[#D98A43]/40 shadow-[0_0_24px_rgba(185,28,44,0.35)]'
            }`}
          >
            {isDecoded ? <LockOpen className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
            <span>
              {isDecoded
                ? 'TRANSMISSION DECODED'
                : decoding
                ? 'DECODING SYMBOLS...'
                : 'DECODE TRANSMISSION'}
            </span>
          </button>

          {isDecoded && (
            <button
              type="button"
              onClick={() =>
                setDecodedMap((prev) => ({ ...prev, [activeSignal.id]: false }))
              }
              className="text-xs font-mono text-[#A4A8B3] hover:text-[#D98A43] underline underline-offset-4 py-2"
            >
              Reset Cipher &amp; Replay Decode
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
