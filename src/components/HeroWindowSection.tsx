import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, Compass, MapPin, Phone, Sparkles } from 'lucide-react';
import { BRAND, HERO_MOODS, type MoodId } from '../data/escapesData';

interface HeroWindowSectionProps {
  onOpenBooking: () => void;
}

export function HeroWindowSection({ onOpenBooking }: HeroWindowSectionProps) {
  const [mood, setMood] = useState<MoodId>('sunrise');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const activeMood = HERO_MOODS.find((m) => m.id === mood) ?? HERO_MOODS[0];

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const start = performance.now();

    const stars = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 62) / 100,
      r: (i % 3) * 0.6 + 0.8,
      twinkleOffset: i * 0.7,
    }));

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(220, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const t = prefersReduced ? 0 : (now - start) * 0.001;

      // 1. Sky Gradient per Mood
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (mood === 'sunrise') {
        sky.addColorStop(0, '#0B1B2E');
        sky.addColorStop(0.48, '#134E4A');
        sky.addColorStop(0.85, '#D4AF37');
        sky.addColorStop(1, '#F3D578');
      } else if (mood === 'sunset') {
        sky.addColorStop(0, '#120D1D');
        sky.addColorStop(0.45, '#581C3C');
        sky.addColorStop(0.78, '#D97706');
        sky.addColorStop(1, '#F3D578');
      } else {
        sky.addColorStop(0, '#04070D');
        sky.addColorStop(0.55, '#0B162C');
        sky.addColorStop(1, '#0F223D');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 2. Celestial Sun / Moon & Stars
      if (mood === 'midnight') {
        stars.forEach((s) => {
          const alpha = 0.35 + Math.sin(t * 2 + s.twinkleOffset) * 0.35;
          ctx.fillStyle = `rgba(247, 243, 234, ${alpha})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Crescent Moon
        ctx.fillStyle = '#F3D578';
        ctx.beginPath();
        ctx.arc(w * 0.78, h * 0.24, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#060B16';
        ctx.beginPath();
        ctx.arc(w * 0.78 + 8, h * 0.24 - 5, 19, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sunX = mood === 'sunrise' ? w * 0.72 : w * 0.5;
        const sunY = mood === 'sunrise' ? h * 0.62 : h * 0.58;
        const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 120);
        glow.addColorStop(0, 'rgba(243, 213, 120, 0.95)');
        glow.addColorStop(0.35, 'rgba(212, 175, 55, 0.35)');
        glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Layered Scenic Terrain (Misty Hills / Coastal Horizon)
      const drawRidge = (
        baseY: number,
        amp: number,
        freq: number,
        speed: number,
        color: string
      ) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 12) {
          const y =
            baseY +
            Math.sin(x * freq + t * speed) * amp +
            Math.cos(x * freq * 0.5 - t * speed * 0.6) * (amp * 0.5);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      };

      if (mood === 'sunset') {
        // Coastal golden water shimmer + distant headland
        drawRidge(h * 0.62, 16, 0.008, 0.15, '#1E142B');
        ctx.fillStyle = '#0B1220';
        ctx.fillRect(0, h * 0.68, w, h * 0.32);

        for (let i = 0; i < 8; i++) {
          const ry = h * 0.71 + i * 11;
          const rw = 54 + Math.sin(t * 2 + i) * 18;
          ctx.fillStyle = `rgba(243, 213, 120, ${0.42 - i * 0.045})`;
          ctx.fillRect(w * 0.5 - rw * 0.5, ry, rw, 2.5);
        }
      } else {
        // Layered Western Ghats mountain ridges
        drawRidge(h * 0.58, 22, 0.01, 0.18, mood === 'sunrise' ? '#0F2933' : '#0B1324');
        drawRidge(h * 0.70, 18, 0.014, 0.32, mood === 'sunrise' ? '#091B24' : '#070D19');
        drawRidge(h * 0.82, 12, 0.018, 0.55, '#070B12');
      }

      // 4. Drifting Mist / Cabin Glass Reflection
      if (mood === 'sunrise') {
        for (let i = 0; i < 3; i++) {
          const mx = ((t * (18 + i * 8) + i * 140) % (w + 220)) - 110;
          const my = h * (0.64 + i * 0.08);
          const mist = ctx.createRadialGradient(mx, my, 10, mx, my, 110);
          mist.addColorStop(0, 'rgba(247, 243, 234, 0.18)');
          mist.addColorStop(1, 'rgba(247, 243, 234, 0)');
          ctx.fillStyle = mist;
          ctx.beginPath();
          ctx.arc(mx, my, 110, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle diagonal window glass sheen
      const sheen = ctx.createLinearGradient(0, 0, w, h);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.09)');
      sheen.addColorStop(0.35, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(1, 'rgba(20, 184, 166, 0.05)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mood]);

  return (
    <section
      id="window"
      ref={heroRef}
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-page)] pt-10 pb-16 sm:pt-14 sm:pb-24 transition-colors duration-250"
    >
      {/* Subtle Ambient Radial Background */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-20 blur-[110px] transition-colors duration-700"
        style={{ background: activeMood.badgeColor }}
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="hero-reveal inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--gold-bright)]">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>{BRAND.tagline}</span>
          </div>

          <h1 className="hero-reveal font-editorial text-4xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.06] tracking-tight text-[var(--text-primary)]">
            Let&apos;s celebrate your holidays with{' '}
            <span className="italic text-[var(--gold-bright)]">Luxury Escapes</span> ·
            Enjoy the Journey
          </h1>

          <p className="hero-reveal max-w-xl text-sm sm:text-base leading-relaxed text-[var(--text-muted)]">
            Step aboard Namakkal&apos;s finest{' '}
            <strong className="text-[var(--text-primary)]">Force Urbania</strong>{' '}
            13-Seater Executive &amp; 17-Seater Group fleet. Reclining captain chairs,
            panoramic tinted vistas, and serene dual-zone cooling—crafted for hill
            stations, temple yatras, weddings, and family holidays.
          </p>

          {/* Dual CTAs */}
          <div className="hero-reveal flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#trip-builder"
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-xl transition-transform hover:scale-[1.02]"
            >
              <span>Plan Your Trip</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#cabin"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-3.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[#14B8A6]/60 hover:text-[#14B8A6] transition-colors"
            >
              <Compass className="h-4 w-4 text-[#14B8A6]" />
              <span>Explore Cabin</span>
            </a>
          </div>

          {/* Location & Booking Trust Strip */}
          <div className="hero-reveal grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0" />
              <span>{BRAND.location}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Sparkles className="h-4 w-4 text-[#14B8A6] shrink-0" />
              <span>13 &amp; 17 Seater Urbania</span>
            </div>
            <button
              type="button"
              onClick={onOpenBooking}
              className="flex items-center gap-2 text-xs font-semibold text-[var(--gold-bright)] hover:underline text-left tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#D4AF37] shrink-0" />
              <span>24/7 Dispatch · {BRAND.primaryPhone}</span>
            </button>
          </div>
        </div>

        {/* Right Column: "Through the Urbania Window" Panoramic Viewport + 3-Mood Switcher */}
        <div className="hero-reveal lg:col-span-6 space-y-4">
          <div
            className="relative rounded-[2.2rem] bg-[#0F1624] p-3 sm:p-4 transition-all duration-500"
            style={{
              border: `1.5px solid ${activeMood.ledBorder}`,
              boxShadow: activeMood.ledGlow,
            }}
          >
            {/* Urbania Interior Window Frame Header */}
            <div className="mb-2.5 flex items-center justify-between px-2 text-[11px] text-[#F7F3EA]/70">
              <span className="font-semibold uppercase tracking-[0.2em] text-[#F3D578]">
                Through the Urbania Window
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
                <span
                  className="h-2 w-2 rounded-full animate-pulse"
                  style={{ backgroundColor: activeMood.badgeColor }}
                />
                <span>{activeMood.subtitle}</span>
              </span>
            </div>

            {/* Panoramic Rounded Window Canvas */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#070B12]">
              <canvas
                ref={canvasRef}
                className="block h-full w-full"
                aria-label={`Animated ${activeMood.label} view through Force Urbania panoramic window`}
              />

              {/* Bottom Cabin Sill Overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#070B12]/90 via-[#070B12]/40 to-transparent px-4 py-3 text-[11px] text-[#F7F3EA]/85">
                <span>UV-Cut Tinted Vista Glass</span>
                <span className="font-semibold text-[#F3D578]">22°C Dual-Zone AC</span>
              </div>
            </div>
          </div>

          {/* 3 Interactive Mood Switcher Pills */}
          <div
            role="group"
            aria-label="Urbania Window Scenic Mood Switcher"
            className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5"
          >
            {HERO_MOODS.map((m) => {
              const active = m.id === mood;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMood(m.id)}
                  className={`rounded-xl px-2.5 py-2.5 text-center text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#D4AF37]/20 text-[var(--gold-bright)] border border-[#D4AF37]/50 shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
