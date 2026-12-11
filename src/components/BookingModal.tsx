import { useEffect, useState, type FormEvent } from 'react';
import { ExternalLink, MessageCircle, PhoneCall, X } from 'lucide-react';
import { BRAND, type SeaterType } from '../data/escapesData';

export interface BookingDraft {
  destination: string;
  days: number;
  seater: SeaterType;
}

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  prefill?: BookingDraft;
}

export function BookingModal({ open, onClose, prefill }: BookingModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState(
    prefill?.destination ?? 'Ooty & Coonoor'
  );
  const [travelDate, setTravelDate] = useState('');
  const [days, setDays] = useState<number>(prefill?.days ?? 3);
  const [seater, setSeater] = useState<SeaterType>(
    prefill?.seater ?? '13-Seater Executive'
  );
  const [generatedWaUrl, setGeneratedWaUrl] = useState<string | null>(null);

  useEffect(() => {
    if (prefill) {
      setDestination(prefill.destination);
      setDays(prefill.days);
      setSeater(prefill.seater);
    }
    setGeneratedWaUrl(null);
  }, [prefill, open]);

  if (!open) return null;

  const buildWhatsAppUrl = () => {
    const message = [
      `Hello Luxury Escapes (Namakkal)!`,
      `I would like to book a Force Urbania trip:`,
      `• Name: ${name || 'Guest'}`,
      `• Phone: ${phone || 'Not provided'}`,
      `• Destination / Package: ${destination}`,
      `• Travel Date: ${travelDate || 'Flexible'}`,
      `• Duration: ${days} ${days === 1 ? 'Day' : 'Days'}`,
      `• Coach: ${seater}`,
    ].join('\n');
    return `${BRAND.whatsappBase}?text=${encodeURIComponent(message)}`;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const url = buildWhatsAppUrl();
    setGeneratedWaUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B12]/80 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 sm:p-8 text-[var(--text-primary)] shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--gold)]">
              LUXURY ESCAPES · NAMAKKAL
            </div>
            <h2
              id="booking-modal-title"
              className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-primary)]"
            >
              Book <span className="italic text-[var(--gold-bright)]">Force Urbania</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Booking Modal"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[#D4AF37]/50 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Karthik R"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                required
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Destination / Package
            </label>
            <input
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Travel Date
              </label>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Days
              </label>
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#D4AF37]"
              >
                {[1, 2, 3, 4, 5].map((d) => (
                  <option key={d} value={d}>
                    {d} {d === 1 ? 'Day' : 'Days'}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Seater
              </label>
              <select
                value={seater}
                onChange={(e) => setSeater(e.target.value as SeaterType)}
                className="h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] whitespace-nowrap focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="13-Seater Executive">13-Seater Executive</option>
                <option value="17-Seater Group">17-Seater Group</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="gold-shimmer-btn w-full inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-xl"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">WhatsApp Inquiry</span>
            <span className="hidden sm:inline">Send Inquiry on WhatsApp</span>
          </button>
        </form>

        {generatedWaUrl && (
          <div className="mt-4 rounded-2xl border border-[#14B8A6]/40 bg-[#14B8A6]/10 p-3.5 text-xs text-[var(--text-primary)]">
            <div className="font-semibold text-[#14B8A6]">
              WhatsApp Trip Summary Ready
            </div>
            <a
              href={generatedWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 text-[var(--gold-bright)] underline break-all"
            >
              <span>Open WhatsApp ({BRAND.primaryPhone})</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>
        )}

        {/* Dual-Number 1-Tap Direct Call Buttons */}
        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)]">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-subtle)] mb-2.5">
            1-Tap Direct Dispatch Call (Namakkal)
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${BRAND.primaryPhone}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[var(--bg-page)] py-2.5 text-xs font-bold text-[var(--gold-bright)] hover:bg-[#D4AF37]/15 transition-colors tabular-nums"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>{BRAND.primaryPhone}</span>
            </a>
            <a
              href={`tel:${BRAND.secondaryPhone}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[#14B8A6]/50 transition-colors tabular-nums"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#14B8A6]" />
              <span>{BRAND.secondaryPhone}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
