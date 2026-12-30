import { modes, type Language } from './content';
import { xpPerCorrectBonus } from './profile-xp';
import type { DailyBonuses } from './progress';
import { translations } from './translations';
import { wordForDate } from './vocabulary';

export function WordOfTheDay({ language, date }: { language: Language; date: string }) {
  const copy = translations[language];
  const word = wordForDate(language, date);
  if (!word) return null;

  const query = encodeURIComponent(word.term.toLocaleLowerCase(language));
  const dictionaryUrl = language === 'sv'
    ? `https://svenska.se/?activeTab=alla&q=${query}`
    : `https://dictionary.cambridge.org/search/english/direct/?q=${query}`;

  return <section className="word-of-the-day" aria-labelledby="word-of-the-day-heading">
    <div>
      <h2 id="word-of-the-day-heading">{copy.wordOfTheDay}</h2>
      <p className="daily-word-term">{word.term}</p>
    </div>
    <div className="daily-word-details">
      <p>{word.definition}</p>
      <p><strong>{copy.exercise.example}</strong> {word.example}</p>
      <a className="daily-word-dictionary" href={dictionaryUrl} target="_blank" rel="noopener noreferrer">
        {copy.dailyWordDictionary} <span aria-hidden="true">↗</span>
        <span className="sr-only"> {copy.opensInNewTab}</span>
      </a>
    </div>
  </section>;
}

export function DailyWordQuest({ language, date, bonuses }: { language: Language; date: string; bonuses?: DailyBonuses }) {
  const copy = translations[language];
  const statuses = modes.map(({ id }) => ({ id, result: bonuses?.[`${date}:${id}`] }));
  const done = statuses.filter(({ result }) => Boolean(result)).length;
  const complete = done === statuses.length;
  return <li data-complete={complete}>
    <h3 id="daily-word-quest-heading">{copy.wordOfTheDay}</h3>
    <div>
      <div className="meter daily-quest-meter daily-word-meter" aria-hidden="true">
        {statuses.map(({ id, result }) => <span key={id} data-mode={id} data-done={Boolean(result)} />)}
      </div>
      <ul className="daily-word-status" aria-labelledby="daily-word-quest-heading">
        {statuses.map(({ id, result }) => <li key={id} data-mode={id}>
          <span>{copy.modes[id].name}</span>
          <span className="sr-only">
            {result ? copy.dailyWordBonusDone : copy.dailyWordBonusRemaining}
            {result === 'correct' && ` · +${xpPerCorrectBonus} XP`}
          </span>
        </li>)}
      </ul>
    </div>
    <div className="daily-quest-summary">
      <span>{complete ? <><span aria-hidden="true">✓ </span>{copy.dailyQuests.complete}</> : `${done} / ${statuses.length}`}</span>
      <span className="daily-quest-reward">{copy.dailyWordBonusReward(xpPerCorrectBonus)}</span>
    </div>
  </li>;
}
