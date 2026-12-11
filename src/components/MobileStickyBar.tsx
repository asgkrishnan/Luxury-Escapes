import { CalendarCheck, PhoneCall } from 'lucide-react';
import { BRAND } from '../data/escapesData';

interface MobileStickyBarProps {
  onBookClick: () => void;
}

export function MobileStickyBar({ onBookClick }: MobileStickyBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--header-bg)] backdrop-blur-xl px-4 py-3 md:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2.5">
        <a
          href={`tel:${BRAND.primaryPhone}`}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-3 text-xs font-bold text-[var(--text-primary)] tabular-nums"
        >
          <PhoneCall className="h-4 w-4 text-[#14B8A6]" />
          <span>Call {BRAND.primaryPhone}</span>
        </a>
        <button
          type="button"
          onClick={onBookClick}
          className="gold-shimmer-btn flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold uppercase tracking-wider"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book Urbania</span>
        </button>
      </div>
    </div>
  );
}
