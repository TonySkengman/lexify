import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { User } from '@supabase/supabase-js';
import { Account } from './Account';
import { modes, type Language, type Mode } from './content';
import { ExerciseCard } from './ExerciseCard';
import { levelsByLanguage, wordBanks } from './practice-content';
import { dailyGoal, dailyItems, practiceItems, quizItems, type PracticeItem, type QuizLevel } from './practice';
import { addDays, dateKey, streak } from './progress';
import { newEvent } from './progress-events';
import { supabase } from './supabase';
import { useWorkspaceProgress } from './useWorkspaceProgress';
import './styles.css';

type View = 'home' | 'collection' | 'daily' | 'account' | Mode;
type Session = { items: PracticeItem[]; index: number } & (
  | { kind: 'practice'; mode: Mode }
  | { kind: 'quiz'; level: QuizLevel; missed: string[]; retry: boolean }
  | { kind: 'daily'; date: string }
);

const swedishInstructions: Partial<Record<Mode, string>> = {
  simplify: 'Skriv om meningen med enklare ord. Behåll betydelsen.',
  vocabulary: 'Förklara ordet med egna ord eller använd det i en mening.',
  recall: 'Försök komma ihåg vad ordet betyder innan du tittar på svaret.',
  quiz: 'Vad betyder ordet?',
  fill: 'Vilket ord passar i luckan?',
  reverse: 'Vilket ord stämmer med förklaringen?',
};

function preference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function remember(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
}

function App() {
  const [identity, setIdentity] = useState<{ ready: boolean; user: User | null }>({ ready: !supabase, user: null });
  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIdentity({ ready: true, user: session?.user ?? null });
    });
    return () => subscription.unsubscribe();
  }, []);
  if (!identity.ready) return <main className="content"><p role="status">Opening Lexify…</p></main>;
  return <Workspace key={identity.user?.id ?? 'guest'} user={identity.user} />;
}

