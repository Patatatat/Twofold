import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Timer,
  Trophy,
} from 'lucide-react';
import { CHALLENGE_DIFFICULTY_DEFAULTS, PROJECT_TYPES } from '../data/words';
import { CategoryId, ChallengeBrief, Difficulty, ProjectType, SavedIdea } from '../types/twofold';
import { formatDuration } from '../utils/export';
import { generateChallenge } from '../utils/generator';
import { createId } from '../utils/storage';

interface ChallengeModeProps {
  category: CategoryId;
  recentKeys: Set<string>;
  completedCount: number;
  onSaveChallenge: (idea: SavedIdea) => void;
}

const TIMER_PRESETS = [
  { label: '1m', seconds: 60 },
  { label: '3m', seconds: 180 },
  { label: '5m', seconds: 300 },
  { label: '10m', seconds: 600 },
];

export function ChallengeMode({
  category,
  recentKeys,
  completedCount,
  onSaveChallenge,
}: ChallengeModeProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [challenge, setChallenge] = useState<ChallengeBrief>(() =>
    generateChallenge({ category, difficulty: 'medium', recentKeys })
  );

  const [timerDuration, setTimerDuration] = useState<number>(challenge.defaultTimerSec);
  const [secondsLeft, setSecondsLeft] = useState<number>(challenge.defaultTimerSec);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  const [title, setTitle] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('web-app');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const loadNewChallenge = (nextDifficulty: Difficulty) => {
    const next = generateChallenge({
      category,
      difficulty: nextDifficulty,
      recentKeys,
      previousPrompt: challenge.prompt,
    });
    setChallenge(next);
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerDuration(next.defaultTimerSec);
    setSecondsLeft(next.defaultTimerSec);
    setTitle('');
    setResponse('');
    setError('');
  };

  const handleSelectDifficulty = (nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty);
    loadNewChallenge(nextDifficulty);
  };

  const handlePresetTimer = (seconds: number) => {
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerDuration(seconds);
    setSecondsLeft(seconds);
  };

  const handleToggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(timerDuration);
      setTimerFinished(false);
    }
    setTimerRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    setSecondsLeft(timerDuration);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() && !response.trim()) {
      setError('Write a title or concept response to complete this challenge.');
      return;
    }
    const now = new Date().toISOString();
    const spent = Math.max(0, timerDuration - secondsLeft);
    const saved: SavedIdea = {
      id: createId(),
      wordA: challenge.wordA.word,
      wordB: challenge.wordB.word,
      category: challenge.category,
      title: title.trim() || `${challenge.wordA.word} + ${challenge.wordB.word} Challenge`,
      description: response.trim(),
      brainstorm: '',
      difficulty: challenge.difficulty,
      projectType,
      createdAt: now,
      updatedAt: now,
      isChallenge: true,
      challengePrompt: challenge.prompt,
      timerDurationSec: timerDuration,
      timeSpentSec: spent > 0 ? spent : undefined,
    };

    onSaveChallenge(saved);
    setTimerRunning(false);
    setError('');
    setTitle('');
    setResponse('');
    loadNewChallenge(difficulty);
  };

  const progressPct = timerDuration > 0 ? ((timerDuration - secondsLeft) / timerDuration) * 100 : 0;

  return (
    <section id="challenge" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-eyebrow">Challenge Mode</div>
            <h2 className="section-title">Creative sprint</h2>
            <p className="section-subtitle">
              Push past blank-page friction with a random constraint and an optional countdown timer.
            </p>
          </div>

          <div className="panel-actions-group">
            <div className="segmented" role="group" aria-label="Challenge difficulty" style={{ minWidth: 230 }}>
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`segmented-btn ${difficulty === level ? 'is-active' : ''}`}
                  aria-pressed={difficulty === level}
                  onClick={() => handleSelectDifficulty(level)}
                >
                  {CHALLENGE_DIFFICULTY_DEFAULTS[level].label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => loadNewChallenge(difficulty)}
            >
              <RefreshCw size={16} aria-hidden="true" />
              <span>New Challenge</span>
            </button>
          </div>
        </div>

        <div className="panel panel-accent">
          <div className="challenge-layout">
            <form onSubmit={handleSubmit}>
              <div className="challenge-brief">
                <div className="challenge-meta-row">
                  <span className={`badge badge--${challenge.difficulty}`}>
                    {CHALLENGE_DIFFICULTY_DEFAULTS[challenge.difficulty].label} Challenge
                  </span>
                  <span className="pair-row-meta">
                    {CHALLENGE_DIFFICULTY_DEFAULTS[challenge.difficulty].hint}
                  </span>
                </div>

                <div className="challenge-words">
                  <span className="challenge-word challenge-word--a">{challenge.wordA.word}</span>
                  <span className="pair-plus" aria-hidden="true">+</span>
                  <span className="challenge-word challenge-word--b">{challenge.wordB.word}</span>
                </div>

                <p className="challenge-prompt-text">{challenge.prompt}</p>
              </div>

              <div className="form-grid" style={{ gridTemplateColumns: '1.35fr 1fr' }}>
                <div className="field">
                  <label className="field-label" htmlFor="challenge-title">
                    Concept Title
                  </label>
                  <input
                    id="challenge-title"
                    type="text"
                    className="input"
                    placeholder="Give your sprint idea a name"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (error) setError('');
                    }}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="challenge-type">
                    Project Type
                  </label>
                  <select
                    id="challenge-type"
                    className="select"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value as ProjectType)}
                  >
                    {PROJECT_TYPES.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field" style={{ marginTop: 14 }}>
                <label className="field-label" htmlFor="challenge-response">
                  Your Concept
                </label>
                <textarea
                  id="challenge-response"
                  className="textarea textarea--tall"
                  placeholder="Pitch how your idea connects both words while meeting the constraint above..."
                  value={response}
                  onChange={(e) => {
                    setResponse(e.target.value);
                    if (error) setError('');
                  }}
                />
              </div>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn-primary">
                <Trophy size={16} aria-hidden="true" />
                <span>Save Completed Challenge</span>
              </button>
            </form>

            <div>
              <div className="timer-card">
                <div className="timer-header">
                  <span className="timer-title">
                    <Timer size={16} aria-hidden="true" />
                    <span>Optional Timer</span>
                  </span>
                  <span className="pair-row-meta">
                    {timerRunning ? 'Running' : timerFinished ? 'Done' : 'Paused'}
                  </span>
                </div>

                <div
                  className={`timer-display ${timerFinished ? 'is-finished' : ''}`}
                  aria-live="off"
                >
                  {formatDuration(secondsLeft)}
                </div>

                <div className="timer-track" aria-hidden="true">
                  <div className="timer-fill" style={{ width: `${Math.min(100, progressPct)}%` }} />
                </div>

                <div className="timer-presets" role="group" aria-label="Timer duration presets">
                  {TIMER_PRESETS.map((preset) => (
                    <button
                      key={preset.seconds}
                      type="button"
                      className={`chip-btn ${timerDuration === preset.seconds ? 'is-active' : ''}`}
                      style={
                        timerDuration === preset.seconds
                          ? {
                              borderColor: 'var(--accent-a)',
                              color: 'var(--accent-a)',
                              background: 'var(--accent-a-soft)',
                            }
                          : undefined
                      }
                      onClick={() => handlePresetTimer(preset.seconds)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="timer-controls">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleToggleTimer}
                  >
                    {timerRunning ? <Pause size={15} /> : <Play size={15} />}
                    <span>{timerRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start Timer'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleResetTimer}
                    aria-label="Reset timer"
                  >
                    <RotateCcw size={15} />
                    <span>Reset</span>
                  </button>
                </div>

                {timerFinished && (
                  <div className="timer-banner" role="status">
                    Time&apos;s up! Wrap up and save your concept.
                  </div>
                )}
              </div>

              <div className="challenge-stats">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>
                  {completedCount === 0
                    ? 'Complete your first creative sprint to log it in your library.'
                    : `${completedCount} ${completedCount === 1 ? 'challenge' : 'challenges'} completed and saved locally.`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
