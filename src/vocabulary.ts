import { additionalWords, contrasts, extraContexts } from './additional-words';
import type { DifficultyLevel, Language, Word } from './content';
import { dailyContexts, levelsByLanguage, wordBanks } from './practice-content';
import { vocabularyAdditions } from './vocabulary-additions';

export type VocabularyRow = {
  id: string;
  language: Language;
  difficulty: DifficultyLevel['name'];
  term: string;
  kind: string;
  definition: string;
  example: string;
  contexts: string[];
};

export type PracticeBank = {
  words: Word[];
  levels: DifficultyLevel[];
  contexts: Map<string, string[]>;
};

export function bundledVocabulary(language: Language): VocabularyRow[] {
  const ordinaryContexts = new Map([
    ...dailyContexts[language],
    ...extraContexts[language],
    ...Object.values(additionalWords[language]).flat().map(([id, , , , , context]) => [id, context] as const),
  ]);
  const contrastContexts = new Map(contrasts[language].map(([id, context]) => [id, context]));
  const existingWords = new Map(wordBanks[language].map(word => [word.id, word]));
  return levelsByLanguage[language].flatMap(level => [
    ...level.wordIds.map(id => {
      const word = existingWords.get(id)!;
      const contexts = [ordinaryContexts.get(id), contrastContexts.get(id)].filter((context): context is string => Boolean(context));
      return { ...word, language, difficulty: level.name, contexts };
    }),
    ...vocabularyAdditions[language][level.name].map(([id, term, kind, definition, ...contexts]) => ({
      id, language, difficulty: level.name, term, kind, definition, contexts,
      example: contexts[0].replace('___', term.toLocaleLowerCase(language)),
    })),
  ]);
}

export function bankFromRows(rows: VocabularyRow[], language: Language): PracticeBank {
  return {
    words: rows,
    levels: levelsByLanguage[language].map(level => ({
      ...level,
      wordIds: rows.filter(row => row.difficulty === level.name).map(row => row.id),
    })),
    contexts: new Map(rows.map(row => [row.id, row.contexts.filter(sentence => sentence.split('___').length === 2)])),
  };
}

export const bundledPracticeBanks = {
  en: bankFromRows(bundledVocabulary('en'), 'en'),
  sv: bankFromRows(bundledVocabulary('sv'), 'sv'),
};

export function wordForDate(language: Language, date: string) {
  // Use the same bank order after reloads, regardless of when the remote bank arrives.
  const words = bundledPracticeBanks[language].words;
  const day = Date.parse(date) / 86_400_000;
  return words.at(day % words.length) ?? words[0];
}
