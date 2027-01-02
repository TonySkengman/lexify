import { StrictMode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { User } from '@supabase/supabase-js';
import { bilingualRound, localizedWord, wordId, wordMatchesSearch, type RoundItem } from './bilingual-practice';
import { Account } from './Account';
import { playAnswerSound } from './answer-sound';
import { dailyAnswers, DailyChallengeResult } from './DailyChallengeResult';
import { DailyWordBonus } from './DailyWordBonus';
import { dailyQuests, newQuestRewards, type QuestReward } from './daily-quests';
import { defaultRoundSize, modes, quizScoreKey, roundSizes, type DifficultyLevel, type Language, type Mode, type RoundSize } from './content';
import { ExerciseCard } from './ExerciseCard';
import { ExitExerciseDialog } from './ExitExerciseDialog';
import { displayName, greetingPeriod } from './greetings';
import { LanguagePicker } from './LanguagePicker';
import { OverviewGreeting } from './OverviewGreeting';
import { OverviewModeCard } from './OverviewModeCard';
import { ProfileXpHistory } from './ProfileXpHistory';
import { dailyChallengeSize, dailyItems, dailyWordItem, practiceItems, quizItems, repetitionItems, weakWordItems, type PracticeItem, type RepetitionRoundSize } from './practice';
import { quizExamples } from './quiz-examples';
import { dateKey, reviewAnswer, sharedActivity, sharedDailyBonuses, streak } from './progress';
import { dailyBonusKey, dailyResponseLimit, newEvent, type DailyAttempts, type ProgressEvent } from './progress-events';
import { answerXpAfterHints, exceedsLetterHintLimit, profileXp, profileXpByDate, xpLevel, xpPerCorrectAnswer, xpPerCorrectBonus, xpPerLevel } from './profile-xp';
import { RoundResult } from './RoundResult';
import { supabase } from './supabase';
import { translations } from './translations';
import { usePronunciation } from './usePronunciation';
import { useVocabulary } from './useVocabulary';
import { WordBank } from './WordBank';
import { DailyWordQuest, WordOfTheDay } from './WordOfTheDay';
import { useWorkspaceProgress } from './useWorkspaceProgress';
import './styles.css';

const dailyPracticeGoal = 5;

type View = 'home' | 'collection' | 'word-bank' | 'daily' | 'weak' | 'repetition' | 'account' | Mode;
type Session = {
  items: RoundItem[]; sourceLanguage?: Language; index: number; score: number; correctStreak: number;
  attempts: ProgressEvent[];
  answerXp: number; rewards: QuestReward[]; resultXp?: number;
  bonus?: { date: string; item: PracticeItem };
} & (
  | { kind: 'practice'; mode: Exclude<Mode, 'quiz'>; level: DifficultyLevel; roundSize: RoundSize }
  | { kind: 'quiz'; level: DifficultyLevel; roundSize: RoundSize; missed: string[]; retry: boolean; newRecord?: boolean }
  | { kind: 'daily'; date: string; finishedHere?: boolean; replayAttempts?: DailyAttempts }
  | { kind: 'weak' }
  | { kind: 'repetition' }
);
const initialRound = { index: 0, score: 0, correctStreak: 0, answerXp: 0, rewards: [], attempts: [] };

function preference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function remember(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
}

function savedRoundSize(mode: Mode | 'repetition') {
  const saved = preference(`lexify-round-size-${mode}`);
  return roundSizes.find(size => String(size) === saved);
}

function App() {
  const [identity, setIdentity] = useState<{ ready: boolean; user: User | null }>({ ready: !supabase, user: null });
  const [language, setLanguage] = useState<Language>(() => preference('lexify-language') === 'sv' ? 'sv' : 'en');
  const copy = translations[language];
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `Lexify — ${copy.tagline}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy.description);
    remember('lexify-language', language);
  }, [language, copy]);
  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIdentity({ ready: true, user: session?.user ?? null });
    });
    return () => subscription.unsubscribe();
  }, []);
  if (!identity.ready) return <main className="content"><p role="status">{copy.opening}</p></main>;
  return <Workspace key={identity.user?.id ?? 'guest'} user={identity.user} language={language} onLanguageChange={setLanguage} />;
}

function Workspace({ user, language, onLanguageChange }: { user: User | null; language: Language; onLanguageChange: (language: Language) => void }) {
  const { progress: allProgress, dailyAttempts, dailyBonuses, repetition, dispatch, commitRound, status, sync } = useWorkspaceProgress(user?.id);
  const [session, setSession] = useState<Session | null>(null);
  const sourceLanguage = session?.sourceLanguage ?? language;
  const bank = useVocabulary(sourceLanguage);
  const translated = language !== sourceLanguage;
  const [dark, setDark] = useState(() => preference('lexify-theme') === 'dark');
  const [backgroundMotion, setBackgroundMotion] = useState(() => preference('lexify-background-motion') !== 'off');
  const [soundEnabled, setSoundEnabled] = useState(() => preference('lexify-answer-sound') !== 'off');
  const [exampleVisible, setExampleVisible] = useState(() => preference('lexify-show-example') === 'on');
  const [autoPronunciation, setAutoPronunciation] = useState(() => preference('lexify-auto-pronunciation') === 'on');
  const [readSelectedWord, setReadSelectedWord] = useState(() => preference('lexify-read-selected-word') === 'on');
  const speech = usePronunciation();
  const [view, setView] = useState<View>('home');
  const overviewGrid = useRef<HTMLElement>(null);
  const modeEntry = useRef<HTMLElement>(null);
  const modeEntryHeading = useRef<HTMLHeadingElement>(null);
  const [hasReturnedToOverview, setHasReturnedToOverview] = useState(false);
  const [exitDestination, setExitDestination] = useState<View | null>(null);
  const [selectedRoundSizes, setSelectedRoundSizes] = useState<Record<Mode, RoundSize>>(() => ({
    quiz: savedRoundSize('quiz') ?? defaultRoundSize,
    fill: savedRoundSize('fill') ?? defaultRoundSize,
    reverse: savedRoundSize('reverse') ?? defaultRoundSize,
  }));
  const [repetitionRoundSize, setRepetitionRoundSize] = useState<RepetitionRoundSize>(() => savedRoundSize('repetition') ?? 'all');
  const [today, setToday] = useState(dateKey);
  const [period, setPeriod] = useState(() => greetingPeriod(new Date()));
  const [search, setSearch] = useState('');
  useLayoutEffect(() => {
    const grid = overviewGrid.current;
    if (!grid) return;

    const copyBlocks = Array.from(grid.querySelectorAll('.mode-copy-content'));
    const alignCardCopy = () => {
      const height = Math.max(...copyBlocks.map(block => block.getBoundingClientRect().height));
      grid.style.setProperty('--mode-copy-height', `${height}px`);
    };

    alignCardCopy();
    const observer = new ResizeObserver(alignCardCopy);
    for (const block of copyBlocks) observer.observe(block);
    return () => observer.disconnect();
  }, [view]);
  useEffect(() => {
    window.scrollTo(0, 0);
    modeEntryHeading.current?.focus({ preventScroll: true });
  }, [view]);
  useEffect(() => {
    function focusDifficulty(event: KeyboardEvent) {
      const screen = modeEntry.current;
      if (!screen || !/^[1-3]$/.test(event.key) || event.defaultPrevented || event.isComposing || event.repeat ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (!(target instanceof HTMLElement) || target.closest('input, select, textarea, [contenteditable], dialog')) return;

      const level = screen.querySelector<HTMLButtonElement>(`button[aria-keyshortcuts="${event.key}"]:enabled`);
      if (!level) return;
      event.preventDefault();
      level.focus();
    }

    window.addEventListener('keydown', focusDifficulty);
    return () => window.removeEventListener('keydown', focusDifficulty);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    remember('lexify-theme', dark ? 'dark' : 'light');
  }, [dark]);
  useEffect(() => {
    const refresh = () => {
      const now = new Date();
      setToday(dateKey(now));
      setPeriod(greetingPeriod(now));
    };
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);

  const copy = translations[language];
  const progress = allProgress[sourceLanguage];
  const activity = sharedActivity(allProgress);
  const bonuses = sharedDailyBonuses(dailyBonuses);
  const name = displayName(user?.user_metadata.display_name);
  const accountInitial = Array.from(name || user?.email || 'G')[0].toLocaleUpperCase(language);
  const words = translated ? bank.words.map(word => localizedWord(word, language)) : bank.words;
  const activeMode = modes.find(mode => mode.id === view);
  const selectedRoundSize = activeMode ? selectedRoundSizes[activeMode.id] : defaultRoundSize;
  const lastLevel = activeMode && !session ? (preference(`lexify-last-level-${activeMode.id}`)
    ?? preference(`lexify-last-level-en-${activeMode.id}`) ?? preference(`lexify-last-level-sv-${activeMode.id}`)) : null;
  const saved = words.filter(word => progress.saved[word.id]);
  const wordById = new Map(bank.words.map(word => [word.id, word]));
  const repetitionWords = repetition.flatMap(({ id, mode }) => {
    const word = wordById.get(id);
    return word && (mode !== 'fill' || bank.contexts.get(id)?.length) ? [{ word, mode }] : [];
  });
  const due = saved.filter(word => progress.saved[word.id].due <= today);
  const nextReview = due.length === 0 ? saved.map(word => progress.saved[word.id].due).sort()[0] : undefined;
  const nextReviewDate = nextReview ? new Date(nextReview) : undefined;
  const modeCounts = modes.map(mode => ({ id: mode.id, count: activity.byMode[mode.id] ?? 0 }));
  const earlierExercises = activity.completed - modeCounts.reduce((total, mode) => total + mode.count, 0);
  const weakItems = weakWordItems(language, progress, today, bank);
  const todayCount = activity.byMode[`day:${today}`] ?? 0;
  const dailyCompleted = Math.min(dailyChallengeSize, activity.challenges[today] ?? 0);
  const dailyFinished = dailyCompleted === dailyChallengeSize;
  const totalXp = profileXp(allProgress, dailyBonuses);
  const { level, levelXp } = xpLevel(totalXp);
  const levelXpWidth = `${levelXp / xpPerLevel * 100}%`;
  const levelXpLabel = copy.xpProgress(levelXp, xpPerLevel);
  const questCopy = copy.dailyQuests;
  const pageTitles = {
    home: copy.overview, collection: copy.vocabulary, 'word-bank': copy.wordBank.title, daily: copy.dailyChallenge, weak: copy.weakPractice,
    repetition: copy.repetition, account: copy.profile,
    quiz: copy.modes.quiz.name, fill: copy.modes.fill.name, reverse: copy.modes.reverse.name,
  };
  const pageTitle = pageTitles[view];
  const current = session?.items[session.index];
  const item = translated && current?.translation ? current.translation : current;
  const exerciseInProgress = Boolean(item);
  const useWorkspaceColumn = view !== 'home';
  const done = Boolean(session?.items.length && session.index >= session.items.length);
  const bonus = session?.bonus;
  const challengeDate = session?.kind === 'daily' ? session.date : undefined;
  const dailyReplay = session?.kind === 'daily' && session.replayAttempts !== undefined;
  const missedWords = session?.kind === 'quiz' ? session.items.filter(question => session.missed.includes(question.id))
    .map(question => {
      const shown = translated && question.translation ? question.translation : question;
      return { id: shown.id, term: shown.prompt, definition: shown.answer };
    }) : [];
  const missedDue = missedWords.every(word => progress.saved[word.id]?.due <= today);

  function openExercise(next: Session | null, exerciseLanguage = language) {
    const original = next?.items[next.index];
    const question = next?.sourceLanguage && next.sourceLanguage !== exerciseLanguage && original?.translation
      ? original.translation : original;
    if (autoPronunciation && question?.mode === 'quiz') speech.pronounce(question.prompt, exerciseLanguage);
    else speech.stop();
    setSession(next);
  }

  function leaveFor(destination: View) {
    if (destination === 'daily') {
      startDaily();
      return;
    }
    if (destination === 'home' && view !== 'home') setHasReturnedToOverview(true);
    setView(destination);
    setSearch('');
    openExercise(null);
  }

  function navigate(destination: View) {
    if (exerciseInProgress && session?.kind !== 'daily') {
      setExitDestination(destination);
      return;
    }
    if (!exerciseInProgress || destination !== 'daily') leaveFor(destination);
  }

  function changeLanguage(value: Language) {
    if (value === language) return;
    onLanguageChange(value);
    if (!session) return;
    const next = { ...session };
    if (session.kind === 'daily') next.items = dailyItems(value, session.date);
    if (session.bonus) {
      const { date, item } = session.bonus;
      const localized = dailyWordItem(item.mode, value, date);
      if (localized) next.bonus = { date, item: localized };
    }
    openExercise(next, value);
  }

  function changeAnswerSound(enabled: boolean) {
    setSoundEnabled(enabled);
    remember('lexify-answer-sound', enabled ? 'on' : 'off');
  }

  function changeExampleVisibility(visible: boolean) {
    setExampleVisible(visible);
    remember('lexify-show-example', visible ? 'on' : 'off');
  }

  function changeAutoPronunciation(enabled: boolean) {
    setAutoPronunciation(enabled);
    remember('lexify-auto-pronunciation', enabled ? 'on' : 'off');
    if (enabled && item?.mode === 'quiz') speech.pronounce(item.prompt, language);
    else speech.stop();
  }

  function changeReadSelectedWord(enabled: boolean) {
    setReadSelectedWord(enabled);
    remember('lexify-read-selected-word', enabled ? 'on' : 'off');
    if (!enabled) speech.stop();
  }

  function playAnswerFeedback(correct: boolean) {
    if (soundEnabled) void playAnswerSound(correct);
  }

  function startQuiz(level: DifficultyLevel, roundSize: RoundSize, retryIds?: string[]) {
    const wordIds = retryIds ?? bank.levels.find(current => current.scoreKey === level.scoreKey)?.wordIds ?? level.wordIds;
    const items = bilingualRound(quizItems(sourceLanguage, wordIds, retryIds ? undefined : progress, bank, roundSize), sourceLanguage, bank);
    if (!items.length || (!retryIds && items.length !== roundSize)) return;
    if (!retryIds) remember(`lexify-last-level-quiz`, level.scoreKey);
    openExercise({ ...initialRound, sourceLanguage, kind: 'quiz', level, roundSize, retry: Boolean(retryIds), items, missed: [] });
    setView('quiz');
  }

  function startPractice(mode: Exclude<Mode, 'quiz'>, level: DifficultyLevel, roundSize: RoundSize) {
    const wordIds = bank.levels.find(current => current.scoreKey === level.scoreKey)?.wordIds ?? level.wordIds;
    const items = bilingualRound(practiceItems(mode, sourceLanguage, wordIds, progress, dateKey(), bank, roundSize), sourceLanguage, bank);
    if (items.length !== roundSize) return;
    remember(`lexify-last-level-${mode}`, level.scoreKey);
    openExercise({ ...initialRound, sourceLanguage, kind: 'practice', mode, level, roundSize, items });
  }

  function endSession() {
    if (session?.kind === 'weak') navigate('account');
    else if (session?.kind === 'daily' && dailyReplay) startDaily(language, session.date);
    else if (session?.kind === 'daily') navigate('home');
    else navigate(view);
  }

  function startWeakPractice() {
    const date = dateKey();
    const items = bilingualRound(weakWordItems(sourceLanguage, progress, date, bank), sourceLanguage, bank);
    setToday(date);
    if (!items.length) return;
    openExercise({ ...initialRound, sourceLanguage, kind: 'weak', items });
    setView('weak');
  }

  function startRepetition() {
    const items = bilingualRound(repetitionItems(repetitionWords, bank, repetitionRoundSize), sourceLanguage, bank);
    if (!items.length) return;
    openExercise({ ...initialRound, sourceLanguage, kind: 'repetition', items });
  }

  function startDaily(exerciseLanguage = language, date = dateKey()) {
    const items = dailyItems(exerciseLanguage, date);
    setToday(dateKey());
    const index = Math.min(items.length, activity.challenges[date] ?? 0);
    const answers = dailyAnswers(index, date, dailyAttempts);
    const score = answers.filter(answer => answer?.correct).length;
    const correctStreak = answers.reduce((count, answer) => answer?.correct ? count + 1 : 0, 0);
    const last = items.at(-1)!;
    const bonusItem = index === items.length && answers.at(-1) && !bonuses[dailyBonusKey(date, last.mode, date)]
      ? dailyWordItem(last.mode, exerciseLanguage, date) : undefined;
    const bonus = bonusItem ? { date, item: bonusItem } : undefined;
    openExercise({ ...initialRound, kind: 'daily', date, items, index, score, correctStreak, bonus }, exerciseLanguage);
    setView('daily');
  }

  function replayDaily() {
    if (session?.kind !== 'daily') return;
    openExercise({ ...initialRound, kind: 'daily', date: session.date, items: session.items, replayAttempts: {} });
  }

  function toggleWord(id: string) {
    dispatch(newEvent(sourceLanguage, { type: 'word', word: id, review: progress.saved[wordId(id)] ? null : { due: dateKey(), interval: 0 } }));
  }

  function scheduleMissed() {
    dispatch(newEvent(sourceLanguage, { type: 'schedule', words: missedWords.map(word => word.id), today: dateKey() }));
  }

  function recordRepetitionAnswer(correct: boolean) {
    if (item) {
      dispatch(newEvent(sourceLanguage, { type: 'attempt', mode: 'repetition', exercise: item.id,
        exerciseMode: item.mode, date: dateKey(), correct }));
    }
  }

  function resolveAnswer(correct: boolean, response: string, letterHints: number) {
    if (!session || !item) return;
    if (session.kind === 'daily') saveDailyAnswer(correct, response, letterHints);
    else if (!exceedsLetterHintLimit(letterHints) && (!correct || session.kind === 'repetition')) {
      recordRepetitionAnswer(correct);
    }
  }

  function saveDailyAnswer(correct: boolean, response: string, letterHints: number) {
    if (session?.kind !== 'daily' || !item) return;
    const now = new Date();
    const question = session.index + 1;
    const key = `${session.date}:${question}`;
    const id = `daily:${key}`;
    const answer = {
      type: 'attempt' as const, mode: item.mode, exercise: item.id, date: dateKey(now), correct,
      challenge: { date: session.date, question, total: session.items.length, response: response.trim().slice(0, dailyResponseLimit) },
    };
    if (session.replayAttempts) {
      setSession({
        ...session,
        replayAttempts: { ...session.replayAttempts, [key]: { ...answer, id, language, at: now.getTime() } },
      });
      return;
    }
    if ((activity.challenges[session.date] ?? 0) >= question) return;
    const review = item.mode === 'reverse' ? reviewAnswer(progress.saved[wordId(item.id)], correct, now) : undefined;
    dispatch(newEvent(language, {
      ...answer,
      tracksRepetition: true,
      ...(letterHints > 0 && { letterHints }),
      ...(exceedsLetterHintLimit(letterHints) && { letterHintLimitExceeded: true }),
      review: review && { word: item.id, ...review },
    }, id));
  }

  function advance(correct: boolean, letterHints: number) {
    if (!session || !item) return;
    const now = new Date();
    const date = dateKey(now);
    const next = {
      ...session,
      index: session.index + 1,
      score: session.score + Number(correct),
      correctStreak: correct ? session.correctStreak + 1 : 0,
      answerXp: session.answerXp + (!dailyReplay && correct ? answerXpAfterHints(letterHints) : 0),
    };
    if (next.kind === 'quiz' && !correct) next.missed = [...next.missed, item.id];
    const finished = next.index === next.items.length;
    const quizKey = next.kind === 'quiz' && !next.retry && finished
      ? quizScoreKey(next.level.scoreKey, next.roundSize) : undefined;
    if (next.kind === 'quiz' && quizKey) next.newRecord = next.score > (progress.bestQuiz[quizKey] ?? 0);

    if (next.kind !== 'daily') {
      const review = item.mode === 'reverse' ? reviewAnswer(progress.saved[wordId(item.id)], correct, now) : undefined;
      next.attempts = [...next.attempts, newEvent(sourceLanguage, {
        type: 'attempt', mode: item.mode, exercise: item.id, date, correct,
        tracksRepetition: true,
        ...(letterHints > 0 && { letterHints }),
        ...(exceedsLetterHintLimit(letterHints) && { letterHintLimitExceeded: true }),
        review: review && { word: item.id, ...review },
        quiz: quizKey ? { level: quizKey, score: next.score } : undefined,
      })];
    }
    if (finished) {
      const bonusDate = challengeDate ?? date;
      if (next.kind !== 'repetition' && (dailyReplay || !bonuses[dailyBonusKey(bonusDate, item.mode, challengeDate)])) {
        const bonusItem = dailyWordItem(item.mode, language, bonusDate);
        if (bonusItem) next.bonus = { date: bonusDate, item: bonusItem };
      }
      if (next.kind === 'daily') {
        next.finishedHere = true;
      } else {
        const attempts = next.attempts;
        const updated = commitRound(attempts);
        next.attempts = [];
        const dates = new Set(attempts.flatMap(event => event.type === 'attempt' ? [event.date] : []));
        const updatedActivity = sharedActivity(updated);
        next.rewards = [...dates].flatMap(day => newQuestRewards(language, day, activity, updatedActivity));
        next.resultXp = profileXp(updated, dailyBonuses);
      }
    }
    setToday(date);
    openExercise(next);
  }

  const visibleWords = saved.filter(word => wordMatchesSearch(word, search));
  const accountCard = <Account user={user} language={language} status={status} onSync={() => { void sync(); }} />;
  const pageMode = view === 'daily' || view === 'repetition' ? view : activeMode?.id;
  return <div className="app-shell" data-mode={pageMode} data-mode-entry={activeMode && !session ? true : undefined}>
    <aside className="sidebar">
      <button className="brand" onClick={() => navigate('home')}><span className="brand-mark">L<span>.</span></span><span>Lexify<small>{copy.tagline}</small></span></button>
      <nav aria-label={copy.mainNavigation}>
        <div className="nav-caption">{copy.startSection}</div>
        <button className={view === 'home' ? 'nav active' : 'nav'} onClick={() => navigate('home')}><span aria-hidden="true">⌂</span>{copy.overview}</button>
        <button className={view === 'collection' ? 'nav active' : 'nav'} onClick={() => navigate('collection')}>
          <span aria-hidden="true">▤</span>{copy.vocabulary}
          {saved.length > 0 && <small>{saved.length}</small>}
        </button>
        <button className={view === 'word-bank' ? 'nav active' : 'nav'} onClick={() => navigate('word-bank')}
          aria-current={view === 'word-bank' ? 'page' : undefined}>
          <span aria-hidden="true">⌕</span>{copy.wordBank.title}
        </button>
        <div className="nav-caption training-caption">{copy.training}</div>
        <button className={view === 'repetition' ? 'nav active' : 'nav'} data-mode="repetition" onClick={() => navigate('repetition')}
          aria-current={view === 'repetition' ? 'page' : undefined}>
          <span className="nav-mode-icon" aria-hidden="true">↻</span>{copy.repetition}<small>{repetitionWords.length}</small>
        </button>
        <button className={view === 'daily' ? 'nav active' : 'nav'} data-mode="daily" onClick={() => navigate('daily')}
          aria-current={view === 'daily' ? 'page' : undefined} aria-description={dailyFinished ? copy.dailyFinished : undefined}>
          <span className="nav-mode-icon" aria-hidden="true">✦</span>{copy.dailyChallenge}
          {dailyFinished && <span className="nav-check" aria-hidden="true">✓</span>}
        </button>
        {modes.map(mode => <button key={mode.id} className={view === mode.id ? 'nav active' : 'nav'} data-mode={mode.id}
          aria-current={view === mode.id ? 'page' : undefined} onClick={() => navigate(mode.id)}>
          <span className="nav-mode-icon" aria-hidden="true">{mode.icon}</span>{copy.modes[mode.id].name}{mode.id === 'reverse' && due.length > 0 && <small>{due.length}</small>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <button className="theme-toggle" onClick={() => setDark(!dark)}>{dark ? `☀ ${copy.lightMode}` : `☾ ${copy.darkMode}`}</button>
        <div className="guest">
          <button type="button" className="sidebar-account" onClick={() => navigate('account')}
            aria-current={view === 'account' ? 'page' : undefined} aria-description={user ? copy.profile : undefined}>
            <span className="avatar" aria-hidden="true">{accountInitial}</span>
            <span className="sidebar-account-details">
              {user
                ? <b>{name || copy.accountWorkspace} <span aria-hidden="true">→</span></b>
                : <span className="guest-profile-label">{copy.profile} <span aria-hidden="true">→</span></span>}
              <span className="sidebar-account-xp">
                <span className="sidebar-account-level">{copy.profileLevel(level)}</span>
                <span>{levelXpLabel}</span>
              </span>
              <span className="meter sidebar-account-meter" aria-hidden="true">
                <span style={{ width: levelXpWidth }} />
              </span>
              <small>{user ? copy.syncStatus[status] : `${copy.guestWorkspace} · ${copy.guestProgress}`}</small>
            </span>
          </button>
        </div>
      </div>
    </aside>
    <main className="app-main">
      {pageMode && <div key={pageMode} className="mode-background" data-motion={backgroundMotion ? undefined : 'off'} aria-hidden="true" />}
      <header className="topbar">
        <div><span className="crumb">Lexify / </span>{pageTitle}</div>
        <time className="topbar-date" dateTime={today}>
          {new Intl.DateTimeFormat(language === 'sv' ? 'sv-SE' : 'en-GB', {
            dateStyle: 'full', timeZone: 'UTC',
          }).format(new Date(today))}
        </time>
        <div className="topbar-controls">
          <span className="streak">{copy.streak(streak(activity.days))} <span aria-hidden="true">✦</span></span>
          <LanguagePicker language={language} label={copy.language} onChange={changeLanguage} />
          <button className="secondary small account-button" aria-current={view === 'account' ? 'page' : undefined}
            onClick={() => navigate('account')}>{copy.profile}</button>
        </div>
      </header>
      {view !== 'home' && <button type="button" className="overview-back" onClick={() => navigate(view === 'weak' ? 'account' : 'home')}>
        <span aria-hidden="true">←</span> {view === 'weak' ? copy.profile : copy.overview}
      </button>}
      <div className={`content${useWorkspaceColumn ? ' workspace-column' : ''}${session ? ' training-content' : ''}`}>
        {view === 'home' && <div className={hasReturnedToOverview ? 'overview-greeting-entrance' : undefined}>
          <OverviewGreeting key={language} language={language} today={today} period={period} name={name} />
        </div>}
        {view === 'home' && <>
          <section ref={overviewGrid} className="overview-grid" aria-label={`${copy.wordOfTheDay} · ${copy.trainingModes}`}>
            <WordOfTheDay language={language} date={today} />
            <OverviewModeCard
              mode="daily" icon={dailyFinished ? '✓' : '↯'} title={copy.dailyChallenge} complete={dailyFinished}
              description={dailyFinished ? copy.dailyFinished : dailyCompleted ? copy.dailyProgress(dailyCompleted, dailyChallengeSize) : copy.dailyDescription(dailyChallengeSize)}
              onClick={() => navigate('daily')}
            />
            {modes.map(mode => <OverviewModeCard
              key={mode.id} mode={mode.id} icon={mode.icon} title={copy.modes[mode.id].name}
              description={copy.modes[mode.id].description}
              detail={mode.id === 'reverse' && due.length > 0 ? copy.wordsDue(due.length) : undefined}
              onClick={() => navigate(mode.id)}
            />)}
            <OverviewModeCard
              mode="repetition" icon="↻" title={copy.repetition} count={repetitionWords.length}
              description={repetitionWords.length ? copy.repetitionCardDescription : copy.repetitionEmpty}
              onClick={() => navigate('repetition')}
            />
          </section>
          <section className="daily-quests" aria-labelledby="daily-quests-heading">
            <h2 id="daily-quests-heading">{questCopy.title}</h2>
            <ul className="daily-quest-list">
              {dailyQuests(language, today, activity).map(({ title, current, target, xp }) => {
                const count = Math.min(current, target);
                const complete = count === target;
                return <li key={title} data-complete={complete}>
                  <h3>{title}</h3>
                  <div className="meter daily-quest-meter" aria-hidden="true">
                    <div style={{ width: `${count / target * 100}%` }} />
                  </div>
                  <div className="daily-quest-summary">
                    <span>{complete ? <><span aria-hidden="true">✓ </span>{questCopy.complete}</> : `${count} / ${target}`}</span>
                    <span className="daily-quest-reward">+{xp} XP</span>
                  </div>
                </li>;
              })}
              <DailyWordQuest language={language} date={today} bonuses={bonuses} />
            </ul>
          </section>
        </>}
        {view === 'account' && <>
          <div className="page-heading">
            <h1>{pageTitle}</h1>
            {!user && <p className="profile-guest-status">
              <strong>{copy.account.guestMode}</strong>
              <span>{copy.guestProgress}</span>
            </p>}
          </div>
          {!user && accountCard}
          <section className="profile-progress" aria-labelledby="profile-progress-heading">
            <h2 id="profile-progress-heading">{copy.progress}</h2>
            <dl className="profile-progress-stats">
              <div>
                <dt>{copy.exercisesCompleted}</dt>
                <dd>
                  <strong>{activity.completed}</strong>
                  <ul className="profile-mode-counts">
                    {modeCounts.map(({ id, count }) => <li key={id} data-mode={id}>
                      <span>{copy.modes[id].name}</span><b>{count}</b>
                    </li>)}
                    {earlierExercises > 0 && <li><span>{copy.earlierExercises}</span><b>{earlierExercises}</b></li>}
                  </ul>
                </dd>
              </div>
              <div>
                <dt>{copy.wordsCollected}</dt>
                <dd>
                  <strong>{saved.length}</strong>
                  {saved.length > 0 ? <>
                    <p>{saved.slice(0, 3).map(word => word.term).join(' · ')}</p>
                    <button type="button" className="text-button profile-stat-link" onClick={() => navigate('collection')}>
                      {copy.viewSavedWords}<span aria-hidden="true"> →</span>
                    </button>
                  </> : <p>{copy.saveWordsHint}</p>}
                </dd>
              </div>
              <div>
                <dt>{copy.readyToReview}</dt>
                <dd>
                  <strong>{due.length}</strong>
                  <p>{due.length > 0 ? due.slice(0, 3).map(word => word.term).join(' · ')
                    : nextReviewDate && Number.isFinite(nextReviewDate.getTime())
                    ? copy.nextReview(nextReviewDate.toLocaleDateString(language, { day: 'numeric', month: 'short', timeZone: 'UTC' }))
                    : copy.noReviewsDue}</p>
                </dd>
              </div>
              <div>
                <dt>{copy.dailyGoal}</dt>
                <dd><strong>{todayCount}<small> / {dailyPracticeGoal}</small></strong>
                  <div className="meter" aria-hidden="true"><div style={{ width: `${Math.min(100, todayCount / dailyPracticeGoal * 100)}%` }} /></div>
                  <p>{todayCount >= dailyPracticeGoal ? copy.dailyGoalReached : copy.dailyGoalRemaining(dailyPracticeGoal - todayCount)}</p>
                </dd>
              </div>
            </dl>
            <section className="daily-card profile-review" aria-labelledby="profile-review-heading">
              <div><h3 id="profile-review-heading">{copy.weakPractice}</h3><p>{weakItems.length ? copy.weakDescription : copy.weakEmpty}</p></div>
              <button type="button" className="secondary" disabled={!weakItems.length} onClick={startWeakPractice}>
                {copy.startWeakPractice}<span aria-hidden="true">→</span>
              </button>
            </section>
          </section>
          <section className="profile-level" aria-labelledby="profile-level-heading">
            <div className="profile-level-heading">
              <h2 id="profile-level-heading">{copy.profileLevel(level)}</h2>
              <span>{levelXpLabel}</span>
            </div>
            <div className="meter" aria-hidden="true"><div style={{ width: levelXpWidth }} /></div>
            <p className="profile-level-next">{copy.xpToNextLevel(xpPerLevel - levelXp, level + 1)}</p>
            <p>{copy.xpPerAnswer(xpPerCorrectAnswer, xpPerCorrectBonus)}</p>
          </section>
          <ProfileXpHistory language={language} today={today} totals={profileXpByDate(allProgress, dailyBonuses)}
            activityDays={Object.values(allProgress).flatMap(({ days }) => days)} />
          {user && accountCard}
        </>}
        {view === 'collection' && <>
          <div className="page-heading"><h1>{pageTitle}</h1><p>{copy.vocabularyDescription}</p></div>
          {saved.length ? <>
            <input className="search" aria-label={copy.searchSavedWords} placeholder={copy.searchPlaceholder} value={search} onChange={event => setSearch(event.target.value)} />
            <div className="word-grid">{visibleWords.map(word => <article className="word-card" key={word.id}>
              <div className="word-heading"><h3 lang={language}>{word.term}</h3><button className="text-button" onClick={() => toggleWord(word.id)}>{copy.removeWord}</button></div>
              <small>{progress.saved[word.id].due <= today ? copy.dueNow : copy.reviewDate(progress.saved[word.id].due)}</small>
              <p lang={language}>{word.definition}</p><blockquote lang={language}>{word.example}</blockquote>
            </article>)}</div>
            {!visibleWords.length && <p className="muted">{copy.noMatches}</p>}
          </> : <div className="empty"><h2>{copy.noSavedWords}</h2><button className="primary" onClick={() => navigate('quiz')}>{copy.startWordQuiz} →</button></div>}
        </>}
        {view === 'word-bank' && <WordBank bank={bank} language={language} saved={progress.saved} onToggleWord={toggleWord} />}
        {((activeMode && session) || view === 'daily' || view === 'weak' || (view === 'repetition' && session)) && <div className="page-heading">
          <h1>{pageTitle}</h1>
        </div>}
        {view === 'repetition' && !session && <section className="mode-entry" aria-labelledby="repetition-entry-title">
          <header className="mode-entry-cover" data-mode="repetition">
            <span className="mode-icon" aria-hidden="true">↻</span>
            <div>
              <h1 id="repetition-entry-title" ref={modeEntryHeading} tabIndex={-1}>{pageTitle}</h1>
              <p>{copy.repetitionDescription}</p>
            </div>
          </header>
          <div className="mode-entry-settings">
            {repetitionWords.length ? <>
              <div className="quiz-setup">
                <button type="button" className="primary" onClick={startRepetition}>
                  {copy.startRepetition}<span aria-hidden="true">→</span>
                </button>
                <label>
                  {copy.quizRoundSize}
                  <select className="language-select" value={repetitionRoundSize} onChange={event => {
                    const value = event.target.value;
                    const size = roundSizes.find(option => String(option) === value) ?? 'all';
                    remember('lexify-round-size-repetition', String(size));
                    setRepetitionRoundSize(size);
                  }}>
                    <option value="all">{copy.allRoundWords}</option>
                    {roundSizes.map(size => <option key={size} value={size}>{size}</option>)}
                  </select>
                </label>
              </div>
              <section className="missed-words repetition-words" aria-labelledby="repetition-words-heading">
                <h2 id="repetition-words-heading">{copy.wordsDue(repetitionWords.length)}</h2>
                <dl>{repetitionWords.map(({ word }) => <div key={word.id} lang={language}>
                  <dt>{word.term}</dt><dd>{word.definition}</dd>
                </div>)}</dl>
              </section>
            </> : <p className="muted">{copy.repetitionEmpty}</p>}
          </div>
        </section>}
        {activeMode && !session && <section key={activeMode.id} ref={modeEntry} className="mode-entry" aria-labelledby="mode-entry-title">
          <header className="mode-entry-cover" data-mode={activeMode.id}>
            <span className="mode-icon" aria-hidden="true">{activeMode.icon}</span>
            <div>
              <h1 id="mode-entry-title" ref={modeEntryHeading} tabIndex={-1}>{pageTitle}</h1>
              <p>{copy.modes[activeMode.id].description}</p>
            </div>
          </header>
          <div className="mode-entry-settings">
            <div className="quiz-setup">
              <h2 className="quiz-level-heading">{copy.chooseLevel}</h2>
              <label>
                {activeMode.id === 'quiz' ? copy.quizRoundSize : copy.practiceRoundSize}
                <select className="language-select" value={selectedRoundSize} onChange={event => {
                  const size = roundSizes.find(size => String(size) === event.target.value);
                  if (size === undefined) return;
                  remember(`lexify-round-size-${activeMode.id}`, String(size));
                  setSelectedRoundSizes(current => ({ ...current, [activeMode.id]: size }));
                }}>
                  {roundSizes.map(size => <option key={size} value={size}>{size}</option>)}
                </select>
              </label>
            </div>
            <div className="quiz-levels">{bank.levels.map((level, index) => {
              const mode = activeMode.id;
              const best = progress.bestQuiz[quizScoreKey(level.scoreKey, selectedRoundSize)];
              const dueCount = mode === 'reverse' ? due.filter(word => level.wordIds.includes(word.id)).length : 0;
              const available = mode === 'fill'
                ? level.wordIds.filter(id => bank.contexts.get(id)?.length).length
                : level.wordIds.length;
              const lastPlayed = level.scoreKey === lastLevel;
              return <button key={level.scoreKey} className="secondary" data-last-played={lastPlayed || undefined}
                aria-keyshortcuts={available < selectedRoundSize ? undefined : String(index + 1)} disabled={available < selectedRoundSize} onClick={() =>
                mode === 'quiz' ? startQuiz(level, selectedRoundSize) : startPractice(mode, level, selectedRoundSize)
              }>
                <span>{copy.levels[level.name]}{lastPlayed && <small className="last-played-level">{copy.lastPlayedLevel}</small>}</span>
                {mode === 'quiz'
                  ? best !== undefined && <small>{copy.bestScore(best, selectedRoundSize)}</small>
                  : dueCount > 0 && <small>{copy.wordsDue(dueCount)}</small>}
              </button>;
            })}</div>
          </div>
        </section>}
        {session && bonus && <DailyWordBonus item={bonus.item} language={language} earnsXp={!dailyReplay}
          onAnswer={correct => {
            playAnswerFeedback(correct);
            if (dailyReplay) return;
            const bonusId = challengeDate ? `challenge:${challengeDate}` : `practice:${bonus.date}:${bonus.item.mode}`;
            dispatch(newEvent(language, {
              type: 'attempt', mode: 'daily-word-bonus', bonusMode: bonus.item.mode, exercise: bonus.item.id,
              date: bonus.date, correct, challengeDate, tracksRepetition: true,
            }, `daily-word-bonus:${bonusId}`));
          }}
          onContinue={() => {
            const key = dailyBonusKey(bonus.date, bonus.item.mode, challengeDate);
            const earned = !dailyReplay && bonuses[key] === 'correct';
            const rewards = earned
              ? [...session.rewards, { key, title: copy.dailyWordBonus, xp: xpPerCorrectBonus }]
              : session.rewards;
            setSession({ ...session, bonus: undefined, rewards, resultXp: totalXp });
          }} />}
        {session && done && !bonus && (session.kind === 'daily' ? <section className="exercise-card complete">
          <span className="mode-icon" aria-hidden="true">✓</span>
          <h2>{dailyReplay ? copy.roundComplete : copy.dailyComplete}</h2>
          <DailyChallengeResult key={session.date} items={session.items} language={language} date={session.date}
            attempts={session.replayAttempts ?? dailyAttempts} finishedHere={Boolean(session.finishedHere)}
            bonusEarned={!dailyReplay && bonuses[dailyBonusKey(session.date, session.items[0].mode, session.date)] === 'correct'}
            onReplay={replayDaily} onShowOriginal={dailyReplay ? () => startDaily(language, session.date) : undefined} />
        </section> : <section className="exercise-card complete round-result">
          <RoundResult language={language} score={session.score} total={session.items.length}
            difficulty={session.kind === 'weak' || session.kind === 'repetition' ? undefined : session.kind === 'quiz' && session.retry ? copy.missedWords : copy.levels[session.level.name]}
            newRecord={session.kind === 'quiz' && session.newRecord} answerXp={session.answerXp}
            rewards={session.rewards.map(reward => {
              const [date, index] = reward.key.split(':');
              const title = dailyQuests(language, date, activity)[Number(index)]?.title ?? copy.dailyWordBonus;
              return { ...reward, title };
            })} totalXp={session.resultXp ?? totalXp} />
          <div className="result-actions">
            {session.kind === 'practice' && <button className="primary" onClick={() => startPractice(session.mode, session.level, session.roundSize)}>{copy.practiceAgain}</button>}
            {session.kind === 'quiz' && <>
              {missedWords.length > 0 && <button className="primary" onClick={() => startQuiz(session.level, session.roundSize, session.missed)}>{copy.retryMissedWords}</button>}
              <button className={missedWords.length > 0 ? 'secondary' : 'primary'} onClick={() => startQuiz(session.level, session.roundSize)}>{copy.replayLevel}</button>
            </>}
            {session.kind === 'repetition' ? <>
              {repetitionWords.length > 0 && <button className="primary" onClick={startRepetition}>{copy.continueRepetition}</button>}
              <button className={repetitionWords.length > 0 ? 'text-button' : 'primary'} onClick={endSession}>{copy.backToRepetition}</button>
            </> : <button className={session.kind === 'weak' ? 'primary' : 'text-button'} onClick={endSession}>
              {session.kind === 'weak' ? copy.backToProfile : copy.changeDifficulty}
            </button>}
          </div>
          {missedWords.length > 0 && <section className="missed-words" aria-labelledby="missed-words-heading">
            <h3 id="missed-words-heading">{copy.revisitWords} <span>({missedWords.length})</span></h3>
            <dl>{missedWords.map(word => <div key={word.id} lang={language}><dt>{word.term}</dt><dd>{word.definition}</dd></div>)}</dl>
            <button className="secondary" disabled={missedDue} onClick={scheduleMissed}>{missedDue ? copy.scheduledInReverse : copy.scheduleInReverse}</button>
          </section>}
        </section>)}
        {session && item && <ExerciseCard key={`${item.mode}:${wordId(item.id)}:${session.index}`}
          item={item} language={language} index={session.index} total={session.items.length}
          label={session.kind === 'daily' || session.kind === 'repetition' ? copy.modes[item.mode].name : session.kind === 'weak' ? copy.weakPractice : session.kind === 'quiz' && session.retry ? copy.missedWords : copy.levels[session.level.name]}
          instruction={copy.modes[item.mode].instruction}
          saved={Boolean(progress.saved[wordId(item.id)])} onSave={toggleWord}
          correctStreak={session.correctStreak} previouslyMissed={session.kind === 'repetition' || Boolean(progress.misses[wordId(item.id)])}
          bonusNext={session.kind !== 'repetition' && (dailyReplay || !bonuses[dailyBonusKey(challengeDate ?? today, item.mode, challengeDate)])}
          quizExamples={session.kind === 'quiz' && item.mode === 'quiz'
            ? quizExamples(item, language, translated ? undefined : bank.contexts.get(item.id)) : undefined}
          exampleVisible={exampleVisible} onExampleVisibilityChange={changeExampleVisibility}
          soundEnabled={soundEnabled} onSoundChange={changeAnswerSound} onAnswer={playAnswerFeedback}
          onResolve={resolveAnswer}
          onLetterHintLimitExceeded={dailyReplay ? undefined : () => recordRepetitionAnswer(false)}
          earnsXp={!dailyReplay}
          pronunciation={item.mode === 'quiz' && speech.supported ? {
            automatic: autoPronunciation, speaking: speech.speaking, unavailable: speech.unavailable,
            onChange: changeAutoPronunciation, onPlay: () => speech.pronounce(item.prompt, language),
          } : undefined}
          choicePronunciation={item.mode === 'fill' && speech.supported ? {
            enabled: readSelectedWord, unavailable: speech.unavailable,
            onChange: changeReadSelectedWord, onPlay: word => speech.pronounce(word, language),
          } : undefined}
          onEnd={endSession} onAdvance={advance} />}
      </div>
      <footer>
        Lexify <span>·</span> {copy.tagline}
        {pageMode && <button className="background-motion-toggle" type="button" role="switch" aria-checked={backgroundMotion} onClick={() => {
          const enabled = !backgroundMotion;
          setBackgroundMotion(enabled);
          remember('lexify-background-motion', enabled ? 'on' : 'off');
        }}>
          {copy.backgroundMotion}<span className="background-motion-track" aria-hidden="true" />
        </button>}
      </footer>
    </main>
    {exitDestination && <ExitExerciseDialog language={language} onContinue={() => setExitDestination(null)}
      onExit={() => {
        setExitDestination(null);
        leaveFor(exitDestination);
      }} />}
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
