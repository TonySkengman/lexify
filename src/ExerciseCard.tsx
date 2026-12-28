import { useState } from 'react';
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
  onSave: (id: string) => void;
  onEnd: () => void;
  onAdvance: (correct: boolean, response: string) => void;
};

export function ExerciseCard({ item, language, instruction, label, index, total, saved, onSave, onEnd, onAdvance }: Props) {
  const [answer, setAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [hint, setHint] = useState(false);
  const copy = translations[language].exercise;
  const reverse = item.mode === 'reverse';
  const correct = reverse ? matchesWord(answer, item.answer, language) : answer === item.answer;
  const last = index + 1 === total;

  return <section className="exercise-card">
    <div className="exercise-meta"><span>{copy.question(index + 1, total)}</span><span>{label}</span></div>
    <div className="meter exercise-meter"><div style={{ width: `${index / total * 100}%` }} /></div>
    <p className="instruction">{instruction}</p>
    <h2 className="prompt" lang={language}>{item.prompt}</h2>
    {!reverse ? <div className="quiz-choices">
      {item.choices.map(choice => <button
        key={choice}
        className="secondary quiz-choice"
        lang={language}
        data-result={revealed ? choice === item.answer ? 'correct' : choice === answer ? 'incorrect' : undefined : undefined}
        aria-disabled={revealed}
        tabIndex={revealed ? -1 : undefined}
        onClick={() => {
          if (revealed) return;
          setAnswer(choice);
          setRevealed(true);
        }}
      >{choice}</button>)}
    </div> : <>
      <label htmlFor="response">{copy.typeWord}</label>
      <textarea id="response" rows={2} lang={language} value={answer}
        onChange={event => setAnswer(event.target.value)}
        readOnly={revealed} placeholder={copy.placeholder} />
      {!revealed && <div className="hint-controls">
        <button className="text-button" onClick={() => setHint(true)} disabled={hint}>{copy.showHint}</button>
        <span className="muted" role="status">{hint && <>{copy.startsWith} <strong lang={language}>{item.answer[0]}</strong></>}</span>
      </div>}
    </>}
    <div role="status">
      {revealed && <div className="example" data-correct={answer.trim() ? correct : undefined}>
        <p className="eyebrow">{correct ? copy.correct : answer.trim() ? copy.incorrect : copy.shownAnswer}</p>
        <h3 lang={language}>{item.answer}</h3>
        {item.note && <p lang={language}>{item.note}</p>}
        <p lang={language}><strong>{copy.example}</strong> {item.example}</p>
      </div>}
    </div>
    <div className="exercise-actions">
      {!revealed && <>
        {reverse && <>
          <button className="primary" disabled={!answer.trim()} onClick={() => setRevealed(true)}>{copy.checkAnswer}</button>
          <button className="secondary" onClick={() => setRevealed(true)}>{copy.revealAnswer} →</button>
        </>}
        <button className="text-button" onClick={onEnd}>{copy.endSession}</button>
      </>}
      {revealed && <>
        <button className="secondary small" onClick={() => onSave(item.id)}>{saved ? copy.removeSavedWord : copy.saveWord}</button>
        <button className="primary" onClick={() => onAdvance(correct, answer)}>{last ? copy.seeResults : copy.nextQuestion} →</button>
      </>}
    </div>
  </section>;
}
