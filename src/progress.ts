import type { Language, Mode } from './content';

export type Review = { due: string; interval: number };
export type LanguageProgress = {
  completed: number;
  days: string[];
  saved: Record<string, Review>;
  byMode: Record<string, number>;
  seen: Record<string, number>;
  bestQuiz: Record<string, number>;
  challenges: Record<string, number>;
};
export type Progress = Record<Language, LanguageProgress>;

const emptyProgress: LanguageProgress = {
  completed: 0, days: [], saved: {}, byMode: {}, seen: {}, bestQuiz: {}, challenges: {},
};
const storageKey = 'lexify-progress-v2';

export function dateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function loadProgress(): Progress {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { en: { ...emptyProgress, ...parsed?.en }, sv: { ...emptyProgress, ...parsed?.sv } };
    }
    const legacy = JSON.parse(localStorage.getItem('lexify-progress-v1') ?? 'null');
    return { en: { ...emptyProgress, ...legacy }, sv: { ...emptyProgress } };
  } catch {
    return { en: { ...emptyProgress }, sv: { ...emptyProgress } };
  }
}

export function saveProgress(progress: Progress) {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch { /* Storage is optional. */ }
}

export function recordAttempt(progress: LanguageProgress, mode: Mode, id: string, today: string) {
  const completed = progress.completed + 1;
  const day = `day:${today}`;
  return {
    ...progress,
    completed,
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
