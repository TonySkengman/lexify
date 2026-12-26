import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { User } from '@supabase/supabase-js';
import { Account } from './Account';
import { defaultRoundSize, modes, quizScoreKey, roundSizes, type DifficultyLevel, type Language, type Mode, type RoundSize } from './content';
import { ExerciseCard } from './ExerciseCard';
import { dailyGoal, dailyItems, practiceItems, quizItems, weakWordItems, type PracticeItem } from './practice';
import { dateKey, reviewAnswer, streak } from './progress';
import { newEvent } from './progress-events';
import { supabase } from './supabase';
import { translations } from './translations';
import { useVocabulary } from './useVocabulary';
import { useWorkspaceProgress } from './useWorkspaceProgress';
import './styles.css';

type View = 'home' | 'collection' | 'daily' | 'weak' | 'account' | Mode;
type Session = { items: PracticeItem[]; index: number } & (
  | { kind: 'practice'; mode: Exclude<Mode, 'quiz'>; level: DifficultyLevel; roundSize: RoundSize }
  | { kind: 'quiz'; level: DifficultyLevel; roundSize: RoundSize; missed: string[]; retry: boolean }
  | { kind: 'daily'; date: string }
  | { kind: 'weak' }
);

function preference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function remember(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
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
  const { progress: allProgress, dispatch, status, sync, offerImport, finishImport } = useWorkspaceProgress(user?.id);
  const bank = useVocabulary(language);
  const [dark, setDark] = useState(() => preference('lexify-theme') === 'dark');
  const [view, setView] = useState<View>('home');
  const [session, setSession] = useState<Session | null>(null);
  const [selectedRoundSizes, setSelectedRoundSizes] = useState<Record<Mode, RoundSize>>({
    quiz: defaultRoundSize,
    fill: defaultRoundSize,
    reverse: defaultRoundSize,
  });
  const [today, setToday] = useState(dateKey);
  const [search, setSearch] = useState('');
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    remember('lexify-theme', dark ? 'dark' : 'light');
  }, [dark]);
  useEffect(() => {
    const refresh = () => setToday(dateKey());
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);

  const copy = translations[language];
  const progress = allProgress[language];
  const words = bank.words;
  const activeMode = modes.find(mode => mode.id === view);
  const selectedRoundSize = activeMode ? selectedRoundSizes[activeMode.id] : defaultRoundSize;
  const saved = words.filter(word => progress.saved[word.id]);
  const due = saved.filter(word => progress.saved[word.id].due <= today);
  const weakItems = weakWordItems(language, progress, today, bank);
  const todayCount = progress.byMode[`day:${today}`] ?? 0;
  const dailyCompleted = Math.min(dailyGoal, progress.challenges[today] ?? 0);
  const pageTitles = {
    home: copy.overview, collection: copy.vocabulary, daily: copy.dailyChallenge, weak: copy.weakPractice, account: copy.accountPage,
    quiz: copy.modes.quiz.name, fill: copy.modes.fill.name, reverse: copy.modes.reverse.name,
  };
  const pageTitle = pageTitles[view];
  const item = session?.items[session.index];
  const done = Boolean(session?.items.length && session.index >= session.items.length);
  const missedWords = session?.kind === 'quiz' ? words.filter(word => session.missed.includes(word.id)) : [];
  const missedDue = missedWords.every(word => progress.saved[word.id]?.due <= today);

  function navigate(next: View) {
    setView(next);
    setSearch('');
    setSession(null);
  }

  function changeLanguage(value: Language) {
    onLanguageChange(value);
    navigate('home');
  }

  function startQuiz(level: DifficultyLevel, roundSize: RoundSize, retryIds?: string[]) {
    const wordIds = retryIds ?? bank.levels.find(current => current.scoreKey === level.scoreKey)?.wordIds ?? level.wordIds;
    const items = quizItems(language, wordIds, retryIds ? undefined : progress, bank, roundSize);
    if (!items.length || (!retryIds && items.length !== roundSize)) return;
    setSession({ kind: 'quiz', level, roundSize, retry: Boolean(retryIds), items, index: 0, missed: [] });
    setView('quiz');
  }

  function startPractice(mode: Exclude<Mode, 'quiz'>, level: DifficultyLevel, roundSize: RoundSize) {
    const wordIds = bank.levels.find(current => current.scoreKey === level.scoreKey)?.wordIds ?? level.wordIds;
    const items = practiceItems(mode, language, wordIds, progress, dateKey(), bank, roundSize);
    if (items.length !== roundSize) return;
    setSession({ kind: 'practice', mode, level, roundSize, items, index: 0 });
  }

  function endSession() {
    if (session?.kind === 'daily' || session?.kind === 'weak') navigate('home');
    else setSession(null);
  }

  function startWeakPractice() {
    const date = dateKey();
    const items = weakWordItems(language, progress, date, bank);
    setToday(date);
    if (!items.length) return;
    setSession({ kind: 'weak', items, index: 0 });
    setView('weak');
  }

  function startDaily() {
    const date = dateKey();
    const items = dailyItems(language, date);
    setToday(date);
    setSession({ kind: 'daily', date, items, index: Math.min(items.length, progress.challenges[date] ?? 0) });
    setView('daily');
  }

  function toggleWord(id: string) {
    dispatch(newEvent(language, { type: 'word', word: id, review: progress.saved[id] ? null : { due: dateKey(), interval: 0 } }));
  }

  function scheduleMissed() {
    dispatch(newEvent(language, { type: 'schedule', words: missedWords.map(word => word.id), today: dateKey() }));
  }

  function advance(correct: boolean) {
    if (!session || !item) return;
    const now = new Date();
    const date = dateKey(now);
    const next = { ...session, index: session.index + 1 };
    if (next.kind === 'quiz' && !correct) next.missed = [...next.missed, item.id];

    const review = item.mode === 'reverse' ? reviewAnswer(progress.saved[item.id], correct, now) : undefined;
    const challenge = next.kind === 'daily' ? { date: next.date, question: next.index } : undefined;
    const eventId = challenge ? `daily:${language}:${challenge.date}:${challenge.question}` : undefined;
    if (!challenge || (progress.challenges[challenge.date] ?? 0) < challenge.question) {
      dispatch(newEvent(language, {
        type: 'attempt', mode: item.mode, exercise: item.id, date, correct, challenge,
        review: review && { word: item.id, ...review },
        quiz: next.kind === 'quiz' && !next.retry && next.index === next.items.length
          ? { level: quizScoreKey(next.level.scoreKey, next.roundSize), score: next.items.length - next.missed.length } : undefined,
      }, eventId));
    }
    setToday(date);
    setSession(next);
  }

  const visibleWords = saved.filter(word => `${word.term} ${word.definition}`.toLocaleLowerCase(language).includes(search.trim().toLocaleLowerCase(language)));
  const dailyAction = dailyCompleted === dailyGoal ? copy.viewChallenge : dailyCompleted ? copy.continueChallenge : copy.startChallenge;
  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => navigate('home')}><span className="brand-mark">L<span>.</span></span><span>Lexify<small>{copy.tagline}</small></span></button>
      <nav aria-label={copy.mainNavigation}>
        <div className="nav-caption">{copy.workspace}</div>
        <button className={view === 'home' ? 'nav active' : 'nav'} onClick={() => navigate('home')}><span aria-hidden="true">⌂</span>{copy.overview}</button>
        <button className={view === 'daily' ? 'nav active' : 'nav'} onClick={startDaily}><span aria-hidden="true">✦</span>{copy.dailyChallenge}</button>
        <button className={view === 'collection' ? 'nav active' : 'nav'} onClick={() => navigate('collection')}><span aria-hidden="true">▤</span>{copy.vocabulary} <small>{saved.length}</small></button>
        <div className="nav-caption training-caption">{copy.training}</div>
        {modes.map(mode => <button key={mode.id} className={view === mode.id ? 'nav active' : 'nav'} onClick={() => navigate(mode.id)}>
          <span aria-hidden="true">{mode.icon}</span>{copy.modes[mode.id].name}{mode.id === 'reverse' && due.length > 0 && <small>{due.length}</small>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <button className="theme-toggle" onClick={() => setDark(!dark)}>{dark ? `☀ ${copy.lightMode}` : `☾ ${copy.darkMode}`}</button>
        <div className="guest"><span className="avatar" aria-hidden="true">{user?.email?.[0]?.toUpperCase() ?? 'G'}</span><div>
          <b>{user ? copy.accountWorkspace : copy.guestWorkspace}</b>
          <small>{user ? copy.syncStatus[status] : copy.guestProgress}</small>
        </div></div>
      </div>
    </aside>
    <main>
      <header className="topbar">
        <div><span className="crumb">Lexify / </span>{pageTitle}</div>
        <div className="topbar-controls">
          <span className="streak">{copy.streak(streak(progress.days))} <span aria-hidden="true">✦</span></span>
          <select className="language-select" aria-label={copy.language} value={language} onChange={event => changeLanguage(event.target.value as Language)}>
            <option value="en" lang="en">English</option><option value="sv" lang="sv">Svenska</option>
          </select>
          <button className="secondary small account-button" onClick={() => navigate('account')}>{user ? copy.accountPage : copy.account.signIn}</button>
        </div>
      </header>
      <div className="content">
        {offerImport && (view === 'home' || view === 'account') && <section className="daily-card">
          <div><h2>{copy.importHeading}</h2><p>{copy.importDescription}</p></div>
          <div className="account-actions">
            <button className="primary" onClick={() => finishImport(true)}>{copy.importProgress}</button>
            <button className="text-button" onClick={() => finishImport(false)}>{copy.skip}</button>
          </div>
        </section>}
        {view === 'account' && <>
          <div className="page-heading"><h1>{pageTitle}</h1></div>
          <Account user={user} language={language} status={status} onSync={() => { void sync(); }} />
        </>}
        {view === 'home' && <>
          <section className="stats" aria-label={copy.progress}>
            <div className="stat"><div>{copy.exercisesCompleted}</div><strong>{progress.completed}</strong><small>{copy.acrossModes}</small></div>
            <div className="stat"><div>{copy.wordsCollected}</div><strong>{saved.length}</strong><small>{copy.personalVocabulary}</small></div>
            <div className="stat"><div>{copy.readyToReview}</div><strong>{due.length}</strong><small>{copy.wordsDueToday}</small></div>
            <div className="stat"><div>{copy.dailyGoal}</div><strong>{todayCount}<em> / {dailyGoal}</em></strong><div className="meter"><div style={{ width: `${Math.min(100, todayCount / dailyGoal * 100)}%` }} /></div></div>
          </section>
          <section className="daily-card daily-challenge" aria-labelledby="daily-challenge-heading">
            <div className="daily-challenge-heading">
              <span className="daily-challenge-icon" aria-hidden="true">{dailyCompleted === dailyGoal ? '✓' : '↯'}</span>
              <div>
                <h2 id="daily-challenge-heading">{copy.dailyChallenge}</h2>
                <p>{dailyCompleted === dailyGoal ? copy.dailyFinished : dailyCompleted ? copy.dailyProgress(dailyCompleted, dailyGoal) : copy.dailyDescription}</p>
              </div>
            </div>
            <button className="primary daily-challenge-action" onClick={startDaily}>
              {dailyAction}<span aria-hidden="true">→</span>
            </button>
          </section>
          <section className="training-section" aria-labelledby="training-heading">
            <h1 className="training-heading" id="training-heading">{copy.trainingModes}</h1>
            <div className="mode-grid">{modes.map(mode => <button className="mode-card" key={mode.id} onClick={() => navigate(mode.id)}>
              <span className="mode-top"><span className={`mode-icon ${mode.id}`} aria-hidden="true">{mode.icon}</span><span className="mode-arrow" aria-hidden="true">↗</span></span>
              <span className="mode-copy">
                <span className="mode-title">{copy.modes[mode.id].name}</span>
                <span className="mode-description">{copy.modes[mode.id].description}</span>
                <small>{mode.id === 'reverse' && due.length > 0 ? copy.wordsDue(due.length) : copy.modes[mode.id].tag}</small>
              </span>
            </button>)}</div>
          </section>
          <section className="daily-card" aria-labelledby="weak-practice-heading">
            <div><h2 id="weak-practice-heading">{copy.weakPractice}</h2><p>{weakItems.length ? copy.weakDescription : copy.weakEmpty}</p></div>
            {weakItems.length > 0 && <button className="secondary" onClick={startWeakPractice}>{copy.startWeakPractice}</button>}
          </section>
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
        {(activeMode || view === 'daily' || view === 'weak') && <div className="page-heading">
          <h1>{pageTitle}</h1><p>{activeMode ? copy.modes[activeMode.id].description : view === 'weak' ? copy.weakDescription : copy.dailyDescription}</p>
        </div>}
        {activeMode && !session && <section className="exercise-card">
          <div className="quiz-setup">
            <h2 className="quiz-level-heading">{copy.chooseLevel}</h2>
            <label>
              {activeMode.id === 'quiz' ? copy.quizRoundSize : copy.practiceRoundSize}
              <select className="language-select" value={selectedRoundSize} onChange={event => {
                const size = roundSizes.find(size => String(size) === event.target.value);
                if (size !== undefined) setSelectedRoundSizes(current => ({ ...current, [activeMode.id]: size }));
              }}>
                {roundSizes.map(size => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
          </div>
          <div className="quiz-levels">{bank.levels.map(level => {
            const mode = activeMode.id;
            const best = progress.bestQuiz[quizScoreKey(level.scoreKey, selectedRoundSize)];
            const dueCount = mode === 'reverse' ? due.filter(word => level.wordIds.includes(word.id)).length : 0;
            const available = mode === 'fill'
              ? level.wordIds.filter(id => bank.contexts.get(id)?.length).length
              : level.wordIds.length;
            return <button key={level.scoreKey} className="secondary" disabled={available < selectedRoundSize} onClick={() =>
              mode === 'quiz' ? startQuiz(level, selectedRoundSize) : startPractice(mode, level, selectedRoundSize)
            }>
              {copy.levels[level.name]}
              {mode === 'quiz'
                ? best !== undefined && <span className="muted">{copy.bestScore(best, selectedRoundSize)}</span>
                : dueCount > 0 && <span className="muted">{copy.wordsDue(dueCount)}</span>}
            </button>;
          })}</div>
        </section>}
        {session && done && <section className="exercise-card complete">
          <span className="mode-icon" aria-hidden="true">✓</span>
          <h2>{session.kind === 'quiz' ? session.retry ? copy.reviewComplete : copy.levelComplete(copy.levels[session.level.name]) : session.kind === 'daily' ? copy.dailyComplete : copy.sessionComplete}</h2>
          <p>{session.kind === 'quiz' ? copy.quizResult(session.items.length - session.missed.length, session.items.length)
            : session.kind === 'daily' ? copy.dailyResult : copy.sessionResult(session.items.length)}</p>
          {missedWords.length > 0 && <div className="missed-words">
            <h3>{copy.revisitWords}</h3>
            <dl>{missedWords.map(word => <div key={word.id} lang={language}><dt>{word.term}</dt><dd>{word.definition}</dd></div>)}</dl>
            {session.kind === 'quiz' && <div className="result-actions">
              <button className="primary" onClick={() => startQuiz(session.level, session.roundSize, session.missed)}>{copy.retryMissedWords}</button>
              <button className="secondary" disabled={missedDue} onClick={scheduleMissed}>{missedDue ? copy.scheduledInReverse : copy.scheduleInReverse}</button>
            </div>}
          </div>}
          <div className="result-actions">
            {session.kind === 'practice' && <button className="primary" onClick={() => startPractice(session.mode, session.level, session.roundSize)}>{copy.practiceAgain}</button>}
            {session.kind === 'quiz' && <button className="secondary" onClick={() => startQuiz(session.level, session.roundSize)}>{copy.replayLevel}</button>}
            <button className="secondary" onClick={endSession}>{session.kind === 'daily' || session.kind === 'weak' ? copy.backToOverview : copy.chooseLevel}</button>
          </div>
        </section>}
        {session && item && <ExerciseCard key={`${item.mode}:${item.id}:${session.index}`}
          item={item} language={language} index={session.index} total={session.items.length}
          label={session.kind === 'daily' ? copy.modes[item.mode].name : session.kind === 'weak' ? copy.weakPractice : session.kind === 'quiz' && session.retry ? copy.missedWords : copy.levels[session.level.name]}
          instruction={copy.modes[item.mode].instruction}
          saved={Boolean(progress.saved[item.id])} onSave={toggleWord}
          onEnd={endSession} onAdvance={advance} />}
        <footer>Lexify <span>·</span> {copy.tagline}</footer>
      </div>
    </main>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
