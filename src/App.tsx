import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChallengeMode } from './components/ChallengeMode';
import { Footer } from './components/Footer';
import { GeneratorSection } from './components/GeneratorSection';
import { IdeaWorkshop } from './components/IdeaWorkshop';
import { LibrarySection } from './components/LibrarySection';
import { Navbar } from './components/Navbar';
import { ToastStack } from './components/Toast';
import {
  CategoryId,
  Difficulty,
  ProjectType,
  SavedIdea,
  ThemeMode,
  ToastMessage,
  WordPair,
} from './types/twofold';
import {
  buildExportJson,
  buildExportTxt,
  copyToClipboard,
  downloadFile,
  formatIdeaText,
  formatPairText,
} from './utils/export';
import { canonicalPairKey, generateWordPair, isWordInCategory } from './utils/generator';
import {
  createId,
  loadFavorites,
  loadHistory,
  loadIdeas,
  loadTheme,
  MAX_HISTORY_ITEMS,
  saveFavorites,
  saveHistory,
  saveIdeas,
  saveTheme,
} from './utils/storage';

function makeInitialState() {
  const history = loadHistory();
  const recentKeys = new Set(
    history.slice(0, 60).map((item) => canonicalPairKey(item.wordA.word, item.wordB.word))
  );
  const initialPair = generateWordPair({ category: 'everything', recentKeys });
  const initialHistory = [initialPair, ...history].slice(0, MAX_HISTORY_ITEMS);
  return { initialPair, initialHistory };
}

