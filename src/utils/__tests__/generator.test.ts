import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../data/words';
import {
  canonicalPairKey,
  generateChallenge,
  generateWordPair,
  getWordsForCategory,
  isWordInCategory,
} from '../generator';

describe('Twofold generator utilities', () => {
  it('computes symmetric canonical pair keys', () => {
    expect(canonicalPairKey('Moon', 'Database')).toBe(canonicalPairKey('database', 'moon'));
    expect(canonicalPairKey('Clock', 'Garden')).toBe('clock::garden');
  });

  it('filters vocabulary accurately per category', () => {
    for (const cat of CATEGORIES) {
      const pool = getWordsForCategory(cat.id);
      expect(pool.length).toBeGreaterThan(10);
      if (cat.id !== 'everything') {
        expect(pool.every((w) => w.categories.includes(cat.id))).toBe(true);
      }
    }
  });

  it('never repeats the same two words or recently generated pairs', () => {
    const recent = new Set<string>();
    for (let i = 0; i < 100; i += 1) {
      const pair = generateWordPair({ category: 'everything', recentKeys: recent });
      expect(pair.wordA.word.toLowerCase()).not.toBe(pair.wordB.word.toLowerCase());
      const key = canonicalPairKey(pair.wordA.word, pair.wordB.word);
      expect(recent.has(key)).toBe(false);
      recent.add(key);
    }
  });

  it('respects category filtering and locked words', () => {
    const techWords = getWordsForCategory('technology');
    const locked = techWords[0];
    const recent = new Set<string>();

    for (let i = 0; i < 10; i += 1) {
      const pair = generateWordPair({
        category: 'technology',
        recentKeys: recent,
        lockedA: locked,
      });
      expect(pair.wordA.word).toBe(locked.word);
      expect(isWordInCategory(pair.wordB, 'technology')).toBe(true);
      expect(pair.wordB.word.toLowerCase()).not.toBe(locked.word.toLowerCase());
      recent.add(canonicalPairKey(pair.wordA.word, pair.wordB.word));
    }
  });

  it('generates challenges with expected difficulty timer defaults and avoids prompt repeats', () => {
    const easy = generateChallenge({ category: 'gaming', difficulty: 'easy', recentKeys: new Set() });
    expect(easy.defaultTimerSec).toBe(300);
    expect(isWordInCategory(easy.wordA, 'gaming')).toBe(true);
    expect(isWordInCategory(easy.wordB, 'gaming')).toBe(true);

    const nextEasy = generateChallenge({
      category: 'gaming',
      difficulty: 'easy',
      recentKeys: new Set([canonicalPairKey(easy.wordA.word, easy.wordB.word)]),
      previousPrompt: easy.prompt,
    });
    expect(nextEasy.prompt).not.toBe(easy.prompt);

    const hard = generateChallenge({ category: 'nature', difficulty: 'hard', recentKeys: new Set() });
    expect(hard.defaultTimerSec).toBe(90);
  });
});
