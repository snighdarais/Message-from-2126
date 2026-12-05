import { FormEvent, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { HUMAN_LIFE_HOTSPOTS } from '../../data/futureData';
import { ResilientImage } from '../ResilientImage';

const QUICK_PROMPTS = [
  'How do virtual classrooms work in 2126?',
  'What careers exist when robotics handle chores?',
  'How does preventive home healthcare operate?',
];

export function HumanLifeSection() {
  const [selectedId, setSelectedId] = useState<string>(HUMAN_LIFE_HOTSPOTS[0].id);
  const [question, setQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const activeSpot =
    HUMAN_LIFE_HOTSPOTS.find((h) => h.id === selectedId) ?? HUMAN_LIFE_HOTSPOTS[0];

  const askArchive = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/gemini/ask-2126', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeSpot.title,
          question: trimmed,
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok || !data.answer) {
        throw new Error(data.error || 'Unable to reach 2126 archive relay.');
      }
      setAiResponse(data.answer);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to connect to 2126 relay.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    askArchive(question);
  };

  return (
    <div id="section-life" className="py-6 sm:py-8">
      <div className="mb-8">
        <p className="font-mono text-xs tracking-[0.2em] text-[#D4A359] mb-2">
          CHAPTER B · SMART HOMES, EDUCATION, HEALTHCARE &amp; AI
        </p>
        <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F4F4F5] text-balance">
          Inside the 2126 Living Sanctuary
        </h2>
        <p className="mt-2.5 max-w-2xl text-[#A4A8B3] text-sm sm:text-base leading-relaxed">
          Daily life shifts from screen-bound routines to calm, ambient intelligence — where homes
          heal, spatial holograms bridge continents, and personal AI frees human creativity.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Futuristic Smart Home Spatial Viewport with Interactive Pins */}
        <div className="lg:col-span-7 flex flex-col border border-[#CBD0D8]/18 bg-[#111216] overflow-hidden">
          <div className="relative w-full h-[260px] sm:h-[400px] lg:flex-1">
            <ResilientImage
              src="/src/assets/images/smart_home_2126_1796476148924.jpg"
              alt="2126 Smart Home interior with holographic communication table and domestic robot"
              fallbackTitle="2126 Living Sanctuary"
              className="w-full h-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111216] via-[#111216]/20 to-transparent" />

            {/* Interactive Spatial Pins */}
            {HUMAN_LIFE_HOTSPOTS.map((spot) => {
              const active = spot.id === selectedId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  aria-label={`Inspect ${spot.title}`}
                  onClick={() => setSelectedId(spot.id)}
                  style={{ left: `${spot.pinX}%`, top: `${spot.pinY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full font-mono text-xs font-bold flex items-center justify-center transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F4F5] ${
                    active
                      ? 'bg-[#D4A359] text-[#08080A] scale-110 shadow-[0_0_24px_rgba(212,163,89,0.65)]'
                      : 'bg-[#08080A]/90 text-[#CBD0D8] border border-[#D4A359]/70 hover:scale-105'
                  }`}
                >
                  {spot.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6 border-t border-[#CBD0D8]/15 bg-[#141519]">
            <p className="font-mono text-xs text-[#D4A359] tracking-wider">{activeSpot.spec}</p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F4F5] mt-1">
              {activeSpot.title}
            </h3>
            <p className="text-sm text-[#CBD0D8] mt-1.5 max-w-xl leading-relaxed">
              {activeSpot.detail}
            </p>
          </div>
        </div>

        {/* Right: Discovery Controls + 2126 Home AI Inquiry */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {HUMAN_LIFE_HOTSPOTS.map((spot) => {
              const active = spot.id === selectedId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedId(spot.id)}
                  className={`text-left px-4 py-3 border transition-colors min-h-[48px] ${
                    active
                      ? 'bg-[#D4A359]/12 border-[#D4A359] text-[#F4F4F5]'
                      : 'bg-[#111216] border-[#CBD0D8]/15 text-[#CBD0D8] hover:border-[#D4A359]/50 hover:text-[#F4F4F5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-sm">{spot.title}</span>
                    <span className="font-mono text-xs text-[#D4A359]">{spot.label}</span>
                  </div>
                  <p className="text-xs text-[#A4A8B3] mt-1 line-clamp-1">{spot.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Interactive 2126 Archive Query (Gemini-powered) */}
          <div className="bg-[#111216] border border-[#CBD0D8]/18 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-mono text-[#D4A359] mb-2">
              <Sparkles className="w-4 h-4 text-[#D4A359]" />
              <span>ASK THE 2126 HOME ARCHIVE</span>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about daily life, education, or healthcare..."
                maxLength={350}
                className="flex-1 min-w-0 bg-[#08080A] border border-[#CBD0D8]/25 px-3.5 py-2.5 text-sm text-[#F4F4F5] placeholder:text-[#6B7080] focus:outline-none focus:border-[#D4A359] min-h-[44px]"
              />
              <button
                type="submit"
                disabled={aiLoading || !question.trim()}
                aria-label="Send question to 2126 archive"
                className="inline-flex items-center justify-center px-4 py-2.5 bg-[#D4A359] hover:bg-[#e3b56c] disabled:bg-[#1E2028] disabled:text-[#6B7080] text-[#08080A] font-semibold transition-colors min-h-[44px] min-w-[44px] shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setQuestion(q);
                    askArchive(q);
                  }}
                  className="text-left text-xs text-[#CBD0D8] hover:text-[#D4A359] underline decoration-[#CBD0D8]/30 underline-offset-4 py-1"
                >
                  {q}
                </button>
              ))}
            </div>

            {aiLoading && (
              <p className="mt-3 text-xs font-mono text-[#D4A359]">
                Retrieving 2126 cultural record...
              </p>
            )}
            {aiError && (
              <p className="mt-3 text-xs text-[#E11D48]">{aiError}</p>
            )}
            {aiResponse && !aiLoading && (
              <div className="mt-3 pt-3 border-t border-[#CBD0D8]/15 text-sm text-[#CBD0D8] leading-relaxed">
                {aiResponse}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
