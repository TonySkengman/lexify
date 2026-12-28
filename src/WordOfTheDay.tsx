import type { Language } from './content';
import { translations } from './translations';
import { wordForDate } from './vocabulary';

export function WordOfTheDay({ language, date }: { language: Language; date: string }) {
  const copy = translations[language];
  const word = wordForDate(language, date);
  if (!word) return null;

  return <section className="daily-card word-of-the-day" aria-labelledby="word-of-the-day-heading">
    <div>
      <h2 id="word-of-the-day-heading">{copy.wordOfTheDay}</h2>
      <p className="daily-word-term">{word.term}</p>
    </div>
    <div className="daily-word-details">
      <p>{word.definition}</p>
      <p><strong>{copy.exercise.example}</strong> {word.example}</p>
    </div>
  </section>;
}
