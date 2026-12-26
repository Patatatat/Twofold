import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Copy,
  Download,
  Heart,
  History,
  PenLine,
  Search,
  Trash2,
  Trophy,
} from 'lucide-react';
import { CATEGORIES, PROJECT_TYPES } from '../data/words';
import { SavedIdea, WordPair } from '../types/twofold';
import { canonicalPairKey } from '../utils/generator';
import { formatDuration, formatRelativeTime } from '../utils/export';

type LibraryTab = 'ideas' | 'favorites' | 'history';

interface LibrarySectionProps {
  ideas: SavedIdea[];
  favorites: WordPair[];
  history: WordPair[];
  onEditIdea: (idea: SavedIdea) => void;
  onCopyIdea: (idea: SavedIdea) => void;
  onDeleteIdea: (id: string) => void;
  onUsePair: (pair: WordPair) => void;
  onCopyPair: (wordA: string, wordB: string) => void;
  onRemoveFavorite: (id: string) => void;
  onToggleFavoriteFromHistory: (pair: WordPair) => void;
  onRemoveHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  onExportJson: () => void;
  onExportTxt: () => void;
}

function getCategoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.shortLabel ?? id;
}

function getProjectTypeLabel(id: string): string {
  return PROJECT_TYPES.find((t) => t.id === id)?.label ?? id;
}

