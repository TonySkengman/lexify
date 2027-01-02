import { wordId } from './bilingual-practice';
import { modes, roundSizes, type Language, type Mode } from './content';
import { dailyChallengeSize } from './practice';
import { exceedsLetterHintLimit, xpPerCorrectAnswer } from './profile-xp';
import { dailyModeKey, emptyProgress, legacyDailyChallengeSize, recordAttempt, type DailyBonuses, type LanguageProgress, type Progress, type Review } from './progress';

// Guest and account event logs still contain attempts from retired modes.
const retiredModes = ['elevate', 'simplify', 'articulate', 'vocabulary', 'recall'] as const;
const storedModes = [...modes.map(mode => mode.id), ...retiredModes];
export const dailyResponseLimit = 500;
type Challenge = { date: string; question: number; response?: string; total?: number };
type Attempt = {
  type: 'attempt'; mode: Mode | typeof retiredModes[number]; exercise: string; date: string;
  correct?: boolean;
  tracksRepetition?: true;
  letterHints?: number;
  letterHintLimitExceeded?: true;
  challenge?: Challenge;
  quiz?: { level: string; score: number };
  review?: { word: string; previous: Review; next: Review };
};
// Keep bonus answers in the attempt log under a distinct mode so older clients skip them.
type BonusAttempt = {
  type: 'attempt'; mode: 'daily-word-bonus'; bonusMode: Mode; exercise: string; date: string; correct: boolean;
  challengeDate?: string;
  tracksRepetition?: true;
};
type RepetitionAttempt = { type: 'attempt'; mode: 'repetition'; exercise: string; date: string; correct: boolean; exerciseMode?: Mode };
type Action = Attempt | BonusAttempt | RepetitionAttempt | { type: 'word'; word: string; review: Review | null }
  | { type: 'schedule'; words: string[]; today: string } | { type: 'legacy'; progress: LanguageProgress };
export type ProgressEvent = Action & { id: string; language: Language; at: number };
export type DailyAttempts = Partial<Record<string, Attempt & { challenge: Challenge; id: string; language: Language; at: number }>>;

export function dailyBonusKey(date: string, mode: Mode, challengeDate?: string) {
  return challengeDate ? `${challengeDate}:challenge:${challengeDate}` : `${date}:${mode}`;
}

export function sharedDailyAttempts({ en, sv }: Record<Language, DailyAttempts>): DailyAttempts {
  const shared = { ...en };
  for (const [key, answer] of Object.entries(sv)) {
    const previous = shared[key];
    if (answer && (!previous || answer.at < previous.at)) shared[key] = answer;
  }
  return shared;
}

type Projection = {
  legacy: Progress;
  practice: Progress;
  daily: Record<Language, DailyAttempts>;
  bonuses?: Record<Language, DailyBonuses>;
  dailyBonusEarned?: Record<Language, Partial<Record<string, true>>>;
  reviews: Record<string, Review | null>;
  misses: Record<string, number>;
  repetition?: Record<string, { pending: boolean; at: number; mode?: Mode }>;
  lastMissModes?: Record<string, { mode: Mode; at: number }>;
};

function newProgressId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function newEvent(language: Language, action: Action, id = newProgressId()): ProgressEvent {
  return { ...action, id, language, at: Date.now() };
}

export function emptyProjection(): Projection {
  return { legacy: emptyProgress(), practice: emptyProgress(), daily: { en: {}, sv: {} }, reviews: {}, misses: {} };
}

function repetitionQueue(projection: Projection): NonNullable<Projection['repetition']> {
  // Start with unresolved misses in older accounts and guest histories.
  return projection.repetition ?? Object.fromEntries(Object.keys(projection.misses)
    .map(word => [word, { pending: true, at: 0 }]));
}

export function wordsToRepeat(projection: Projection) {
  return Object.entries(repetitionQueue(projection)).filter(([, entry]) => entry.pending)
    .sort(([, first], [, second]) => first.at - second.at)
    .map(([id, entry]) => ({ id, mode: entry.mode ?? projection.lastMissModes?.[id]?.mode ?? 'reverse' }));
}

function recordRepetition(projection: Projection, exercise: string, pending: boolean, at: number, mode?: Mode) {
  const repetition = repetitionQueue(projection);
  const word = wordId(exercise);
  const previous = repetition[word];
  // Keep the latest answer when an offline device uploads older events.
  if (previous && (previous.at > at || (previous.at === at && !previous.pending))) return repetition;
  return { ...repetition, [word]: { pending, at, mode: mode ?? previous?.mode } };
}

