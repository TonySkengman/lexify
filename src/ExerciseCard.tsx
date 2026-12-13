import { useEffect, useRef, useState } from 'react';
import type { Language } from './content';
import { isWritingMode, matchesWord, type PracticeItem } from './practice';

type Feedback = { meaning: 'preserved' | 'partly preserved' | 'changed'; explanation: string; improvement: string };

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
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [feedbackError, setFeedbackError] = useState('');
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => request.current?.abort(), []);

  const reverse = item.mode === 'reverse';
  const writing = isWritingMode(item.mode);
  const scored = Boolean(item.choices) || reverse;
  const correct = item.choices ? answer === item.answer : matchesWord(answer, item.answer, language);
  const last = index + 1 === total;

  async function getFeedback() {
    if (!answer.trim() || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setFeedback(null);
    setFeedbackError('');
    try {
      const response = await fetch('/api/rewrite-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exerciseId: item.id, language, mode: item.mode, answer: answer.trim() }),
        signal: controller.signal,
      });
      if (!response.ok) {
        setFeedbackError(response.status === 503
          ? 'AI feedback needs to be configured for this deployment. You can still reveal an example.'
          : 'AI feedback is temporarily unavailable. Try again or reveal an example.');
        return;
      }
      setFeedback(await response.json() as Feedback);
    } catch {
      if (!controller.signal.aborted) setFeedbackError('Couldn’t load AI feedback. You can still reveal an example.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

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
      <textarea id="response" ref={input} rows={reverse ? 2 : 4} lang={language} value={answer}
        maxLength={writing ? 1500 : undefined} onChange={event => setAnswer(event.target.value)}
        readOnly={pending || (revealed && !writing)} placeholder={reverse ? 'Enter a word…' : 'Write your answer here…'} />
      {reverse && !revealed && <div className="feedback-controls">
        <button className="text-button" onClick={() => setHint(true)} disabled={hint}>Show first letter</button>
        <span className="muted" role="status">{hint && <>Starts with <strong lang={language}>{item.answer[0]}</strong></>}</span>
      </div>}
    </>}
    {writing && <>
      <div className="feedback-controls">
        <button className="secondary small" disabled={!answer.trim() || pending} onClick={getFeedback}>{pending ? 'Getting feedback…' : 'Get AI feedback'}</button>
        <small className="muted">This sends your rewrite to OpenAI.</small>
      </div>
      <div role="status">
        {feedbackError && <p className="muted">{feedbackError}</p>}
        {feedback && <div className="example feedback-result">
          <h3>Meaning {feedback.meaning}</h3>
          <p lang={language}>{feedback.explanation}</p>
          <h4>One improvement</h4>
          <p lang={language}>{feedback.improvement}</p>
          <button className="secondary small" onClick={() => input.current?.focus()}>Revise answer</button>
        </div>}
      </div>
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
