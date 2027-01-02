import type { Language } from './content';
import { dailyItems, legacyDailyItems, type PracticeItem } from './practice';
import type { DailyAttempts } from './progress-events';
import { xpPerCorrectBonus } from './profile-xp';
import { RoundCelebration } from './RoundCelebration';
import { translations } from './translations';

type Props = {
  items: PracticeItem[]; language: Language; date: string; attempts: DailyAttempts;
  finishedHere: boolean;
  bonusEarned?: boolean;
  onReplay?: () => void;
  onShowOriginal?: () => void;
};

export function dailyAnswers(count: number, date: string, attempts: DailyAttempts) {
  return Array.from({ length: count }, (_, index) => attempts[`${date}:${index + 1}`]);
}

export function DailyChallengeResult({ items, language, date, attempts, finishedHere, bonusEarned, onReplay, onShowOriginal }: Props) {
  const copy = translations[language];
  const review = copy.dailyReview;
  const answers = dailyAnswers(items.length, date, attempts);
  const hasScore = answers.every(answer => typeof answer?.correct === 'boolean');
  const score = answers.filter(answer => answer?.correct).length;
  const otherLanguage = language === 'en' ? 'sv' : 'en';
  const localizedItems = { [language]: items, [otherLanguage]: dailyItems(otherLanguage, date) };
  const legacyItems: Partial<Record<Language, PracticeItem[]>> = {};
  const originalItems: Partial<Record<Language, PracticeItem[]>> = {};

  return <>
    {hasScore && <RoundCelebration language={language} score={score} total={items.length} animate={finishedHere} />}
    <p className="daily-score">{hasScore ? copy.quizResult(score, items.length) : review.scoreUnavailable}</p>
    {bonusEarned && <p className="daily-bonus-earned"><span className="round-answer-xp">{review.bonus} +{xpPerCorrectBonus} XP</span></p>}
    {!onShowOriginal && <p>{copy.dailyResult}</p>}
    {onReplay && <>
      <div className="result-actions">
        <button type="button" className="primary" onClick={onReplay}>{review.replay}</button>
        {onShowOriginal && <button type="button" className="secondary" onClick={onShowOriginal}>{review.showOriginal}</button>}
      </div>
      <p className="daily-replay-note">{review.replayNote}</p>
    </>}
    <details className="daily-review">
      <summary><span>{review.show}</span><span>{review.hide}</span></summary>
      <ol>
        {items.map((localizedItem, index) => {
          const result = answers[index];
          const answerLanguage = result?.language ?? language;
          const matchesAttempt = (item: PracticeItem) => item.id === result?.exercise && item.mode === result.mode;
          const currentItem = localizedItems[answerLanguage][index];
          const legacyItem = result && (result.id?.startsWith(`daily:${answerLanguage}:`) || !matchesAttempt(currentItem))
            ? (legacyItems[answerLanguage] ??= legacyDailyItems(answerLanguage, date))[index] : undefined;
          const originalItem = result && !matchesAttempt(currentItem)
            ? (originalItems[answerLanguage] ??= dailyItems(answerLanguage, date, 'original'))[index] : undefined;
          const previousItem = index === 0 && result && !matchesAttempt(currentItem)
            ? dailyItems(answerLanguage, date, 'previous')[index] : undefined;
          const answeredItem = [previousItem, originalItem, legacyItem, currentItem].find(item => item && matchesAttempt(item));
          // Preserve the submitted response verbatim, but translate the question
          // and solution when we know which paired question was answered.
          const pairedItem = answeredItem === currentItem ? localizedItem
            : answeredItem && answeredItem === previousItem && answerLanguage !== language
              ? dailyItems(language, date, 'previous')[index] : undefined;
          const item = pairedItem ?? answeredItem ?? localizedItem;
          const itemLanguage = !pairedItem && answeredItem && answerLanguage !== language ? answerLanguage : undefined;
          const response = result?.challenge.response ?? (result?.correct === true ? answeredItem?.answer : undefined);
          return <li key={index} data-correct={result?.correct}>
            <h3 lang={itemLanguage}>{item.prompt}</h3>
            {result?.correct !== undefined && <span className="daily-answer-status">
              <span aria-hidden="true">{result.correct ? '✓' : '×'}</span> {result.correct ? copy.exercise.correct : review.incorrect}
            </span>}
            <dl>
              <dt>{review.yourAnswer}</dt>
              <dd lang={response && answerLanguage !== language ? answerLanguage : undefined}>
                {response === undefined ? review.unavailable : response || review.skipped}
              </dd>
              <dt>{review.correctAnswer}</dt>
              <dd lang={itemLanguage}>{item.answer}</dd>
            </dl>
            {item.mode === 'fill' && <p><strong>{copy.exercise.wordMeaning(item.answer)}</strong> <span lang={itemLanguage}>{item.definition}</span></p>}
            <p><strong>{copy.exercise.example}</strong> <span lang={itemLanguage}>{item.example}</span></p>
          </li>;
        })}
      </ol>
    </details>
  </>;
}
