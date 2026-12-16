import { useState } from 'react';
import type { Language } from './content';
import { isWritingMode, matchesWord, type PracticeItem } from './practice';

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
  onAdvance: (correct: boolean) => void;
};

export function ExerciseCard({ item, language, instruction, label, index, total, saved, onSave, onEnd, onAdvance }: Props) {
  const [answer, setAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [hint, setHint] = useState(false);
  const reverse = item.mode === 'reverse';
  const writing = isWritingMode(item.mode);
  const scored = Boolean(item.choices) || reverse;
  const correct = item.choices ? answer === item.answer : matchesWord(answer, item.answer, language);
  const last = index + 1 === total;

  return <section className="exercise-card">
    <div className="exercise-meta"><span>{scored ? 'QUESTION' : 'EXERCISE'} {index + 1} OF {total}</span><span>{label}</span></div>
    <div className="meter exercise-meter"><div style={{ width: `${index / total * 100}%` }} /></div>
    <p className="instruction">{instruction}</p>
    <h2 className="prompt" lang={language}>{item.prompt}</h2>
    {item.choices ? <div className="quiz-choices">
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
      <label htmlFor="response">{reverse ? 'Type the word' : 'Your answer'} {!reverse && <small>(optional for self-review)</small>}</label>
      <textarea id="response" rows={reverse ? 2 : 4} lang={language} value={answer}
        onChange={event => setAnswer(event.target.value)}
        readOnly={revealed && !writing} placeholder={reverse ? 'Enter a word…' : 'Write your answer here…'} />
      {reverse && !revealed && <div className="hint-controls">
        <button className="text-button" onClick={() => setHint(true)} disabled={hint}>Show first letter</button>
        <span className="muted" role="status">{hint && <>Starts with <strong lang={language}>{item.answer[0]}</strong></>}</span>
      </div>}
    </>}
    <div role="status">
      {revealed && <div className="example">
        {scored && <p className="eyebrow">{correct ? 'Correct' : 'Incorrect · Correct answer'}</p>}
        {item.rewrites ? <div className="rewrite-variants">
          {item.rewrites.map(rewrite => <div key={rewrite.tone}>
            <h3>{rewrite.tone}</h3><p lang={language}>{rewrite.text}</p><small>{rewrite.use}</small>
          </div>)}
        </div> : <h3 lang={language}>{item.answer}</h3>}
        <p lang={language}>{item.note}</p>
      </div>}
    </div>
    <div className="exercise-actions">
      {!revealed && <>
        {reverse && <button className="primary" disabled={!answer.trim()} onClick={() => setRevealed(true)}>Check answer</button>}
        {!item.choices && <button className={reverse ? 'secondary' : 'primary'} onClick={() => setRevealed(true)}>{item.rewrites ? 'Reveal examples' : writing ? 'Reveal example' : 'Reveal answer'} →</button>}
        <button className="text-button" onClick={onEnd}>End session</button>
      </>}
      {revealed && <>
        {item.word && item.mode !== 'recall' && <button className="secondary small" onClick={() => onSave(item.word!)}>{saved ? '✓ Saved — remove' : '+ Save word'}</button>}
        {scored ? <button className="primary" onClick={() => onAdvance(correct)}>{last ? 'See results' : 'Next question'} →</button> : <>
          <button className="secondary" onClick={() => onAdvance(false)}>{item.mode === 'recall' ? 'Review again' : 'Needs practice'}</button>
          <button className="primary" onClick={() => onAdvance(true)}>{item.mode === 'recall' ? 'Remembered' : 'Understood'} →</button>
        </>}
      </>}
    </div>
  </section>;
}
