import { useState } from 'react';
import type { Language, Word } from './content';
import { matchesWord, type PracticeItem } from './practice';
import type { DailyAttempts } from './progress-events';
import { RoundCelebration } from './RoundCelebration';
import { translations } from './translations';
import { wordForDate } from './vocabulary';

type Props = {
  items: PracticeItem[]; language: Language; date: string; attempts: DailyAttempts;
  finishedHere: boolean; onAnswer: (correct: boolean) => void;
};

export function dailyAnswers(items: PracticeItem[], date: string, attempts: DailyAttempts) {
  return items.map((item, index) => {
    const attempt = attempts[`${date}:${index + 1}`];
    return attempt?.exercise === item.id && attempt.mode === item.mode ? attempt : undefined;
  });
}

export function DailyChallengeResult({ items, language, date, attempts, finishedHere, onAnswer }: Props) {
  const copy = translations[language];
  const review = copy.dailyReview;
  const answers = dailyAnswers(items, date, attempts);
  const hasScore = answers.every(answer => typeof answer?.correct === 'boolean');
  const score = answers.filter(answer => answer?.correct).length;
  const bonusWord = wordForDate(language, date);

  return <>
    {hasScore && <RoundCelebration language={language} score={score} total={items.length} animate={finishedHere} />}
    <p className="daily-score">{hasScore ? copy.quizResult(score, items.length) : review.scoreUnavailable}</p>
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
            {item.note && <p>{item.note}</p>}
            <p><strong>{copy.exercise.example}</strong> {item.example}</p>
          </li>;
        })}
      </ol>
    </details>
    {bonusWord && <DailyWordBonus word={bonusWord} language={language} onAnswer={onAnswer} />}
  </>;
}

function DailyWordBonus({ word, language, onAnswer }: { word: Word; language: Language; onAnswer: (correct: boolean) => void }) {
  const copy = translations[language];
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const correct = matchesWord(answer, word.term, language);

  return <section className="daily-word-bonus" aria-labelledby="daily-word-bonus-heading">
    <h3 id="daily-word-bonus-heading">{copy.dailyWordBonus}</h3>
    <p id="daily-word-bonus-definition">{word.definition}</p>
    <form onSubmit={event => {
      event.preventDefault();
      if (checked || !answer.trim()) return;
      setChecked(true);
      onAnswer(correct);
    }}>
      <label className="sr-only" htmlFor="daily-word-bonus-answer">{copy.exercise.typeWord}</label>
      <div className="answer-field" data-answer-hit={checked && correct}>
        <input id="daily-word-bonus-answer" type="text" autoComplete="off" spellCheck={false}
          value={answer} readOnly={checked} aria-describedby="daily-word-bonus-definition"
          placeholder={copy.exercise.placeholder} onChange={event => setAnswer(event.target.value)} />
        {checked && correct && <span className="answer-check" aria-hidden="true">✓</span>}
      </div>
      <button className="primary" type="submit" disabled={checked || !answer.trim()}>{copy.exercise.checkAnswer}</button>
    </form>
    <div role="status">
      {checked && <div className="example" data-correct={correct}>
        <p><strong>{correct ? copy.exercise.correct : copy.exercise.incorrect}</strong> {word.term}</p>
        <p><strong>{copy.exercise.example}</strong> {word.example}</p>
      </div>}
    </div>
  </section>;
}
