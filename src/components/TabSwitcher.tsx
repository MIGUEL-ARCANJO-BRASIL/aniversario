import type { CelebrantId } from '../types';

interface TabSwitcherProps {
  activeTab: CelebrantId;
  tiaLabel: string;
  miguelLabel: string;
  tiaCount: number;
  miguelCount: number;
  onChange: (tab: CelebrantId) => void;
}

export function TabSwitcher({
  activeTab,
  tiaLabel,
  miguelLabel,
  tiaCount,
  miguelCount,
  onChange,
}: TabSwitcherProps) {
  const tabs: Array<{
    id: CelebrantId;
    label: string;
    subtitle: string;
    count: number;
    dotColor: string;
    activeBg: string;
  }> = [
    {
      id: 'tia',
      label: tiaLabel,
      subtitle: 'Presentes & Confirmação',
      count: tiaCount,
      dotColor: '#C86D51',
      activeBg: '#C86D51',
    },
    {
      id: 'miguel',
      label: miguelLabel,
      subtitle: 'Presentes & Confirmação',
      count: miguelCount,
      dotColor: '#1E3A5F',
      activeBg: '#1E3A5F',
    },
  ];

  return (
    <div className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#F8F9FA]/92 py-3 backdrop-blur-md">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div
          role="tablist"
          aria-label="Escolher aniversariante"
          className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_6px_20px_-10px_rgba(15,23,42,0.08)]"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onChange(tab.id)}
                className="accent-transition group relative flex flex-col items-center justify-center rounded-xl px-3 py-3 text-center sm:flex-row sm:gap-2.5 sm:px-5 sm:py-3.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1"
                style={{
                  backgroundColor: isActive ? tab.activeBg : 'transparent',
                  color: isActive ? '#FFFFFF' : '#374151',
                  boxShadow: isActive
                    ? '0 6px 16px -6px rgba(15, 23, 42, 0.28)'
                    : 'none',
                }}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full transition-colors"
                    style={{
                      backgroundColor: isActive ? 'rgba(255,255,255,0.9)' : tab.dotColor,
                    }}
                  />
                  <span className="font-display text-base font-semibold leading-tight sm:text-lg">
                    {tab.label}
                  </span>
                </span>
                <span
                  className="mt-1 hidden rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums sm:mt-0 sm:inline-block"
                  style={{
                    backgroundColor: isActive
                      ? 'rgba(255,255,255,0.18)'
                      : '#F3F4F6',
                    color: isActive ? '#FFFFFF' : '#6B7280',
                  }}
                >
                  {tab.count} {tab.count === 1 ? 'confirmado' : 'confirmados'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick in-page section anchors */}
        <nav
          aria-label="Atalhos da seção"
          className="mt-2.5 flex items-center justify-center gap-2 sm:gap-3"
        >
          {[
            { href: '#mensagem', label: 'Mensagem' },
            { href: '#presentes', label: 'Presentes & Pix' },
            { href: '#rsvp', label: 'Confirmar Presença' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-1 text-xs font-medium text-[#6B7280] transition hover:bg-white hover:text-[#1F2937]"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