function rememberMissMode(projection: Projection, id: string, mode: Mode, at: number) {
  const previous = projection.lastMissModes?.[id];
  if (previous && previous.at > at) return projection.lastMissModes;
  return { ...projection.lastMissModes, [id]: { mode, at } };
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

function importReviews(reviews: Projection['reviews'], saved: Projection['reviews'], mergeSnapshots = false) {
  const merged = { ...reviews };
  for (const [original, review] of Object.entries(saved)) {
    const id = wordId(original);
    const previous = merged[id];
    // A late legacy import cannot override a live review or removal.
    // When combining offline snapshots, retain active saves and the earliest due date.
    if (previous === undefined || (mergeSnapshots && review && (!previous || review.due < previous.due))) {
      merged[id] = review;
    }
  }
  return merged;
}

// Old account snapshots must also work offline until the event log is replayed.
export function upgradeProjection(projection: Projection & { words?: Record<Language, Projection['reviews']> }): Projection {
  if (projection.reviews) return projection;
  let reviews: Projection['reviews'] = {};
  const misses: Record<string, number> = {};
  for (const language of ['en', 'sv'] as const) {
    reviews = importReviews(reviews, { ...projection.legacy[language].saved, ...projection.words?.[language] }, true);
    for (const [original, count] of Object.entries(projection.practice[language].misses ?? {})) {
      const id = wordId(original);
      misses[id] = (misses[id] ?? 0) + count;
    }
  }
  return { ...projection, reviews, misses };
}

function countCorrectAnswer(byMode: LanguageProgress['byMode'], { date, letterHints = 0, letterHintLimitExceeded }: Attempt) {
  const correctDay = `correct:${date}`;
  byMode[correctDay] = (byMode[correctDay] ?? 0) + 1;
  // Keep the original XP when replaying attempts recorded before the hint limit changed.
  const penalty = letterHintLimitExceeded ? xpPerCorrectAnswer : Math.min(xpPerCorrectAnswer, Math.max(0, letterHints - 2));
  if (penalty > 0) {
    const penaltyKey = `answer-xp-penalty:${date}`;
    byMode[penaltyKey] = (byMode[penaltyKey] ?? 0) + penalty;
  }
}

export function applyProgressEvent(projection: Projection, event: ProgressEvent): Projection {
  const language = event.language;
  if (event.type === 'legacy') {
    const reviews = importReviews(projection.reviews, event.progress.saved);
    const legacy = mergeLegacy(projection.legacy[language], event.progress);
    return { ...projection, reviews, legacy: { ...projection.legacy, [language]: legacy } };
  }
  if (event.type === 'word') {
    return { ...projection, reviews: { ...projection.reviews, [wordId(event.word)]: event.review } };
  }
  if (event.type === 'schedule') {
    const reviews = { ...projection.reviews };
    for (const original of event.words) {
      const word = wordId(original);
      const existing = reviews[word];
      if (!existing || existing.due > event.today) reviews[word] = { due: event.today, interval: 0 };
    }
    return { ...projection, reviews };
  }

  if (event.mode === 'repetition') {
    return { ...projection, repetition: recordRepetition(projection, event.exercise, !event.correct, event.at, event.exerciseMode) };
  }

  if (event.mode === 'daily-word-bonus') {
    const bonuses = projection.bonuses ?? { en: {}, sv: {} };
    const key = dailyBonusKey(event.date, event.bonusMode, event.challengeDate);
    const previous = bonuses[language][key];
    if (previous === 'correct' || previous === 'incorrect') return projection;
    const result = event.correct ? 'correct' : 'incorrect';
    const next = { ...projection, bonuses: { ...bonuses, [language]: { ...bonuses[language], [key]: result } } };
    if (event.tracksRepetition && !event.correct) {
      next.repetition = recordRepetition(projection, event.exercise, true, event.at, event.bonusMode);
    }
    if (event.correct && event.challengeDate) {
      const earned = projection.dailyBonusEarned ?? { en: {}, sv: {} };
      next.dailyBonusEarned = { ...earned, [language]: { ...earned[language], [event.challengeDate]: true } };
    }
    return next;
  }

  const practice = projection.practice[language];
  const key = event.challenge && `${event.challenge.date}:${event.challenge.question}`;
  if (key && (Object.hasOwn(projection.daily.en, key) || Object.hasOwn(projection.daily.sv, key))) return projection;
  const id = wordId(event.exercise);
  const updated = recordAttempt({ ...practice, misses: projection.misses }, event.mode, id, event.date, event.correct);
  const misses = updated.misses;
  updated.misses = {};
  if (!event.challenge) {
    const modeDay = dailyModeKey(event.date, event.mode);
    updated.byMode[modeDay] = (practice.byMode[modeDay] ?? 0) + 1;
    if (event.correct) countCorrectAnswer(updated.byMode, event);
  }
  const seenId = `${event.mode}:${id}`;
  updated.seen[seenId] = Math.max(practice.seen[seenId] ?? 0, event.at);
  let next = { ...projection, misses, practice: { ...projection.practice, [language]: updated } };
  const missMode = event.correct === false && isTrainingMode(event.mode) ? event.mode : undefined;
  if (missMode) next.lastMissModes = rememberMissMode(projection, id, missMode, event.at);
  if (event.tracksRepetition) {
    const repetitionMode = event.letterHintLimitExceeded ? 'reverse' : event.challenge ? missMode : undefined;
    next.repetition = repetitionMode
      ? recordRepetition(projection, id, true, event.at, repetitionMode) : repetitionQueue(projection);
  }
  if (key && event.challenge) {
    updated.challenges = maxValues(practice.challenges, { [event.challenge.date]: event.challenge.question });
    next.daily = { ...projection.daily, [language]: { ...projection.daily[language], [key]: { ...event, challenge: event.challenge } } };
  }
  if (event.quiz) updated.bestQuiz = maxValues(practice.bestQuiz, { [event.quiz.level]: event.quiz.score });
  if (event.review) {
    const { word, previous, next: review } = event.review;
    const existing = projection.reviews[wordId(word)];
    // A review from another device should never recreate a removed word or undo a newer review.
    if (existing?.due === previous.due && existing.interval === previous.interval) {
      next = { ...next, reviews: { ...projection.reviews, [wordId(word)]: review } };
    }
  }
  return next;
}

export function visibleProgress(projection: Projection): Progress {
  // Share vocabulary and records, but keep activity counts separate so XP is counted once.
  const saved: LanguageProgress['saved'] = {};
  for (const [id, review] of Object.entries(projection.reviews)) if (review) saved[id] = review;
  const seen: LanguageProgress['seen'] = {};
  let bestQuiz: LanguageProgress['bestQuiz'] = {};
  for (const history of [projection.legacy.en, projection.legacy.sv, projection.practice.en, projection.practice.sv]) {
    bestQuiz = maxValues(bestQuiz, history.bestQuiz);
    for (const [key, at] of Object.entries(history.seen)) {
      const split = key.indexOf(':') + 1;
      const canonical = key.slice(0, split) + wordId(key.slice(split));
      seen[canonical] = Math.max(seen[canonical] ?? 0, at);
    }
  }
  function languageProgress(language: Language): LanguageProgress {
    const base = projection.legacy[language];
    const practice = projection.practice[language];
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
      if (attempt.correct) countCorrectAnswer(byMode, attempt);
      if ((base.challenges[attempt.challenge.date] ?? 0) >= attempt.challenge.question) {
        completed--;
        byMode[attempt.mode]--;
        byMode[`day:${attempt.date}`]--;
      }
    }
    return { completed, byMode, saved, days: [...new Set([...base.days, ...practice.days])],
      seen, misses: projection.misses, bestQuiz,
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
const isTrainingMode = (value: unknown): value is Mode => modes.some(mode => mode.id === value);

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
  if (event.type === 'attempt' && event.mode === 'repetition' &&
    safeString(event.exercise) && dateString(event.date) && typeof event.correct === 'boolean') {
    return { ...base, type: 'attempt', mode: 'repetition', exercise: event.exercise, date: event.date, correct: event.correct,
      ...(isTrainingMode(event.exerciseMode) && { exerciseMode: event.exerciseMode }) };
  }
  if (event.type === 'attempt' && event.mode === 'daily-word-bonus' &&
    safeString(event.exercise) && dateString(event.date) && typeof event.correct === 'boolean') {
    const mode = modes.find(mode => mode.id === event.bonusMode);
    if (mode) return { ...base, type: 'attempt', mode: 'daily-word-bonus', bonusMode: mode.id,
      exercise: event.exercise, date: event.date, correct: event.correct,
      ...(event.tracksRepetition === true && { tracksRepetition: true }),
      ...(dateString(event.challengeDate) && { challengeDate: event.challengeDate }) };
  }
  const mode = storedModes.find(mode => mode === event.mode);
  if (event.type !== 'attempt' || !mode || !safeString(event.exercise) || !dateString(event.date)) return null;
  const attempt: ProgressEvent = { ...base, type: 'attempt', mode, exercise: event.exercise, date: event.date };
  if (event.tracksRepetition === true) attempt.tracksRepetition = true;
  if (typeof event.correct === 'boolean') attempt.correct = event.correct;
  if (mode === 'reverse' && integer(event.letterHints) && event.letterHints > 0) attempt.letterHints = event.letterHints;
  if (event.letterHintLimitExceeded === true && exceedsLetterHintLimit(attempt.letterHints)) attempt.letterHintLimitExceeded = true;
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
