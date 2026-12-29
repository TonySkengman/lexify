import { earnedQuestXp } from './daily-quests';
import type { Progress } from './progress';

export const xpPerCorrectAnswer = 2;
export const xpPerLevel = 100;

export function profileXp(progress: Progress) {
  let correctAnswers = 0;
  for (const language of Object.values(progress)) {
    for (const [key, count] of Object.entries(language.byMode)) {
      if (key.startsWith('correct:')) correctAnswers += count;
    }
  }
  return correctAnswers * xpPerCorrectAnswer + earnedQuestXp(progress);
}

export function xpLevel(xp: number) {
  return { level: Math.floor(xp / xpPerLevel) + 1, levelXp: xp % xpPerLevel };
}
