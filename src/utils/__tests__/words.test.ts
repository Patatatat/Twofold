import { describe, expect, it } from 'vitest';
import { CATEGORIES, CHALLENGE_PROMPTS, PROJECT_TYPES, WORDS } from '../../data/words';
import { SpecificCategoryId } from '../../types/twofold';

describe('Twofold word database', () => {
  it('defines all 10 required creative categories', () => {
    const ids = CATEGORIES.map((c) => c.id);
    expect(ids).toEqual([
      'everything',
      'technology',
      'gaming',
      'ai-ml',
      'nature',
      'science',
      'business',
      'everyday',
      'abstract',
      'fantasy',
    ]);
  });

  it('contains a large, unique vocabulary with no duplicate entries', () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(450);
    const seen = new Set<string>();
    for (const entry of WORDS) {
      const key = entry.word.toLowerCase();
      expect(seen.has(key)).toBe(false);
      seen.add(key);
      expect(['noun', 'verb', 'adjective']).toContain(entry.partOfSpeech);
      expect(entry.categories.length).toBeGreaterThan(0);
    }
  });

  it('provides at least 50 words for every specific category', () => {
    const specificCategories = CATEGORIES.map((c) => c.id).filter(
      (id): id is SpecificCategoryId => id !== 'everything'
    );
    for (const cat of specificCategories) {
      const matches = WORDS.filter((w) => w.categories.includes(cat));
      expect(matches.length, `category "${cat}"`).toBeGreaterThanOrEqual(50);
    }
  });

  it('includes diverse challenge prompts and project types', () => {
    expect(CHALLENGE_PROMPTS.easy.length).toBeGreaterThanOrEqual(8);
    expect(CHALLENGE_PROMPTS.medium.length).toBeGreaterThanOrEqual(8);
    expect(CHALLENGE_PROMPTS.hard.length).toBeGreaterThanOrEqual(8);
    expect(PROJECT_TYPES.length).toBeGreaterThanOrEqual(6);
  });
});
