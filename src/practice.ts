import type { Exercise, Language, Mode, Word } from './content';
import { contextsByLanguage, wordBanks, writingByLanguage } from './practice-content';
import type { LanguageProgress } from './progress';

export type PracticeItem = Exercise & { mode: Mode; choices?: string[] };
export type QuizLevel = { name: string; wordIds: string[] };

function shuffle<T>(items: readonly T[], random = Math.random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function wordItem(word: Word, language: Language, mode: Mode): PracticeItem {
  const note = language === 'sv' ? `Exempel: ${word.example}` : `Example: ${word.example}`;
  return {
    id: word.id,
    mode,
    prompt: mode === 'reverse' ? word.definition : word.term,
    answer: mode === 'reverse' ? word.term : word.definition,
    note,
    word: word.id,
  };
}

function options(word: Word, bank: Word[], field: 'term' | 'definition', random: () => number) {
  // These two verbs can both fit a sentence about supporting a claim with records.
  const equivalent = word.id === 'substantiate' ? 'corroborate' : word.id === 'corroborate' ? 'substantiate' : '';
  const alternatives = shuffle(bank.filter(other => other.kind === word.kind && other.id !== word.id && other.id !== equivalent), random);
  return shuffle([word[field], ...alternatives.slice(0, 3).map(other => other[field])], random);
}

function quizItem(word: Word, language: Language, random = Math.random): PracticeItem {
  return { ...wordItem(word, language, 'quiz'), choices: options(word, wordBanks[language], 'definition', random) };
}

function fillItem(word: Word, sentence: string, language: Language, random: () => number): PracticeItem {
  return {
    ...wordItem(word, language, 'fill'),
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

export const isWritingMode = (mode: Mode) => mode === 'elevate' || mode === 'simplify' || mode === 'articulate';

function pool(mode: Mode, language: Language, random = Math.random): PracticeItem[] {
  const bank = wordBanks[language];
  if (isWritingMode(mode)) return writingByLanguage[language][mode].map(item => ({ ...item, mode }));
  if (mode === 'quiz') return bank.map(word => quizItem(word, language, random));
  if (mode === 'fill') return contextsByLanguage[language].map(([id, sentence]) => {
    const word = bank.find(candidate => candidate.id === id);
    if (!word) throw new Error(`Unknown context word: ${id}`);
    return fillItem(word, sentence, language, random);
  });
  return bank.map(word => wordItem(word, language, mode));
}

export function practiceItems(mode: Mode, language: Language, progress: LanguageProgress, today: string) {
  const candidates = pool(mode, language);
  const lastSeen = (item: PracticeItem) => progress.seen[`${mode}:${item.id}`] ?? 0;
  if (mode === 'recall') {
    return candidates.filter(item => progress.saved[item.id]?.due <= today)
      .sort((a, b) => progress.saved[a.id].due.localeCompare(progress.saved[b.id].due) || lastSeen(a) - lastSeen(b))
      .slice(0, 10);
  }
  return shuffle(candidates).sort((a, b) => lastSeen(a) - lastSeen(b)).slice(0, 5);
}

export const dailyGoal = 5;

export function dailyItems(language: Language, date: string) {
  const day = Math.floor(Date.parse(date) / 86_400_000);
  let seed = day + (language === 'sv' ? 100_000 : 0);
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const slots: Mode[] = language === 'en'
    ? ['elevate', 'fill', 'simplify', 'quiz', 'articulate']
    : ['simplify', 'fill', 'quiz', 'reverse', 'simplify'];
  return slots.map((mode, index) => {
    const candidates = pool(mode, language, random);
    return candidates[(day + index) % candidates.length];
  });
}

export function matchesWord(response: string, term: string, language: Language) {
  const normalize = (value: string) => value.normalize('NFC').trim().replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '').toLocaleLowerCase(language);
  return normalize(response) === normalize(term);
}
