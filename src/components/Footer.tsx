import { MapPin, PhoneCall, Sparkles } from 'lucide-react';
import { BRAND } from '../data/escapesData';

interface FooterProps {
  onBookClick: () => void;
}

export function Footer({ onBookClick }: FooterProps) {
  return (
    <footer className="bg-[var(--bg-page)] pt-14 pb-24 md:pb-12 transition-colors duration-250">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 pb-10 border-b border-[var(--border-subtle)]">
          <div className="md:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2 text-[var(--gold-bright)]">
              <Sparkles className="h-4 w-4 text-[#D4AF37]" />
              <span className="font-editorial text-2xl font-semibold text-[var(--text-primary)]">
                LUXURY <span className="italic text-[var(--gold-bright)]">Escapes</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-sm leading-relaxed">
              {BRAND.headline}. Premium {BRAND.fleetLabel} rentals &amp; curated
              holiday packages departing daily from {BRAND.location}.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-[var(--text-subtle)]">
              <MapPin className="h-3.5 w-3.5 text-[#14B8A6]" />
              <span>{BRAND.location}</span>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold)]">
              24/7 Booking Desk
            </div>
            <div className="flex flex-col gap-2">
              <a
                href={`tel:${BRAND.primaryPhone}`}
                className="inline-flex items-center gap-2 text-sm font-bold text-[var(--gold-bright)] hover:underline tabular-nums"
              >
                <PhoneCall className="h-4 w-4 text-[#D4AF37]" />
                <span>Primary: {BRAND.primaryPhone}</span>
              </a>
              <a
                href={`tel:${BRAND.secondaryPhone}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] hover:text-[#14B8A6] tabular-nums"
              >
                <PhoneCall className="h-4 w-4 text-[#14B8A6]" />
                <span>Secondary: {BRAND.secondaryPhone}</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-4">
            <button
              type="button"
              onClick={onBookClick}
              className="gold-shimmer-btn rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              Plan Your Escape
            </button>
            <div className="flex flex-wrap gap-4 text-xs text-[var(--text-subtle)]">
              <a href="#window" className="hover:text-[var(--gold-bright)]">
                Window
              </a>
              <a href="#cabin" className="hover:text-[var(--gold-bright)]">
                Cabin
              </a>
              <a href="#trip-builder" className="hover:text-[var(--gold-bright)]">
                Trip Builder
              </a>
              <a href="#packages" className="hover:text-[var(--gold-bright)]">
                Packages
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[var(--text-subtle)]">
          <span>
            © {new Date().getFullYear()} {BRAND.name} · {BRAND.location}
          </span>
          <span>Force Urbania 13-Seater Executive &amp; 17-Seater Group</span>
        </div>
      </div>
    </footer>
  );
}
