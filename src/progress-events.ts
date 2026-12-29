import { modes, roundSizes, type Language, type Mode } from './content';
import { dailyChallengeSize } from './practice';
import { dailyModeKey, emptyProgress, legacyDailyChallengeSize, recordAttempt, type LanguageProgress, type Progress, type Review } from './progress';

// Guest and account event logs still contain attempts from retired modes.
const retiredModes = ['elevate', 'simplify', 'articulate', 'vocabulary', 'recall'] as const;
const storedModes = [...modes.map(mode => mode.id), ...retiredModes];
export const dailyResponseLimit = 500;
type Challenge = { date: string; question: number; response?: string; total?: number };
type Attempt = {
  type: 'attempt'; mode: Mode | typeof retiredModes[number]; exercise: string; date: string;
  correct?: boolean;
  challenge?: Challenge;
  quiz?: { level: string; score: number };
  review?: { word: string; previous: Review; next: Review };
};
// Keep bonus answers in the attempt log under a distinct mode so older clients skip them.
type BonusAttempt = {
  type: 'attempt'; mode: 'daily-word-bonus'; bonusMode: Mode; exercise: string; date: string; correct: boolean;
  challengeDate?: string;
};
type Action = Attempt | BonusAttempt | { type: 'word'; word: string; review: Review | null }
  | { type: 'schedule'; words: string[]; today: string } | { type: 'legacy'; progress: LanguageProgress };
export type ProgressEvent = Action & { id: string; language: Language; at: number };
export type DailyAttempts = Partial<Record<string, Attempt & { challenge: Challenge }>>;
// Older offline caches recorded completion without retaining correctness.
export type DailyBonuses = Record<string, 'correct' | 'incorrect' | true>;
type Projection = {
  legacy: Progress;
  practice: Progress;
  daily: Record<Language, DailyAttempts>;
  bonuses?: Record<Language, DailyBonuses>;
  dailyBonusEarned?: Record<Language, Partial<Record<string, true>>>;
  words: Record<Language, Record<string, Review | null>>;
};

function newProgressId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function newEvent(language: Language, action: Action, id = newProgressId()): ProgressEvent {
  return { ...action, id, language, at: Date.now() };
}

export function emptyProjection(): Projection {
  return { legacy: emptyProgress(), practice: emptyProgress(), daily: { en: {}, sv: {} }, words: { en: {}, sv: {} } };
}

function maxValues(first: Record<string, number>, second: Record<string, number>) {
  const result = { ...first };
  for (const [key, value] of Object.entries(second)) result[key] = Math.max(result[key] ?? 0, value);
  return result;
}

function mergeLegacy(first: LanguageProgress, second: LanguageProgress): LanguageProgress {
  return {
    completed: Math.max(first.completed, second.completed),
    days: [...new Set([...first.days, ...second.days])],
    saved: { ...second.saved, ...first.saved },
    byMode: maxValues(first.byMode, second.byMode),
    seen: maxValues(first.seen, second.seen),
    misses: {},
    bestQuiz: maxValues(first.bestQuiz, second.bestQuiz),
    challenges: maxValues(first.challenges, second.challenges),
  };
}

function getReview(projection: Projection, language: Language, word: string) {
  const words = projection.words[language];
  return Object.hasOwn(words, word) ? words[word] : projection.legacy[language].saved[word];
}

