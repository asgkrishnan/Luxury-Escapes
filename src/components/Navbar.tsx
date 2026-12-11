import { useEffect, useState } from 'react';
import { Menu, Moon, PhoneCall, Sparkles, Sun, X } from 'lucide-react';
import { BRAND } from '../data/escapesData';

export type ThemeMode = 'dark' | 'light';

interface NavbarProps {
  onBookClick: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const NAV_LINKS = [
  { id: 'window', label: 'Window' },
  { id: 'cabin', label: 'Cabin' },
  { id: 'trip-builder', label: 'Trip Builder' },
  { id: 'packages', label: 'Packages' },
] as const;

export function Navbar({ onBookClick, theme, onToggleTheme }: NavbarProps) {
  const [scrollPct, setScrollPct] = useState(0);
  const [activeId, setActiveId] = useState<string>('window');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--header-bg)] backdrop-blur-xl transition-colors duration-250">
      {/* 2px Champagne Gold Scroll-Progress Bar */}
      <div className="h-[2px] w-full bg-[var(--border-subtle)]">
        <div
          className="h-full bg-gradient-to-r from-[#D4AF37] via-[#F3D578] to-[#14B8A6] transition-[width] duration-150"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-6 lg:px-8 py-2.5 sm:py-3">
        <a href="#window" className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
          <div className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[var(--gold-bright)] shrink-0">
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
          <div className="min-w-0">
            <div className="font-editorial text-sm sm:text-xl font-semibold tracking-wide text-[var(--text-primary)] leading-none whitespace-nowrap">
              LUXURY <span className="italic text-[var(--gold-bright)]">Escapes</span>
            </div>
            <div className="text-[8px] sm:text-[10px] uppercase tracking-[0.11em] sm:tracking-[0.2em] text-[var(--text-subtle)] mt-0.5 whitespace-nowrap">
              Force Urbania · Namakkal
            </div>
          </div>
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1"
        >
          {NAV_LINKS.map((link) => {
            const active = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                  active
                    ? 'bg-[#D4AF37]/20 text-[var(--gold-bright)] border border-[#D4AF37]/45'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Daylight Ivory Mode' : 'Dark Lounge Mode'}
            className="inline-flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--gold-bright)] hover:border-[#D4AF37]/60 transition-colors shrink-0"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
          </button>

          <a
            href={`tel:${BRAND.primaryPhone}`}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#D4AF37]/50 transition-colors tabular-nums"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[#14B8A6]" />
            <span>{BRAND.primaryPhone}</span>
          </a>

          <button
            type="button"
            onClick={onBookClick}
            className="gold-shimmer-btn rounded-full px-2 sm:px-5 py-1.5 sm:py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-lg transition-transform hover:scale-[1.02] whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">Book Urbania</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Navigation Menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] shrink-0"
          >
            {mobileMenuOpen ? <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Menu className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Hamburger Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 space-y-1.5">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => {
              const active = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[var(--gold-bright)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