export function App() {
  const [init] = useState(() => makeInitialState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [category, setCategory] = useState<CategoryId>('everything');
  const [pair, setPair] = useState<WordPair>(init.initialPair);
  const [generationTick, setGenerationTick] = useState(0);
  const [lockedA, setLockedA] = useState(false);
  const [lockedB, setLockedB] = useState(false);

  const [favorites, setFavorites] = useState<WordPair[]>(() => loadFavorites());
  const [history, setHistory] = useState<WordPair[]>(init.initialHistory);
  const [ideas, setIdeas] = useState<SavedIdea[]>(() => loadIdeas());

  // Workshop draft state
  const [editingIdea, setEditingIdea] = useState<SavedIdea | null>(null);
  const [draftWordA, setDraftWordA] = useState(init.initialPair.wordA.word);
  const [draftWordB, setDraftWordB] = useState(init.initialPair.wordB.word);
  const [draftCategory, setDraftCategory] = useState<CategoryId>(init.initialPair.category);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftBrainstorm, setDraftBrainstorm] = useState('');
  const [draftDifficulty, setDraftDifficulty] = useState<Difficulty>('medium');
  const [draftProjectType, setDraftProjectType] = useState<ProjectType>('web-app');

  const [justCopied, setJustCopied] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'default') => {
    const id = createId();
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2800);
  }, []);

  // Theme sync
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Persistence sync
  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveIdeas(ideas);
  }, [ideas]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const recentKeys = useMemo(
    () => new Set(history.slice(0, 60).map((item) => canonicalPairKey(item.wordA.word, item.wordB.word))),
    [history]
  );

  const isCurrentFavorite = useMemo(() => {
    const currentKey = canonicalPairKey(pair.wordA.word, pair.wordB.word);
    return favorites.some((fav) => canonicalPairKey(fav.wordA.word, fav.wordB.word) === currentKey);
  }, [favorites, pair]);

  const completedChallengeCount = useMemo(
    () => ideas.filter((idea) => Boolean(idea.isChallenge)).length,
    [ideas]
  );

  const applyActivePair = useCallback(
    (nextPair: WordPair, recordInHistory = true) => {
      setPair(nextPair);
      setGenerationTick((t) => t + 1);
      if (!editingIdea) {
        setDraftWordA(nextPair.wordA.word);
        setDraftWordB(nextPair.wordB.word);
        setDraftCategory(nextPair.category);
      }
      if (recordInHistory) {
        setHistory((prev) => [nextPair, ...prev].slice(0, MAX_HISTORY_ITEMS));
      }
    },
    [editingIdea]
  );

  const handleGenerate = useCallback(() => {
    const bothLocked = lockedA && lockedB;
    const nextLockedA = bothLocked ? null : lockedA ? pair.wordA : null;
    const nextLockedB = bothLocked ? null : lockedB ? pair.wordB : null;
    if (bothLocked) {
      setLockedA(false);
      setLockedB(false);
    }

    const keys = new Set(recentKeys);
    keys.add(canonicalPairKey(pair.wordA.word, pair.wordB.word));
    const nextPair = generateWordPair({
      category,
      recentKeys: keys,
      lockedA: nextLockedA,
      lockedB: nextLockedB,
    });
    applyActivePair(nextPair, true);
  }, [applyActivePair, category, lockedA, lockedB, pair, recentKeys]);

  // Keyboard shortcut: Space generates new pair when not typing or pressing a focused control
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        tag === 'A' ||
        target.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      handleGenerate();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGenerate]);

  const handleSelectCategory = (nextCategory: CategoryId) => {
    setCategory(nextCategory);
    const keepA = lockedA && isWordInCategory(pair.wordA, nextCategory) ? pair.wordA : null;
    const keepB = lockedB && isWordInCategory(pair.wordB, nextCategory) ? pair.wordB : null;
    if (lockedA && !keepA) setLockedA(false);
    if (lockedB && !keepB) setLockedB(false);

    const keys = new Set(recentKeys);
    keys.add(canonicalPairKey(pair.wordA.word, pair.wordB.word));
    const nextPair = generateWordPair({
      category: nextCategory,
      recentKeys: keys,
      lockedA: keepA,
      lockedB: keepB,
    });
    applyActivePair(nextPair, true);
  };

  const handleSwapWords = () => {
    const swapped: WordPair = {
      ...pair,
      id: createId(),
      wordA: pair.wordB,
      wordB: pair.wordA,
      createdAt: new Date().toISOString(),
    };
    const prevLockedA = lockedA;
    setLockedA(lockedB);
    setLockedB(prevLockedA);
    applyActivePair(swapped, false);
  };

  const toggleFavoritePair = (target: WordPair) => {
    const key = canonicalPairKey(target.wordA.word, target.wordB.word);
    setFavorites((prev) => {
      const exists = prev.some((item) => canonicalPairKey(item.wordA.word, item.wordB.word) === key);
      if (exists) {
        pushToast(`Removed "${formatPairText(target.wordA.word, target.wordB.word)}" from favorites`);
        return prev.filter((item) => canonicalPairKey(item.wordA.word, item.wordB.word) !== key);
      }
      pushToast(`Saved "${formatPairText(target.wordA.word, target.wordB.word)}" to favorites`, 'success');
      return [target, ...prev];
    });
  };

  const handleCopyPair = async (wordA: string, wordB: string, markMainButton = false) => {
    const text = formatPairText(wordA, wordB);
    const ok = await copyToClipboard(text);
    if (ok) {
      pushToast(`Copied "${text}"`, 'success');
      if (markMainButton) {
        setJustCopied(true);
        if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setJustCopied(false), 1800);
      }
    } else {
      pushToast('Clipboard unavailable — please copy manually', 'warning');
    }
  };

  const handleDevelopIdea = () => {
    if (editingIdea) {
      setEditingIdea(null);
      setDraftWordA(pair.wordA.word);
      setDraftWordB(pair.wordB.word);
      setDraftCategory(pair.category);
      setDraftTitle('');
      setDraftDescription('');
      setDraftBrainstorm('');
    }
    const section = document.getElementById('workshop');
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      titleInputRef.current?.focus({ preventScroll: true });
    }, 420);
  };

  const handleSaveWorkshopIdea = (): boolean => {
    if (!draftTitle.trim() && !draftDescription.trim() && !draftBrainstorm.trim()) {
      return false;
    }
    const now = new Date().toISOString();
    if (editingIdea) {
      const updated: SavedIdea = {
        ...editingIdea,
        wordA: draftWordA,
        wordB: draftWordB,
        category: draftCategory,
        title: draftTitle.trim() || `${draftWordA} + ${draftWordB}`,
        description: draftDescription.trim(),
        brainstorm: draftBrainstorm.trim(),
        difficulty: draftDifficulty,
        projectType: draftProjectType,
        updatedAt: now,
      };
      setIdeas((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      pushToast(`Updated "${updated.title}"`, 'success');
    } else {
      const created: SavedIdea = {
        id: createId(),
        wordA: draftWordA,
        wordB: draftWordB,
        category: draftCategory,
        title: draftTitle.trim() || `${draftWordA} + ${draftWordB}`,
        description: draftDescription.trim(),
        brainstorm: draftBrainstorm.trim(),
        difficulty: draftDifficulty,
        projectType: draftProjectType,
        createdAt: now,
        updatedAt: now,
      };
      setIdeas((prev) => [created, ...prev]);
      pushToast(`Saved "${created.title}" to your library`, 'success');
    }
    setEditingIdea(null);
    setDraftWordA(pair.wordA.word);
    setDraftWordB(pair.wordB.word);
    setDraftCategory(pair.category);
    setDraftTitle('');
    setDraftDescription('');
    setDraftBrainstorm('');
    return true;
  };

  const handleClearDraft = () => {
    setDraftTitle('');
    setDraftDescription('');
    setDraftBrainstorm('');
    setDraftDifficulty('medium');
    setDraftProjectType('web-app');
    if (editingIdea) {
      setEditingIdea(null);
      setDraftWordA(pair.wordA.word);
      setDraftWordB(pair.wordB.word);
      setDraftCategory(pair.category);
    }
  };

  const handleCopyDraft = async () => {
    const tempIdea: SavedIdea = {
      id: 'draft',
      wordA: draftWordA,
      wordB: draftWordB,
      category: draftCategory,
      title: draftTitle.trim() || `${draftWordA} + ${draftWordB}`,
      description: draftDescription,
      brainstorm: draftBrainstorm,
      difficulty: draftDifficulty,
      projectType: draftProjectType,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const ok = await copyToClipboard(formatIdeaText(tempIdea));
    pushToast(ok ? 'Copied concept draft' : 'Clipboard unavailable', ok ? 'success' : 'warning');
  };

  const handleSaveChallenge = (saved: SavedIdea) => {
    setIdeas((prev) => [saved, ...prev]);
    pushToast(`Challenge completed! Saved "${saved.title}"`, 'success');
  };

  const handleEditIdea = (idea: SavedIdea) => {
    setEditingIdea(idea);
    setDraftWordA(idea.wordA);
    setDraftWordB(idea.wordB);
    setDraftCategory(idea.category);
    setDraftTitle(idea.title);
    setDraftDescription(idea.description);
    setDraftBrainstorm(idea.brainstorm);
    setDraftDifficulty(idea.difficulty);
    setDraftProjectType(idea.projectType);
    const section = document.getElementById('workshop');
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => titleInputRef.current?.focus({ preventScroll: true }), 420);
  };

  const handleCopyIdea = async (idea: SavedIdea) => {
    const ok = await copyToClipboard(formatIdeaText(idea));
    pushToast(ok ? `Copied "${idea.title}"` : 'Clipboard unavailable', ok ? 'success' : 'warning');
  };

  const handleDeleteIdea = (id: string) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id));
    if (editingIdea?.id === id) {
      handleClearDraft();
    }
    pushToast('Deleted saved idea');
  };

  const handleUsePair = (selected: WordPair) => {
    setLockedA(false);
    setLockedB(false);
    setEditingIdea(null);
    setPair(selected);
    setGenerationTick((t) => t + 1);
    setDraftWordA(selected.wordA.word);
    setDraftWordB(selected.wordB.word);
    setDraftCategory(selected.category);
    const section = document.getElementById('generator');
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    pushToast(`Loaded "${formatPairText(selected.wordA.word, selected.wordB.word)}"`, 'info');
  };

  const handleExportJson = () => {
    const content = buildExportJson({ ideas, favorites });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(content, `twofold-ideas-${stamp}.json`, 'application/json');
    pushToast('Exported ideas as JSON', 'success');
  };

  const handleExportTxt = () => {
    const content = buildExportTxt({ ideas, favorites });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(content, `twofold-ideas-${stamp}.txt`, 'text/plain;charset=utf-8');
    pushToast('Exported ideas as TXT', 'success');
  };

  return (
    <div className="app-shell">
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        savedCount={ideas.length + favorites.length}
      />

      <main>
        <GeneratorSection
          category={category}
          onSelectCategory={handleSelectCategory}
          pair={pair}
          generationTick={generationTick}
          lockedA={lockedA}
          lockedB={lockedB}
          onToggleLockA={() => setLockedA((prev) => !prev)}
          onToggleLockB={() => setLockedB((prev) => !prev)}
          onSwapWords={handleSwapWords}
          onGenerate={handleGenerate}
          isFavorite={isCurrentFavorite}
          onToggleFavorite={() => toggleFavoritePair(pair)}
          justCopied={justCopied}
          onCopyPair={() => handleCopyPair(pair.wordA.word, pair.wordB.word, true)}
          onDevelopIdea={handleDevelopIdea}
        />

        <IdeaWorkshop
          wordA={draftWordA}
          wordB={draftWordB}
          category={draftCategory}
          editingIdea={editingIdea}
          titleInputRef={titleInputRef}
          title={draftTitle}
          description={draftDescription}
          brainstorm={draftBrainstorm}
          difficulty={draftDifficulty}
          projectType={draftProjectType}
          onChangeTitle={setDraftTitle}
          onChangeDescription={setDraftDescription}
          onChangeBrainstorm={setDraftBrainstorm}
          onChangeDifficulty={setDraftDifficulty}
          onChangeProjectType={setDraftProjectType}
          onSave={handleSaveWorkshopIdea}
          onClear={handleClearDraft}
          onCancelEdit={handleClearDraft}
          onCopyDraft={handleCopyDraft}
        />

        <ChallengeMode
          category={category}
          recentKeys={recentKeys}
          completedCount={completedChallengeCount}
          onSaveChallenge={handleSaveChallenge}
        />

        <LibrarySection
          ideas={ideas}
          favorites={favorites}
          history={history}
          onEditIdea={handleEditIdea}
          onCopyIdea={handleCopyIdea}
          onDeleteIdea={handleDeleteIdea}
          onUsePair={handleUsePair}
          onCopyPair={(a, b) => handleCopyPair(a, b, false)}
          onRemoveFavorite={(id) => {
            setFavorites((prev) => prev.filter((item) => item.id !== id));
            pushToast('Removed from favorites');
          }}
          onToggleFavoriteFromHistory={toggleFavoritePair}
          onRemoveHistoryItem={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
          onClearHistory={() => {
            setHistory([]);
            pushToast('Cleared generation history');
          }}
          onExportJson={handleExportJson}
          onExportTxt={handleExportTxt}
        />
      </main>

      <Footer />
      <ToastStack toasts={toasts} />
    </div>
  );
}

export default App;