export function applyProgressEvent(projection: Projection, event: ProgressEvent): Projection {
  const language = event.language;
  if (event.type === 'legacy') {
    return { ...projection, legacy: { ...projection.legacy, [language]: mergeLegacy(projection.legacy[language], event.progress) } };
  }
  if (event.type === 'word') {
    return { ...projection, words: { ...projection.words, [language]: { ...projection.words[language], [event.word]: event.review } } };
  }
  if (event.type === 'schedule') {
    const words = { ...projection.words[language] };
    for (const word of event.words) {
      const existing = getReview(projection, language, word);
      if (!existing || existing.due > event.today) words[word] = { due: event.today, interval: 0 };
    }
    return { ...projection, words: { ...projection.words, [language]: words } };
  }

  if (event.mode === 'daily-word-bonus') {
    const bonuses = projection.bonuses ?? { en: {}, sv: {} };
    const key = `${event.date}:${event.bonusMode}`;
    const previous = bonuses[language][key];
    if (previous === 'correct' || previous === 'incorrect') return projection;
    const result = event.correct ? 'correct' : 'incorrect';
    const next = { ...projection, bonuses: { ...bonuses, [language]: { ...bonuses[language], [key]: result } } };
    if (event.correct && event.challengeDate) {
      const earned = projection.dailyBonusEarned ?? { en: {}, sv: {} };
      next.dailyBonusEarned = { ...earned, [language]: { ...earned[language], [event.challengeDate]: true } };
    }
    return next;
  }

  const practice = projection.practice[language];
  const key = event.challenge && `${event.challenge.date}:${event.challenge.question}`;
  if (key && Object.hasOwn(projection.daily[language], key)) return projection;
  const updated = recordAttempt(practice, event.mode, event.exercise, event.date, event.correct);
  if (!event.challenge) {
    const modeDay = dailyModeKey(event.date, event.mode);
    updated.byMode[modeDay] = (practice.byMode[modeDay] ?? 0) + 1;
    if (event.correct) {
      const correctDay = `correct:${event.date}`;
      updated.byMode[correctDay] = (practice.byMode[correctDay] ?? 0) + 1;
    }
  }
  const seenId = `${event.mode}:${event.exercise}`;
  updated.seen[seenId] = Math.max(practice.seen[seenId] ?? 0, event.at);
  let next = { ...projection, practice: { ...projection.practice, [language]: updated } };
  if (key && event.challenge) {
    updated.challenges = maxValues(practice.challenges, { [event.challenge.date]: event.challenge.question });
    next.daily = { ...projection.daily, [language]: { ...projection.daily[language], [key]: { ...event, challenge: event.challenge } } };
  }
  if (event.quiz) updated.bestQuiz = maxValues(practice.bestQuiz, { [event.quiz.level]: event.quiz.score });
  if (event.review) {
    const { word, previous, next: review } = event.review;
    const existing = getReview(projection, language, word);
    // A review from another device should never recreate a removed word or undo a newer review.
    if (existing?.due === previous.due && existing.interval === previous.interval) {
      next = { ...next, words: { ...projection.words, [language]: { ...projection.words[language], [word]: review } } };
    }
  }
  return next;
}

