import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SplashPreloaderProps {
  onComplete: () => void;
}

export function SplashPreloader({ onComplete }: SplashPreloaderProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onComplete();
      return;
    }

    const fadeTimer = window.setTimeout(() => setFading(true), 1150);
    const doneTimer = window.setTimeout(() => onComplete(), 1550);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070B12] px-6 transition-all duration-500 ${
        fading ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
      aria-label="Loading Luxury Escapes"
    >
      <div className="relative flex flex-col items-center text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F3D578]">
          <Sparkles className="h-3 w-3 text-[#D4AF37]" />
          <span>NAMAKKAL · FORCE URBANIA</span>
        </div>

        <h1 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#F3D578] to-[#D4AF37]">
          LUXURY <span className="italic font-normal">Escapes</span>
        </h1>

        <p className="mt-3 text-xs uppercase tracking-[0.3em] text-[#F7F3EA]/65">
          Enjoy the Journey
        </p>

        <div className="mt-7 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full origin-left bg-gradient-to-r from-[#D4AF37] via-[#F3D578] to-[#14B8A6] animate-pulse" />
        </div>
      </div>

      {/* Bottom-Left SKIP Button */}
      <button
        type="button"
        onClick={onComplete}
        className="fixed left-5 bottom-5 sm:left-7 sm:bottom-7 z-20 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-medium uppercase tracking-widest text-[#F7F3EA]/70 hover:border-[#D4AF37]/50 hover:text-[#F3D578] transition-colors"
      >
        SKIP
      </button>

      {/* Bottom-Right Powered by KRISH TECHWORKS Studio Signature */}
      <div className="fixed right-5 bottom-5 sm:right-7 sm:bottom-7 z-20 overflow-hidden">
        <div className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 100 100"
            fill="none"
            className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
            aria-hidden="true"
          >
            <rect x="4" y="4" width="92" height="92" rx="22" fill="#0A0A0D" stroke="#D4AF37" strokeOpacity="0.35" strokeWidth="2" />
            <polygon points="50,15 80,32.5 80,67.5 50,85 20,67.5 20,32.5" fill="#15130E" stroke="#D4AF37" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="50,21 75,35.5 75,64.5 50,79 25,64.5 25,35.5" fill="none" stroke="#D4AF37" strokeOpacity="0.35" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M35 34 L27 50 L35 66" stroke="#D4AF37" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M35 34 H43" stroke="#F3EFE6" strokeWidth="5.2" strokeLinecap="round" />
            <circle cx="43.5" cy="34" r="3.1" fill="#D4AF37" />
            <path d="M36 52 H45 V66 H35" stroke="#F3EFE6" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M52 34 V66" stroke="#F3EFE6" strokeWidth="5.2" strokeLinecap="round" />
            <path d="M69 34 L56 50 L69 66" stroke="#D4AF37" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="69" cy="34" r="3.1" fill="#F0C95A" />
            <circle cx="69" cy="66" r="3.1" fill="#F0C95A" />
            <circle cx="70" cy="50" r="3.1" fill="#D4AF37" />
          </svg>
          <div className="flex flex-col leading-none text-left">
            <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-[#D4AF37]/80 mb-0.5">
              POWERED BY
            </span>
            <span className="text-sm font-extrabold tracking-wider text-[#F3EFE6]">
              KRISH
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.26em] text-[#F3EFE6]/60 mt-0.5">
              TECHWORKS
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
