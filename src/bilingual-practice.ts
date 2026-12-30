import { contrasts } from './additional-words';
import type { Language, Word } from './content';
import type { PracticeItem } from './practice';
import { practiceExpansion } from './practice-expansion';
import { practiceTranslations } from './practice-translations';
import { bundledPracticeBanks, pairedDailyWords, type PracticeBank } from './vocabulary';

type LocalWord = Pick<Word, 'term' | 'definition' | 'example'> & { context: string };
type Pair = Record<Language, LocalWord>;

function localWord([term, definition, context]: string[], language: Language): LocalWord {
  return { term, definition, context, example: context.replace('___', term.toLocaleLowerCase(language)) };
}

function catalog(language: Language) {
  const pairs = new Map<string, Pair>();
  for (const pair of practiceTranslations[language]) {
    pairs.set(pair[language][0], { en: localWord(pair.en, 'en'), sv: localWord(pair.sv, 'sv') });
  }
  pairedDailyWords[language].forEach((word, index) => {
    pairs.set(word.term, { en: pairedDailyWords.en[index], sv: pairedDailyWords.sv[index] });
  });
  const expansion = { en: practiceExpansion('en'), sv: practiceExpansion('sv') };
  expansion[language].forEach((word, index) => {
    const en = expansion.en[index];
    const sv = expansion.sv[index];
    pairs.set(word.term, {
      en: { ...en, context: en.contexts[0] },
      sv: { ...sv, context: sv.contexts[0] },
    });
  });
  return pairs;
}

const catalogs = { en: catalog('en'), sv: catalog('sv') };

// Match both terms so homonyms with different translations stay separate.
// Keep the original IDs in stored events and resolve them when replaying history.
const aliases = new Map<string, string>();
const concepts = new Map<string, Pair>();
const ids = new Map<string, string>();
const languages = ['en', 'sv'] as const;
for (const language of languages) {
  for (const word of [...bundledPracticeBanks[language].words, ...pairedDailyWords[language]]) {
    const pair = catalogs[language].get(word.term);
    if (!pair) continue;
    const key = JSON.stringify([pair.en.term, pair.sv.term]);
    const id = ids.get(key) ?? word.id;
    ids.set(key, id);
    aliases.set(word.id, id);
    if (!concepts.has(id)) concepts.set(id, pair);
  }
}

export function wordId(id: string) {
  return aliases.get(id) ?? id;
}

export function localizedWord(word: Word, language: Language): Word {
  const id = wordId(word.id);
  const local = concepts.get(id)?.[language];
  return local ? { ...word, ...local, id } : word;
}

export function wordMatchesSearch(word: Word, search: string) {
  const query = search.trim().normalize('NFC');
  return !query || (['en', 'sv'] as const).some(language => {
    const { term, definition } = localizedWord(word, language);
    return `${term} ${definition}`.normalize('NFC').toLocaleLowerCase(language).includes(query.toLocaleLowerCase(language));
  });
}

// Both views use the same order, difficulty and review pool, including words
// that previously existed in only one of the two practice lists.
export function sharedBank(banks: Record<Language, PracticeBank>, language: Language): PracticeBank {
  const words = new Map<string, Word>();
  const contexts = new Map<string, string[]>();
  const assigned = new Set<string>();
  const levels = banks.en.levels.map(level => ({ ...level, wordIds: [] as string[] }));
  for (const source of languages) {
    const bank = banks[source];
    for (const word of [...bank.words, ...pairedDailyWords[source]]) {
      const id = wordId(word.id);
      if (words.has(id)) continue;
      words.set(id, localizedWord(word, language));
      const context = concepts.get(id)?.[language].context;
      contexts.set(id, context ? [context] : bank.contexts.get(word.id) ?? []);
    }
    for (const level of bank.levels) {
      const target = levels.find(entry => entry.scoreKey === level.scoreKey)!;
      for (const original of level.wordIds) {
        const id = wordId(original);
        if (!assigned.has(id)) target.wordIds.push(id);
        assigned.add(id);
      }
    }
  }
  const prompts: NonNullable<PracticeBank['contrasts']> = new Map();
  for (const source of languages) {
    for (const [original, sentence, alternatives, note] of contrasts[source]) {
      const id = wordId(original);
      const list = contexts.get(id);
      const translated = translatedContrasts[original];
      if (!list || !translated) continue;
      const [prompt, explanation] = source === language ? [sentence, note] : translated;
      if (!list.includes(prompt)) list.push(prompt);
      prompts.set(id, { sentence: prompt, alternatives: alternatives.map(wordId), note: explanation,
        translated: source === language ? translated : [sentence, note] });
    }
  }
  return { words: [...words.values()], levels, contexts, contrasts: prompts };
}

// The original word ID stays attached to both versions for review, retries and progress.
export type RoundItem = PracticeItem & { translation?: PracticeItem };