export function visibleProgress(projection: Projection): Progress {
  function languageProgress(language: Language): LanguageProgress {
    const base = projection.legacy[language];
    const practice = projection.practice[language];
    const saved = { ...base.saved };
    for (const [word, review] of Object.entries(projection.words[language])) {
      if (review) saved[word] = review;
      else delete saved[word];
    }
    const byMode = { ...base.byMode };
    for (const [key, count] of Object.entries(practice.byMode)) byMode[key] = (byMode[key] ?? 0) + count;
    let completed = base.completed + practice.completed;
    const challengeGoals: Record<string, number> = {};
    for (const attempt of Object.values(projection.daily[language])) {
      if (!attempt) continue;
      // The fifth answer records whether this round used the longer format. Older rounds retain their earned XP.
      if (attempt.challenge.question === legacyDailyChallengeSize && attempt.challenge.total === dailyChallengeSize) {
        challengeGoals[attempt.challenge.date] = dailyChallengeSize;
      }
      const modeDay = dailyModeKey(attempt.date, attempt.mode);
      byMode[modeDay] = (byMode[modeDay] ?? 0) + 1;
      if (attempt.correct) {
        const correctDay = `correct:${attempt.date}`;
        byMode[correctDay] = (byMode[correctDay] ?? 0) + 1;
      }
      if ((base.challenges[attempt.challenge.date] ?? 0) >= attempt.challenge.question) {
        completed--;
        byMode[attempt.mode]--;
        byMode[`day:${attempt.date}`]--;
      }
    }
    return { completed, byMode, saved, days: [...new Set([...base.days, ...practice.days])],
      seen: maxValues(base.seen, practice.seen), misses: practice.misses ?? {}, bestQuiz: maxValues(base.bestQuiz, practice.bestQuiz),
      challenges: maxValues(base.challenges, practice.challenges),
      ...(Object.keys(challengeGoals).length > 0 && { challengeGoals }) };
  }
  return { en: languageProgress('en'), sv: languageProgress('sv') };
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
const safeString = (value: unknown): value is string => typeof value === 'string' && /^[\wåäö: -]{1,100}$/.test(value) && !['__proto__', 'constructor', 'prototype'].includes(value);
const dateString = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const integer = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

function validReview(value: unknown): value is Review {
  const review = object(value);
  return dateString(review.due) && integer(review.interval) && review.interval <= 60;
}

function safeMap<T>(value: unknown, accept: (entry: unknown) => entry is T) {
  return Object.fromEntries(Object.entries(object(value)).filter((entry): entry is [string, T] => safeString(entry[0]) && accept(entry[1])));
}

export function sanitizeLegacy(value: unknown): LanguageProgress {
  const data = object(value);
  return {
    completed: integer(data.completed) ? data.completed : 0,
    days: Array.isArray(data.days) ? data.days.filter(dateString) : [],
    byMode: safeMap(data.byMode, integer), seen: safeMap(data.seen, integer),
    misses: {},
    bestQuiz: safeMap(data.bestQuiz, integer), challenges: safeMap(data.challenges, integer),
    saved: safeMap(data.saved, validReview),
  };
}

export function parseEvent(value: unknown): ProgressEvent | null {
  const event = object(value);
  if (!safeString(event.id) || !integer(event.at) || (event.language !== 'en' && event.language !== 'sv')) return null;
  const base = { id: event.id, at: event.at, language: event.language } as const;
  if (event.type === 'legacy') return { ...base, type: 'legacy', progress: sanitizeLegacy(event.progress) };
  if (event.type === 'word' && safeString(event.word) && (event.review === null || validReview(event.review))) {
    return { ...base, type: 'word', word: event.word, review: event.review };
  }
  if (event.type === 'schedule' && dateString(event.today) && Array.isArray(event.words)) {
    return { ...base, type: 'schedule', today: event.today, words: event.words.filter(safeString) };
  }
  if (event.type === 'attempt' && event.mode === 'daily-word-bonus' &&
    safeString(event.exercise) && dateString(event.date) && typeof event.correct === 'boolean') {
    const mode = modes.find(mode => mode.id === event.bonusMode);
    if (mode) return { ...base, type: 'attempt', mode: 'daily-word-bonus', bonusMode: mode.id,
      exercise: event.exercise, date: event.date, correct: event.correct,
      ...(dateString(event.challengeDate) && { challengeDate: event.challengeDate }) };
  }
  const mode = storedModes.find(mode => mode === event.mode);
  if (event.type !== 'attempt' || !mode || !safeString(event.exercise) || !dateString(event.date)) return null;
  const attempt: ProgressEvent = { ...base, type: 'attempt', mode, exercise: event.exercise, date: event.date };
  if (typeof event.correct === 'boolean') attempt.correct = event.correct;
  const challenge = object(event.challenge);
  const quiz = object(event.quiz);
  const review = object(event.review);
  if (dateString(challenge.date) && integer(challenge.question) && challenge.question > 0 && challenge.question <= dailyChallengeSize) {
    attempt.challenge = { date: challenge.date, question: challenge.question };
    if (challenge.total === dailyChallengeSize) attempt.challenge.total = challenge.total;
    if (typeof challenge.response === 'string') attempt.challenge.response = challenge.response.trim().slice(0, dailyResponseLimit);
  }
  if (safeString(quiz.level) && integer(quiz.score)) {
    const level = quiz.level;
    const size = roundSizes.find(size => level.endsWith(`:${size}`)) ?? 10;
    if (quiz.score <= size) attempt.quiz = { level, score: quiz.score };
  }
  if (safeString(review.word) && validReview(review.previous) && validReview(review.next)) {
    attempt.review = { word: review.word, previous: review.previous, next: review.next };
  }
  return attempt;
}
