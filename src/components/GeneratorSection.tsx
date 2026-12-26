import {
  ArrowLeftRight,
  Atom,
  Brain,
  Briefcase,
  Check,
  Coffee,
  Compass,
  Copy,
  Cpu,
  Gamepad2,
  Heart,
  Leaf,
  Lock,
  PenTool,
  Shuffle,
  Sparkles,
  Unlock,
  Wand2,
} from 'lucide-react';
import { CATEGORIES } from '../data/words';
import { CategoryId, WordEntry, WordPair } from '../types/twofold';

interface GeneratorSectionProps {
  category: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  pair: WordPair;
  generationTick: number;
  lockedA: boolean;
  lockedB: boolean;
  onToggleLockA: () => void;
  onToggleLockB: () => void;
  onSwapWords: () => void;
  onGenerate: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  justCopied: boolean;
  onCopyPair: () => void;
  onDevelopIdea: () => void;
}

const CATEGORY_ICONS: Record<CategoryId, typeof Sparkles> = {
  everything: Sparkles,
  technology: Cpu,
  gaming: Gamepad2,
  'ai-ml': Brain,
  nature: Leaf,
  science: Atom,
  business: Briefcase,
  everyday: Coffee,
  abstract: Compass,
  fantasy: Wand2,
};

function getPrimaryCategoryLabel(entry: WordEntry): string {
  const firstId = entry.categories[0];
  return CATEGORIES.find((c) => c.id === firstId)?.shortLabel ?? firstId;
}

export function GeneratorSection({
  category,
  onSelectCategory,
  pair,
  generationTick,
  lockedA,
  lockedB,
  onToggleLockA,
  onToggleLockB,
  onSwapWords,
  onGenerate,
  isFavorite,
  onToggleFavorite,
  justCopied,
  onCopyPair,
  onDevelopIdea,
}: GeneratorSectionProps) {
  const activeMeta = CATEGORIES.find((c) => c.id === category);

  return (
    <section id="generator" className="hero-section">
      <div className="container">
        <div className="hero-header">
          <div className="hero-pill">
            <span className="hero-pill-dot" aria-hidden="true" />
            <span>Free &amp; open-source idea studio</span>
          </div>
          <h1 className="hero-title">
            Two words.{' '}
            <span className="hero-title-accent">Infinite possibilities.</span>
          </h1>
          <p className="hero-tagline">
            Collide unexpected concepts to spark apps, games, AI tools, products, and creative experiments.
          </p>
        </div>

        <div className="category-bar" role="group" aria-label="Creative categories">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const active = cat.id === category;
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-pill ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                title={cat.description}
                onClick={() => onSelectCategory(cat.id)}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="word-stage">
          <article className={`word-card word-card--a ${lockedA ? 'is-locked' : ''}`}>
            <div className="word-card-top">
              <span className="word-index">Word 01</span>
              <button
                type="button"
                className={`lock-btn ${lockedA ? 'is-locked' : ''}`}
                onClick={onToggleLockA}
                aria-pressed={lockedA}
                aria-label={lockedA ? `Unlock ${pair.wordA.word}` : `Lock ${pair.wordA.word}`}
              >
                {lockedA ? <Lock size={13} /> : <Unlock size={13} />}
                <span>{lockedA ? 'Locked' : 'Lock'}</span>
              </button>
            </div>

            <div className="word-card-body">
              <div key={`a-${pair.wordA.word}-${generationTick}`} className="word-display">
                {pair.wordA.word}
              </div>
            </div>

            <div className="word-card-footer">
              <span className="meta-chip">{pair.wordA.partOfSpeech}</span>
              <span className="meta-chip">{getPrimaryCategoryLabel(pair.wordA)}</span>
            </div>
          </article>

          <button
            type="button"
            className="swap-btn"
            onClick={onSwapWords}
            aria-label="Swap word positions"
            title="Swap words"
          >
            <ArrowLeftRight size={19} />
          </button>

          <article className={`word-card word-card--b ${lockedB ? 'is-locked' : ''}`}>
            <div className="word-card-top">
              <span className="word-index">Word 02</span>
              <button
                type="button"
                className={`lock-btn ${lockedB ? 'is-locked' : ''}`}
                onClick={onToggleLockB}
                aria-pressed={lockedB}
                aria-label={lockedB ? `Unlock ${pair.wordB.word}` : `Lock ${pair.wordB.word}`}
              >
                {lockedB ? <Lock size={13} /> : <Unlock size={13} />}
                <span>{lockedB ? 'Locked' : 'Lock'}</span>
              </button>
            </div>

            <div className="word-card-body">
              <div key={`b-${pair.wordB.word}-${generationTick}`} className="word-display">
                {pair.wordB.word}
              </div>
            </div>

            <div className="word-card-footer">
              <span className="meta-chip">{pair.wordB.partOfSpeech}</span>
              <span className="meta-chip">{getPrimaryCategoryLabel(pair.wordB)}</span>
            </div>
          </article>
        </div>

        <div className="generator-actions">
          <button
            type="button"
            className="btn btn-primary btn-generate"
            onClick={onGenerate}
          >
            <Shuffle size={18} aria-hidden="true" />
            <span>Generate Words</span>
            <span className="kbd" aria-hidden="true">Space</span>
          </button>

          <button
            type="button"
            className={`btn btn-secondary ${isFavorite ? 'is-active' : ''}`}
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
          >
            <Heart
              size={17}
              fill={isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span>{isFavorite ? 'Saved' : 'Favorite'}</span>
          </button>

          <button type="button" className="btn btn-secondary" onClick={onCopyPair}>
            {justCopied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
            <span>{justCopied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button type="button" className="btn btn-secondary" onClick={onDevelopIdea}>
            <PenTool size={17} aria-hidden="true" />
            <span>Develop Idea</span>
          </button>
        </div>

        <p className="generator-hint">
          {activeMeta?.description} Press <strong>Space</strong> anywhere outside a text field for a new combination.
        </p>
      </div>
    </section>
  );
}
