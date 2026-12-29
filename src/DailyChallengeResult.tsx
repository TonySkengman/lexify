import type { Language } from './content';
import type { PracticeItem } from './practice';
import type { DailyAttempts } from './progress-events';
import { xpPerCorrectBonus } from './profile-xp';
import { RoundCelebration } from './RoundCelebration';
import { translations } from './translations';

type Props = {
  items: PracticeItem[]; language: Language; date: string; attempts: DailyAttempts;
  finishedHere: boolean;
  bonusEarned?: boolean;
};

export function dailyAnswers(items: PracticeItem[], date: string, attempts: DailyAttempts) {
  return items.map((item, index) => {
    const attempt = attempts[`${date}:${index + 1}`];
    return attempt?.exercise === item.id && attempt.mode === item.mode ? attempt : undefined;
  });
}

export function DailyChallengeResult({ items, language, date, attempts, finishedHere, bonusEarned }: Props) {
  const copy = translations[language];
  const review = copy.dailyReview;
  const answers = dailyAnswers(items, date, attempts);
  const hasScore = answers.every(answer => typeof answer?.correct === 'boolean');
  const score = answers.filter(answer => answer?.correct).length;

  return <>
    {hasScore && <RoundCelebration language={language} score={score} total={items.length} animate={finishedHere} />}
    <p className="daily-score">{hasScore ? copy.quizResult(score, items.length) : review.scoreUnavailable}</p>
    {bonusEarned && <p className="daily-bonus-earned"><span className="round-answer-xp">{review.bonus} +{xpPerCorrectBonus} XP</span></p>}
    <p>{copy.dailyResult}</p>
    <details className="daily-review">
      <summary><span>{review.show}</span><span>{review.hide}</span></summary>
      <ol>
        {items.map((item, index) => {
          const result = answers[index];
          const response = result?.challenge.response ?? (result?.correct === true ? item.answer : undefined);
          return <li key={`${item.mode}:${item.id}`} data-correct={result?.correct}>
            <h3>{item.prompt}</h3>
            {result?.correct !== undefined && <span className="daily-answer-status">
              <span aria-hidden="true">{result.correct ? '✓' : '×'}</span> {result.correct ? copy.exercise.correct : review.incorrect}
            </span>}
            <dl>
              <dt>{review.yourAnswer}</dt>
              <dd>{response === undefined ? review.unavailable : response || review.skipped}</dd>
              <dt>{review.correctAnswer}</dt>
              <dd>{item.answer}</dd>
            </dl>
            {item.mode === 'fill' && <p><strong>{copy.exercise.wordMeaning(item.answer)}</strong> {item.definition}</p>}
            <p><strong>{copy.exercise.example}</strong> {item.example}</p>
          </li>;
        })}
      </ol>
    </details>
  </>;
}
