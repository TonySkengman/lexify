import { useState, type KeyboardEvent } from 'react';
import type { Language } from './content';
import { xpHistory } from './profile-xp';
import { translations } from './translations';

const periods = [7, 30, 90, 'all'] as const;
type Period = typeof periods[number];

export function ProfileXpHistory({ language, today, totals, activityDays }: {
  language: Language;
  today: string;
  totals: ReadonlyMap<string, number>;
  activityDays: string[];
}) {
  const [period, setPeriod] = useState<Period>(7);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [inspectedIndex, setInspectedIndex] = useState<number | null>(null);
  const copy = translations[language].xpHistory;
  const history = xpHistory(totals, today, period, activityDays);
  const total = history.reduce((sum, entry) => sum + entry.xp, 0);
  const peak = history.reduce((highest, entry) => Math.max(highest, entry.xp), 0);
  const maximum = Math.max(10, Math.ceil(peak / 10) * 10);
  const first = history[0].date;
  const middle = history[Math.floor((history.length - 1) / 2)].date;
  const spansYears = first.slice(0, 4) !== today.slice(0, 4);
  const ticks = [...new Set(spansYears ? [first, today] : [first, middle, today])];
  const locale = language === 'sv' ? 'sv-SE' : 'en-GB';
  const date = new Intl.DateTimeFormat(locale, {
    day: 'numeric', month: 'short', year: spansYears ? 'numeric' : undefined, timeZone: 'UTC',
  });
  const number = new Intl.NumberFormat(locale);
  const points = history.map((entry, index) => ({
    x: history.length === 1 ? 50 : index / (history.length - 1) * 100,
    y: 100 - entry.xp / maximum * 100,
    key: entry.date,
    label: copy.entry(date.format(new Date(entry.date)), number.format(entry.xp)),
  }));
  const inspected = inspectedIndex === null ? undefined : points[inspectedIndex];

  function moveFocus(event: KeyboardEvent<HTMLOListElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const last = points.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowLeft': next = Math.max(0, focusedIndex - 1); break;
      case 'ArrowRight': next = Math.min(last, focusedIndex + 1); break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault();
    event.currentTarget.querySelectorAll('button')[next]?.focus();
  }

  return <section className="profile-xp-history" aria-labelledby="profile-xp-history-heading">
    <header className="xp-history-header">
      <h2 id="profile-xp-history-heading">{copy.title}</h2>
      <div className="xp-history-periods" role="group" aria-label={copy.period}>
        {periods.map(option => <button key={option} type="button" aria-pressed={period === option} onClick={() => {
          setPeriod(option);
          setFocusedIndex(0);
          setInspectedIndex(null);
        }}>
          {option === 'all' ? copy.allTime : copy.days(option)}
        </button>)}
      </div>
    </header>
    <p className="xp-history-total" role="status">
      <strong>{number.format(total)} XP</strong>
      <span>{copy.earnedInPeriod}</span>
    </p>
    <figure className="xp-history-chart">
      <div className="xp-history-scale" aria-hidden="true"><span>{number.format(maximum)} XP</span><span>0</span></div>
      <div className="xp-history-plot">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={points.map(({ x, y }) => `${x},${y}`).join(' ')} fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className="xp-history-values" aria-labelledby="profile-xp-history-heading" onKeyDown={moveFocus}
          onPointerLeave={() => setInspectedIndex(null)}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setInspectedIndex(null);
          }}>
          {points.map(({ key, label, y }, index) => <li key={key}>
            <button type="button" aria-label={label} tabIndex={index === focusedIndex ? 0 : -1}
              data-inspected={index === inspectedIndex}
              onPointerEnter={() => setInspectedIndex(index)} onClick={() => setInspectedIndex(index)}
              onFocus={() => {
                setFocusedIndex(index);
                setInspectedIndex(index);
              }}>
              <span className="xp-history-point" style={{ top: `${y}%` }} aria-hidden="true" />
            </button>
          </li>)}
        </ol>
        {inspected && <span className="xp-history-tooltip" aria-hidden="true" data-below={inspected.y < 30}
          style={{ left: `clamp(72px, ${inspected.x}%, calc(100% - 72px))`, top: `${inspected.y}%` }}>
          {inspected.label}
        </span>}
      </div>
      <div className="xp-history-dates" aria-hidden="true">
        {ticks.map(day => <span key={day}>{date.format(new Date(day))}</span>)}
      </div>
    </figure>
  </section>;
}
