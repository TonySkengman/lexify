import type { Language, Mode, Word } from './content';
import { contextsByLanguage, wordBanks } from './practice-content';
import type { LanguageProgress } from './progress';

export type PracticeItem = {
  id: string;
  prompt: string;
  answer: string;
  note: string;
} & ({ mode: 'reverse'; choices?: never } | { mode: 'quiz' | 'fill'; choices: string[] });
export const practiceSize = 5;

function shuffle<T>(items: readonly T[], random = Math.random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function exampleNote(word: Word, language: Language) {
  return language === 'sv' ? `Exempel: ${word.example}` : `Example: ${word.example}`;
}

function options(word: Word, bank: Word[], field: 'term' | 'definition', random: () => number) {
  // These two verbs can both fit a sentence about supporting a claim with records.
  const equivalent = word.id === 'substantiate' ? 'corroborate' : word.id === 'corroborate' ? 'substantiate' : '';
  const alternatives = shuffle(bank.filter(other => other.kind === word.kind && other.id !== word.id && other.id !== equivalent), random);
  return shuffle([word[field], ...alternatives.slice(0, 3).map(other => other[field])], random);
}

function quizItem(word: Word, language: Language, random = Math.random): PracticeItem {
  return {
    id: word.id,
    mode: 'quiz',
    prompt: word.term,
    answer: word.definition,
    note: exampleNote(word, language),
    choices: options(word, wordBanks[language], 'definition', random),
  };
}

function fillItem(word: Word, sentence: string, language: Language, random: () => number): PracticeItem {
  return {
    id: word.id,
    mode: 'fill',
    prompt: sentence,
    answer: word.term,
    note: word.definition,
    choices: options(word, wordBanks[language], 'term', random),
  };
}

export function quizItems(language: Language, ids: string[]) {
  const words = wordBanks[language].filter(word => ids.includes(word.id));
  return shuffle(words).map(word => quizItem(word, language));
}

function pool(mode: Mode, language: Language, random = Math.random): PracticeItem[] {
  const bank = wordBanks[language];
  if (mode === 'quiz') return bank.map(word => quizItem(word, language, random));
  if (mode === 'fill') return contextsByLanguage[language].map(([id, sentence]) => {
    const word = bank.find(candidate => candidate.id === id);
    if (!word) throw new Error(`Unknown context word: ${id}`);
    return fillItem(word, sentence, language, random);
  });
  return bank.map(word => ({
    id: word.id, mode: 'reverse', prompt: word.definition, answer: word.term, note: exampleNote(word, language),
  }));
}

export function practiceItems(mode: Exclude<Mode, 'quiz'>, language: Language, wordIds: string[], progress: LanguageProgress, today: string) {
  const lastSeen = (item: PracticeItem) => progress.seen[`${mode}:${item.id}`] ?? 0;
  const candidates = shuffle(pool(mode, language).filter(item => wordIds.includes(item.id)))
    .sort((a, b) => lastSeen(a) - lastSeen(b));
  if (mode === 'fill') return candidates.slice(0, practiceSize);

  const isDue = (item: PracticeItem) => progress.saved[item.id]?.due <= today;
  const due = candidates.filter(isDue)
    .sort((a, b) => progress.saved[a.id].due.localeCompare(progress.saved[b.id].due));
  return [...due, ...candidates.filter(item => !isDue(item))].slice(0, practiceSize);
}

const dailyModes: Mode[] = ['quiz', 'fill', 'reverse', 'quiz', 'fill'];
export const dailyGoal = dailyModes.length;

export function dailyItems(language: Language, date: string) {
  const day = Math.floor(Date.parse(date) / 86_400_000);
  let seed = day + (language === 'sv' ? 100_000 : 0);
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const usedWords = new Set<string>();
  return dailyModes.map((mode, index) => {
    const candidates = pool(mode, language, random).filter(item => !usedWords.has(item.id));
    const item = candidates[(day + index) % candidates.length];
    usedWords.add(item.id);
    return item;
  });
}

export function matchesWord(response: string, term: string, language: Language) {
  const normalize = (value: string) => value.normalize('NFC').trim().replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '').toLocaleLowerCase(language);
  return normalize(response) === normalize(term);
}
