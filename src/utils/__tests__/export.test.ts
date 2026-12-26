import { describe, expect, it } from 'vitest';
import { SavedIdea, WordPair } from '../../types/twofold';
import { buildExportJson, buildExportTxt, formatDuration, formatPairText } from '../export';

const idea: SavedIdea = {
  id: 'i-1',
  wordA: 'Mirror',
  wordB: 'Machine',
  category: 'ai-ml',
  title: 'HabitMirror',
  description: 'Analyzes and reflects your daily creative rhythms.',
  brainstorm: 'Keep everything strictly local-first.',
  difficulty: 'hard',
  projectType: 'ai-tool',
  createdAt: '2026-12-25T12:00:00.000Z',
  updatedAt: '2026-12-25T12:00:00.000Z',
  isChallenge: true,
  challengePrompt: 'Pitch a category-defining product in under 40 words.',
  timeSpentSec: 75,
};

const favorite: WordPair = {
  id: 'f-1',
  wordA: { word: 'Forest', partOfSpeech: 'noun', categories: ['nature'] },
  wordB: { word: 'Memory', partOfSpeech: 'noun', categories: ['abstract'] },
  category: 'everything',
  createdAt: '2026-12-25T12:00:00.000Z',
};

describe('Twofold export helpers', () => {
  it('formats pair text and durations cleanly', () => {
    expect(formatPairText('Moon', 'Database')).toBe('Moon + Database');
    expect(formatDuration(90)).toBe('01:30');
    expect(formatDuration(0)).toBe('00:00');
  });

  it('builds valid JSON export with metadata, ideas, and favorites', () => {
    const raw = buildExportJson({ ideas: [idea], favorites: [favorite] });
    const parsed = JSON.parse(raw) as {
      app: string;
      counts: { ideas: number; favorites: number };
      ideas: SavedIdea[];
      favorites: WordPair[];
    };
    expect(parsed.app).toBe('Twofold');
    expect(parsed.counts).toEqual({ ideas: 1, favorites: 1 });
    expect(parsed.ideas[0].title).toBe('HabitMirror');
    expect(parsed.favorites[0].wordA.word).toBe('Forest');
  });

  it('builds human-readable TXT export with challenge details and favorites', () => {
    const txt = buildExportTxt({ ideas: [idea], favorites: [favorite] });
    expect(txt).toContain('TWOFOLD');
    expect(txt).toContain('HabitMirror');
    expect(txt).toContain('Mirror + Machine');
    expect(txt).toContain('Completed Challenge (01:15)');
    expect(txt).toContain('Forest + Memory');
  });
});
