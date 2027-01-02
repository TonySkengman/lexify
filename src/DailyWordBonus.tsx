import { useEffect, useId, useRef, useState } from 'react';
import type { Language } from './content';
import { matchesWord, wordInBlank, type PracticeItem } from './practice';
import { xpPerCorrectBonus } from './profile-xp';
import { translations } from './translations';
import { useChoiceShortcuts } from './useChoiceShortcuts';

type Props = {
  language: Language;
  item: PracticeItem;
  earnsXp?: boolean;
  onAnswer: (correct: boolean) => void;
  onContinue: () => void;
};

export function DailyWordBonus({ language, item, earnsXp = true, onAnswer, onContinue }: Props) {
  const copy = translations[language];
  const heading = useId();
  const prompt = useId();
  const input = useId();
  const card = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const answerField = useRef<HTMLInputElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const [drafts, setDrafts] = useState({ en: '', sv: '' });
  const [selected, setSelected] = useState<number | null>(null);
  const answer = item.mode === 'reverse' ? drafts[language] : selected === null ? '' : item.choices[selected];
  const [submission, setSubmission] = useState<{ correct: boolean; language: Language } | null>(null);
  const result = submission?.correct ?? null;
  const choiceShortcuts = item.mode !== 'reverse' && result === null;
  useChoiceShortcuts(card, action, choiceShortcuts || result !== null);
  useEffect(() => { (answerField.current ?? title.current)?.focus(); }, []);
  useEffect(() => {
    if (result !== null) action.current?.focus({ preventScroll: true });
  }, [result]);

  const fill = item.mode === 'fill';
  const blank = fill ? /_{3,}/.exec(item.prompt) : null;
  const beforeBlank = blank ? item.prompt.slice(0, blank.index) : '';

  function submit(response: string) {
    if (result !== null || !response.trim()) return;
    const correct = item.mode === 'reverse' ? matchesWord(response, item.answer, language) : response === item.answer;
    setSubmission({ correct, language });
    onAnswer(correct);
  }

  return <section ref={card} className="exercise-card daily-word-bonus" aria-labelledby={heading}>
    <h2 id={heading} ref={title} tabIndex={-1}>{copy.dailyWordBonus}</h2>
    <p className="instruction">{copy.modes[fill ? 'fill' : 'reverse'].instruction}</p>
    <p id={prompt} lang={language}>{blank ? <>
      {beforeBlank}
      <span className="fill-gap" data-filled={Boolean(answer)}
        data-result={result === null ? undefined : result ? 'correct' : 'incorrect'}>
        {answer ? wordInBlank(answer, beforeBlank, language) : <span className="sr-only">{copy.exercise.blankWord}</span>}
      </span>
      {item.prompt.slice(blank.index + blank[0].length)}
    </> : item.prompt}</p>
    <form onSubmit={event => {
      event.preventDefault();
      if (result === null) submit(answer);
      else onContinue();
    }}>
      {item.mode === 'reverse' ? <>
        <label className="sr-only" htmlFor={input}>{copy.exercise.typeWord}</label>
        <div className="answer-field" data-answer-hit={result === true}>
          <input ref={answerField} id={input} type="text" lang={submission?.language ?? language} autoComplete="off" spellCheck={false}
            value={drafts[submission?.language ?? language]} readOnly={result !== null} aria-describedby={prompt}
            placeholder={copy.exercise.placeholder} onChange={event => setDrafts({ ...drafts, [language]: event.target.value })} />
          {result && <span className="answer-check" aria-hidden="true">✓</span>}
        </div>
      </> : <div className="quiz-choices" role="group" aria-labelledby={prompt}>
        {item.choices.map((choice, index) => {
          const status = result === null ? undefined : choice === item.answer ? 'correct' : choice === answer ? 'incorrect' : 'muted';
          return <button key={choice} type="button" className="secondary quiz-choice" disabled={result !== null}
            aria-keyshortcuts={choiceShortcuts ? String(index + 1) : undefined}
            aria-pressed={choice === answer} data-selected={result === null && choice === answer}
            data-result={status} data-answer-hit={result === true && status === 'correct'}
            onClick={() => setSelected(index)}>
            <span lang={language}>{choice}</span>
            {status === 'correct' && <span className="answer-check" aria-hidden="true">✓</span>}
            {status === 'incorrect' && <span className="quiz-choice-cross" aria-hidden="true">×</span>}
          </button>;
        })}
      </div>}
      <button ref={action} className="primary exercise-action" type="submit" disabled={result === null && !answer.trim()}
        aria-keyshortcuts={(choiceShortcuts && answer.trim()) || result !== null ? 'Enter' : undefined}>
        <span hidden={result !== null}>{fill ? copy.exercise.confirmAnswer : copy.exercise.checkAnswer}</span>
        <span hidden={result === null}>{copy.exercise.seeResults} →</span>
      </button>
    </form>
    <div role="status">
      {result !== null && <div className="example" data-correct={result}>
        <p>
          <strong>{result ? copy.exercise.correct : copy.exercise.incorrect}</strong> {item.answer}
          {result && earnsXp && <> <span className="round-answer-xp">+{xpPerCorrectBonus} XP</span></>}
        </p>
        {item.mode === 'fill' && <p><strong>{copy.exercise.wordMeaning(item.answer)}</strong> {item.definition}</p>}
        <p><strong>{copy.exercise.example}</strong> {item.example}</p>
      </div>}
    </div>
  </section>;
}
