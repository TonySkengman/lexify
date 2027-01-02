import { questXpByDate } from './daily-quests';
import type { Language } from './content';
import { sharedDailyBonuses, type DailyBonuses, type Progress } from './progress';

export const xpPerCorrectAnswer = 2;
export const xpPerCorrectBonus = 5;
export const xpPerLevel = 100;

export function exceedsLetterHintLimit(letterHints = 0) {
  return letterHints > 2;
}

export function answerXpAfterHints(letterHints = 0) {
  return exceedsLetterHintLimit(letterHints) ? 0 : xpPerCorrectAnswer;
}

export function profileXpByDate(progress: Progress, bonuses?: Record<Language, DailyBonuses>) {
  const totals = questXpByDate(progress);
  const add = (date: string, xp: number) => totals.set(date, (totals.get(date) ?? 0) + xp);
  for (const language of Object.values(progress)) {
    for (const [key, count] of Object.entries(language.byMode)) {
      if (key.startsWith('correct:')) {
        const date = key.slice('correct:'.length);
        add(date, Math.max(0, count * xpPerCorrectAnswer - (language.byMode[`answer-xp-penalty:${date}`] ?? 0)));
      }
    }
  }
  for (const [key, result] of Object.entries(sharedDailyBonuses(bonuses))) {
    if (result === 'correct') add(key.split(':')[0], xpPerCorrectBonus);
  }
  return totals;
}

export function profileXp(progress: Progress, bonuses?: Record<Language, DailyBonuses>) {
  return [...profileXpByDate(progress, bonuses).values()].reduce((total, xp) => total + xp, 0);
}

export function xpHistory(totals: ReadonlyMap<string, number>, today: string, period: 7 | 30 | 90 | 'all', activityDays: string[] = []) {
  const dayMs = 86_400_000;
  const lastDay = Date.parse(today);
  const firstDay = period === 'all'
    ? [...totals.keys(), ...activityDays].reduce((first, day) => {
      const timestamp = /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(day) : NaN;
      return Number.isFinite(timestamp) ? Math.min(first, timestamp) : first;
    }, lastDay)
    : lastDay - (period - 1) * dayMs;
  const days = (lastDay - firstDay) / dayMs + 1;
  return Array.from({ length: days }, (_, offset) => {
    const date = new Date(firstDay + offset * dayMs).toISOString().slice(0, 10);
    return { date, xp: totals.get(date) ?? 0 };
  });
}

export function xpLevel(xp: number) {
  return { level: Math.floor(xp / xpPerLevel) + 1, levelXp: xp % xpPerLevel };
}
