import { useEffect, useRef, useState } from 'react';
import type { Language } from './content';
import type { QuestReward } from './daily-quests';
import { xpLevel, xpPerLevel } from './profile-xp';
import { RoundConfetti } from './RoundCelebration';
import { translations } from './translations';

type Props = {
  language: Language;
  score: number;
  total: number;
  difficulty?: string;
  newRecord?: boolean;
  answerXp: number;
  rewards: QuestReward[];
  totalXp: number;
};

export function RoundResult({ language, score, total, difficulty, newRecord, answerXp, rewards, totalXp }: Props) {
  const copy = translations[language];
  const heading = useRef<HTMLHeadingElement>(null);
  const perfect = score === total;
  const startingXp = Math.max(0, totalXp - answerXp - rewards.reduce((sum, reward) => sum + reward.xp, 0));

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return <div className="round-result-overview">
    <header className="round-result-heading" data-perfect={perfect}>
      <div className="round-result-title">
        <h2 tabIndex={-1} ref={heading}>{perfect ? copy.perfectRound : copy.roundComplete}</h2>
        {difficulty && <span>{difficulty}</span>}
      </div>
      <div className="round-result-tally">
        <div className="round-result-score">
          {perfect && <RoundConfetti />}
          <span className="sr-only">{copy.quizResult(score, total)}</span>
          <span aria-hidden="true"><strong>{score}</strong><span> / {total}</span></span>
        </div>
        <span className="round-answer-xp">
          <span className="sr-only">{copy.roundAnswerXp} </span>{answerXp ? `+${answerXp}` : 0} XP
        </span>
      </div>
      {newRecord && <span className="round-award"><span aria-hidden="true">✦ </span>{copy.newRecord}</span>}
    </header>
    <div className="round-result-xp">
      <RoundLevelMeter language={language} from={startingXp} to={totalXp} />
      {rewards.length > 0 && <dl className="round-quest-rewards">
        {rewards.map(({ key, title, xp }) => <div key={key}><dt>{title}</dt><dd>+{xp} XP</dd></div>)}
      </dl>}
    </div>
  </div>;
}

function RoundLevelMeter({ language, from, to }: { language: Language; from: number; to: number }) {
  const copy = translations[language];
  const [shown, setShown] = useState(() =>
    typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? to : from);
  const current = xpLevel(shown);
  const final = xpLevel(to);
  const leveledUp = final.level > xpLevel(from).level;

  useEffect(() => {
    if (from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(to);
      return;
    }

    let frame = 0;
    let start: number | undefined;
    setShown(from);
    function tick(time: number) {
      start ??= time;
      const progress = Math.min(1, (time - start) / 850);
      setShown(Math.floor(from + (to - from) * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to]);

  return <div className="round-level">
    <span className="sr-only">{copy.profileLevel(final.level)} · {copy.xpProgress(final.levelXp, xpPerLevel)}</span>
    <div aria-hidden="true" className="round-level-caption">
      <strong>{copy.profileLevel(current.level)}</strong>
      <span>{copy.xpProgress(current.levelXp, xpPerLevel)}</span>
    </div>
    <div className="meter" aria-hidden="true"><div style={{ width: `${current.levelXp / xpPerLevel * 100}%` }} /></div>
    {leveledUp && <span className="round-award round-level-award" data-revealed={shown === to}>
      <span aria-hidden="true">✦ </span>{copy.levelReached(final.level)}
    </span>}
  </div>;
}
