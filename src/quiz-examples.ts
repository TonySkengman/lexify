import { wordId } from './bilingual-practice';
import type { Language, Word } from './content';
import { wordInBlank, type PracticeItem } from './practice';
import { quizExampleAdditions } from './quiz-example-additions';
import { bundledPracticeBanks, pairedDailyWords } from './vocabulary';

type QuizItem = Extract<PracticeItem, { mode: 'quiz' }>;

function completeExample(context: string, term: string, language: Language) {
  const [before, after] = context.split('___');
  return before + wordInBlank(term, before, language) + after;
}

function exampleKey(id: string, term: string) {
  return JSON.stringify([wordId(id), term]);
}

function catalogExamples(language: Language) {
  const examples = new Map<string, string[]>();
  const bank = bundledPracticeBanks[language];
  function add(word: Word, contexts: string[]) {
    const key = exampleKey(word.id, word.term);
    const sentences = [word.example, ...contexts.map(context => completeExample(context, word.term, language))];
    examples.set(key, [...(examples.get(key) ?? []), ...sentences]);
  }
  for (const word of bank.words) add(word, bank.contexts.get(word.id) ?? []);
  for (const word of pairedDailyWords[language]) add(word, [word.context]);
  return examples;
}

const examples = { en: catalogExamples('en'), sv: catalogExamples('sv') };

export function quizExamples(item: QuizItem, language: Language, contexts: string[] = []) {
  const hint = item.example.trim();
  const normalize = (sentence: string) => sentence.normalize('NFC').trim().replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '').toLocaleLowerCase(language);
  const hintKey = normalize(hint);
  const alternate = [
    quizExampleAdditions[language].get(wordId(item.id)),
    ...contexts.map(context => completeExample(context, item.prompt, language)),
    ...(examples[language].get(exampleKey(item.id, item.prompt)) ?? []),
  ].find(sentence => sentence && normalize(sentence) !== hintKey && !/^(?:Which verb means|Vilket ord betyder) /u.test(sentence));

  // A custom entry with just one example can still show it in the feedback.
  return { hint: alternate ? hint : undefined, correct: alternate ?? hint };
}
