import { defaultRoundSize, type Language, type Mode, type RoundSize, type Word } from './content';
import { contrasts } from './additional-words';
import { dailyContexts, dailyWordBanks } from './practice-content';
import { originalDailyPairs } from './daily-vocabulary';
import type { LanguageProgress } from './progress';
import { bundledPracticeBanks, pairedDailyWords, wordForDate, type PracticeBank } from './vocabulary';

export type PracticeItem = {
  id: string;
  prompt: string;
  answer: string;
  example: string;
} & (
  { mode: 'reverse'; choices?: never; hintSentence?: string }
  | { mode: 'quiz'; choices: string[] }
  | { mode: 'fill'; choices: string[]; definition: string; note?: string }
);

function shuffle<T>(items: readonly T[], random = Math.random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

const overlappingWords = [
  ['expert-en-exonerate', 'exculpate', 'expert-en-vindicate'],
  ['expert-en-conciliate', 'mollify', 'propitiate'],
  ['expert-en-meticulous', 'scrupulous', 'methodical'],
  ['expert-en-equivocal', 'ambiguous'], ['expert-sv-mångtydig', 'sv-tvetydig'],
  ['expert-sv-kungöra', 'sv-promulgera'], ['expert-sv-medgivande', 'sv-eftergift'],
  ['daily-en-reliable', 'credible'], ['daily-sv-pålitlig', 'sv-vederhaftig'],
  ['daily-en-compile', 'daily-en-assemble'], ['daily-en-commitment', 'daily-en-burden'],
  ['substantiate', 'corroborate'], ['sv-styrka', 'sv-bestyrka'], ['sv-vidimera', 'sv-bestyrka'],
  ['advocate', 'endorse'], ['credible', 'plausible'], ['feasible', 'viable'],
  ['conundrum', 'predicament'], ['preclude', 'obviate'], ['repudiate', 'gainsay', 'recant'],
  ['abrogate', 'rescind'], ['mitigate', 'attenuate', 'palliate'], ['decry', 'excoriate'],
  ['coherent', 'cogent', 'pellucid'], ['contumacious', 'recalcitrant'],
  ['sv-dementera', 'sv-vederlagga'], ['sv-sanktionera', 'sv-tillstyrka', 'sv-fororda'],
  ['sv-evidens', 'sv-fog'], ['sv-forbehall', 'sv-forutsattning'], ['sv-forevandning', 'sv-avsikt'],
  ['arbitrate', 'adjudicate'], ['abjure', 'recant', 'repudiate'], ['decry', 'fulminate'],
  ['clarify', 'elaborate'], ['sporadic', 'transient'],
  ['sv-tillgodose', 'sv-tillmotesga'], ['sv-sanktionera', 'sv-approbera', 'sv-promulgera'],
  ['sv-avvaga', 'sv-beakta'], ['sv-disparat', 'sv-sarpraglad', 'sv-sui-generis'],
  ['sv-fortal', 'sv-insinuation'], ['sv-vidimera', 'sv-bestyrka', 'sv-approbera'],
];

function options(word: Word, bank: Word[], field: 'term' | 'definition', random: () => number) {
  const overlapping = new Set(overlappingWords.filter(group => group.includes(word.id)).flat());
  const eligible = bank.filter(other => other.id !== word.id && other.kind === word.kind && other[field] !== word[field] && !overlapping.has(other.id));
  const alternatives = [...new Set(eligible.map(other => other[field]))];
  return shuffle([word[field], ...shuffle(alternatives, random).slice(0, 3)], random);
}

function quizItem(word: Word, bank: Word[], random = Math.random): PracticeItem {
  return {
    id: word.id,
    mode: 'quiz',
    prompt: word.term,
    answer: word.definition,
    example: word.example,
    choices: options(word, bank, 'definition', random),
  };
}

function fillItem(word: Word, sentence: string, bank: Word[], random: () => number): PracticeItem {
  return {
    id: word.id,
    mode: 'fill',
    prompt: sentence,
    answer: word.term,
    example: word.example,
    definition: word.definition,
    choices: options(word, bank, 'term', random),
  };
}

export function quizItems(language: Language, ids: string[], progress?: LanguageProgress, bank = bundledPracticeBanks[language], size: RoundSize = defaultRoundSize) {
  const allowed = new Set(ids);
  const candidates = shuffle(bank.words.filter(word => allowed.has(word.id)));
  if (progress) candidates.sort((a, b) => (progress.seen[`quiz:${a.id}`] ?? 0) - (progress.seen[`quiz:${b.id}`] ?? 0));
  return shuffle(candidates.slice(0, size)).map(word => quizItem(word, bank.words));
}

function reverseItem(word: Word, hintSentence?: string): PracticeItem {
  return { id: word.id, mode: 'reverse', prompt: word.definition, answer: word.term, example: word.example, hintSentence };
}

function dailyChoices(language: Language, index: number, field: 'term' | 'definition', random: () => number, bonusPosition?: number) {
  const word = pairedDailyWords[language][index];
  const excluded = new Set(overlappingWords.filter(group =>
    group.includes(pairedDailyWords.en[index].id) || group.includes(pairedDailyWords.sv[index].id)).flat());
  const candidates = pairedDailyWords[language].filter((other, position) =>
    other !== word && other.kind === word.kind &&
    !excluded.has(pairedDailyWords.en[position].id) && !excluded.has(pairedDailyWords.sv[position].id));
  const bonusWord = bonusPosition === undefined ? undefined : pairedDailyWords[language][bonusPosition];
  const distractors = shuffle(candidates, random).filter(candidate => candidate !== bonusWord).slice(0, 3);
  return shuffle([word, ...distractors], random).map(entry => entry[field]);
}

export function dailyWordItem(mode: Mode, language: Language, date: string): PracticeItem | undefined {
  const word = wordForDate(language, date);
  if (!word) return;
  if (mode === 'reverse') return reverseItem(word);

  // Pick the same distractor concepts and answer position in either language.
  const random = dailyRandom(Math.floor(Date.parse(date) / 86_400_000));
  const index = pairedDailyWords[language].indexOf(word);
  const choices = dailyChoices(language, index, 'term', random);
  if (mode === 'quiz') return { ...reverseItem(word), mode, choices };
  return { id: word.id, mode, prompt: word.context, answer: word.term, example: word.bonusExample,
    definition: word.definition, choices };
}

function dailyPool(mode: Mode, language: Language, random: () => number): PracticeItem[] {
  // Daily progress stores a question index. Keep its original candidates stable across releases.
  const bank = dailyWordBanks[language];
  if (mode === 'quiz') return bank.map(word => quizItem(word, bank, random));
  if (mode === 'reverse') {
    const contexts = bundledPracticeBanks[language].contexts;
    return bank.map(word => reverseItem(word, contexts.get(word.id)?.[0]));
  }
  const words = new Map(bank.map(word => [word.id, word]));
  return dailyContexts[language].map(([id, sentence]) => fillItem(words.get(id)!, sentence, bank, random));
}

export function weakWordItems(language: Language, progress: LanguageProgress, today: string, bank = bundledPracticeBanks[language]) {
  const isDue = (word: Word) => Boolean(progress.saved[word.id]?.due <= today);
  const misses = (word: Word) => progress.misses[word.id] ?? 0;
  return bank.words.filter(word => isDue(word) || misses(word) >= 2)
    .sort((a, b) => Number(isDue(b)) - Number(isDue(a))
      || (isDue(a) && isDue(b) ? progress.saved[a.id].due.localeCompare(progress.saved[b.id].due) : 0)
      || misses(b) - misses(a))
    .slice(0, 5).map(word => reverseItem(word, bank.contexts.get(word.id)?.[0]));
}

export type RepetitionRoundSize = RoundSize | 'all';

export function repetitionItems(words: { word: Word; mode: Mode }[], bank: PracticeBank, size: RepetitionRoundSize = 'all') {
  const limit = size === 'all' ? words.length : size;
  const items: PracticeItem[] = [];
  for (const { word, mode } of words) {
    if (items.length === limit) break;
    const context = bank.contexts.get(word.id)?.[0];
    if (mode === 'quiz') items.push(quizItem(word, bank.words));
    else if (mode === 'reverse') items.push(reverseItem(word, context));
    else if (context) items.push(fillItem(word, context, bank.words, Math.random));
  }
  return items;
}

export function practiceItems(mode: Exclude<Mode, 'quiz'>, language: Language, wordIds: string[], progress: LanguageProgress, today: string, bank = bundledPracticeBanks[language], size: RoundSize = defaultRoundSize) {
  const allowed = new Set(wordIds);
  const lastSeen = (word: Word) => progress.seen[`${mode}:${word.id}`] ?? 0;
  const candidates = shuffle(bank.words.filter(word => allowed.has(word.id)
    && (mode === 'reverse' || bank.contexts.get(word.id)?.length)))
    .sort((a, b) => lastSeen(a) - lastSeen(b));
  if (mode === 'fill') {
    const round = candidates.slice(0, size);
    const closeChoices = bank.contrasts ?? new Map(contrasts[language].filter(([id, sentence]) => bank.contexts.get(id)?.includes(sentence))
      .map(([id, sentence, alternatives, note]) => [id, { sentence, alternatives, note }]));
    const last = round.at(-1);
    const freshContrast = (word: Word) => closeChoices.has(word.id) && lastSeen(word) === 0;
    const featured = round.find(freshContrast) ?? candidates.find(freshContrast);
    if (last && featured && !round.includes(featured)) {
      round[round.length - 1] = featured;
    }
    const words = new Map(bank.words.map(word => [word.id, word]));
    return round.map((word): PracticeItem => {
      const contexts = bank.contexts.get(word.id)!;
      const contrast = closeChoices.get(word.id);
      const sentence = word === featured && contrast ? contrast.sentence : contexts[Math.floor(Math.random() * contexts.length)];
      if (contrast && sentence === contrast.sentence) {
        const terms = contrast.alternatives.map(id => words.get(id)?.term);
        if (terms.every(term => term !== undefined) && new Set([word.term, ...terms]).size === 4) {
          return { id: word.id, mode: 'fill', prompt: sentence, answer: word.term, example: word.example,
            definition: word.definition, note: contrast.note, choices: shuffle([word.term, ...terms]) };
        }
      }
      return fillItem(word, sentence, bank.words, Math.random);
    });
  }

  const isDue = (word: Word) => progress.saved[word.id]?.due <= today;
  const due = candidates.filter(isDue)
    .sort((a, b) => progress.saved[a.id].due.localeCompare(progress.saved[b.id].due));
  return [...due, ...candidates.filter(word => !isDue(word))].slice(0, size)
    .map(word => reverseItem(word, bank.contexts.get(word.id)?.[0]));
}

const dailyModes: Mode[] = ['quiz', 'fill', 'reverse', 'quiz', 'fill', 'reverse', 'quiz', 'reverse', 'quiz', 'fill'];
export const dailyChallengeSize = dailyModes.length;

function dailyRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

export function legacyDailyItems(language: Language, date: string) {
  const day = Math.floor(Date.parse(date) / 86_400_000);
  const random = dailyRandom(day + (language === 'sv' ? 100_000 : 0));
  const usedWords = new Set<string>();
  return dailyModes.map((mode, index) => {
    const candidates = dailyPool(mode, language, random).filter(item => !usedWords.has(item.id));
    const item = candidates[(day + index) % candidates.length];
    usedWords.add(item.id);
    return item;
  });
}

export function dailyItems(language: Language, date: string, rotation: 'current' | 'previous' | 'original' = 'current') {
  const day = Math.floor(Date.parse(date) / 86_400_000);
  const words = pairedDailyWords[language];
  const originalRotation = rotation === 'original';
  const count = originalRotation ? originalDailyPairs.length : words.length;
  // Spread ten questions across the year so consecutive challenges cover fresh words.
  const spacing = originalRotation ? 3 : Math.ceil(count / dailyModes.length);
  const random = dailyRandom(day);
  const bonusPosition = (day % count + count) % count;
  return dailyModes.map((mode, index) => {
    const offset = rotation === 'current' && index === 0 ? 1 : index * spacing;
    const position = (bonusPosition + offset) % count;
    const word = words[position];
    if (mode === 'reverse') return reverseItem(word, word.context);
    const field = mode === 'quiz' ? 'definition' : 'term';
    const choices = dailyChoices(language, position, field, random, rotation === 'current' ? bonusPosition : undefined);
    if (mode === 'quiz') return { id: word.id, mode, prompt: word.term, answer: word.definition, example: word.example, choices };
    return { id: word.id, mode, prompt: word.context, answer: word.term, definition: word.definition, example: word.example, choices };
  });
}

export function wordInBlank(word: string, beforeBlank: string, language: Language) {
  const startsSentence = !beforeBlank.trim() || /[.!?]\s+$/.test(beforeBlank);
  return word.replace(/^\p{L}(?!\p{Lu})/u, first =>
    startsSentence ? first.toLocaleUpperCase(language) : first.toLocaleLowerCase(language));
}

export function matchesWord(response: string, term: string, language: Language) {
  const normalize = (value: string) => value.normalize('NFC').trim().replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '').toLocaleLowerCase(language);
  return normalize(response) === normalize(term);
}
