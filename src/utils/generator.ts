import { CategoryId, ChallengeBrief, Difficulty, WordEntry, WordPair } from '../types/twofold';
import { CHALLENGE_DIFFICULTY_DEFAULTS, CHALLENGE_PROMPTS, WORDS } from '../data/words';
import { createId } from './storage';

export function canonicalPairKey(wordA: string, wordB: string): string {
  const pair = [wordA.trim().toLowerCase(), wordB.trim().toLowerCase()].sort();
  return `${pair[0]}::${pair[1]}`;
}

export function getWordsForCategory(category: CategoryId): WordEntry[] {
  if (category === 'everything') {
    return WORDS;
  }
  return WORDS.filter((entry) => entry.categories.includes(category));
}

export function isWordInCategory(entry: WordEntry, category: CategoryId): boolean {
  if (category === 'everything') {
    return true;
  }
  return entry.categories.includes(category);
}

function randomIndex(length: number, rng: () => number): number {
  return Math.floor(rng() * length);
}

export interface GeneratePairOptions {
  category: CategoryId;
  recentKeys: Set<string>;
  lockedA?: WordEntry | null;
  lockedB?: WordEntry | null;
  rng?: () => number;
}

export function generateWordPair(options: GeneratePairOptions): WordPair {
  const { category, recentKeys, lockedA = null, lockedB = null, rng = Math.random } = options;
  const pool = getWordsForCategory(category);
  const safePool = pool.length >= 2 ? pool : WORDS;

  const pickTwo = (allowRecent: boolean): [WordEntry, WordEntry] | null => {
    const attempts = 90;
    for (let i = 0; i < attempts; i += 1) {
      const a = lockedA ?? safePool[randomIndex(safePool.length, rng)];
      const b = lockedB ?? safePool[randomIndex(safePool.length, rng)];
      if (!a || !b) continue;
      if (a.word.toLowerCase() === b.word.toLowerCase()) continue;
      if (!allowRecent && recentKeys.has(canonicalPairKey(a.word, b.word))) continue;
      return [a, b];
    }
    return null;
  };

  let chosen: [WordEntry, WordEntry] | null = pickTwo(false);

  // Exhaustive scan fallback if random attempts collided with recentKeys
  if (!chosen) {
    const candidatesA = lockedA ? [lockedA] : safePool;
    const candidatesB = lockedB ? [lockedB] : safePool;
    outer: for (let i = 0; i < candidatesA.length; i += 1) {
      for (let j = 0; j < candidatesB.length; j += 1) {
        const a = candidatesA[i];
        const b = candidatesB[j];
        if (a.word.toLowerCase() === b.word.toLowerCase()) continue;
        if (!recentKeys.has(canonicalPairKey(a.word, b.word))) {
          chosen = [a, b];
          break outer;
        }
      }
    }
  }

  // Final fallback when entire category space is exhausted
  if (!chosen) {
    chosen = pickTwo(true) ?? [safePool[0], safePool[1]];
  }

  return {
    id: createId(),
    wordA: chosen[0],
    wordB: chosen[1],
    category,
    createdAt: new Date().toISOString(),
  };
}

export interface GenerateChallengeOptions {
  category: CategoryId;
  difficulty: Difficulty;
  recentKeys: Set<string>;
  previousPrompt?: string;
  rng?: () => number;
}

export function generateChallenge(options: GenerateChallengeOptions): ChallengeBrief {
  const { category, difficulty, recentKeys, previousPrompt, rng = Math.random } = options;
  const pair = generateWordPair({ category, recentKeys, rng });
  const prompts = CHALLENGE_PROMPTS[difficulty];
  const eligible =
    previousPrompt && prompts.length > 1
      ? prompts.filter((p) => p !== previousPrompt)
      : prompts;
  const prompt = eligible[randomIndex(eligible.length, rng)] ?? prompts[0];

  return {
    id: createId(),
    wordA: pair.wordA,
    wordB: pair.wordB,
    category,
    difficulty,
    prompt,
    defaultTimerSec: CHALLENGE_DIFFICULTY_DEFAULTS[difficulty].defaultTimerSec,
  };
}
