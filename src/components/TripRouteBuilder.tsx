import { useEffect, useRef, useState } from 'react';
import { Clock, MapPin, Navigation, Sparkles, Users } from 'lucide-react';
import {
  DESTINATIONS,
  type DestinationRoute,
  type SeaterType,
} from '../data/escapesData';

export interface TripQuotePrefill {
  destination: string;
  days: number;
  seater: SeaterType;
}

interface TripRouteBuilderProps {
  onRequestQuote: (prefill: TripQuotePrefill) => void;
}

export function TripRouteBuilder({ onRequestQuote }: TripRouteBuilderProps) {
  const [selectedId, setSelectedId] = useState<string>(DESTINATIONS[0].id);
  const [days, setDays] = useState<number>(3);
  const [seater, setSeater] = useState<SeaterType>('13-Seater Executive');
  const pathRef = useRef<SVGPathElement>(null);
  const [vanTransform, setVanTransform] = useState<{
    x: number;
    y: number;
    angle: number;
  }>({ x: 64, y: 138, angle: 0 });

  const route: DestinationRoute =
    DESTINATIONS.find((d) => d.id === selectedId) ?? DESTINATIONS[0];

  const start = { x: 245, y: 126 }; // Namakkal center on stylized Tamil Nadu map
  const end = route.curveEnd;
  const ctrlX = (start.x + end.x) / 2;
  const ctrlY = Math.min(start.y, end.y) - 26;
  const pathD = `M ${start.x} ${start.y} Q ${ctrlX} ${ctrlY} ${end.x} ${end.y}`;

  // Animate mini Force Urbania SVG vehicle smoothly along the exact curved <path>
  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const totalLen = pathEl.getTotalLength();
    if (totalLen <= 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const pt = pathEl.getPointAtLength(totalLen * 0.65);
      const ptNext = pathEl.getPointAtLength(Math.min(totalLen, totalLen * 0.65 + 2));
      const ang = Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x) * (180 / Math.PI);
      setVanTransform({ x: pt.x, y: pt.y, angle: ang });
      return;
    }

    let rafId = 0;
    const duration = 2400;
    const animStart = performance.now();

    const step = (now: number) => {
      const elapsed = (now - animStart) % (duration + 700);
      const rawT = Math.min(1, elapsed / duration);
      // Ease in-out cubic
      const t =
        rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      const dist = totalLen * (0.08 + t * 0.84);
      const pt = pathEl.getPointAtLength(dist);
      const ptNext = pathEl.getPointAtLength(Math.min(totalLen, dist + 2));
      const ptPrev = pathEl.getPointAtLength(Math.max(0, dist - 2));
      const ang =
        Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x) * (180 / Math.PI);
      setVanTransform({ x: pt.x, y: pt.y, angle: ang });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [selectedId, pathD]);

  return (
    <section
      id="trip-builder"
      className="reveal-section border-b border-[var(--border-subtle)] bg-[var(--bg-page)] py-12 sm:py-24 transition-colors duration-250"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="reveal-item max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">
            NAMAKKAL TRIP &amp; ROUTE BUILDER
          </div>
          <h2 className="mt-2 font-editorial text-3xl sm:text-5xl font-semibold text-[var(--text-primary)]">
            Craft Your <span className="italic text-[var(--gold-bright)]">Departure</span>{' '}
            from Namakkal
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Select your destination, trip duration, and Force Urbania coach to
            watch your live route corridor and get an instant WhatsApp quote.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="reveal-item lg:col-span-6 space-y-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-7 shadow-xl">
            {/* 1. Destination Grid */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold-bright)] mb-3">
                1. Choose Destination
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DESTINATIONS.map((dest) => {
                  const active = dest.id === selectedId;
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => setSelectedId(dest.id)}
                      className={`rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-[#D4AF37] bg-[#D4AF37]/15 shadow-[0_0_24px_rgba(212,175,55,0.16)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <div className="text-sm font-bold text-[var(--text-primary)]">
                        {dest.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {dest.region} · ~{dest.distanceKm} km
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Duration (1-5 Days) */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold-bright)] mb-3">
                2. Trip Duration ({days} {days === 1 ? 'Day' : 'Days'})
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((d) => {
                  const active = days === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDays(d)}
                      className={`rounded-xl border py-2.5 text-xs font-bold transition-all tabular-nums ${
                        active
                          ? 'border-[#14B8A6] bg-[#14B8A6]/20 text-[var(--teal-accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#14B8A6]/40'
                      }`}
                    >
                      {d}D
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Seater (single-line pills on 390px mobile) */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold-bright)] mb-3">
                3. Force Urbania Coach
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['13-Seater Executive', '17-Seater Group'] as const).map((opt) => {
                  const active = seater === opt;
                  const shortLabel = opt.startsWith('13') ? '13-Seater' : '17-Seater';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSeater(opt)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-3 px-2.5 text-xs font-semibold whitespace-nowrap transition-all ${
                        active
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-[#070B12]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#D4AF37]/40'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5 shrink-0" />
                      <span className="sm:hidden">{shortLabel}</span>
                      <span className="hidden sm:inline">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Stylized South India / Tamil Nadu Animated Urbania Route Map */}
          <div className="reveal-item lg:col-span-6 flex flex-col justify-between rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-5 sm:p-7 shadow-xl">
            <div>
              <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#070B12] p-4">
                <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest text-[#F7F3EA]/70 mb-2">
                  <span className="hidden sm:inline shrink-0">South India Corridor</span>
                  <span className="sm:hidden shrink-0">Route</span>
                  <span className="text-[#14B8A6] font-semibold truncate min-w-0 text-right">
                    Namakkal → {route.name}
                  </span>
                </div>

                <svg
                  viewBox="0 0 380 245"
                  className="w-full h-48 sm:h-56"
                  role="img"
                  aria-label={`Animated Force Urbania route map from Namakkal to ${route.name}`}
                >
                  <defs>
                    <linearGradient id="routeGold" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#14B8A6" />
                      <stop offset="50%" stopColor="#D4AF37" />
                      <stop offset="100%" stopColor="#F3D578" />
                    </linearGradient>
                    <radialGradient id="headlightGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="rgba(243, 213, 120, 0.75)" />
                      <stop offset="100%" stopColor="rgba(243, 213, 120, 0)" />
                    </radialGradient>
                  </defs>

                  {/* Stylized South India / Tamil Nadu landmass silhouette */}
                  <path
                    d="M 85 18 L 285 20 L 348 85 L 332 170 L 298 228 L 222 232 L 155 198 L 95 162 L 62 96 Z"
                    fill="rgba(20, 184, 166, 0.05)"
                    stroke="rgba(212, 175, 55, 0.16)"
                    strokeWidth="1.2"
                  />

                  {/* Subtle topographic contour rings */}
                  <ellipse
                    cx="130"
                    cy="92"
                    rx="58"
                    ry="34"
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeDasharray="3 4"
                  />
                  <ellipse
                    cx="148"
                    cy="170"
                    rx="66"
                    ry="32"
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeDasharray="3 4"
                  />
                  <ellipse
                    cx="248"
                    cy="128"
                    rx="92"
                    ry="54"
                    fill="none"
                    stroke="rgba(20,184,166,0.08)"
                  />

                  {/* Glowing Curved Highway Path */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="rgba(212, 175, 55, 0.2)"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <path
                    ref={pathRef}
                    d={pathD}
                    fill="none"
                    stroke="url(#routeGold)"
                    strokeWidth="3"
                    strokeDasharray="7 5"
                    strokeLinecap="round"
                  />

                  {/* Intermediate Waypoint Stop */}
                  <circle
                    cx={route.waypoint.x}
                    cy={route.waypoint.y}
                    r="4"
                    fill="#070B12"
                    stroke="#14B8A6"
                    strokeWidth="2"
                  />
                  <text
                    x={route.waypoint.x}
                    y={route.waypoint.y + 15}
                    textAnchor="middle"
                    fill="rgba(247,243,234,0.68)"
                    fontSize="8.5"
                    fontWeight="600"
                  >
                    via {route.waypoint.name}
                  </text>

                  {/* Origin: Namakkal */}
                  <circle cx={start.x} cy={start.y} r="11" fill="rgba(20,184,166,0.22)" />
                  <circle cx={start.x} cy={start.y} r="5" fill="#14B8A6" />
                  <text
                    x={start.x}
                    y={start.y + 20}
                    textAnchor="middle"
                    fill="#F7F3EA"
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    NAMAKKAL
                  </text>

                  {/* Destination Pin */}
                  <circle cx={end.x} cy={end.y} r="12" fill="rgba(212,175,55,0.24)" />
                  <circle cx={end.x} cy={end.y} r="5.5" fill="#F3D578" />
                  <text
                    x={end.x}
                    y={end.y - 15}
                    textAnchor="middle"
                    fill="#F3D578"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {route.name.toUpperCase()}
                  </text>

                  {/* Animated Mini Force Urbania Vehicle */}
                  <g
                    transform={`translate(${vanTransform.x}, ${vanTransform.y}) rotate(${vanTransform.angle})`}
                  >
                    {/* Headlight cone */}
                    <circle cx="14" cy="0" r="12" fill="url(#headlightGlow)" />
                    {/* Coach body */}
                    <rect
                      x="-12"
                      y="-6"
                      width="24"
                      height="12"
                      rx="4"
                      fill="#F7F3EA"
                      stroke="#D4AF37"
                      strokeWidth="1.5"
                    />
                    {/* Panoramic tinted roof glass */}
                    <rect x="-8" y="-4" width="12" height="8" rx="1.5" fill="#0F1624" />
                    {/* Windshield */}
                    <rect x="6" y="-4" width="4" height="8" rx="1" fill="#14B8A6" />
                  </g>
                </svg>
              </div>

              {/* Compact Non-Wrapping Telemetry Tiles */}
              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 sm:p-3.5">
                  <div className="flex items-center gap-1 text-[9px] sm:text-[10px] uppercase tracking-wider text-[var(--text-subtle)] whitespace-nowrap">
                    <Navigation className="h-3 w-3 text-[#14B8A6] shrink-0" />
                    <span className="sm:hidden">Dist.</span>
                    <span className="hidden sm:inline">Distance</span>
                  </div>
                  <div className="mt-1 text-xs sm:text-lg font-bold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                    ~{route.distanceKm} km
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 sm:p-3.5">
                  <div className="flex items-center gap-1 text-[9px] sm:text-[10px] uppercase tracking-wider text-[var(--text-subtle)] whitespace-nowrap">
                    <Clock className="h-3 w-3 text-[#D4AF37] shrink-0" />
                    <span className="sm:hidden">Drive</span>
                    <span className="hidden sm:inline">Drive Time</span>
                  </div>
                  <div className="mt-1 text-xs sm:text-lg font-bold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                    {route.shortDriveTime}
                  </div>
                </div>
                <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 sm:p-3.5">
                  <div className="flex items-center gap-1 text-[9px] sm:text-[10px] uppercase tracking-wider text-[var(--text-subtle)] whitespace-nowrap">
                    <MapPin className="h-3 w-3 text-[var(--gold-bright)] shrink-0" />
                    <span className="sm:hidden">Days</span>
                    <span className="hidden sm:inline">Duration</span>
                  </div>
                  <div className="mt-1 text-xs sm:text-lg font-bold text-[var(--gold-bright)] tabular-nums whitespace-nowrap">
                    {days} {days === 1 ? 'Day' : 'Days'}
                  </div>
                </div>
              </div>

              {/* Top 4 Must-Visit Spots */}
              <div className="mt-5">
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-subtle)] mb-2.5">
                  Top 4 Must-Visit Spots · {route.name}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {route.highlights.map((spot) => (
                    <div
                      key={spot}
                      className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                      <span>{spot}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onRequestQuote({
                  destination: route.name,
                  days,
                  seater,
                })
              }
              className="gold-shimmer-btn mt-6 w-full rounded-2xl py-3.5 px-6 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-xl transition-transform hover:scale-[1.01]"
            >
              Get Instant WhatsApp Quote
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
