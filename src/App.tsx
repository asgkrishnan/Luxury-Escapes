import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

gsap.registerPlugin(ScrollTrigger);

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
    if (prefersReduced || !mainRef.current) return;

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('.reveal-section');
      sections.forEach((sec) => {
        const items = sec.querySelectorAll<HTMLElement>('.reveal-item');
        if (items.length === 0) return;

        gsap.fromTo(
          items,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sec,
              start: 'top 88%',
              end: 'bottom top',
              toggleActions: 'play reset play reset',
            },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (splashDone) {
      ScrollTrigger.refresh();
    }
  }, [splashDone]);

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
