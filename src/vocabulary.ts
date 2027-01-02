import { additionalWords, contrasts, extraContexts } from './additional-words';
import type { DifficultyLevel, Language, Word } from './content';
import { additionalDailyPairs, dailyWordId, originalDailyPairs } from './daily-vocabulary';
import { practiceExpansion } from './practice-expansion';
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
  contrasts?: Map<string, { sentence: string; alternatives: string[]; note: string; translated: [string, string] }>;
};

export function bundledVocabulary(language: Language): VocabularyRow[] {
  const ordinaryContexts = new Map([
    ...dailyContexts[language],
    ...extraContexts[language],
    ...Object.values(additionalWords[language]).flat().map(([id, , , , , context]) => [id, context] as const),
  ]);
  const contrastContexts = new Map(contrasts[language].map(([id, context]) => [id, context]));
  const existingWords = new Map(wordBanks[language].map(word => [word.id, word]));
  const rows = levelsByLanguage[language].flatMap(level => [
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
  return [...rows, ...practiceExpansion(language)];
}

// Cached and remote catalogs can predate the bundled exercises.
export function syncedPracticeBank(rows: VocabularyRow[], language: Language) {
  const ids = new Set(rows.map(row => row.id));
  const terms = new Set(rows.map(row => row.term.toLocaleLowerCase(language)));
  const missing = practiceExpansion(language).filter(row =>
    !ids.has(row.id) && !terms.has(row.term.toLocaleLowerCase(language)));
  return bankFromRows([...rows, ...missing], language);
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

function dailyWords(language: Language) {
  const bank = bundledPracticeBanks[language];
  const original = originalDailyPairs.map(pair => {
    const [id, definition, context, bonusExample] = pair[language];
    const word = bank.words.find(entry => entry.id === id);
    if (!word) throw new Error(`Missing daily word: ${id}`);
    const example = context.replace('___', word.term.toLocaleLowerCase(language));
    return { ...word, definition, context, example, bonusExample };
  });
  const additional = additionalDailyPairs.map(pair => {
    const [term, definition, context, bonusExample] = pair[language];
    const lower = term.toLocaleLowerCase(language);
    const existing = bank.words.find(word => word.term.toLocaleLowerCase(language) === lower && word.kind === pair.kind);
    const id = existing?.id ?? dailyWordId(language, term);
    return { id, term, kind: pair.kind, definition, context, example: context.replace('___', lower), bonusExample };
  });
  return [...original, ...additional];
}

export const pairedDailyWords = { en: dailyWords('en'), sv: dailyWords('sv') };

// Include daily-only words in saved vocabulary and review without adding them to difficulty levels.
export function withDailyWords(bank: PracticeBank, language: Language): PracticeBank {
  const ids = new Set(bank.words.map(word => word.id));
  const extra = pairedDailyWords[language].filter(word => !ids.has(word.id));
  const contexts = new Map(bank.contexts);
  for (const word of extra) contexts.set(word.id, [word.context]);
  return { ...bank, words: [...bank.words, ...extra], contexts };
}

export function wordForDate(language: Language, date: string) {
  const words = pairedDailyWords[language];
  const day = Date.parse(date) / 86_400_000;
  return words.at(day % words.length) ?? words[0];
}
