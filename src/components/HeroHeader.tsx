import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Clock,
  MapPin,
  Navigation,
  Sparkles,
  Lock,
  Copy,
  Check,
  Compass,
} from 'lucide-react';
import type { EventInfo } from '../types';
import {
  buildMapsFallbackUrl,
  buildWazeFallbackUrl,
  formatEventDate,
} from '../utils/formatters';

interface HeroHeaderProps {
  event: EventInfo;
  tiaLabel: string;
  miguelLabel: string;
  onOpenHostPanel: () => void;
  onCopySuccess?: (message: string) => void;
}

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: 'upcoming' | 'today' | 'past';
}

function computeCountdown(iso: string): CountdownState {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'upcoming' };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    // Consider "today" up to 12 hours after start
    if (diff > -12 * 60 * 60 * 1000) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'today' };
    }
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'past' };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, status: 'upcoming' };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function HeroHeader({
  event,
  tiaLabel,
  miguelLabel,
  onOpenHostPanel,
  onCopySuccess,
}: HeroHeaderProps) {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    computeCountdown(event.dateTimeIso)
  );
  const [copiedAddress, setCopiedAddress] = useState(false);

  useEffect(() => {
    setCountdown(computeCountdown(event.dateTimeIso));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(event.dateTimeIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [event.dateTimeIso]);

  const formattedDate = formatEventDate(event.dateTimeIso);
  const mapsUrl = buildMapsFallbackUrl(event.address, event.googleMapsUrl);
  const wazeUrl = buildWazeFallbackUrl(event.address, event.wazeUrl);

  const handleCopyAddress = async () => {
    const textToCopy = event.reference
      ? `${event.venueName} — ${event.address} (Ref.: ${event.reference})`
      : `${event.venueName} — ${event.address}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedAddress(true);
    onCopySuccess?.('Endereço copiado!');
    window.setTimeout(() => setCopiedAddress(false), 2600);
  };

  return (
    <header className="relative overflow-hidden border-b border-slate-200/70 bg-[#F8F9FA]">
      {/* Editorial background image */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-85"
        style={{ backgroundImage: `url('/images/hero-bg.jpg')` }}
        aria-hidden="true"
      />
      {/* Subtle readability veil blending smoothly into page bg */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/55 via-white/35 to-[#F8F9FA]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-4 pb-10 pt-5 sm:px-6 sm:pb-14 sm:pt-7">
        {/* Minimal top bar */}
        <div className="mb-8 flex items-center justify-between gap-3 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/80 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#4B5563] backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-[#C86D51]" />
            <span className="h-2 w-2 -ml-1 rounded-full bg-[#1E3A5F]" />
            <span className="truncate">
              {tiaLabel} &amp; {miguelLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenHostPanel}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#374151] shadow-xs backdrop-blur-sm transition hover:bg-white hover:text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-slate-300 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 text-[#6B7280]" />
            <span>Anfitriões</span>
          </button>
        </div>

        {/* Center Hero Typography */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#6B7280]">
            <Sparkles className="h-3.5 w-3.5 text-[#C86D51]" />
            Convite Especial
          </p>

          <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-[#1F2937] sm:text-5xl md:text-[3.4rem]">
            {event.title}
          </h1>

          {event.subtitle && (
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#4B5563] sm:text-[1.0625rem]">
              {event.subtitle}
            </p>
          )}
        </div>

        {/* Countdown Timer */}
        <div className="mx-auto mt-8 max-w-md sm:mt-9">
          {countdown.status === 'upcoming' ? (
            <div
              className="grid grid-cols-4 gap-2.5 sm:gap-3.5"
              aria-label="Contagem regressiva para o evento"
            >
              {[
                { label: 'Dias', value: String(countdown.days) },
                { label: 'Horas', value: pad2(countdown.hours) },
                { label: 'Min', value: pad2(countdown.minutes) },
                { label: 'Seg', value: pad2(countdown.seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl border border-white/80 bg-white/85 px-2 py-3 text-center shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-sm sm:py-3.5"
                >
                  <div className="font-display text-2xl font-semibold tabular-nums text-[#1F2937] sm:text-3xl">
                    {unit.value}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/80 bg-white/90 px-5 py-4 text-center shadow-sm backdrop-blur-sm">
              <p className="font-display text-xl font-semibold text-[#1F2937]">
                {countdown.status === 'today'
                  ? 'É hoje! Vamos celebrar!'
                  : 'Obrigado por celebrar conosco!'}
              </p>
            </div>
          )}
        </div>

        {/* Date, Time & Location Card — High-visibility editorial panel */}
        <div className="mx-auto mt-8 max-w-3xl overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-[0_20px_50px_-20px_rgba(15,23,42,0.16)] sm:mt-9">
          {/* Top dual accent strip */}
          <div
            className="h-1.5 w-full"
            style={{
              background: 'linear-gradient(90deg, #C86D51 0%, #C86D51 50%, #1E3A5F 50%, #1E3A5F 100%)',
            }}
            aria-hidden="true"
          />

          <div className="grid divide-y divide-slate-100 md:grid-cols-12 md:divide-x md:divide-y-0">
            {/* Date & Time Column */}
            <div className="flex items-start gap-3.5 p-5 sm:p-6 md:col-span-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FDF2F0] text-[#C86D51] ring-1 ring-[#F2D2C7]">
                <CalendarDays className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C86D51]">
                  Quando
                </p>
                <p className="font-display mt-1 text-lg font-semibold leading-snug text-[#1F2937] sm:text-xl">
                  {formattedDate.weekday}
                </p>
                <p className="text-sm font-semibold text-[#374151]">
                  {formattedDate.dayMonthYear}
                </p>
                {formattedDate.time && (
                  <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F0] px-3 py-1 text-xs font-semibold text-[#8D4029]">
                    <Clock className="h-3.5 w-3.5" />
                    A partir das {formattedDate.time}
                  </span>
                )}
              </div>
            </div>

            {/* Venue & Address Column */}
            <div className="flex items-start gap-3.5 p-5 sm:p-6 md:col-span-7">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1E3A5F] ring-1 ring-[#CBE0FA]">
                <MapPin className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E3A5F]">
                  Onde
                </p>
                <p className="font-display mt-1 text-lg font-semibold leading-snug text-[#1F2937] sm:text-xl">
                  {event.venueName}
                </p>
                <p className="mt-1 text-sm font-medium leading-relaxed text-[#374151] sm:text-[15px]">
                  {event.address}
                </p>
                {event.reference && (
                  <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#CBE0FA] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#163052]">
                    <Compass className="h-3.5 w-3.5 shrink-0" />
                    Ref.: {event.reference}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="border-t border-slate-100 bg-[#F8F9FA] p-3.5 sm:px-6 sm:py-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F2937] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#111827]"
              >
                <MapPin className="h-4 w-4 shrink-0" />
                Google Maps
              </a>
              <a
                href={wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#1F2937] shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
              >
                <Navigation className="h-4 w-4 shrink-0 text-[#1E3A5F]" />
                Ir pelo Waze
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-xs transition cursor-pointer"
                style={{
                  backgroundColor: copiedAddress ? '#ECFDF5' : '#FFFFFF',
                  borderColor: copiedAddress ? '#A7F3D0' : '#E2E8F0',
                  color: copiedAddress ? '#047857' : '#1F2937',
                }}
              >
                {copiedAddress ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0 text-[#6B7280]" />
                    Copiar endereço
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
