import { useEffect, useRef, useState } from 'react';
import type { Language } from './content';
import { matchesWord, type PracticeItem } from './practice';
import { translations } from './translations';

type Props = {
  item: PracticeItem;
  language: Language;
  instruction: string;
  label: string;
  index: number;
  total: number;
  saved: boolean;
  correctStreak: number;
  previouslyMissed: boolean;
  soundEnabled: boolean;
  onSoundChange: (enabled: boolean) => void;
  onAnswer: (correct: boolean) => void;
  onSave: (id: string) => void;
  onEnd: () => void;
  onAdvance: (correct: boolean, response: string) => void;
};

export function ExerciseCard({
  item, language, instruction, label, index, total, saved, correctStreak, previouslyMissed,
  soundEnabled, onSoundChange, onAnswer, onSave, onEnd, onAdvance,
}: Props) {
  const [answer, setAnswer] = useState('');
  const [outcome, setOutcome] = useState<'submitted' | 'shown' | null>(null);
  const [hint, setHint] = useState(false);
  const { exercise: copy, dailyReview } = translations[language];
  const nextButton = useRef<HTMLButtonElement>(null);
  const reverse = item.mode === 'reverse';
  const isCorrect = (response: string) => reverse ? matchesWord(response, item.answer, language) : response === item.answer;
  const revealed = outcome !== null;
  const correct = outcome === 'submitted' && isCorrect(answer);
  const completed = index + Number(revealed);
  const currentStreak = revealed ? (correct ? correctStreak + 1 : 0) : correctStreak;
  const milestone = correct && (currentStreak === 3 || currentStreak === 5);
  const last = index + 1 === total;

  useEffect(() => {
    if (revealed) nextButton.current?.focus({ preventScroll: true });
  }, [revealed]);

  function submit(response: string) {
    if (revealed) return;
    setAnswer(response);
    setOutcome('submitted');
    onAnswer(isCorrect(response));
  }

  return <section className="exercise-card training-exercise">
    <div className="exercise-meta">
      <span>{copy.question(index + 1, total)}</span>
      <span className="exercise-streak-status" role="status">
        {currentStreak >= 3 && <span className="exercise-streak" data-milestone={milestone} data-gold={currentStreak >= 5}>
          <span aria-hidden="true">✦</span> {copy.correctStreak(currentStreak)}
        </span>}
      </span>
      <span>{label}</span>
    </div>
    <div className="meter exercise-meter" role="progressbar" aria-label={copy.roundProgress}
      aria-valuenow={completed} aria-valuemax={total} data-success={correct}>
      <div style={{ width: `${completed / total * 100}%` }} />
    </div>
    <p className="instruction">{instruction}</p>
    <h2 className="prompt" lang={language}>{item.prompt}</h2>
    {item.mode === 'reverse' ? !revealed && <>
      <label htmlFor="response">{copy.typeWord}</label>
      <textarea id="response" rows={2} lang={language} value={answer}
        onChange={event => setAnswer(event.target.value)} placeholder={copy.placeholder} />
      <div className="hint-controls">
        <button className="text-button" onClick={() => setHint(true)} disabled={hint}>{copy.showHint}</button>
        <span className="muted" role="status">{hint && <>{copy.startsWith} <strong lang={language}>{item.answer[0]}</strong></>}</span>
      </div>
    </> : <div className="quiz-choices">
      {item.choices.map(choice => {
        const result = !revealed ? undefined : isCorrect(choice) ? 'correct' : choice === answer ? 'incorrect' : 'muted';
        return <button key={choice} className="secondary quiz-choice" disabled={revealed}
          data-result={result} data-answer-hit={correct && result === 'correct'} onClick={() => submit(choice)}>
          <span lang={language}>{choice}</span>
          {result === 'correct' && <span className="answer-check" aria-hidden="true">✓</span>}
          {result === 'incorrect' && <span className="quiz-choice-cross" aria-hidden="true">×</span>}
        </button>;
      })}
    </div>}
    <div className="exercise-feedback" role="status">
      {revealed && <>
        {reverse ? <dl className="answer-summaries">
          {outcome === 'submitted' && !correct && <div className="answer-summary" data-result="incorrect">
            <dt>{dailyReview.yourAnswer}</dt>
            <dd lang={language}>{answer.trim()}</dd>
          </div>}
          <div className="answer-summary" data-result="correct" data-answer-hit={correct}>
            <dt>{correct ? copy.correct : dailyReview.correctAnswer}</dt>
            <dd lang={language}>
              <span>{item.answer}</span>
              {correct && <span className="answer-check" aria-hidden="true">✓</span>}
            </dd>
          </div>
        </dl> : <span className="sr-only">
          {correct ? copy.correct : <>{copy.incorrect} <span lang={language}>{item.answer}</span></>}
        </span>}
        {correct && previouslyMissed && <p className="recovered-word"><strong>{copy.recoveredWord}</strong></p>}
        {item.note && <p lang={language}>{item.note}</p>}
        <div className="example exercise-example">
          <p><strong>{copy.example}</strong> <span lang={language}>{item.example}</span></p>
        </div>
      </>}
    </div>
    <div className="exercise-actions">
      {!revealed && <>
        {reverse && <>
          <button className="primary" disabled={!answer.trim()} onClick={() => submit(answer)}>{copy.checkAnswer}</button>
          <button className="secondary" onClick={() => setOutcome('shown')}>{copy.revealAnswer} →</button>
        </>}
        <button className="text-button" onClick={onEnd}>{copy.endSession}</button>
      </>}
      {revealed && <>
        <button className="secondary small" onClick={() => onSave(item.id)}>{saved ? copy.removeSavedWord : copy.saveWord}</button>
        <button ref={nextButton} className="primary" onClick={() => onAdvance(correct, outcome === 'submitted' ? answer : '')}>
          {last ? copy.seeResults : copy.nextQuestion} →
        </button>
      </>}
    </div>
    <label className="answer-sound">
      <input type="checkbox" checked={soundEnabled} onChange={event => onSoundChange(event.target.checked)} />
      {copy.answerSound}
    </label>
  </section>;
}
