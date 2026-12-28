import type { CSSProperties } from 'react';
import type { Language } from './content';
import { translations } from './translations';

const confetti = [
  [-100, 25, -165], [-87, -18, 110], [-72, 49, 175], [-58, -45, -140],
  [-42, -61, 190], [-24, -77, -155], [4, -85, 180], [26, -76, 130],
  [42, -60, -125], [68, -44, 168], [93, -23, -175], [106, 19, 120],
  [74, 46, -135], [49, 60, 160], [-50, 59, -190],
];

type Props = { language: Language; score: number; total: number; newRecord?: boolean; animate?: boolean };

export function RoundCelebration({ language, score, total, newRecord, animate = true }: Props) {
  const copy = translations[language];
  const perfect = total > 0 && score === total;
  if (!perfect && !newRecord) return null;

  return <div className="round-celebration">
    {perfect && <div className="perfect-round">
      {animate && <span className="round-confetti" aria-hidden="true">
        {confetti.map(([x, y, spin]) => <i key={x} style={{
          '--confetti-x': `${x}px`, '--confetti-y': `${y}px`, '--confetti-spin': `${spin}deg`,
        } as CSSProperties} />)}
      </span>}
      <span className="round-award"><span aria-hidden="true">✦</span> {copy.perfectRound}</span>
    </div>}
    {newRecord && <p className="round-record">{copy.newRecord(score, total)}</p>}
  </div>;
}
