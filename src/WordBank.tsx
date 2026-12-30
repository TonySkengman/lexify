import { useMemo, useState } from 'react';
import { wordMatchesSearch } from './bilingual-practice';
import type { DifficultyLevel, Language } from './content';
import type { LanguageProgress } from './progress';
import { translations } from './translations';
import type { PracticeBank } from './vocabulary';

type Props = {
  bank: PracticeBank;
  language: Language;
  saved: LanguageProgress['saved'];
  onToggleWord: (id: string) => void;
};

export function WordBank({ bank, language, saved, onToggleWord }: Props) {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel['name'] | ''>('');
  const { wordBank: copy, levels, noMatches, removeWord } = translations[language];
  const entries = useMemo(() => {
    const levelByWord = new Map(bank.levels.flatMap(level => level.wordIds.map(id => [id, level.name] as const)));
    const collator = new Intl.Collator(language);
    return bank.words.map(word => ({ word, level: levelByWord.get(word.id) }))
      .sort((first, second) => collator.compare(first.word.term, second.word.term));
  }, [bank, language]);
  const results = entries.filter(({ word, level }) => (!difficulty || difficulty === level) && wordMatchesSearch(word, search));

  return <>
    <div className="page-heading"><h1>{copy.title}</h1></div>
    <div className="word-bank-filters">
      <input type="search" className="search" aria-label={copy.search} placeholder={copy.search} value={search}
        onChange={event => setSearch(event.target.value)} />
      <select className="language-select" aria-label={copy.difficulty} value={difficulty} onChange={event => {
        const selected = bank.levels.find(level => level.name === event.target.value);
        setDifficulty(selected?.name ?? '');
      }}>
        <option value="">{copy.allLevels}</option>
        {bank.levels.map(level => <option key={level.name} value={level.name}>{levels[level.name]}</option>)}
      </select>
    </div>
    <p className="word-bank-count muted" role="status">{results.length ? copy.resultCount(results.length) : noMatches}</p>
    <div className="word-grid word-bank-grid">{results.map(({ word, level }) => {
      const isSaved = Boolean(saved[word.id]);
      const actionLabel = isSaved ? `${copy.saved}. ${removeWord} ${word.term}` : `${copy.save} ${word.term}`;
      return <article className="word-card word-bank-card" key={word.id}>
        <div className="word-heading">
          <h2 lang={language}>{word.term}</h2>
          <button type="button" className="secondary small word-bank-save" data-saved={isSaved || undefined}
            aria-label={actionLabel} onClick={() => onToggleWord(word.id)}>
            {isSaved && <span aria-hidden="true">✓</span>}{isSaved ? copy.saved : copy.save}
          </button>
        </div>
        {level && <small className="muted">{levels[level]}</small>}
        <p lang={language}>{word.definition}</p>
        <blockquote lang={language}>{word.example}</blockquote>
      </article>;
    })}</div>
  </>;
}
