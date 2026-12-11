import { useState } from 'react';
import { CheckCircle2, Sparkles, Users } from 'lucide-react';
import {
  CABIN_HOTSPOTS,
  type CabinHotspot,
  type SeaterType,
} from '../data/escapesData';

interface UrbaniaCabinExplorerProps {
  onReserveCabin: (seater: SeaterType) => void;
}

export function UrbaniaCabinExplorer({
  onReserveCabin,
}: UrbaniaCabinExplorerProps) {
  const [seater, setSeater] = useState<SeaterType>('13-Seater Executive');
  const [activeHotspotId, setActiveHotspotId] = useState<string>(
    CABIN_HOTSPOTS[0].id
  );

  const activeSpot: CabinHotspot =
    CABIN_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? CABIN_HOTSPOTS[0];

  const passengerRows = seater === '13-Seater Executive' ? 4 : 5;

  return (
    <section
      id="cabin"
      className="reveal-section border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-12 sm:py-24 transition-colors duration-250"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading + 13/17-Seater Toggle */}
        <div className="reveal-item flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#14B8A6]">
              FORCE URBANIA INTERIOR LOUNGE
            </div>
            <h2 className="mt-2 font-editorial text-3xl sm:text-5xl font-semibold text-[var(--text-primary)]">
              Interactive <span className="italic text-[var(--gold-bright)]">Cabin &amp; Seat</span>{' '}
              Explorer
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[var(--text-muted)]">
              Switch between our 13-Seater Executive and 17-Seater Group cabins, and
              tap any hotspot inside the coach to inspect comfort features.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select Force Urbania Seater Configuration"
            className="inline-flex max-w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1 sm:p-1.5 self-start"
          >
            {(['13-Seater Executive', '17-Seater Group'] as const).map((opt) => {
              const active = seater === opt;
              const shortLabel = opt.startsWith('13') ? '13-Seater' : '17-Seater';
              return (
                <button
                  key={opt}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSeater(opt)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#D4AF37] text-[#070B12] shadow-md'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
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

        {/* Main Explorer Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left: Top-Down Luxury Cabin Seat Map + Clickable Hotspots */}
          <div className="reveal-item lg:col-span-7">
            <div className="relative rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-4 sm:p-7 shadow-xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest text-[var(--text-subtle)]">
                <span className="break-normal">Top-Down Coach Blueprint · {seater}</span>
                <span className="text-[#14B8A6] font-semibold shrink-0">Tap Hotspots</span>
              </div>

              {/* Coach Shell */}
              <div className="relative mx-auto flex w-full items-stretch justify-between rounded-[2rem] border-2 border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-7 sm:px-7 sm:py-9">
                {/* Ambient Ceiling LED Strip (top & bottom) */}
                <div
                  className={`pointer-events-none absolute inset-x-10 top-2 h-1 rounded-full transition-opacity ${
                    activeHotspotId === 'ambient-led'
                      ? 'bg-[#14B8A6] shadow-[0_0_16px_#14B8A6] opacity-100'
                      : 'bg-[#D4AF37]/35 opacity-60'
                  }`}
                />
                <div
                  className={`pointer-events-none absolute inset-x-10 bottom-2 h-1 rounded-full transition-opacity ${
                    activeHotspotId === 'ambient-led'
                      ? 'bg-[#14B8A6] shadow-[0_0_16px_#14B8A6] opacity-100'
                      : 'bg-[#D4AF37]/35 opacity-60'
                  }`}
                />

                {/* Cockpit (Front Left) */}
                <div className="flex flex-col justify-between border-r border-[var(--border-subtle)] pr-2.5 sm:pr-5">
                  <div className="h-8 w-8 sm:h-11 sm:w-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-center text-[8px] sm:text-[9px] font-bold uppercase text-[var(--text-muted)]">
                    Co
                  </div>
                  <div className="my-2 text-center text-[8px] sm:text-[9px] uppercase tracking-widest text-[var(--text-subtle)]">
                    Front
                  </div>
                  <div className="h-8 w-8 sm:h-11 sm:w-11 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 flex items-center justify-center text-[8px] sm:text-[9px] font-bold uppercase text-[var(--gold-bright)]">
                    Drv
                  </div>
                </div>

                {/* Passenger Captain Seat Rows */}
                <div className="flex flex-1 items-center justify-around gap-1 sm:gap-3 px-1.5 sm:px-4">
                  {Array.from({ length: passengerRows }).map((_, rIdx) => (
                    <div
                      key={rIdx}
                      className="flex flex-col items-center justify-between gap-2 sm:gap-3"
                    >
                      {/* Upper 2 seats */}
                      <div className="flex flex-col gap-1.5">
                        <div
                          className={`h-5 w-5 sm:h-8 sm:w-8 rounded-lg border transition-colors ${
                            activeHotspotId === 'captain-seats'
                              ? 'border-[#D4AF37] bg-[#D4AF37]/25'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                          }`}
                        />
                        {seater === '17-Seater Group' && (
                          <div
                            className={`h-5 w-5 sm:h-8 sm:w-8 rounded-lg border transition-colors ${
                              activeHotspotId === 'captain-seats'
                                ? 'border-[#D4AF37] bg-[#D4AF37]/25'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                            }`}
                          />
                        )}
                      </div>

                      {/* Center Aisle */}
                      <div className="h-3 sm:h-4 w-full border-y border-dashed border-[var(--border-subtle)]" />

                      {/* Lower seat */}
                      <div
                        className={`h-5 w-5 sm:h-8 sm:w-8 rounded-lg border transition-colors ${
                          activeHotspotId === 'captain-seats'
                            ? 'border-[#D4AF37] bg-[#D4AF37]/25'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                        }`}
                      />
                    </div>
                  ))}

                  {/* Rear Lounge Bench */}
                  <div className="flex flex-col justify-between gap-1.5">
                    {Array.from({ length: seater === '13-Seater Executive' ? 3 : 4 }).map(
                      (_, idx) => (
                        <div
                          key={idx}
                          className={`h-4 w-5 sm:h-6 sm:w-8 rounded-lg border transition-colors ${
                            activeHotspotId === 'captain-seats'
                              ? 'border-[#D4AF37] bg-[#D4AF37]/25'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                          }`}
                        />
                      )
                    )}
                  </div>
                </div>

                {/* Rear Luggage Boot */}
                <div
                  className={`flex w-11 sm:w-16 flex-col items-center justify-center rounded-xl border border-dashed text-center text-[8px] sm:text-[9px] font-bold uppercase tracking-wider transition-colors px-1 ${
                    activeHotspotId === 'luggage-boot'
                      ? 'border-[#14B8A6] bg-[#14B8A6]/15 text-[#14B8A6]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)]'
                  }`}
                >
                  <span>Boot</span>
                  <span className="mt-0.5 text-[7.5px] sm:text-[8px] opacity-80">
                    15+ Bags
                  </span>
                </div>

                {/* Interactive Hotspot Pins */}
                {CABIN_HOTSPOTS.map((spot, idx) => {
                  const selected = spot.id === activeHotspotId;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveHotspotId(spot.id)}
                      aria-label={spot.title}
                      style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full text-[10px] sm:text-[11px] font-bold transition-all ${
                        selected
                          ? 'scale-110 bg-[#D4AF37] text-[#070B12] ring-4 ring-[#D4AF37]/30 shadow-lg'
                          : 'bg-[var(--bg-card)] text-[var(--gold-bright)] border border-[#D4AF37]/70 hover:scale-105 shadow-md'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Quick Hotspot Selector Pills */}
              <div className="mt-5 flex flex-wrap gap-2">
                {CABIN_HOTSPOTS.map((spot, idx) => {
                  const selected = spot.id === activeHotspotId;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveHotspotId(spot.id)}
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        selected
                          ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[var(--gold-bright)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#D4AF37]/40'
                      }`}
                    >
                      {idx + 1}. {spot.title}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Crisp Comfort Spec Card */}
          <div className="reveal-item lg:col-span-5">
            <div className="light-card-shadow rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#14B8A6]/45 bg-[#14B8A6]/20 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--teal-accent)]">
                <Sparkles className="h-3 w-3" />
                <span>{activeSpot.tag}</span>
              </div>

              <h3 className="mt-4 font-editorial text-3xl font-semibold text-[var(--text-primary)]">
                {activeSpot.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                {activeSpot.summary}
              </p>

              <div className="mt-6 space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
                {activeSpot.specs.map((spec) => (
                  <div
                    key={spec}
                    className="flex items-center gap-2.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#D4AF37] shrink-0" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 sm:p-4">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-widest text-[var(--text-subtle)]">
                    Selected Coach
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[var(--gold-bright)] whitespace-nowrap">
                    {seater}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onReserveCabin(seater)}
                  className="gold-shimmer-btn rounded-xl px-3.5 sm:px-4 py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0"
                >
                  Reserve Coach
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
