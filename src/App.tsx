import { useCallback, useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import type {
  AppData,
  CelebrantId,
  CelebrantProfile,
  EventInfo,
  StorageMode,
  ToastMessage,
} from './types';
import { DEFAULT_APP_DATA } from './data/defaultData';
import {
  getStorageMode,
  persistAppData,
  resetLocalData,
  subscribeAppData,
} from './services/storage';
import { generateId } from './utils/formatters';
import { HeroHeader } from './components/HeroHeader';
import { TabSwitcher } from './components/TabSwitcher';
import { PersonalMessage } from './components/PersonalMessage';
import { GiftSection } from './components/GiftSection';
import { RsvpSection } from './components/RsvpSection';
import { HostPanel } from './components/HostPanel';
import { Toast } from './components/Toast';

export function App() {
  const [data, setData] = useState<AppData>(() => structuredClone(DEFAULT_APP_DATA));
  const [activeTab, setActiveTab] = useState<CelebrantId>('tia');
  const [storageMode, setStorageMode] = useState<StorageMode>(() => getStorageMode());
  const [isHostOpen, setIsHostOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    []
  );

  // Subscribe to storage (localStorage immediately, Firebase Firestore if configured)
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    subscribeAppData(
      (incoming) => {
        if (!cancelled) setData(incoming);
      },
      (mode) => {
        if (!cancelled) setStorageMode(mode);
      }
    ).then((unsub) => {
      if (cancelled) {
        unsub();
      } else {
        cleanup = unsub;
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  // Update dynamic CSS theme variables on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTab);
  }, [activeTab]);

  // Allow deep-linking via URL hash (#tia or #miguel)
  useEffect(() => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (hash === 'miguel' || hash === 'tia') {
      setActiveTab(hash);
    }
  }, []);

  const commitData = useCallback(
    (updater: (prev: AppData) => AppData) => {
      setData((prev) => {
        const next = updater(prev);
        persistAppData(next).catch((err) => {
          console.error('Erro ao salvar dados:', err);
          showToast('Não foi possível salvar as alterações online.', 'error');
        });
        return next;
      });
    },
    [showToast]
  );

  const handleUpdateProfile = useCallback(
    (id: CelebrantId, updater: (prev: CelebrantProfile) => CelebrantProfile) => {
      commitData((prev) => ({
        ...prev,
        celebrants: {
          ...prev.celebrants,
          [id]: updater(prev.celebrants[id]),
        },
      }));
    },
    [commitData]
  );

  const handleUpdateEvent = useCallback(
    (nextEvent: EventInfo) => {
      commitData((prev) => ({
        ...prev,
        event: nextEvent,
      }));
    },
    [commitData]
  );

  const handleConfirmRsvp = useCallback(
    (payload: { name: string; phone?: string; companions: number; note?: string }) => {
      handleUpdateProfile(activeTab, (prev) => ({
        ...prev,
        rsvps: [
          {
            id: generateId('rsvp'),
            name: payload.name,
            phone: payload.phone,
            companions: payload.companions,
            note: payload.note,
            confirmedAt: new Date().toISOString(),
          },
          ...prev.rsvps,
        ],
      }));
      showToast(`Presença confirmada para ${data.celebrants[activeTab].displayName}!`);
    },
    [activeTab, data.celebrants, handleUpdateProfile, showToast]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetLocalData();
    setData(fresh);
    persistAppData(fresh).catch(() => {});
    showToast('Dados iniciais restaurados.', 'info');
  }, [showToast]);

  const activeProfile = data.celebrants[activeTab];

  return (
    <div
      className="min-h-screen bg-[#F8F9FA] text-[#1F2937]"
      data-theme={activeTab}
    >
      <HeroHeader
        event={data.event}
        tiaLabel={data.celebrants.tia.tabLabel}
        miguelLabel={data.celebrants.miguel.tabLabel}
        onOpenHostPanel={() => setIsHostOpen(true)}
        onCopySuccess={(msg) => showToast(msg, 'success')}
      />

      <TabSwitcher
        activeTab={activeTab}
        tiaLabel={data.celebrants.tia.tabLabel}
        miguelLabel={data.celebrants.miguel.tabLabel}
        tiaCount={data.celebrants.tia.rsvps.length}
        miguelCount={data.celebrants.miguel.rsvps.length}
        onChange={setActiveTab}
      />

      <main className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-10">
        <div key={activeTab} className="animate-tab-enter space-y-12 sm:space-y-14">
          <PersonalMessage profile={activeProfile} />

          <GiftSection
            profile={activeProfile}
            onCopySuccess={(msg) => showToast(msg, 'success')}
          />

          <RsvpSection
            profile={activeProfile}
            onConfirmRsvp={handleConfirmRsvp}
          />
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70 py-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="font-display text-base font-semibold text-[#1F2937]">
              {data.celebrants.tia.tabLabel} &amp; {data.celebrants.miguel.tabLabel}
            </p>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Feito com carinho para celebrarmos juntos esse dia especial.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsHostOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#4B5563] transition hover:border-slate-300 hover:text-[#1F2937] cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            Área dos Anfitriões
          </button>
        </div>
      </footer>

      <HostPanel
        isOpen={isHostOpen}
        data={data}
        storageMode={storageMode}
        initialHost={activeTab}
        onClose={() => setIsHostOpen(false)}
        onUpdateEvent={handleUpdateEvent}
        onUpdateProfile={handleUpdateProfile}
        onResetDemo={handleResetDemo}
        onNotify={showToast}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default App;
