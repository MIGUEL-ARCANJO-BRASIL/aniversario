import { DEFAULT_APP_DATA } from '../data/defaultData';
import type { AppData, StorageMode } from '../types';

const STORAGE_KEY = 'projeto_aniversario_data_v4';
const FIRESTORE_COLLECTION = 'aniversario';
const FIRESTORE_DOC = 'state';

function isFirebaseConfigured(): boolean {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (val !== undefined) {
        cleaned[key] = stripUndefined(val);
      }
    }
    return cleaned as T;
  }
  return value;
}

export function getStorageMode(): StorageMode {
  return isFirebaseConfigured() ? 'firebase' : 'local';
}

function mergeWithDefaults(partial: Partial<AppData> | null | undefined): AppData {
  if (!partial) return structuredClone(DEFAULT_APP_DATA);

  return {
    event: {
      ...DEFAULT_APP_DATA.event,
      ...(partial.event ?? {}),
    },
    celebrants: {
      tia: {
        ...DEFAULT_APP_DATA.celebrants.tia,
        ...(partial.celebrants?.tia ?? {}),
        pix: {
          ...DEFAULT_APP_DATA.celebrants.tia.pix,
          ...(partial.celebrants?.tia?.pix ?? {}),
        },
        gifts: Array.isArray(partial.celebrants?.tia?.gifts)
          ? partial.celebrants.tia.gifts
          : structuredClone(DEFAULT_APP_DATA.celebrants.tia.gifts),
        rsvps: Array.isArray(partial.celebrants?.tia?.rsvps)
          ? partial.celebrants.tia.rsvps
          : structuredClone(DEFAULT_APP_DATA.celebrants.tia.rsvps),
      },
      miguel: {
        ...DEFAULT_APP_DATA.celebrants.miguel,
        ...(partial.celebrants?.miguel ?? {}),
        pix: {
          ...DEFAULT_APP_DATA.celebrants.miguel.pix,
          ...(partial.celebrants?.miguel?.pix ?? {}),
        },
        gifts: Array.isArray(partial.celebrants?.miguel?.gifts)
          ? partial.celebrants.miguel.gifts
          : structuredClone(DEFAULT_APP_DATA.celebrants.miguel.gifts),
        rsvps: Array.isArray(partial.celebrants?.miguel?.rsvps)
          ? partial.celebrants.miguel.rsvps
          : structuredClone(DEFAULT_APP_DATA.celebrants.miguel.rsvps),
      },
    },
    updatedAt: partial.updatedAt || new Date().toISOString(),
  };
}

export function loadLocalData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_APP_DATA);
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return mergeWithDefaults(parsed);
  } catch {
    return structuredClone(DEFAULT_APP_DATA);
  }
}

export function saveLocalData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Não foi possível salvar no localStorage:', err);
  }
}

export function resetLocalData(): AppData {
  const fresh = {
    ...structuredClone(DEFAULT_APP_DATA),
    updatedAt: new Date().toISOString(),
  };
  saveLocalData(fresh);
  return fresh;
}

type UnsubscribeFn = () => void;

interface FirebaseHandles {
  save: (data: AppData) => Promise<void>;
  subscribe: (onChange: (data: AppData) => void) => UnsubscribeFn;
}

let firebasePromise: Promise<FirebaseHandles | null> | null = null;

async function initFirebase(): Promise<FirebaseHandles | null> {
  if (!isFirebaseConfigured()) return null;
  if (firebasePromise) return firebasePromise;

  firebasePromise = (async () => {
    try {
      const [{ initializeApp, getApps }, { getFirestore, doc, setDoc, onSnapshot, getDoc }] =
        await Promise.all([import('firebase/app'), import('firebase/firestore')]);

      const config = {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
      };

      const app = getApps().length ? getApps()[0] : initializeApp(config);
      const db = getFirestore(app);
      const stateRef = doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC);

      // Seed document once if it does not exist yet
      const snap = await getDoc(stateRef);
      if (!snap.exists()) {
        await setDoc(
          stateRef,
          stripUndefined({
            ...structuredClone(DEFAULT_APP_DATA),
            updatedAt: new Date().toISOString(),
          })
        );
      }

      return {
        save: async (data: AppData) => {
          await setDoc(stateRef, stripUndefined(data));
        },
        subscribe: (onChange: (data: AppData) => void) => {
          return onSnapshot(
            stateRef,
            (docSnap) => {
              if (docSnap.exists()) {
                const merged = mergeWithDefaults(docSnap.data() as Partial<AppData>);
                saveLocalData(merged);
                onChange(merged);
              }
            },
            (err) => {
              console.error('Erro na sincronização em tempo real do Firestore:', err);
            }
          );
        },
      };
    } catch (err) {
      console.error('Falha ao inicializar Firebase Firestore, usando localStorage:', err);
      return null;
    }
  })();

  return firebasePromise;
}

export async function subscribeAppData(
  onData: (data: AppData) => void,
  onModeChange?: (mode: StorageMode) => void
): Promise<UnsubscribeFn> {
  // Always hydrate immediately from localStorage for instant render
  onData(loadLocalData());

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        onData(mergeWithDefaults(JSON.parse(event.newValue) as Partial<AppData>));
      } catch {
        // ignore malformed external event
      }
    }
  };
  window.addEventListener('storage', handleStorage);

  if (isFirebaseConfigured()) {
    const fb = await initFirebase();
    if (fb) {
      onModeChange?.('firebase');
      const unsubFb = fb.subscribe(onData);
      return () => {
        unsubFb();
        window.removeEventListener('storage', handleStorage);
      };
    }
  }

  onModeChange?.('local');
  return () => {
    window.removeEventListener('storage', handleStorage);
  };
}

export async function persistAppData(data: AppData): Promise<void> {
  const stamped: AppData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  saveLocalData(stamped);

  if (isFirebaseConfigured()) {
    const fb = await initFirebase();
    if (fb) {
      await fb.save(stamped);
    }
  }
}