function Workspace({ user }: { user: User | null }) {
  const { progress: allProgress, dispatch, status, sync, offerImport, finishImport } = useWorkspaceProgress(user?.id);
  const [language, setLanguage] = useState<Language>(() => preference('lexify-language') === 'sv' ? 'sv' : 'en');
  const [dark, setDark] = useState(() => preference('lexify-theme') === 'dark');
  const [view, setView] = useState<View>('home');
  const [session, setSession] = useState<Session | null>(null);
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

  const progress = allProgress[language];
  const words = wordBanks[language];
  const availableModes = language === 'en' ? modes : modes
    .filter(mode => mode.id !== 'articulate' && mode.id !== 'elevate')
    .map(mode => mode.id === 'simplify' ? { ...mode, description: 'Rewrite formal Swedish in plain language.' } : mode);
  const activeMode = availableModes.find(mode => mode.id === view);
  const saved = words.filter(word => progress.saved[word.id]);
  const due = saved.filter(word => progress.saved[word.id].due <= today);
  const todayCount = progress.byMode[`day:${today}`] ?? 0;
  const dailyCompleted = Math.min(dailyGoal, progress.challenges[today] ?? 0);
  const pageTitle = view === 'home' ? 'Overview' : view === 'collection' ? 'My vocabulary' : view === 'daily' ? 'Daily Challenge' : view === 'account' ? 'Account' : activeMode?.name;
  const item = session?.items[session.index];
  const done = Boolean(session?.items.length && session.index >= session.items.length);
  const missedWords = session?.kind === 'quiz' ? words.filter(word => session.missed.includes(word.id)) : [];
  const missedDue = missedWords.every(word => progress.saved[word.id]?.due <= today);

  function navigate(next: View) {
    setView(next);
    setSearch('');
    setSession(next === 'home' || next === 'collection' || next === 'quiz' || next === 'daily' || next === 'account' ? null : {
      kind: 'practice', mode: next, items: practiceItems(next, language, progress, dateKey()), index: 0,
    });
  }

  function changeLanguage(value: Language) {
    setLanguage(value);
    remember('lexify-language', value);
    navigate('home');
  }

  function startQuiz(level: QuizLevel, retryIds?: string[]) {
    setSession({ kind: 'quiz', level, retry: Boolean(retryIds), items: quizItems(language, retryIds ?? level.wordIds), index: 0, missed: [] });
    setView('quiz');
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
    const date = dateKey();
    const next = { ...session, index: session.index + 1 };
    if (next.kind === 'quiz' && !correct && item.word) next.missed = [...next.missed, item.word];

    const previous = item.word ? progress.saved[item.word] : undefined;
    const interval = correct ? Math.min(60, Math.max(1, (previous?.interval ?? 0) * 2)) : 0;
    const challenge = next.kind === 'daily' ? { date: next.date, question: next.index } : undefined;
    const eventId = challenge ? `daily:${language}:${challenge.date}:${challenge.question}` : undefined;
    if (!challenge || (progress.challenges[challenge.date] ?? 0) < challenge.question) {
      dispatch(newEvent(language, {
        type: 'attempt', mode: item.mode, exercise: item.id, date, challenge,
        review: item.mode === 'recall' && item.word && previous ? { word: item.word, previous, next: { interval, due: addDays(interval) } } : undefined,
        quiz: next.kind === 'quiz' && !next.retry && next.index === next.items.length
          ? { level: next.level.name, score: next.items.length - next.missed.length } : undefined,
      }, eventId));
    }
    setToday(date);
    setSession(next);
  }

  const visibleWords = saved.filter(word => `${word.term} ${word.definition}`.toLocaleLowerCase(language).includes(search.trim().toLocaleLowerCase(language)));
  const dailyAction = dailyCompleted === dailyGoal ? 'View challenge' : dailyCompleted ? 'Continue challenge' : 'Start challenge';
  const startMode = language === 'en' ? 'elevate' : 'simplify';
  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => navigate('home')}><span className="brand-mark">L<span>.</span></span><span>Lexify<small>Elevate your vocabulary.</small></span></button>
      <nav aria-label="Main navigation">
        <div className="nav-caption">WORKSPACE</div>
        <button className={view === 'home' ? 'nav active' : 'nav'} onClick={() => navigate('home')}><span aria-hidden="true">⌂</span>Overview</button>
        <button className={view === 'daily' ? 'nav active' : 'nav'} onClick={startDaily}><span aria-hidden="true">✦</span>Daily Challenge</button>
        <button className={view === 'collection' ? 'nav active' : 'nav'} onClick={() => navigate('collection')}><span aria-hidden="true">▤</span>My vocabulary <small>{saved.length}</small></button>
        <div className="nav-caption training-caption">TRAINING</div>
        {availableModes.map(mode => <button key={mode.id} className={view === mode.id ? 'nav active' : 'nav'} onClick={() => navigate(mode.id)}>
          <span aria-hidden="true">{mode.icon}</span>{mode.name}{mode.id === 'recall' && due.length > 0 && <small>{due.length}</small>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <button className="theme-toggle" onClick={() => setDark(!dark)}>{dark ? '☀ Light mode' : '☾ Dark mode'}</button>
        <div className="guest"><span className="avatar" aria-hidden="true">{user?.email?.[0]?.toUpperCase() ?? 'G'}</span><div>
          <b>{user ? 'Account workspace' : 'Guest workspace'}</b>
          <small>{user ? (status === 'synced' ? 'Progress synced' : status === 'syncing' ? 'Syncing progress' : 'Changes queued on this device') : 'Progress saved on this device'}</small>
        </div></div>
      </div>
    </aside>
    <main>
      <header className="topbar">
        <div><span className="crumb">Lexify / </span>{pageTitle}</div>
        <div className="topbar-controls">
          <span className="streak">{streak(progress.days)} day streak <span aria-hidden="true">✦</span></span>
          <select className="language-select" aria-label="Practice language" value={language} onChange={event => changeLanguage(event.target.value as Language)}>
            <option value="en">English</option><option value="sv">Svenska</option>
          </select>
          <button className="secondary small account-button" onClick={() => navigate('account')}>{user ? 'Account' : 'Sign in'}</button>
        </div>
      </header>
      <div className="content">
        {offerImport && (view === 'home' || view === 'account') && <section className="daily-card">
          <div><h2>Bring your guest progress</h2><p>Copy saved words, quiz scores, and practice history from this device into your account.</p></div>
          <div className="account-actions">
            <button className="primary" onClick={() => finishImport(true)}>Import progress</button>
            <button className="text-button" onClick={() => finishImport(false)}>Skip</button>
          </div>
        </section>}
        {view === 'account' && <>
          <div className="page-heading"><h1>Account</h1></div>
          <Account user={user} status={status} onSync={() => { void sync(); }} />
        </>}
        {view === 'home' && <>
          <section className="hero">
            <div className="eyebrow">YOUR LANGUAGE, ELEVATED</div><h1>Find the right words.</h1>
            <p>Expand your {language === 'en' ? 'English' : 'Swedish'} vocabulary and practice expressing yourself clearly.</p>
            <button className="primary hero-button" onClick={() => navigate(startMode)}>Start practicing <span>→</span></button>
            <div className="hero-art" aria-hidden="true">Aa<span>↗</span></div>
          </section>
          <section className="stats" aria-label="Progress">
            <div className="stat"><div>Exercises completed</div><strong>{progress.completed}</strong><small>Across all training modes</small></div>
            <div className="stat"><div>Words collected</div><strong>{saved.length}</strong><small>Your personal vocabulary</small></div>
            <div className="stat"><div>Ready to review</div><strong>{due.length}</strong><small>Saved words due today</small></div>
            <div className="stat"><div>Daily goal</div><strong>{todayCount}<em> / {dailyGoal}</em></strong><div className="meter"><div style={{ width: `${Math.min(100, todayCount / dailyGoal * 100)}%` }} /></div></div>
          </section>
          <section className="daily-card">
            <div><h2>Daily Challenge</h2><p>{dailyCompleted === dailyGoal ? 'You’ve finished today’s challenge.' : dailyCompleted ? `${dailyCompleted} of ${dailyGoal} exercises complete.` : 'Five exercises across different training modes.'}</p></div>
            <button className="secondary" onClick={startDaily}>{dailyAction} →</button>
          </section>
          <div className="section-heading"><div><h2>Training modes</h2><p>Choose the skill you want to improve.</p></div></div>
          <div className="mode-grid">{availableModes.map(mode => <button className="mode-card" key={mode.id} onClick={() => navigate(mode.id)}>
            <div className="mode-top"><span className={`mode-icon ${mode.id}`} aria-hidden="true">{mode.icon}</span><span className="mode-arrow" aria-hidden="true">↗</span></div>
            <h3>{mode.name}</h3><p>{mode.description}</p><small>{mode.id === 'recall' ? `${due.length} words due` : mode.tag}</small>
          </button>)}</div>
        </>}
        {view === 'collection' && <>
          <div className="page-heading"><h1>My vocabulary</h1><p>Save useful words as you practice and revisit them with Recall.</p></div>
          {saved.length ? <>
            <input className="search" aria-label="Search saved words" placeholder="Search your vocabulary…" value={search} onChange={event => setSearch(event.target.value)} />
            <div className="word-grid">{visibleWords.map(word => <article className="word-card" key={word.id}>
              <div className="word-heading"><h3 lang={language}>{word.term}</h3><button className="text-button" onClick={() => toggleWord(word.id)}>Remove</button></div>
              <small>{progress.saved[word.id].due <= today ? 'Due now' : `Review ${progress.saved[word.id].due}`}</small>
              <p lang={language}>{word.definition}</p><blockquote lang={language}>{word.example}</blockquote>
            </article>)}</div>
            {!visibleWords.length && <p className="muted">No matching words.</p>}
          </> : <div className="empty"><h2>No words saved yet</h2><button className="primary" onClick={() => navigate('vocabulary')}>Explore vocabulary →</button></div>}
        </>}
        {(activeMode || view === 'daily') && <div className="page-heading">
          <h1>{pageTitle}</h1><p>{activeMode?.description ?? 'Five exercises across different training modes.'}</p>
        </div>}
        {view === 'quiz' && !session && <section className="exercise-card">
          <h2 className="quiz-level-heading">Choose a level</h2>
          <div className="quiz-levels">{levelsByLanguage[language].map(level => <button key={level.name} className="secondary" onClick={() => startQuiz(level)}>
            {level.name}<span className="muted">{level.wordIds.length} words{progress.bestQuiz[level.name] !== undefined && ` · Best ${progress.bestQuiz[level.name]}/${level.wordIds.length}`}</span>
          </button>)}</div>
        </section>}
        {session && done && <section className="exercise-card complete">
          <span className="mode-icon elevate" aria-hidden="true">✓</span>
          <h2>{session.kind === 'quiz' ? session.retry ? 'Review complete' : `${session.level.name} complete` : session.kind === 'daily' ? 'Daily Challenge complete' : 'Session complete'}</h2>
          <p>{session.kind === 'quiz' ? `You got ${session.items.length - session.missed.length} out of ${session.items.length} correct.`
            : session.kind === 'daily' ? 'A new set will be ready tomorrow.' : `You practiced ${session.items.length} ${session.mode === 'recall' ? 'words' : 'exercises'}.`}</p>
          {missedWords.length > 0 && <div className="missed-words">
            <h3>Words to revisit</h3>
            <dl>{missedWords.map(word => <div key={word.id} lang={language}><dt>{word.term}</dt><dd>{word.definition}</dd></div>)}</dl>
            {session.kind === 'quiz' && <div className="result-actions">
              <button className="primary" onClick={() => startQuiz(session.level, session.missed)}>Retry missed words</button>
              <button className="secondary" disabled={missedDue} onClick={scheduleMissed}>{missedDue ? 'In your Recall queue' : 'Schedule for Recall'}</button>
            </div>}
          </div>}
          <div className="result-actions">
            {session.kind === 'practice' && <button className="primary" onClick={() => navigate(session.mode)}>Practice again</button>}
            {session.kind === 'quiz' && <button className="secondary" onClick={() => startQuiz(session.level)}>Replay full level</button>}
            <button className="secondary" onClick={() => navigate(session.kind === 'quiz' ? 'quiz' : 'home')}>{session.kind === 'quiz' ? 'Choose a level' : 'Back to overview'}</button>
          </div>
        </section>}
        {session && !session.items.length && <div className="empty"><h2>You’re all caught up</h2><p>Save new words or return when your next reviews are due.</p><button className="primary" onClick={() => navigate('vocabulary')}>Explore vocabulary →</button></div>}
        {session && item && <ExerciseCard key={`${item.mode}:${item.id}:${session.index}`}
          item={item} language={language} index={session.index} total={session.items.length}
          label={session.kind === 'quiz' ? session.retry ? 'Missed words' : session.level.name : modeName(item.mode)}
          instruction={(language === 'sv' ? swedishInstructions[item.mode] : undefined) ?? modes.find(mode => mode.id === item.mode)?.instruction ?? ''}
          saved={Boolean(item.word && progress.saved[item.word])} onSave={toggleWord}
          onEnd={() => navigate(session.kind === 'quiz' ? 'quiz' : 'home')} onAdvance={advance} />}
        <footer>Lexify <span>·</span> Elevate your vocabulary.</footer>
      </div>
    </main>
  </div>;
}

function modeName(mode: Mode) {
  return modes.find(item => item.id === mode)?.name ?? '';
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
