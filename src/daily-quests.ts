import { modes, type Language } from './content';
import { dailyModeKey, legacyDailyChallengeSize, type LanguageProgress, type Progress } from './progress';
import { translations } from './translations';

// Keep the rotation and rewards stable for dates that already count toward profile XP.
const rewardStartDate = '2026-12-29';
const practiceGoals = [
  { kind: 'answered', target: 10, xp: 20 },
  { kind: 'correct', target: 5, xp: 20 },
  { kind: 'answered', target: 12, xp: 25 },
  { kind: 'correct', target: 8, xp: 30 },
  { kind: 'answered', target: 15, xp: 30 },
] as const;
const modeGoals = [{ target: 5, xp: 15 }, { target: 8, xp: 25 }];
const activityGoals = [
  { kind: 'challenge', target: 1, xp: 25 },
  { kind: 'variety', target: 2, xp: 15 },
  { kind: 'challenge', target: 1, xp: 25 },
  { kind: 'variety', target: 3, xp: 25 },
] as const;

function questProgress(date: string, progress: LanguageProgress) {
  const day = Math.floor(Date.parse(date) / 86_400_000);
  const practice = practiceGoals[day % practiceGoals.length];
  const mode = modes[day % modes.length].id;
  const modeGoal = modeGoals[Math.floor(day / modes.length) % modeGoals.length];
  const activity = activityGoals[day % activityGoals.length];
  const modeCount = (id: string) => progress.byMode[dailyModeKey(date, id)] ?? 0;
  const practiceKey = practice.kind === 'answered' ? `day:${date}` : `correct:${date}`;
  const activityCount = activity.kind === 'challenge'
    ? Number((progress.challenges[date] ?? 0) >= (progress.challengeGoals?.[date] ?? legacyDailyChallengeSize))
    : modes.filter(({ id }) => modeCount(id) > 0).length;

  return {
    practice: { ...practice, current: progress.byMode[practiceKey] ?? 0 },
    mode: { ...modeGoal, id: mode, current: modeCount(mode), xp: modeGoal.xp + (mode === 'reverse' ? 5 : 0) },
    activity: { ...activity, current: activityCount },
  };
}

export function dailyQuests(language: Language, date: string, progress: LanguageProgress) {
  const copy = translations[language];
  const text = copy.dailyQuests;
  const { practice, mode, activity } = questProgress(date, progress);
  return [
    { title: text[practice.kind](practice.target), current: practice.current, target: practice.target, xp: practice.xp },
    { title: text.mode(mode.target, copy.modes[mode.id].name), current: mode.current, target: mode.target, xp: mode.xp },
    {
      title: activity.kind === 'challenge' ? text.challenge : text.variety(activity.target),
      current: activity.current, target: activity.target, xp: activity.xp,
    },
  ];
}

export type QuestReward = { key: string; title: string; xp: number };

export function newQuestRewards(language: Language, date: string, before: LanguageProgress, after: LanguageProgress): QuestReward[] {
  if (date < rewardStartDate) return [];
  const previous = dailyQuests(language, date, before);
  return dailyQuests(language, date, after).flatMap(({ title, xp, current, target }, index) =>
    current >= target && previous[index].current < target ? [{ key: `${date}:${index}`, title, xp }] : []);
}

export function questXpByDate(progress: Progress) {
  const totals = new Map<string, number>();
  for (const languageProgress of Object.values(progress)) {
    const dates = new Set([...languageProgress.days, ...Object.keys(languageProgress.challenges)]);
    for (const date of dates) {
      if (date < rewardStartDate || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) continue;
      for (const quest of Object.values(questProgress(date, languageProgress))) {
        if (quest.current >= quest.target) totals.set(date, (totals.get(date) ?? 0) + quest.xp);
      }
    }
  }
  return totals;
}

export function earnedQuestXp(progress: Progress) {
  return [...questXpByDate(progress).values()].reduce((total, xp) => total + xp, 0);
}
