import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Language } from './content';
import { matchesWord, wordInBlank, type PracticeItem } from './practice';
import { PronunciationButton } from './PronunciationButton';
import { translations } from './translations';
import { useChoiceShortcuts } from './useChoiceShortcuts';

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
  bonusNext: boolean;
  soundEnabled: boolean;
  onSoundChange: (enabled: boolean) => void;
  pronunciation?: {
    automatic: boolean;
    speaking: boolean;
    unavailable: boolean;
    onChange: (enabled: boolean) => void;
    onPlay: () => void;
  };
  choicePronunciation?: {
    enabled: boolean;
    unavailable: boolean;
    onChange: (enabled: boolean) => void;
    onPlay: (word: string) => void;
  };
  onAnswer: (correct: boolean) => void;
  onSave: (id: string) => void;
  onEnd: () => void;
  onAdvance: (correct: boolean, response: string) => void;
};

export function ExerciseCard({
  item, language, instruction, label, index, total, saved, correctStreak, previouslyMissed, bonusNext,
  soundEnabled, onSoundChange, pronunciation, choicePronunciation, onAnswer, onSave, onEnd, onAdvance,
}: Props) {
  const [answer, setAnswer] = useState('');
  const [selection, setSelection] = useState<{ word: string; origin?: DOMRect } | null>(null);
  const selectedChoice = selection?.word ?? null;
  const [outcome, setOutcome] = useState<'submitted' | 'shown' | null>(null);
  const [hint, setHint] = useState(false);
  const { exercise: copy, dailyReview } = translations[language];
  const card = useRef<HTMLElement>(null);
  const actionButton = useRef<HTMLButtonElement>(null);
  const gap = useRef<HTMLSpanElement>(null);
  const reverse = item.mode === 'reverse';
  const fill = item.mode === 'fill';
  const blank = fill ? /_{3,}/.exec(item.prompt) : null;
  const sentenceBeforeBlank = blank ? item.prompt.slice(0, blank.index) : '';
  const wordInGap = selectedChoice === null ? null : wordInBlank(selectedChoice, sentenceBeforeBlank, language);
  const canCheckAnswer = answer.trim().length > 0;
  const isCorrect = (response: string) => reverse ? matchesWord(response, item.answer, language) : response === item.answer;
  const revealed = outcome !== null;
  const correct = outcome === 'submitted' && isCorrect(answer);
  const completed = index + Number(revealed);
  const currentStreak = revealed ? (correct ? correctStreak + 1 : 0) : correctStreak;
  const milestone = correct && (currentStreak === 3 || currentStreak === 5);
  const last = index + 1 === total;
  const response = reverse ? answer : selectedChoice ?? '';
  const canConfirm = reverse ? canCheckAnswer : selectedChoice !== null;

  useChoiceShortcuts(card, actionButton, !reverse);

  useEffect(() => {
    if (revealed) actionButton.current?.focus({ preventScroll: true });
  }, [revealed]);

  function selectChoice(word: string, button: HTMLButtonElement) {
    const origin = fill ? button?.firstElementChild?.getBoundingClientRect() : undefined;
    setSelection(previous => previous?.word === word ? previous : { word, origin });
    if (choicePronunciation?.enabled) choicePronunciation.onPlay(word);
  }

  useLayoutEffect(() => {
    const word = gap.current;
    const origin = selection?.origin;
    if (!word || !origin || !word.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const destination = word.getBoundingClientRect();
    const scale = Math.min(1, origin.height / destination.height);
    const animation = word.animate([
      { transform: `translate(${origin.left - destination.left}px, ${origin.top - destination.top}px) scale(${scale})` },
      { transform: 'none' },
    ], { duration: 280, easing: 'cubic-bezier(.2, .75, .3, 1)' });
    return () => animation.cancel();
  }, [selection]);

  function submit(response: string) {
    if (revealed) return;
    setAnswer(response);
    setOutcome('submitted');
    onAnswer(isCorrect(response));
  }

  return <section ref={card} className="exercise-card training-exercise">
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
    {pronunciation
      ? <div className="word-prompt">
          <h2 className="prompt" lang={language}>{item.prompt}</h2>
          <PronunciationButton language={language} speaking={pronunciation.speaking}
            unavailable={pronunciation.unavailable} onPlay={pronunciation.onPlay} />
        </div>
      : <h2 className="prompt" lang={language}>{blank ? <>
          {sentenceBeforeBlank}
          <span ref={gap} className="fill-gap" data-filled={Boolean(selectedChoice)}
            data-result={revealed ? (correct ? 'correct' : 'incorrect') : undefined}>
            {wordInGap ?? <span className="sr-only">{copy.blankWord}</span>}
          </span>
          {item.prompt.slice(blank.index + blank[0].length)}
        </> : item.prompt}</h2>}
    {item.mode === 'reverse' ? <>
      <label htmlFor="response">{copy.typeWord}</label>
      <textarea id="response" rows={2} lang={language} value={answer} readOnly={revealed}
        onChange={event => setAnswer(event.target.value)} placeholder={copy.placeholder}
        onKeyDown={event => {
          if (revealed || event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (canCheckAnswer && !event.repeat) submit(answer);
        }} />
      <div className="hint-controls" data-revealed={revealed}>
        <button className="text-button" onClick={() => setHint(true)} disabled={hint}>{copy.showHint}</button>
        <span className="muted" role="status">{hint && <>{copy.startsWith} <strong lang={language}>{item.answer[0]}</strong></>}</span>
      </div>
    </> : <div className="quiz-choices">
      {item.choices.map((choice, choiceIndex) => {
        const result = !revealed ? undefined : isCorrect(choice) ? 'correct' : choice === answer ? 'incorrect' : 'muted';
        return <button key={choice} className="secondary quiz-choice" disabled={revealed}
          aria-pressed={choice === selectedChoice}
          aria-keyshortcuts={revealed ? undefined : String(choiceIndex + 1)}
          data-selected={!revealed && choice === selectedChoice} data-result={result}
          data-answer-hit={correct && result === 'correct'}
          onClick={event => selectChoice(choice, event.currentTarget)}>
          <span lang={language}>{choice}</span>
          <span className="quiz-choice-mark" aria-hidden="true">
            {result === 'correct' && <span className="answer-check">✓</span>}
            {result === 'incorrect' && <span className="quiz-choice-cross">×</span>}
          </span>
        </button>;
      })}
    </div>}
    <div className="exercise-actions">
      <button ref={actionButton} className="primary exercise-action" disabled={!revealed && !canConfirm}
        aria-keyshortcuts={reverse || (!revealed && !canConfirm) ? undefined : 'Enter'}
        onClick={() => {
          if (revealed) onAdvance(correct, outcome === 'submitted' ? answer : '');
          else if (canConfirm) submit(response);
        }}>
        <span hidden={revealed}>{fill ? copy.confirmAnswer : copy.checkAnswer}</span>
        <span hidden={!revealed}>{last && !bonusNext ? copy.seeResults : copy.nextQuestion} →</span>
      </button>
      <button className="secondary danger" onClick={onEnd}>{copy.endSession}</button>
    </div>
    {!revealed && reverse && <button className="secondary exercise-extra-action" onClick={() => setOutcome('shown')}>{copy.revealAnswer} →</button>}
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
        {item.mode === 'fill' && <>
          <div className="exercise-definition" lang={language}>
            <h3>{copy.wordMeaning(item.answer)}</h3>
            <p>{item.definition}</p>
          </div>
          {item.note && <p lang={language}>{item.note}</p>}
        </>}
        <div className="example exercise-example">
          <p><strong>{copy.example}</strong> <span lang={language}>{item.example}</span></p>
        </div>
      </>}
    </div>
    {revealed && <button className="secondary small exercise-extra-action"
      onClick={() => onSave(item.id)}>{saved ? copy.removeSavedWord : copy.saveWord}</button>}
    <label className="answer-sound">
      <input type="checkbox" checked={soundEnabled} onChange={event => onSoundChange(event.target.checked)} />
      {copy.answerSound}
    </label>
    {pronunciation && <label className="answer-sound">
      <input type="checkbox" checked={pronunciation.automatic} onChange={event => pronunciation.onChange(event.target.checked)} />
      {copy.automaticPronunciation}
    </label>}
    {choicePronunciation && <>
      <label className="answer-sound">
        <input type="checkbox" checked={choicePronunciation.enabled} onChange={event => {
          const enabled = event.target.checked;
          choicePronunciation.onChange(enabled);
          if (enabled && selectedChoice && !revealed) choicePronunciation.onPlay(selectedChoice);
        }} />
        {copy.readSelectedWord}
      </label>
      {choicePronunciation.unavailable && <span className="pronunciation-message" role="status">{copy.pronunciationUnavailable}</span>}
    </>}
  </section>;
}
