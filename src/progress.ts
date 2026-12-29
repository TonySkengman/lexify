import type { Language } from './content';

export type Review = { due: string; interval: number };
export const legacyDailyChallengeSize = 5;
export type LanguageProgress = {
  completed: number;
  days: string[];
  saved: Record<string, Review>;
  byMode: Record<string, number>;
  seen: Record<string, number>;
  misses: Record<string, number>;
  bestQuiz: Record<string, number>;
  challenges: Record<string, number>;
  challengeGoals?: Record<string, number>;
};
export type Progress = Record<Language, LanguageProgress>;

function emptyLanguageProgress(): LanguageProgress {
  return { completed: 0, days: [], saved: {}, byMode: {}, seen: {}, misses: {}, bestQuiz: {}, challenges: {} };
}
const storageKey = 'lexify-progress-v2';

export function dateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dailyModeKey(date: string, mode: string) {
  return `mode:${date}:${mode}`;
}

export function reviewAnswer(previous: Review | undefined, correct: boolean, date: Date) {
  if (!previous || previous.due > dateKey(date)) return undefined;
  const interval = correct ? Math.min(60, Math.max(1, previous.interval * 2)) : 0;
  const due = new Date(date);
  due.setDate(due.getDate() + interval);
  return { previous, next: { interval, due: dateKey(due) } };
}

export function loadProgress(): Progress {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { en: { ...emptyLanguageProgress(), ...parsed?.en }, sv: { ...emptyLanguageProgress(), ...parsed?.sv } };
    }
    const legacy = JSON.parse(localStorage.getItem('lexify-progress-v1') ?? 'null');
    return { en: { ...emptyLanguageProgress(), ...legacy }, sv: emptyLanguageProgress() };
  } catch {
    return emptyProgress();
  }
}

export function emptyProgress(): Progress {
  return { en: emptyLanguageProgress(), sv: emptyLanguageProgress() };
}

export function recordAttempt(progress: LanguageProgress, mode: string, id: string, today: string, correct?: boolean) {
  const completed = progress.completed + 1;
  const day = `day:${today}`;
  let misses = progress.misses ?? {};
  if (correct === false) misses = { ...misses, [id]: (misses[id] ?? 0) + 1 };
  if (correct && Object.hasOwn(misses, id)) {
    misses = { ...misses };
    delete misses[id];
  }
  return {
    ...progress,
    completed,
    misses,
    days: progress.days.includes(today) ? progress.days : [...progress.days, today],
    byMode: { ...progress.byMode, [mode]: (progress.byMode[mode] ?? 0) + 1, [day]: (progress.byMode[day] ?? 0) + 1 },
    seen: { ...progress.seen, [`${mode}:${id}`]: completed },
  };
}

export function streak(days: string[]) {
  const date = new Date();
  if (!days.includes(dateKey(date))) date.setDate(date.getDate() - 1);
  let count = 0;
  while (days.includes(dateKey(date))) {
    count++;
    date.setDate(date.getDate() - 1);
  }
  return count;
}
