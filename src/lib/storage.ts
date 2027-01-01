export function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** يرجع false لو فشل الحفظ (التخزين ممتلئ أو محظور في المتصفح) */
export function writeLS(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const STORAGE_KEYS = {
  favorites: 'amk:favorites',
  recent: 'amk:recent',
  imported: 'amk:imported',
  progress: 'amk:progress',
  theme: 'amk:theme',
} as const;
