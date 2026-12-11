import { useState, type MouseEvent } from 'react';
import { ArrowUpRight, Calendar, MapPin, Users } from 'lucide-react';
import {
  CURATED_PACKAGES,
  type PackageCategory,
  type SeaterType,
  type TravelPackage,
} from '../data/escapesData';

interface PackagesSectionProps {
  onBookPackage: (pkg: TravelPackage, seater: SeaterType) => void;
}

const CATEGORIES: PackageCategory[] = [
  'All',
  'Hill Stations',
  'Temples & Heritage',
  'Weddings & VIP',
  'Corporate & Family',
];

export function PackagesSection({ onBookPackage }: PackagesSectionProps) {
  const [category, setCategory] = useState<PackageCategory>('All');

  const visiblePackages =
    category === 'All'
      ? CURATED_PACKAGES
      : CURATED_PACKAGES.filter((p) => p.category === category);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="packages"
      className="reveal-section border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-12 sm:py-24 transition-colors duration-250"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="reveal-item flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">
              TOURS · TRIPS · PACKAGES
            </div>
            <h2 className="mt-2 font-editorial text-3xl sm:text-5xl font-semibold text-[var(--text-primary)]">
              Curated <span className="italic text-[var(--gold-bright)]">Holiday</span>{' '}
              Packages
            </h2>
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter Packages by Category"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[var(--gold-bright)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[#D4AF37]/40 hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 6-Card Package Grid with Uniform Card Heights */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visiblePackages.map((pkg) => {
            const defaultSeater: SeaterType = pkg.seaterBadge.includes('17')
              ? '17-Seater Group'
              : '13-Seater Executive';
            return (
              <article
                key={pkg.id}
                onMouseMove={handleMouseMove}
                className="reveal-item gold-spotlight-card h-full flex flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-lg transition-colors hover:border-[#D4AF37]/55"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest">
                    <span className="rounded-full border border-[#14B8A6]/45 bg-[#14B8A6]/20 px-2.5 py-1 text-[var(--teal-accent)]">
                      {pkg.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--gold-bright)]">
                      <Calendar className="h-3 w-3" />
                      {pkg.duration}
                    </span>
                  </div>

                  <h3 className="mt-4 font-editorial text-2xl font-semibold text-[var(--text-primary)] md:min-h-[3.5rem] leading-tight">
                    {pkg.title}
                  </h3>

                  <div className="mt-2 flex items-start gap-2 text-xs text-[var(--text-muted)]">
                    <MapPin className="h-3.5 w-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span>{pkg.route}</span>
                  </div>

                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[var(--text-muted)]">
                    {pkg.highlight}
                  </p>
                </div>

                <div className="mt-auto pt-5">
                  <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-subtle)]">
                      <Users className="h-3.5 w-3.5 text-[#D4AF37]" />
                      {pkg.seaterBadge}
                    </span>

                    <button
                      type="button"
                      onClick={() => onBookPackage(pkg, defaultSeater)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/50 px-4 py-2 text-xs font-bold text-[var(--gold-bright)] hover:bg-[#D4AF37] hover:text-[#070B12] transition-colors whitespace-nowrap"
                    >
                      <span>Book This Trip</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
