import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { BASE_PROMPTS, PLAYBOOKS } from '../data/library';
import { readLS, STORAGE_KEYS, writeLS } from '../lib/storage';
import type { Prompt } from '../types';

const MAX_RECENT = 8;

/** مفتاح قديم لإعدادات مزود الـ AI — بنمسحه من متصفحات الزوار القدام */
const LEGACY_SETTINGS_KEY = 'amk:settings';

interface AppContextValue {
  prompts: Prompt[];
  basePrompts: Prompt[];
  playbooks: typeof PLAYBOOKS;
  promptMap: Map<string, Prompt>;

  // المفضلة
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;

  // آخر استخدام
  recent: string[];
  addRecent: (id: string) => void;

  // المستورد (طبقة محلية في المتصفح)
  imported: Prompt[];
  addImported: (items: Prompt[]) => void;
  removeImported: (id: string) => void;
  clearImported: () => void;

  // تقدم المسارات
  progress: Record<string, string[]>;
  isStepDone: (playbookId: string, promptId: string) => boolean;
  toggleStep: (playbookId: string, promptId: string) => void;
  resetPlaybook: (playbookId: string) => void;

  // مسح كل البيانات المحلية
  clearLocalData: () => void;

  // الواجهة
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => readLS(STORAGE_KEYS.favorites, []));
  const [recent, setRecent] = useState<string[]>(() => readLS(STORAGE_KEYS.recent, []));
  const [imported, setImported] = useState<Prompt[]>(() => readLS(STORAGE_KEYS.imported, []));
  const [progress, setProgress] = useState<Record<string, string[]>>(() => readLS(STORAGE_KEYS.progress, {}));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  // تنظيف أي مفاتيح/إعدادات قديمة خاصة بتجربة الـ AI داخل المتصفح
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_SETTINGS_KEY);
    } catch {
      /* التخزين محظور — نتجاهل */
    }
  }, []);

  useEffect(() => writeLS(STORAGE_KEYS.favorites, favorites), [favorites]);
  useEffect(() => writeLS(STORAGE_KEYS.recent, recent), [recent]);
  useEffect(() => writeLS(STORAGE_KEYS.imported, imported), [imported]);
  useEffect(() => writeLS(STORAGE_KEYS.progress, progress), [progress]);

  const prompts = useMemo(() => {
    const importedSorted = [...imported].sort((a, b) => a.title.localeCompare(b.title, 'ar'));
    return [...BASE_PROMPTS, ...importedSorted];
  }, [imported]);

  const promptMap = useMemo(() => new Map(prompts.map((p) => [p.id, p])), [prompts]);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }, []);

  const addRecent = useCallback((id: string) => {
    setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, MAX_RECENT));
  }, []);

  const addImported = useCallback((items: Prompt[]) => {
    if (items.length === 0) return;
    setImported((prev) => {
      const map = new Map(prev.map((p) => [p.id, p]));
      for (const item of items) map.set(item.id, { ...item, source: 'imported' });
      return [...map.values()];
    });
  }, []);

  const removeImported = useCallback((id: string) => {
    setImported((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearImported = useCallback(() => setImported([]), []);

  const isStepDone = useCallback(
    (playbookId: string, promptId: string) => (progress[playbookId] ?? []).includes(promptId),
    [progress],
  );

  const toggleStep = useCallback((playbookId: string, promptId: string) => {
    setProgress((prev) => {
      const current = prev[playbookId] ?? [];
      const next = current.includes(promptId)
        ? current.filter((x) => x !== promptId)
        : [...current, promptId];
      return { ...prev, [playbookId]: next };
    });
  }, []);

  const resetPlaybook = useCallback((playbookId: string) => {
    setProgress((prev) => {
      const next = { ...prev };
      delete next[playbookId];
      return next;
    });
  }, []);

  const clearLocalData = useCallback(() => {
    setFavorites([]);
    setRecent([]);
    setImported([]);
    setProgress({});
    try {
      localStorage.removeItem(LEGACY_SETTINGS_KEY);
    } catch {
      /* التخزين محظور — نتجاهل */
    }
  }, []);

  const value: AppContextValue = {
    prompts,
    basePrompts: BASE_PROMPTS,
    playbooks: PLAYBOOKS,
    promptMap,
    favorites,
    isFavorite,
    toggleFavorite,
    recent,
    addRecent,
    imported,
    addImported,
    removeImported,
    clearImported,
    progress,
    isStepDone,
    toggleStep,
    resetPlaybook,
    clearLocalData,
    paletteOpen,
    setPaletteOpen,
    navOpen,
    setNavOpen,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
