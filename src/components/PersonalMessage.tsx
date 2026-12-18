import { Gift, CheckCircle2, Heart } from 'lucide-react';
import type { CelebrantProfile } from '../types';
import { getInitials } from '../utils/formatters';

interface PersonalMessageProps {
  profile: CelebrantProfile;
}

export function PersonalMessage({ profile }: PersonalMessageProps) {
  return (
    <section id="mensagem" className="scroll-mt-32">
      <div className="soft-card overflow-hidden rounded-[20px]">
        <div className="grid sm:grid-cols-12 sm:items-stretch">
          {/* Photo column */}
          <div
            className="relative aspect-[4/3] w-full overflow-hidden sm:col-span-5 sm:aspect-auto sm:min-h-[290px]"
            style={{ backgroundColor: 'var(--accent-soft)' }}
          >
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={`Foto de destaque de ${profile.displayName}`}
                className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-6">
                <div
                  className="flex h-24 w-24 items-center justify-center rounded-full font-display text-3xl font-semibold text-white shadow-md"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {getInitials(profile.displayName)}
                </div>
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent sm:hidden"
              aria-hidden="true"
            />
          </div>

          {/* Message column */}
          <div className="flex flex-col justify-center p-6 sm:col-span-7 sm:p-8 md:p-9">
            <span
              className="accent-transition inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-text)',
              }}
            >
              <Heart className="h-3.5 w-3.5" />
              {profile.roleTag}
            </span>

            <h2 className="font-display mt-3.5 text-2xl font-semibold leading-snug text-[#1F2937] sm:text-3xl">
              {profile.greetingTitle}
            </h2>

            <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563]">
              {profile.message}
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href="#rsvp"
                className="accent-transition inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm sm:flex-initial"
                style={{ backgroundColor: 'var(--accent)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent)';
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirmar Presença
              </a>
              <a
                href="#presentes"
                className="accent-transition inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold sm:flex-initial"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent-text)',
                }}
              >
                <Gift className="h-4 w-4" />
                Ver Presentes
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
