import { useCallback, useEffect, useRef, useState } from 'react';
import { SplashPreloader } from './components/SplashPreloader';
import { Navbar, type ThemeMode } from './components/Navbar';
import { HeroWindowSection } from './components/HeroWindowSection';
import { UrbaniaCabinExplorer } from './components/UrbaniaCabinExplorer';
import {
  TripRouteBuilder,
  type TripQuotePrefill,
} from './components/TripRouteBuilder';
import { PackagesSection } from './components/PackagesSection';
import { BookingModal, type BookingDraft } from './components/BookingModal';
import { MobileStickyBar } from './components/MobileStickyBar';
import { Footer } from './components/Footer';
import type { SeaterType, TravelPackage } from './data/escapesData';

const THEME_STORAGE_KEY = 'luxury_escapes_theme_v2';

export function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingDraft | undefined>(
    undefined
  );
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!mainRef.current) return;

    const items = Array.from(mainRef.current.querySelectorAll<HTMLElement>('.reveal-item'));
    if (items.length === 0) return;

    if (prefersReduced) {
      items.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      el.style.transition =
        'opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
      if (rect.top < window.innerHeight * 0.92) {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      } else {
        el.style.opacity = '0';
        el.style.transform = 'translateY(26px)';
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            observer.unobserve(el);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleSplashComplete = useCallback(() => {
    setSplashDone(true);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const openBlankBooking = () => {
    setBookingPrefill(undefined);
    setBookingOpen(true);
  };

  const handleReserveCabin = (seater: SeaterType) => {
    setBookingPrefill({
      destination: 'Ooty & Coonoor',
      days: 3,
      seater,
    });
    setBookingOpen(true);
  };

  const handleTripQuote = (prefill: TripQuotePrefill) => {
    setBookingPrefill(prefill);
    setBookingOpen(true);
  };

  const handleBookPackage = (pkg: TravelPackage, seater: SeaterType) => {
    const parsedDays = parseInt(pkg.duration, 10);
    setBookingPrefill({
      destination: pkg.title,
      days: Number.isFinite(parsedDays) && parsedDays >= 1 ? Math.min(5, parsedDays) : 3,
      seater,
    });
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-250">
      {!splashDone && <SplashPreloader onComplete={handleSplashComplete} />}

      <Navbar
        onBookClick={openBlankBooking}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main ref={mainRef}>
        <HeroWindowSection onOpenBooking={openBlankBooking} />
        <UrbaniaCabinExplorer onReserveCabin={handleReserveCabin} />
        <TripRouteBuilder onRequestQuote={handleTripQuote} />
        <PackagesSection onBookPackage={handleBookPackage} />
      </main>

      <Footer onBookClick={openBlankBooking} />
      <MobileStickyBar onBookClick={openBlankBooking} />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        prefill={bookingPrefill}
      />
    </div>
  );
}
