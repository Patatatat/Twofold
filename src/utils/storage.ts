import { SavedIdea, ThemeMode, WordPair } from '../types/twofold';

export const STORAGE_KEYS = {
  favorites: 'twofold:favorites',
  history: 'twofold:history',
  ideas: 'twofold:ideas',
  theme: 'twofold:theme',
} as const;

export const MAX_HISTORY_ITEMS = 100;

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(key: string, fallback: T): T {
  const storage = getStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy mode errors gracefully
  }
}

function isValidWordPair(item: unknown): item is WordPair {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  const a = candidate.wordA as Record<string, unknown> | undefined;
  const b = candidate.wordB as Record<string, unknown> | undefined;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.category === 'string' &&
    typeof candidate.createdAt === 'string' &&
    Boolean(a && typeof a.word === 'string' && typeof a.partOfSpeech === 'string' && Array.isArray(a.categories)) &&
    Boolean(b && typeof b.word === 'string' && typeof b.partOfSpeech === 'string' && Array.isArray(b.categories))
  );
}

function isValidSavedIdea(item: unknown): item is SavedIdea {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.wordA === 'string' &&
    typeof candidate.wordB === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.brainstorm === 'string' &&
    typeof candidate.difficulty === 'string' &&
    typeof candidate.projectType === 'string' &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  );
}

export function loadFavorites(): WordPair[] {
  const data = readJson<unknown>(STORAGE_KEYS.favorites, []);
  return Array.isArray(data) ? data.filter(isValidWordPair) : [];
}

export function saveFavorites(favorites: WordPair[]): void {
  writeJson(STORAGE_KEYS.favorites, favorites);
}

export function loadHistory(): WordPair[] {
  const data = readJson<unknown>(STORAGE_KEYS.history, []);
  return Array.isArray(data) ? data.filter(isValidWordPair).slice(0, MAX_HISTORY_ITEMS) : [];
}

export function saveHistory(history: WordPair[]): void {
  writeJson(STORAGE_KEYS.history, history.slice(0, MAX_HISTORY_ITEMS));
}

export function loadIdeas(): SavedIdea[] {
  const data = readJson<unknown>(STORAGE_KEYS.ideas, []);
  return Array.isArray(data) ? data.filter(isValidSavedIdea) : [];
}

export function saveIdeas(ideas: SavedIdea[]): void {
  writeJson(STORAGE_KEYS.ideas, ideas);
}

export function loadTheme(): ThemeMode {
  const storage = getStorage();
  if (storage) {
    try {
      const saved = storage.getItem(STORAGE_KEYS.theme);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // ignore
  }
}