export function LibrarySection({
  ideas,
  favorites,
  history,
  onEditIdea,
  onCopyIdea,
  onDeleteIdea,
  onUsePair,
  onCopyPair,
  onRemoveFavorite,
  onToggleFavoriteFromHistory,
  onRemoveHistoryItem,
  onClearHistory,
  onExportJson,
  onExportTxt,
}: LibrarySectionProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>('ideas');
  const [query, setQuery] = useState('');
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const favoriteKeys = useMemo(
    () => new Set(favorites.map((fav) => canonicalPairKey(fav.wordA.word, fav.wordB.word))),
    [favorites]
  );

  const filteredIdeas = useMemo(() => {
    if (!normalizedQuery) return ideas;
    return ideas.filter(
      (idea) =>
        idea.title.toLowerCase().includes(normalizedQuery) ||
        idea.wordA.toLowerCase().includes(normalizedQuery) ||
        idea.wordB.toLowerCase().includes(normalizedQuery) ||
        idea.description.toLowerCase().includes(normalizedQuery) ||
        idea.brainstorm.toLowerCase().includes(normalizedQuery)
    );
  }, [ideas, normalizedQuery]);

  const filteredFavorites = useMemo(() => {
    if (!normalizedQuery) return favorites;
    return favorites.filter(
      (fav) =>
        fav.wordA.word.toLowerCase().includes(normalizedQuery) ||
        fav.wordB.word.toLowerCase().includes(normalizedQuery) ||
        fav.category.toLowerCase().includes(normalizedQuery)
    );
  }, [favorites, normalizedQuery]);

  const filteredHistory = useMemo(() => {
    if (!normalizedQuery) return history;
    return history.filter(
      (item) =>
        item.wordA.word.toLowerCase().includes(normalizedQuery) ||
        item.wordB.word.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery)
    );
  }, [history, normalizedQuery]);

  const canExport = ideas.length > 0 || favorites.length > 0;

  return (
    <section id="library" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-eyebrow">Your Library</div>
            <h2 className="section-title">Saved ideas &amp; history</h2>
            <p className="section-subtitle">
              Everything is stored locally in your browser. Export your collection anytime as JSON or plain text.
            </p>
          </div>

          <div className="panel-actions-group">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onExportJson}
              disabled={!canExport}
            >
              <Download size={15} aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onExportTxt}
              disabled={!canExport}
            >
              <Download size={15} aria-hidden="true" />
              <span>Export TXT</span>
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="library-toolbar">
            <div className="tab-list" role="tablist" aria-label="Library sections">
              <button
                type="button"
                role="tab"
                className={`tab-btn ${activeTab === 'ideas' ? 'is-active' : ''}`}
                aria-selected={activeTab === 'ideas'}
                onClick={() => {
                  setActiveTab('ideas');
                  setConfirmClearHistory(false);
                }}
              >
                <Bookmark size={15} aria-hidden="true" />
                <span>Saved Ideas</span>
                <span className="tab-count">{ideas.length}</span>
              </button>

              <button
                type="button"
                role="tab"
                className={`tab-btn ${activeTab === 'favorites' ? 'is-active' : ''}`}
                aria-selected={activeTab === 'favorites'}
                onClick={() => {
                  setActiveTab('favorites');
                  setConfirmClearHistory(false);
                }}
              >
                <Heart size={15} aria-hidden="true" />
                <span>Favorites</span>
                <span className="tab-count">{favorites.length}</span>
              </button>

              <button
                type="button"
                role="tab"
                className={`tab-btn ${activeTab === 'history' ? 'is-active' : ''}`}
                aria-selected={activeTab === 'history'}
                onClick={() => setActiveTab('history')}
              >
                <History size={15} aria-hidden="true" />
                <span>History</span>
                <span className="tab-count">{history.length}</span>
              </button>
            </div>

            <div className="panel-actions-group" style={{ flex: 1, justifyContent: 'flex-end' }}>
              <div className="search-wrap">
                <Search size={15} className="search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="input search-input"
                  placeholder="Filter by word or title..."
                  aria-label="Filter library items"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              {activeTab === 'history' && history.length > 0 && (
                confirmClearHistory ? (
                  <div className="panel-actions-group">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                      onClick={() => {
                        onClearHistory();
                        setConfirmClearHistory(false);
                      }}
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setConfirmClearHistory(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => setConfirmClearHistory(true)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Clear History</span>
                  </button>
                )
              )}
            </div>
          </div>

          {activeTab === 'ideas' && (
            filteredIdeas.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Bookmark size={22} />
                </div>
                <h3>{normalizedQuery ? 'No matching ideas' : 'No saved concepts yet'}</h3>
                <p>
                  {normalizedQuery
                    ? 'Try a different keyword or clear the search filter.'
                    : 'Develop a word pair in the Idea Studio or complete a creative sprint to build your collection.'}
                </p>
                {!normalizedQuery && (
                  <a href="#workshop" className="btn btn-secondary btn-sm">
                    Open Idea Studio
                  </a>
                )}
              </div>
            ) : (
              <div className="idea-grid">
                {filteredIdeas.map((idea) => (
                  <article key={idea.id} className="idea-card">
                    <div className="pair-inline">
                      <span className="pair-pill pair-pill--a">{idea.wordA}</span>
                      <span className="pair-plus" aria-hidden="true">+</span>
                      <span className="pair-pill pair-pill--b">{idea.wordB}</span>
                    </div>

                    <h3 className="idea-card-title">{idea.title || 'Untitled Concept'}</h3>

                    <div className="idea-card-meta">
                      <span className={`badge badge--${idea.difficulty}`}>{idea.difficulty}</span>
                      <span className="badge">{getProjectTypeLabel(idea.projectType)}</span>
                      {idea.isChallenge && (
                        <span className="badge badge--challenge">
                          <Trophy size={11} aria-hidden="true" />
                          <span>
                            Challenge
                            {typeof idea.timeSpentSec === 'number'
                              ? ` · ${formatDuration(idea.timeSpentSec)}`
                              : ''}
                          </span>
                        </span>
                      )}
                    </div>

                    {idea.isChallenge && idea.challengePrompt && (
                      <p className="pair-row-meta" style={{ lineHeight: 1.45 }}>
                        Prompt: {idea.challengePrompt}
                      </p>
                    )}

                    {idea.description && <p className="idea-card-desc">{idea.description}</p>}

                    {idea.brainstorm && (
                      <div className="idea-card-notes">{idea.brainstorm}</div>
                    )}

                    <div className="idea-card-footer">
                      <span className="pair-row-meta">{formatRelativeTime(idea.updatedAt)}</span>
                      <div className="pair-row-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onEditIdea(idea)}
                          title="Edit in Idea Studio"
                        >
                          <PenLine size={14} aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onCopyIdea(idea)}
                          title="Copy concept"
                        >
                          <Copy size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => onDeleteIdea(idea.id)}
                          aria-label={`Delete ${idea.title || 'idea'}`}
                          title="Delete idea"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          )}

          {activeTab === 'favorites' && (
            filteredFavorites.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Heart size={22} />
                </div>
                <h3>{normalizedQuery ? 'No matching favorites' : 'No favorite combinations yet'}</h3>
                <p>
                  {normalizedQuery
                    ? 'Try a different search term to find your saved word pairs.'
                    : 'Tap Favorite beneath any generated pair to keep intriguing combinations close at hand.'}
                </p>
                {!normalizedQuery && (
                  <a href="#generator" className="btn btn-secondary btn-sm">
                    Back to Generator
                  </a>
                )}
              </div>
            ) : (
              <div className="pair-list">
                {filteredFavorites.map((fav) => (
                  <div key={fav.id} className="pair-row">
                    <div className="pair-row-info">
                      <div className="pair-inline">
                        <span className="pair-pill pair-pill--a">{fav.wordA.word}</span>
                        <span className="pair-plus" aria-hidden="true">+</span>
                        <span className="pair-pill pair-pill--b">{fav.wordB.word}</span>
                      </div>
                      <span className="badge">{getCategoryLabel(fav.category)}</span>
                      <span className="pair-row-meta">{formatRelativeTime(fav.createdAt)}</span>
                    </div>

                    <div className="pair-row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onUsePair(fav)}
                      >
                        <ArrowUpRight size={14} aria-hidden="true" />
                        <span>Use Pair</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onCopyPair(fav.wordA.word, fav.wordB.word)}
                        aria-label={`Copy ${fav.wordA.word} + ${fav.wordB.word}`}
                      >
                        <Copy size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => onRemoveFavorite(fav.id)}
                        aria-label={`Remove ${fav.wordA.word} + ${fav.wordB.word} from favorites`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'history' && (
            filteredHistory.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <History size={22} />
                </div>
                <h3>{normalizedQuery ? 'No matching history items' : 'History is empty'}</h3>
                <p>
                  {normalizedQuery
                    ? 'No previously generated combinations matched your search.'
                    : 'Every word combination you generate appears here so great sparks are never lost.'}
                </p>
              </div>
            ) : (
              <div className="pair-list">
                {filteredHistory.map((item) => {
                  const key = canonicalPairKey(item.wordA.word, item.wordB.word);
                  const isFav = favoriteKeys.has(key);
                  return (
                    <div key={item.id} className="pair-row">
                      <div className="pair-row-info">
                        <div className="pair-inline">
                          <span className="pair-pill pair-pill--a">{item.wordA.word}</span>
                          <span className="pair-plus" aria-hidden="true">+</span>
                          <span className="pair-pill pair-pill--b">{item.wordB.word}</span>
                        </div>
                        <span className="badge">{getCategoryLabel(item.category)}</span>
                        <span className="pair-row-meta">{formatRelativeTime(item.createdAt)}</span>
                      </div>

                      <div className="pair-row-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={isFav ? { color: 'var(--accent-b)' } : undefined}
                          onClick={() => onToggleFavoriteFromHistory(item)}
                          aria-label={
                            isFav
                              ? `Unfavorite ${item.wordA.word} + ${item.wordB.word}`
                              : `Favorite ${item.wordA.word} + ${item.wordB.word}`
                          }
                        >
                          <Heart size={14} fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onUsePair(item)}
                        >
                          <ArrowUpRight size={14} aria-hidden="true" />
                          <span>Use</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onCopyPair(item.wordA.word, item.wordB.word)}
                          aria-label={`Copy ${item.wordA.word} + ${item.wordB.word}`}
                        >
                          <Copy size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => onRemoveHistoryItem(item.id)}
                          aria-label={`Remove ${item.wordA.word} + ${item.wordB.word} from history`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
