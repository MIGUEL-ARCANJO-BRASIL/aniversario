import { useState } from 'react';
import {
  Gift,
  Copy,
  Check,
  ExternalLink,
  QrCode,
  Sparkles,
} from 'lucide-react';
import type { CelebrantProfile } from '../types';
import { ensureHttpUrl } from '../utils/formatters';

interface GiftSectionProps {
  profile: CelebrantProfile;
  onCopySuccess: (message: string) => void;
}

export function GiftSection({
  profile,
  onCopySuccess,
}: GiftSectionProps) {
  const [copiedPix, setCopiedPix] = useState(false);

  const handleCopyPix = async () => {
    const key = profile.pix.key.trim();
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = key;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedPix(true);
    onCopySuccess('Chave Pix copiada!');
    window.setTimeout(() => setCopiedPix(false), 2600);
  };

  return (
    <section id="presentes" className="scroll-mt-32 space-y-6">
      {/* Section Header */}
      <div>
        <p
          className="text-xs font-semibold uppercase tracking-[0.18em]"
          style={{ color: 'var(--accent)' }}
        >
          Sugestões de Presentes
        </p>
        <h2 className="font-display mt-1 text-2xl font-semibold text-[#1F2937] sm:text-3xl">
          Lista de Presentes
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Apenas algumas ideias para inspirar — fique totalmente à vontade para escolher o que quiser!
        </p>
      </div>

      {/* Pix Contribution Card */}
      <div
        className="accent-transition soft-card overflow-hidden rounded-[20px] border p-5 sm:p-6"
        style={{
          borderColor: 'var(--accent-border)',
          background:
            'linear-gradient(135deg, #FFFFFF 0%, var(--accent-soft) 100%)',
        }}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div
              className="accent-transition flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <QrCode className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-semibold text-[#1F2937]">
                  Presente via Pix
                </h3>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.8)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  Opção prática
                </span>
              </div>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#4B5563]">
                {profile.pix.message ||
                  'Se preferir contribuir com qualquer valor via Pix, basta copiar a chave abaixo.'}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B7280]">
                <span>
                  <strong className="text-[#374151]">Titular:</strong>{' '}
                  {profile.pix.holderName}
                </span>
                {profile.pix.bank && (
                  <span>
                    <strong className="text-[#374151]">Banco:</strong>{' '}
                    {profile.pix.bank}
                  </span>
                )}
                {profile.pix.keyType && (
                  <span>
                    <strong className="text-[#374151]">Tipo:</strong>{' '}
                    {profile.pix.keyType}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[260px]">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5">
              <code className="flex-1 truncate text-xs font-medium text-[#1F2937] sm:text-[13px]">
                {profile.pix.key}
              </code>
            </div>
            <button
              type="button"
              onClick={handleCopyPix}
              className="accent-transition inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm cursor-pointer"
              style={{
                backgroundColor: copiedPix ? '#059669' : 'var(--accent)',
              }}
            >
              {copiedPix ? (
                <>
                  <Check className="h-4 w-4" />
                  Chave Pix Copiada!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copiar Chave Pix
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Gift Suggestions Grid */}
      {profile.gifts.length === 0 ? (
        <div className="soft-card rounded-[20px] p-8 text-center">
          <Gift className="mx-auto h-9 w-9 text-[#9CA3AF]" />
          <p className="mt-2.5 text-sm font-medium text-[#374151]">
            Ainda não há sugestões cadastradas nesta lista.
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            Sua presença já é o maior presente — ou utilize a opção Pix acima!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {profile.gifts.map((gift) => (
            <article
              key={gift.id}
              className="soft-card soft-card-hover flex h-full flex-col overflow-hidden rounded-[18px]"
            >
              {/* Image or clean tinted icon header */}
              <div
                className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden"
                style={{ backgroundColor: 'var(--accent-soft)' }}
              >
                {gift.imageUrl ? (
                  <img
                    src={gift.imageUrl}
                    alt={gift.name}
                    className="h-full w-full object-cover transition duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/85 shadow-sm"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Gift className="h-7 w-7" />
                  </div>
                )}

                {gift.priceRange && (
                  <div className="absolute right-3 top-3">
                    <span className="inline-flex items-center rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-[#1F2937] shadow-xs backdrop-blur-xs">
                      {gift.priceRange}
                    </span>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h3 className="text-base font-semibold leading-snug text-[#1F2937]">
                  {gift.name}
                </h3>
                {gift.description && (
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#6B7280]">
                    {gift.description}
                  </p>
                )}

                {gift.storeUrl && (
                  <div className="mt-4 pt-1">
                    <a
                      href={ensureHttpUrl(gift.storeUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="accent-transition inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent-border)',
                        color: 'var(--accent-text)',
                      }}
                    >
                      <ExternalLink className="h-4 w-4" />
                      Ver sugestão em loja
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
