import { SavedIdea, WordPair } from '../types/twofold';
import { CATEGORIES, PROJECT_TYPES } from '../data/words';

function getCategoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

function getProjectTypeLabel(id: string): string {
  return PROJECT_TYPES.find((t) => t.id === id)?.label ?? id;
}

export function formatPairText(wordA: string, wordB: string): string {
  return `${wordA} + ${wordB}`;
}

export function formatIdeaText(idea: SavedIdea): string {
  const lines = [
    `${idea.title || 'Untitled Concept'}`,
    `Words: ${formatPairText(idea.wordA, idea.wordB)}`,
    `Type: ${getProjectTypeLabel(idea.projectType)} | Difficulty: ${idea.difficulty.toUpperCase()} | Category: ${getCategoryLabel(idea.category)}`,
  ];
  if (idea.isChallenge && idea.challengePrompt) {
    lines.push(`Challenge Prompt: ${idea.challengePrompt}`);
  }
  if (idea.description.trim()) {
    lines.push('', `Description:`, idea.description.trim());
  }
  if (idea.brainstorm.trim()) {
    lines.push('', `Brainstorming Notes:`, idea.brainstorm.trim());
  }
  return lines.join('\n');
}

export interface ExportPayload {
  ideas: SavedIdea[];
  favorites: WordPair[];
}

export function buildExportJson(data: ExportPayload): string {
  return JSON.stringify(
    {
      app: 'Twofold',
      version: 1,
      exportedAt: new Date().toISOString(),
      counts: {
        ideas: data.ideas.length,
        favorites: data.favorites.length,
      },
      ideas: data.ideas,
      favorites: data.favorites,
    },
    null,
    2
  );
}

export function buildExportTxt(data: ExportPayload): string {
  const sections: string[] = [
    '========================================',
    'TWOFOLD — Saved Ideas & Favorites',
    'Two words. Infinite possibilities.',
    `Exported: ${new Date().toLocaleString()}`,
    '========================================',
  ];

  sections.push('', `SAVED IDEAS (${data.ideas.length})`, '----------------------------------------');
  if (data.ideas.length === 0) {
    sections.push('No saved ideas yet.');
  } else {
    data.ideas.forEach((idea, index) => {
      sections.push('', `${index + 1}. ${formatIdeaText(idea)}`);
      if (idea.isChallenge) {
        const spent = typeof idea.timeSpentSec === 'number' ? ` (${formatDuration(idea.timeSpentSec)})` : '';
        sections.push(`[Completed Challenge${spent}]`);
      }
      sections.push(`Saved: ${new Date(idea.updatedAt).toLocaleString()}`);
    });
  }

  sections.push('', '', `FAVORITE COMBINATIONS (${data.favorites.length})`, '----------------------------------------');
  if (data.favorites.length === 0) {
    sections.push('No favorite combinations yet.');
  } else {
    data.favorites.forEach((fav, index) => {
      sections.push(
        `${index + 1}. ${formatPairText(fav.wordA.word, fav.wordB.word)} [${getCategoryLabel(fav.category)}]`
      );
    });
  }

  return sections.join('\n');
}

export function formatDuration(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatRelativeTime(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return '';
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
