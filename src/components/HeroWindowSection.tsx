import { useEffect, useRef, useState } from 'react';
import { MousePointerClick } from 'lucide-react';

interface HeroWindowSectionProps {
  onOpenBooking?: () => void;
}

interface WindowScene {
  id: string;
  video: string;
  poster: string;
  corridor: string;
  headlineStart: string;
  headlineAccent: string;
  subtitle: string;
  accentColor: string;
}

const WINDOW_SCENES: readonly WindowScene[] = [
  {
    id: 'day',
    video: '/videos/scenery-day.mp4',
    poster: '/images/scenery-day.png',
    corridor: 'MORNING TEA-ESTATE DRIVE',
    headlineStart: 'Every Window Opens a',
    headlineAccent: 'New Adventure',
    subtitle:
      'Step inside our Force Urbania from Namakkal — panoramic tinted glass, reclining captain seats, and effortless mountain drives.',
    accentColor: 'rgba(20, 184, 166, 0.28)',
  },
  {
    id: 'sunset',
    video: '/videos/scenery-sunset.mp4',
    poster: '/images/scenery-sunset.png',
    corridor: 'LAVENDER TWILIGHT & SNOW PEAKS',
    headlineStart: 'Discover the Beauty That Awakens',
    headlineAccent: 'After Sunset',
    subtitle:
      'Ambient ceiling LEDs, whispered cabin quiet, and uninterrupted twilight vistas across South India.',
    accentColor: 'rgba(212, 175, 55, 0.34)',
  },
];

export function HeroWindowSection(_props: HeroWindowSectionProps) {
  const [activeScene, setActiveScene] = useState<number>(0);
  const [imgFailed, setImgFailed] = useState(false);

  const parallaxRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ targetX: 0, targetY: 0, x: 0, y: 0 });

  const scene = WINDOW_SCENES[activeScene];

  // Subtle desktop mouse-move 3D parallax lerp + scale(1.04) on the video wrapper
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const tick = () => {
      const p = pointerRef.current;
      p.x += (p.targetX - p.x) * 0.06;
      p.y += (p.targetY - p.y) * 0.06;
      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${(-p.x * 16).toFixed(2)}px, ${(-p.y * 10).toFixed(2)}px, 0) scale(1.04)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleToggleScene = () => {
    setActiveScene((prev) => (prev === 0 ? 1 : 0));
  };

  return (
    <section
      id="window"
      role="button"
      tabIndex={0}
      aria-label={`Force Urbania scenic window — currently ${scene.corridor}. Click or press Enter to switch view.`}
      onClick={handleToggleScene}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleToggleScene();
        }
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerRef.current.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }}
      onPointerLeave={() => {
        pointerRef.current.targetX = 0;
        pointerRef.current.targetY = 0;
      }}
      className="relative w-full h-[calc(100svh-72px)] min-h-[460px] md:min-h-[540px] max-h-[860px] overflow-hidden select-none cursor-pointer bg-[#070B12] focus:outline-none"
    >
      {/* Background: Stacked Looping MP4 Videos with 700ms Crossfade + Mouse Parallax */}
      <div
        ref={parallaxRef}
        style={{ transform: 'scale(1.04)' }}
        className="absolute -inset-4 will-change-transform"
      >
        {WINDOW_SCENES.map((item, idx) => {
          const isActive = idx === activeScene;
          return (
            <video
              key={item.id}
              src={item.video}
              poster={item.poster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden={!isActive}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
          );
        })}
      </div>

      {/* Middle Layer: Diagonal Glass Reflection + Editorial Readability Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(125deg, rgba(255,255,255,0.11) 0%, transparent 28%, rgba(255,255,255,0.05) 46%, transparent 62%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#070B12]/35 via-transparent to-[#070B12]/20"
      />

      {/* Ambient Cabin LED Edge Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-shadow duration-700"
        style={{
          boxShadow: `inset 0 0 90px ${scene.accentColor}`,
        }}
      />

      {/* Foreground Layer: Desktop 16:9 Window Frame + Mobile 9:16 Window Frame */}
      {!imgFailed ? (
        <>
          <img
            src="/images/urbania-window-frame.png"
            alt=""
            aria-hidden="true"
            onError={() => setImgFailed(true)}
            className="pointer-events-none absolute inset-0 z-20 hidden md:block h-full w-full object-cover"
          />
          <img
            src="/images/urbania-window-frame-mobile.png"
            alt=""
            aria-hidden="true"
            onError={() => setImgFailed(true)}
            className="pointer-events-none absolute inset-0 z-20 block md:hidden h-full w-full object-cover"
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-6 z-20 rounded-[2.2rem] border-[14px] sm:border-[22px] border-[#0F1624] shadow-[inset_0_0_0_2px_rgba(212,175,55,0.45)]"
        />
      )}

      {/* Centered Minimal Glass Content Overlay */}
      <div className="relative z-30 mx-auto flex h-full max-w-3xl flex-col items-center justify-center px-10 sm:px-12 text-center">
        <h1 className="font-editorial text-[22px] sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F3EA] leading-[1.12] drop-shadow-[0_4px_22px_rgba(0,0,0,0.6)]">
          {scene.headlineStart}{' '}
          <span className="italic text-[#F3D578]">{scene.headlineAccent}</span>
        </h1>
      </div>

      {/* Subtle Bottom-Center Tap Indicator Pill */}
      <div className="pointer-events-none absolute bottom-[22%] md:bottom-8 left-1/2 -translate-x-1/2 z-30">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F3EA]/25 bg-[#070B12]/55 px-3 py-1 text-[10px] sm:text-[11px] font-medium text-[#F7F3EA]/90 backdrop-blur-md whitespace-nowrap shadow-md">
          <MousePointerClick className="h-3 w-3 text-[#F3D578]" />
          <span>Tap window · {activeScene + 1}/{WINDOW_SCENES.length}</span>
        </div>
      </div>
    </section>
  );
}
