import { FormEvent, RefObject, useMemo, useState } from 'react';
import { Copy, Lightbulb, RefreshCw, RotateCcw, Save } from 'lucide-react';
import { PROJECT_TYPES, SPARK_TEMPLATES } from '../data/words';
import { CategoryId, Difficulty, ProjectType, SavedIdea } from '../types/twofold';

interface IdeaWorkshopProps {
  wordA: string;
  wordB: string;
  category: CategoryId;
  editingIdea: SavedIdea | null;
  titleInputRef: RefObject<HTMLInputElement | null>;
  title: string;
  description: string;
  brainstorm: string;
  difficulty: Difficulty;
  projectType: ProjectType;
  onChangeTitle: (value: string) => void;
  onChangeDescription: (value: string) => void;
  onChangeBrainstorm: (value: string) => void;
  onChangeDifficulty: (value: Difficulty) => void;
  onChangeProjectType: (value: ProjectType) => void;
  onSave: () => boolean;
  onClear: () => void;
  onCancelEdit: () => void;
  onCopyDraft: () => void;
}

const BRAINSTORM_CHIPS = [
  { label: '+ Core Mechanic', snippet: 'Core mechanic: ' },
  { label: '+ Key Features', snippet: 'Key features:\n- ' },
  { label: '+ Target Audience', snippet: 'Target audience: ' },
  { label: '+ Unique Twist', snippet: 'Unique twist: ' },
];

export function IdeaWorkshop({
  wordA,
  wordB,
  editingIdea,
  titleInputRef,
  title,
  description,
  brainstorm,
  difficulty,
  projectType,
  onChangeTitle,
  onChangeDescription,
  onChangeBrainstorm,
  onChangeDifficulty,
  onChangeProjectType,
  onSave,
  onClear,
  onCancelEdit,
  onCopyDraft,
}: IdeaWorkshopProps) {
  const [sparkIndex, setSparkIndex] = useState(0);
  const [validationError, setValidationError] = useState('');

  const sparkPrompt = useMemo(() => {
    const template = SPARK_TEMPLATES[sparkIndex % SPARK_TEMPLATES.length];
    return template(wordA, wordB);
  }, [sparkIndex, wordA, wordB]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const ok = onSave();
    if (!ok) {
      setValidationError('Add an idea title, description, or brainstorming note before saving.');
      return;
    }
    setValidationError('');
  };

  const handleInsertChip = (snippet: string) => {
    const prefix = brainstorm.trim().length > 0 ? `${brainstorm.trimEnd()}\n\n` : '';
    onChangeBrainstorm(`${prefix}${snippet}`);
    if (validationError) setValidationError('');
  };

  return (
    <section id="workshop" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-eyebrow">Idea Studio</div>
            <h2 className="section-title">Shape the combination</h2>
            <p className="section-subtitle">
              Turn raw word pairings into concrete product concepts, game loops, or stories — saved right in your browser.
            </p>
          </div>
        </div>

        <form className="panel" onSubmit={handleSubmit}>
          <div className="workshop-pair-banner">
            <div className="pair-inline">
              <span className="pair-pill pair-pill--a">{wordA}</span>
              <span className="pair-plus" aria-hidden="true">+</span>
              <span className="pair-pill pair-pill--b">{wordB}</span>
            </div>

            {editingIdea ? (
              <div className="pair-inline">
                <span className="editing-badge">Editing saved idea</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    onCancelEdit();
                    setValidationError('');
                  }}
                >
                  New Draft
                </button>
              </div>
            ) : (
              <span className="pair-row-meta">Active combination</span>
            )}
          </div>

          <div className="spark-bar">
            <div className="spark-bar-text">
              <Lightbulb size={17} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--accent-b)' }} />
              <span>{sparkPrompt}</span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSparkIndex((prev) => (prev + 1) % SPARK_TEMPLATES.length)}
              aria-label="Next creative prompt"
              title="Another angle"
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Shuffle angle</span>
            </button>
          </div>

          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="idea-title">
                Idea Title
              </label>
              <input
                ref={titleInputRef}
                id="idea-title"
                type="text"
                className="input"
                placeholder={`e.g. ${wordA} ${wordB}`}
                value={title}
                onChange={(e) => {
                  onChangeTitle(e.target.value);
                  if (validationError) setValidationError('');
                }}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="idea-type">
                Project Type
              </label>
              <select
                id="idea-type"
                className="select"
                value={projectType}
                onChange={(e) => onChangeProjectType(e.target.value as ProjectType)}
              >
                {PROJECT_TYPES.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <span className="field-label">Difficulty</span>
              <div className="segmented" role="group" aria-label="Idea difficulty">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={`segmented-btn ${difficulty === level ? 'is-active' : ''}`}
                    aria-pressed={difficulty === level}
                    onClick={() => onChangeDifficulty(level)}
                  >
                    {level[0].toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="idea-description">
              Description
            </label>
            <textarea
              id="idea-description"
              className="textarea"
              placeholder="Summarize what this idea does, who it helps, and why the two words belong together."
              value={description}
              onChange={(e) => {
                onChangeDescription(e.target.value);
                if (validationError) setValidationError('');
              }}
            />
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <div className="field-label-row">
              <label className="field-label" htmlFor="idea-brainstorm">
                Brainstorming Area
              </label>
              <div className="prompt-chips">
                {BRAINSTORM_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    className="chip-btn"
                    onClick={() => handleInsertChip(chip.snippet)}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="idea-brainstorm"
              className="textarea textarea--tall"
              placeholder="Explore rough mechanics, visual mood, user flows, edge cases, or wild variations..."
              value={brainstorm}
              onChange={(e) => {
                onChangeBrainstorm(e.target.value);
                if (validationError) setValidationError('');
              }}
            />
          </div>

          {validationError && (
            <p className="form-error" role="alert" style={{ marginTop: 12 }}>
              {validationError}
            </p>
          )}

          <div className="panel-actions">
            <div className="panel-actions-group">
              <button type="submit" className="btn btn-primary">
                <Save size={16} aria-hidden="true" />
                <span>{editingIdea ? 'Update Concept' : 'Save Concept'}</span>
              </button>
              <button type="button" className="btn btn-secondary" onClick={onCopyDraft}>
                <Copy size={16} aria-hidden="true" />
                <span>Copy Draft</span>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                onClear();
                setValidationError('');
              }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Clear Draft</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
