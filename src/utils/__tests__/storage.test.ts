import { beforeEach, describe, expect, it } from 'vitest';
import { SavedIdea, WordPair } from '../../types/twofold';
import {
  loadFavorites,
  loadHistory,
  loadIdeas,
  loadTheme,
  MAX_HISTORY_ITEMS,
  saveFavorites,
  saveHistory,
  saveIdeas,
  saveTheme,
  STORAGE_KEYS,
} from '../storage';

const samplePair = (id: string): WordPair => ({
  id,
  wordA: { word: 'Moon', partOfSpeech: 'noun', categories: ['nature'] },
  wordB: { word: 'Database', partOfSpeech: 'noun', categories: ['technology'] },
  category: 'everything',
  createdAt: new Date().toISOString(),
});

const sampleIdea: SavedIdea = {
  id: 'idea-1',
  wordA: 'Clock',
  wordB: 'Garden',
  category: 'everything',
  title: 'ChronoGarden',
  description: 'A calm time-management app represented as a growing garden.',
  brainstorm: 'Focus sessions water different plants.',
  difficulty: 'medium',
  projectType: 'web-app',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('Twofold storage helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists and reloads favorites, ideas, and theme', () => {
    const favs = [samplePair('fav-1')];
    saveFavorites(favs);
    expect(loadFavorites()).toHaveLength(1);
    expect(loadFavorites()[0].id).toBe('fav-1');

    saveIdeas([sampleIdea]);
    expect(loadIdeas()).toHaveLength(1);
    expect(loadIdeas()[0].title).toBe('ChronoGarden');

    saveTheme('dark');
    expect(loadTheme()).toBe('dark');
  });

  it('caps history at MAX_HISTORY_ITEMS', () => {
    const many = Array.from({ length: MAX_HISTORY_ITEMS + 25 }, (_, i) => samplePair(`h-${i}`));
    saveHistory(many);
    const loaded = loadHistory();
    expect(loaded).toHaveLength(MAX_HISTORY_ITEMS);
    expect(loaded[0].id).toBe('h-0');
  });

  it('recovers gracefully from corrupt JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, '{bad json');
    window.localStorage.setItem(STORAGE_KEYS.ideas, 'not-an-array');
    window.localStorage.setItem(STORAGE_KEYS.history, '[{"broken": true}]');

    expect(loadFavorites()).toEqual([]);
    expect(loadIdeas()).toEqual([]);
    expect(loadHistory()).toEqual([]);
  });
});
