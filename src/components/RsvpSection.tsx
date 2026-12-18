import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Users,
  Minus,
  Plus,
  Search,
  MessageSquareHeart,
  UserCheck,
} from 'lucide-react';
import type { CelebrantProfile } from '../types';
import {
  formatShortDateTime,
  getInitials,
  totalHeadcount,
} from '../utils/formatters';

interface RsvpSectionProps {
  profile: CelebrantProfile;
  onConfirmRsvp: (payload: {
    name: string;
    phone?: string;
    companions: number;
    note?: string;
  }) => void;
}

export function RsvpSection({ profile, onConfirmRsvp }: RsvpSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [companions, setCompanions] = useState(0);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [justConfirmedName, setJustConfirmedName] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    if (cleanedName.length < 2) {
      setError('Por favor, informe seu nome completo.');
      return;
    }

    const alreadyExists = profile.rsvps.some(
      (entry) => entry.name.trim().toLowerCase() === cleanedName.toLowerCase()
    );
    if (alreadyExists) {
      setError(
        `Já encontramos uma confirmação em nome de "${cleanedName}". Se precisar alterar, avise o anfitrião!`
      );
      return;
    }

    setError('');
    onConfirmRsvp({
      name: cleanedName,
      phone: phone.trim() || undefined,
      companions,
      note: note.trim() || undefined,
    });

    setJustConfirmedName(cleanedName);
    setName('');
    setPhone('');
    setCompanions(0);
    setNote('');

    window.setTimeout(() => setJustConfirmedName(null), 6000);
  };

  const headcount = totalHeadcount(profile.rsvps);
  const filteredRsvps = profile.rsvps
    .slice()
    .sort((a, b) => b.confirmedAt.localeCompare(a.confirmedAt))
    .filter((entry) =>
      entry.name.toLowerCase().includes(search.trim().toLowerCase())
    );

  return (
    <section id="rsvp" className="scroll-mt-32 space-y-6">
      <div>
        <p
          className="text-xs font-semibold uppercase tracking-[0.18em]"
          style={{ color: 'var(--accent)' }}
        >
          Nos vemos lá?
        </p>
        <h2 className="font-display mt-1 text-2xl font-semibold text-[#1F2937] sm:text-3xl">
          Confirmação de Presença
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Confirme sua presença na lista de{' '}
          <strong className="font-semibold text-[#374151]">
            {profile.displayName}
          </strong>
          .
        </p>
      </div>

      {/* RSVP Form Card */}
      <div className="soft-card rounded-[20px] p-5 sm:p-7">
        {justConfirmedName && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="text-sm">
              <p className="font-semibold">
                Presença confirmada, {justConfirmedName}!
              </p>
              <p className="mt-0.5 text-emerald-800/90">
                Seu nome já aparece na lista abaixo. Mal podemos esperar para celebrar juntos!
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="rsvp-name"
                className="mb-1.5 block text-sm font-medium text-[#374151]"
              >
                Nome completo <span className="text-red-500">*</span>
              </label>
              <input
                id="rsvp-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Ex: Maria Clara Oliveira"
                autoComplete="name"
                className="accent-focus w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-4 py-3 text-sm text-[#1F2937] placeholder:text-[#9CA3AF]"
              />
            </div>

            <div>
              <label
                htmlFor="rsvp-phone"
                className="mb-1.5 block text-sm font-medium text-[#374151]"
              >
                WhatsApp / Telefone{' '}
                <span className="font-normal text-[#9CA3AF]">(opcional)</span>
              </label>
              <input
                id="rsvp-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                autoComplete="tel"
                className="accent-focus w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-4 py-3 text-sm text-[#1F2937] placeholder:text-[#9CA3AF]"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-[#374151]">
                Acompanhantes extras
              </span>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8F9FA] px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setCompanions((c) => Math.max(0, c - 1))}
                  disabled={companions === 0}
                  aria-label="Diminuir acompanhantes"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#374151] shadow-xs transition hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <div className="text-center">
                  <span className="text-base font-semibold tabular-nums text-[#1F2937]">
                    {companions}
                  </span>
                  <span className="ml-1.5 text-xs text-[#6B7280]">
                    {companions === 0
                      ? '(só eu)'
                      : companions === 1
                        ? 'acompanhante'
                        : 'acompanhantes'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCompanions((c) => Math.min(10, c + 1))}
                  aria-label="Aumentar acompanhantes"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#374151] shadow-xs transition hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="rsvp-note"
                className="mb-1.5 block text-sm font-medium text-[#374151]"
              >
                Recadinho rápido{' '}
                <span className="font-normal text-[#9CA3AF]">(opcional)</span>
              </label>
              <textarea
                id="rsvp-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Deixe uma mensagem para o aniversariante..."
                className="accent-focus w-full resize-none rounded-xl border border-slate-200 bg-[#F8F9FA] px-4 py-2.5 text-sm text-[#1F2937] placeholder:text-[#9CA3AF]"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="accent-transition inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-white shadow-sm cursor-pointer sm:w-auto sm:min-w-[240px]"
            style={{ backgroundColor: 'var(--accent)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent)';
            }}
          >
            <UserCheck className="h-4 w-4" />
            Confirmar Presença
          </button>
        </form>
      </div>

      {/* Confirmed Guest List */}
      <div className="soft-card rounded-[20px] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#1F2937]">
                Lista de Confirmados
              </h3>
              <p className="text-xs text-[#6B7280]">
                {profile.rsvps.length}{' '}
                {profile.rsvps.length === 1 ? 'confirmação' : 'confirmações'} •{' '}
                <strong className="text-[#374151]">
                  {headcount} {headcount === 1 ? 'pessoa' : 'pessoas'} no total
                </strong>
              </p>
            </div>
          </div>

          {profile.rsvps.length > 3 && (
            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar nome..."
                className="accent-focus w-full rounded-xl border border-slate-200 bg-[#F8F9FA] py-2 pl-9 pr-3 text-xs text-[#1F2937] placeholder:text-[#9CA3AF]"
              />
            </div>
          )}
        </div>

        <div className="mt-4">
          {profile.rsvps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8F9FA] py-8 text-center">
              <p className="text-sm font-medium text-[#4B5563]">
                Seja o primeiro a confirmar presença!
              </p>
            </div>
          ) : filteredRsvps.length === 0 ? (
            <p className="py-5 text-center text-sm text-[#6B7280]">
              Nenhum nome encontrado para &ldquo;{search}&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredRsvps.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-text)',
                      }}
                    >
                      {getInitials(entry.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1F2937]">
                        {entry.name}
                      </p>
                      {entry.note && (
                        <p className="mt-0.5 flex items-start gap-1 text-xs leading-relaxed text-[#6B7280]">
                          <MessageSquareHeart className="mt-0.5 h-3 w-3 shrink-0" />
                          <span>{entry.note}</span>
                        </p>
                      )}
                      <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                        Confirmado em {formatShortDateTime(entry.confirmedAt)}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full border border-slate-200 bg-[#F8F9FA] px-2.5 py-1 text-[11px] font-medium text-[#4B5563] tabular-nums">
                    {entry.companions > 0
                      ? `+${entry.companions} acomp.`
                      : '1 pessoa'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
