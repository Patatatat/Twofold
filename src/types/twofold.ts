export type CategoryId =
  | 'everything'
  | 'technology'
  | 'gaming'
  | 'ai-ml'
  | 'nature'
  | 'science'
  | 'business'
  | 'everyday'
  | 'abstract'
  | 'fantasy';

export type SpecificCategoryId = Exclude<CategoryId, 'everything'>;

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export type PartOfSpeech = 'noun' | 'verb' | 'adjective';

export interface WordEntry {
  word: string;
  partOfSpeech: PartOfSpeech;
  categories: SpecificCategoryId[];
}

export interface WordPair {
  id: string;
  wordA: WordEntry;
  wordB: WordEntry;
  category: CategoryId;
  createdAt: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export type ProjectType =
  | 'web-app'
  | 'mobile-app'
  | 'video-game'
  | 'ai-tool'
  | 'business'
  | 'creative-experiment'
  | 'hardware'
  | 'story';

export interface ProjectTypeMeta {
  id: ProjectType;
  label: string;
}

export interface SavedIdea {
  id: string;
  wordA: string;
  wordB: string;
  category: CategoryId;
  title: string;
  description: string;
  brainstorm: string;
  difficulty: Difficulty;
  projectType: ProjectType;
  createdAt: string;
  updatedAt: string;
  isChallenge?: boolean;
  challengePrompt?: string;
  timerDurationSec?: number;
  timeSpentSec?: number;
}

export interface ChallengeBrief {
  id: string;
  wordA: WordEntry;
  wordB: WordEntry;
  category: CategoryId;
  difficulty: Difficulty;
  prompt: string;
  defaultTimerSec: number;
}

export type ThemeMode = 'light' | 'dark';

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'default' | 'success' | 'info' | 'warning';
}