export function bilingualRound(items: PracticeItem[], language: Language, bank: PracticeBank): RoundItem[] {
  const other = language === 'en' ? 'sv' : 'en';
  const pairFor = (word: Word) => concepts.get(wordId(word.id)) ?? catalogs[language].get(word.term);
  const byId = new Map(bank.words.map(word => [word.id, word]));
  const byChoice = new Map(bank.words.flatMap(word => [[word.definition, word], [word.term, word]] as const));

  return items.map(item => {
    const source = byId.get(item.id);
    const pair = source && pairFor(source);
    // Custom database entries may only have a single language.
    if (!source || !pair) return item;
    const field = item.mode === 'quiz' ? 'definition' : 'term';
    const used = new Set([pair.en[field], pair.sv[field], pair.en.term, pair.sv.term]);
    const choices = item.choices?.map(choice => {
      if (choice === item.answer) return pair;
      const option = byChoice.get(choice);
      const available = (candidate: Pair) => !used.has(candidate.en[field]) && !used.has(candidate.sv[field])
        && !used.has(candidate.en.term) && !used.has(candidate.sv.term);
      let candidate = option && pairFor(option);
      if (!candidate || !available(candidate)) {
        const replacement = bank.words.find(word => {
          const alternative = pairFor(word);
          return word.kind === source.kind && alternative && available(alternative);
        });
        candidate = replacement && pairFor(replacement);
      }
      if (!candidate) return undefined;
      used.add(candidate.en[field]);
      used.add(candidate.sv[field]);
      used.add(candidate.en.term);
      used.add(candidate.sv.term);
      return candidate;
    });

    function render(word: LocalWord, locale: Language): PracticeItem {
      const base = { id: item.id, example: word.example };
      if (item.mode === 'reverse') {
        return { ...base, mode: 'reverse', prompt: word.definition, answer: word.term, hintSentence: word.context };
      }
      const options = item.choices.map((choice, index) => choices?.[index]?.[locale][field] ?? choice);
      if (item.mode === 'quiz') return { ...base, mode: 'quiz', prompt: word.term, answer: word.definition, choices: options };
      const contrast = item.note && (locale === language ? [item.prompt, item.note] : bank.contrasts?.get(item.id)?.translated ?? translatedContrasts[item.id]);
      return { ...base, mode: 'fill', prompt: contrast ? contrast[0] : word.context, answer: word.term,
        definition: word.definition, choices: options, note: contrast ? contrast[1] : undefined };
    }
    return { ...render(pair[language], language), translation: render(pair[other], other) };
  });
}

const translatedContrasts: Record<string, [string, string]> = {
  imply: ['Hon anklagade aldrig sin kollega direkt, men kommentaren om vem som hade den enda nyckeln skulle ___ att han var ansvarig.', 'Den som talar antyder något. Lyssnaren kan sluta sig till vad det betyder.'],
  infer: ['Av de våta fotspåren bort från bassängen kunde utredaren ___ att någon just hade klättrat upp.', 'Utredaren drar en slutsats av spåren. Att antyda är att uttrycka något indirekt.'],
  elicit: ['Intervjuaren bad om ett konkret exempel för att ___ ett utförligt svar från kandidaten.', 'Framkalla betyder att få fram själva svaret. Underlätta betyder att göra det lättare att svara.'],
  mitigate: ['Kommunen planterade skuggande träd för att ___ effekterna av sommarvärmen genom att hålla trottoarerna svalare.', 'Träden mildrar värmen. Att undanröja ett behov innebär att det försvinner helt.'],
  disinterested: ['Medlaren var engagerad i tvisten och båda sidor litade på att hon var ___ eftersom hon saknade egenintresse.', 'En opartisk medlare kan vara mycket intresserad av tvisten.'],
  uninterested: ['Han saknade egenintresse men var tydligt ___ av förhandlingen och spelade på mobilen hela tiden.', 'Ointresserad beskriver brist på intresse. Opartisk beskriver neutralitet.'],
  'sv-forsakra': ['When the children asked about the trip, she tried to ___ them that everything was booked.', 'You assure people by giving them confidence. You ensure something happens by taking action.'],
  'sv-sakerstalla': ['An extra check can help us ___ that every label shows the right dose before dispatch.', 'The check ensures accuracy. You assure a person by giving them confidence.'],
  'sv-avstyrka': ['The agency chose to ___ the application, advising the council to say no.', 'Recommending rejection means advising against approval. Endorsing means supporting approval.'],
  'sv-tillstyrka': ['The committee chose to ___ the application and recommended awarding the grant.', 'Endorsing an application means supporting its approval.'],
  'sv-vidimera': ['Which verb means to verify that a copy matches the original? The bank asked her to ___ the copy.', 'Certify refers to verifying the copy. Corroborate means supporting an account with evidence.'],
  'sv-vederlagga': ['Satellite images helped researchers ___ the claim by showing the site was already built up.', 'Refuting a claim shows it is false. Corroborating it supports it.'],
};
