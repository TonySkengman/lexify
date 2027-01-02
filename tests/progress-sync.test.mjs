import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const cacheDir = await mkdtemp(join(tmpdir(), 'lexify-test-vite-'));
const server = await createServer({
  cacheDir,
  configFile: false,
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
});
after(async () => {
  await server.close();
  await rm(cacheDir, { recursive: true, force: true });
});
const { applyProgressEvent, emptyProjection, newEvent, parseEvent, sharedDailyAttempts, visibleProgress, wordsToRepeat } = await server.ssrLoadModule('/src/progress-events.ts');
const { DailyChallengeResult } = await server.ssrLoadModule('/src/DailyChallengeResult.tsx');
const { DailyWordBonus } = await server.ssrLoadModule('/src/DailyWordBonus.tsx');
const { ExitExerciseDialog } = await server.ssrLoadModule('/src/ExitExerciseDialog.tsx');
const { selectPronunciationVoice } = await server.ssrLoadModule('/src/usePronunciation.ts');
const { dailyQuests, earnedQuestXp, newQuestRewards } = await server.ssrLoadModule('/src/daily-quests.ts');
const { answerXpAfterHints, profileXp, profileXpByDate, xpHistory, xpLevel } = await server.ssrLoadModule('/src/profile-xp.ts');
const { RoundResult } = await server.ssrLoadModule('/src/RoundResult.tsx');
const { WordBank } = await server.ssrLoadModule('/src/WordBank.tsx');
const { DailyWordQuest, WordOfTheDay } = await server.ssrLoadModule('/src/WordOfTheDay.tsx');
const { greetingPeriod, selectGreeting } = await server.ssrLoadModule('/src/greetings.ts');
const { dailyModeKey, emptyProgress, recordAttempt, reviewAnswer, sharedActivity, sharedDailyBonuses } = await server.ssrLoadModule('/src/progress.ts');
const { dailyItems, dailyWordItem, legacyDailyItems, matchesWord, practiceItems, quizItems, repetitionItems, weakWordItems } = await server.ssrLoadModule('/src/practice.ts');
const { quizExamples } = await server.ssrLoadModule('/src/quiz-examples.ts');
const { contrasts } = await server.ssrLoadModule('/src/additional-words.ts');
const { levelsByLanguage, wordBanks } = await server.ssrLoadModule('/src/practice-content.ts');
const { bankFromRows, bundledPracticeBanks, bundledVocabulary, pairedDailyWords, syncedPracticeBank, withDailyWords, wordForDate } = await server.ssrLoadModule('/src/vocabulary.ts');
const { bilingualRound, wordId, sharedBank, wordMatchesSearch } = await server.ssrLoadModule('/src/bilingual-practice.ts');
const { roundSizes, quizScoreKey } = await server.ssrLoadModule('/src/content.ts');
const {
  cloudOutbox, cloudOutboxGroups, guestProjection, progressUploadBatches, readCloud, saveCloud, writeCloudEvent, writeCloudRound, writeGuest, writeGuestRound,
} = await server.ssrLoadModule('/src/progress-storage.ts');
const { useWorkspaceProgress } = await server.ssrLoadModule('/src/useWorkspaceProgress.ts');
const storage = new Map();
globalThis.localStorage = {
  get length() { return storage.size; },
  key: index => [...storage.keys()][index],
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};
const date = '2026-12-13';
const attempt = { type: 'attempt', mode: 'quiz', exercise: 'nuance', date };
const fold = events => visibleProgress(events.reduce(applyProgressEvent, emptyProjection()));

test('uses the app dialog with clear actions to continue or end an exercise', () => {
  const html = renderToStaticMarkup(createElement(ExitExerciseDialog, {
    language: 'sv', onContinue: () => {}, onExit: () => {},
  }));
  assert.match(html, /<dialog[^>]+aria-labelledby="exit-dialog-title"/);
  assert.match(html, /Resultatet för den här rundan sparas inte/);
  assert.match(html, /Fortsätt öva<\/button><button[^>]+>Avsluta övningen/);
});

test('uses only Google UK English Male for English pronunciation', () => {
  const daniel = { lang: 'en-GB', name: 'Daniel', default: true };
  const male = { lang: 'en_GB', name: 'Google UK English Male', default: false };
  const mislabeled = { ...male, lang: 'sv-SE' };
  const swedish = { lang: 'sv-SE', name: 'Alva', default: true };
  assert.equal(selectPronunciationVoice([daniel, mislabeled, swedish, male], 'en'), male);
  assert.equal(selectPronunciationVoice([daniel, mislabeled, swedish], 'en'), undefined);
  assert.equal(selectPronunciationVoice([], 'en'), undefined);
  assert.equal(selectPronunciationVoice([male, swedish], 'sv'), swedish);
});

test('rotates a single word of the day and includes examples in each daily exercise mode', () => {
  for (const language of ['en', 'sv']) {
    const render = day => renderToStaticMarkup(createElement(WordOfTheDay, { language, date: day }));
    const dailyWord = render(date);
    const term = html => html.match(/<p class="daily-word-term">([^<]+)<\/p>/)?.[1];
    assert.ok(term(dailyWord));
    assert.equal(dailyWord, render(date));
    assert.notEqual(term(dailyWord), term(render('2026-12-14')));
    assert.doesNotMatch(dailyWord, /<details|<button/);
    assert.match(dailyWord, /class="daily-word-details"><p>[^<]+<\/p>/);
    assert.match(dailyWord, language === 'sv' ? /Exempel/ : /Example/);
    for (const item of dailyItems(language, date)) {
      assert.ok(item.example.trim(), `${language} ${item.mode} should have an example`);
    }
  }
});

test('uses the paired daily sense in examples, bonuses, challenge prompts and hints throughout the rotation', () => {
  for (const language of ['en', 'sv']) {
    const words = pairedDailyWords[language];
    assert.equal(words.length, 365);
    assert.equal(new Set(words.map(word => word.term.toLowerCase())).size, 365);
    assert.equal(new Set(words.map(word => word.id)).size, 365);
    const bank = withDailyWords(bankFromRows(bundledVocabulary(language), language), language);
    const rotation = new Set();
    const challenged = new Set();
    for (let offset = 0; offset < words.length; offset++) {
      const day = new Date(Date.parse(date) + offset * 86_400_000).toISOString().slice(0, 10);
      const daily = wordForDate(language, day);
      rotation.add(daily.id);
      assert.ok(bank.words.some(word => word.id === daily.id));
      assert.ok(bank.contexts.get(daily.id)?.length);
      assert.ok(parseEvent(newEvent(language, { ...attempt, exercise: daily.id })));
      assert.equal(dailyWordItem('fill', language, day).prompt, daily.context);
      const items = dailyItems(language, day);
      assert.equal(new Set(items.map(item => item.id)).size, 10);
      assert.equal(dailyWordItem('fill', language, day).id, daily.id);
      for (const item of items) {
        assert.notEqual(item.id, daily.id);
        assert.ok(!item.choices?.includes(item.mode === 'quiz' ? daily.definition : daily.term));
        challenged.add(item.id);
        const word = words.find(entry => entry.id === item.id);
        assert.equal(word.context.split('___').length, 2);
        assert.equal(item.example, word.context.replace('___', word.term.toLocaleLowerCase(language)));
        if (item.mode === 'fill') assert.equal(item.prompt, word.context);
        if (item.mode === 'reverse') assert.equal(item.hintSentence, word.context);
        if (item.mode === 'quiz') assert.equal(item.answer, word.definition);
      }
    }
    assert.equal(rotation.size, 365);
    assert.deepEqual(challenged, rotation);
    const nextCycle = new Date(Date.parse(date) + 365 * 86_400_000).toISOString().slice(0, 10);
    assert.equal(wordForDate(language, nextCycle).id, wordForDate(language, date).id);
  }
  assert.match(pairedDailyWords.en.find(word => word.id === 'delineate').example, /delineate the scope of the study/);
  assert.match(pairedDailyWords.sv.find(word => word.id === 'sv-avgransa').example, /avgränsa studien/);
});

test('formats the word of the day as a bonus question in each training mode', () => {
  for (const language of ['en', 'sv']) {
    for (let offset = 0; offset < pairedDailyWords[language].length; offset++) {
      const day = new Date(Date.parse(date) + offset * 86_400_000).toISOString().slice(0, 10);
      const word = wordForDate(language, day);
      for (const mode of ['quiz', 'fill', 'reverse']) {
        const item = dailyWordItem(mode, language, day);
        assert.equal(item.mode, mode);
        assert.equal(item.id, word.id);
        assert.equal(item.answer, word.term);
        assert.equal(item.example, mode === 'fill' ? word.bonusExample : word.example);
        if (mode === 'fill') {
          assert.ok(item.example.trim());
          assert.notEqual(item.example, word.example);
        }
        assert.equal(mode === 'fill' ? item.prompt.split('___').length : item.prompt, mode === 'fill' ? 2 : word.definition);
        if (mode === 'reverse') assert.equal(item.choices, undefined);
        else {
          assert.equal(new Set(item.choices).size, 4);
          assert.ok(item.choices.includes(word.term));
        }
      }
    }

    for (const mode of ['quiz', 'fill', 'reverse']) {
      const item = dailyWordItem(mode, language, date);
      const html = renderToStaticMarkup(createElement(DailyWordBonus, { language, item }));
      assert.match(html, language === 'sv' ? /Bonusfråga · Dagens ord/ : /Bonus question · Word of the day/);
      assert.equal(html.includes('<input'), mode === 'reverse');
      assert.equal(html.includes('class="fill-gap"'), mode === 'fill');
      assert.equal((html.match(/class="secondary quiz-choice"/g) ?? []).length, mode === 'reverse' ? 0 : 4);
    }
  }
});

test('shares daily word bonus completion and XP across languages', () => {
  storage.clear();
  const recordBonus = (language, bonusMode, day, correct) => newEvent(language, {
    type: 'attempt', mode: 'daily-word-bonus', bonusMode, exercise: wordForDate(language, day).id, date: day, correct,
  }, `daily-word-bonus:${language}:${day}:${bonusMode}`);
  const first = recordBonus('en', 'quiz', date, false);
  assert.equal(writeGuest(first), true);
  assert.equal(writeGuest({ ...first, correct: true }), false);
  writeGuest(recordBonus('en', 'fill', date, true));
  writeGuest(recordBonus('sv', 'fill', date, true));
  writeGuest(recordBonus('sv', 'reverse', date, true));
  writeGuest(recordBonus('en', 'quiz', '2026-12-14', true));
  const saved = guestProjection();
  assert.deepEqual(saved.bonuses, {
    en: { [`${date}:quiz`]: 'incorrect', [`${date}:fill`]: 'correct', '2026-12-14:quiz': 'correct' },
    sv: { [`${date}:fill`]: 'correct', [`${date}:reverse`]: 'correct' },
  });
  assert.deepEqual(visibleProgress(saved), emptyProgress());
  assert.equal(profileXp(visibleProgress(saved), saved.bonuses), 15);
  const duplicate = applyProgressEvent(saved, { ...first, correct: true });
  assert.equal(profileXp(visibleProgress(duplicate), duplicate.bonuses), 15);
  assert.equal(profileXp(emptyProgress(), { en: { [`${date}:quiz`]: true }, sv: {} }), 0);
  const bonuses = sharedDailyBonuses(saved.bonuses);
  const overview = renderToStaticMarkup(createElement(DailyWordQuest, { language: 'en', date, bonuses }));
  assert.match(overview, /Word Quiz<\/span><span[^>]*>Done<\/span>/);
  assert.match(overview, /Fill in the Blank<\/span><span[^>]*>Done · \+5 XP<\/span>/);
  assert.match(overview, /Reverse Quiz<\/span><span[^>]*>Done · \+5 XP<\/span>/);
  const barSegments = /<span data-mode="([^"]+)" data-done="(true|false)"><\/span>/g;
  assert.deepEqual([...overview.matchAll(barSegments)].map(match => match.slice(1)),
    [['quiz', 'true'], ['fill', 'true'], ['reverse', 'true']]);
  const swedish = renderToStaticMarkup(createElement(DailyWordQuest, { language: 'sv', date, bonuses }));
  assert.deepEqual([...swedish.matchAll(barSegments)].map(match => match.slice(1)),
    [...overview.matchAll(barSegments)].map(match => match.slice(1)));
  assert.equal(parseEvent({ ...first, bonusMode: 'daily' }), null);
});

test('rotates through each daily greeting before repeating and supports optional names', () => {
  const bank = Array.from({ length: 24 }, (_, index) => ({
    id: index + 1, period: 'morning', text: `Greeting ${index}`, named_text: `Greeting ${index}, {name}!`,
  }));
  const days = bank.map((_, index) => `2026-03-${String(index + 1).padStart(2, '0')}`);
  const rotation = days.map(day => selectGreeting(bank, day, 'morning', ''));
  assert.equal(new Set(rotation).size, bank.length);
  assert.equal(selectGreeting(bank, '2026-03-25', 'morning', ''), rotation[0]);
  assert.equal(selectGreeting([...bank].reverse(), days[0], 'morning', 'A$&'), `${rotation[0]}, A$&!`);
  const unnamed = { id: 25, period: 'morning', text: 'Good morning!', named_text: null };
  const mixed = [...bank, unnamed];
  assert.deepEqual(days.map(day => selectGreeting(mixed, day, 'morning', 'Alex')), rotation.map(text => `${text}, Alex!`));
  assert.ok([...days, '2026-03-25'].some(day => selectGreeting(mixed, day, 'morning', '') === unnamed.text));
  assert.equal(selectGreeting([unnamed], days[0], 'morning', 'Alex'), undefined);
  assert.equal(selectGreeting(bank, days[0], 'night', ''), undefined);
  assert.deepEqual([4, 5, 10, 11, 17, 18, 22, 23].map(hour => greetingPeriod(new Date(2026, 2, 1, hour))),
    ['night', 'morning', 'morning', 'day', 'day', 'evening', 'evening', 'night']);
});

test('merges attempts and shares the highest score across languages', () => {
  const result = fold([
    newEvent('en', { ...attempt, quiz: { level: 'Level 1', score: 9 } }),
    newEvent('sv', { ...attempt, exercise: 'sv-styrka', quiz: { level: 'Level 1', score: 6 } }),
    newEvent('en', { ...attempt, quiz: { level: 'Level 1', score: 7 } }),
  ]);
  assert.equal(result.en.completed, 2);
  assert.equal(result.en.bestQuiz['Level 1'], 9);
  assert.equal(result.sv.completed, 1);
  assert.equal(result.sv.bestQuiz['Level 1'], 9);
});

test('builds the selected round length and keeps records separate from legacy scores', () => {
  const ids = levelsByLanguage.en[0].wordIds;
  const events = roundSizes.map(size => {
    const round = quizItems('en', ids, undefined, undefined, size);
    assert.equal(new Set(round.map(item => item.id)).size, size);
    return parseEvent(newEvent('en', { ...attempt, quiz: { level: quizScoreKey('Level 1', size), score: size - 1 } }));
  });
  const invalid = parseEvent(newEvent('en', { ...attempt, quiz: { level: quizScoreKey('Level 1', 5), score: 6 } }));
  assert.equal(invalid.quiz, undefined);
  assert.deepEqual(fold([...events, invalid]).en.bestQuiz, { 'Level 1:5': 4, 'Level 1': 9, 'Level 1:15': 14, 'Level 1:20': 19 });
});

test('counts a daily question once across retries and legacy snapshots', () => {
  const old = emptyProgress().en;
  old.completed = 1;
  old.byMode = { quiz: 1, [`day:${date}`]: 1 };
  old.challenges = { [date]: 1 };
  const first = newEvent('en', { ...attempt, correct: true, challenge: { date, question: 1 } }, `daily:en:${date}:1`);
  const second = newEvent('en', { ...attempt, correct: false, challenge: { date, question: 2 } }, `daily:en:${date}:2`);
  const result = fold([first, second, first, newEvent('en', { type: 'legacy', progress: old })]).en;
  assert.equal(result.completed, 2);
  assert.equal(result.byMode[`day:${date}`], 2);
  assert.equal(result.byMode[`correct:${date}`], 1);
  assert.equal(result.byMode[dailyModeKey(date, 'quiz')], 2);
  assert.equal(result.challenges[date], 2);
});

test('daily quest counters track correct practice answers by date and language', () => {
  const tomorrow = '2026-12-14';
  const result = fold([
    newEvent('en', { ...attempt, correct: true }),
    newEvent('en', { ...attempt, correct: false }),
    newEvent('en', { ...attempt, date: tomorrow, correct: true }),
    newEvent('sv', { ...attempt, correct: true }),
  ]);
  assert.equal(result.en.byMode[`day:${date}`], 2);
  assert.equal(result.en.byMode[`correct:${date}`], 1);
  assert.equal(result.en.byMode[`day:${tomorrow}`], 1);
  assert.equal(result.en.byMode[`correct:${tomorrow}`], 1);
  assert.equal(result.sv.byMode[`correct:${date}`], 1);
  assert.equal(result.sv.byMode[`correct:${tomorrow}`], undefined);
});

test('chooses stable daily quests that rotate across dates and share goals across languages', () => {
  const progress = emptyProgress().en;
  const start = Date.parse('2026-12-01');
  let previous = [];
  for (let offset = 0; offset < 60; offset++) {
    const date = new Date(start + offset * 86_400_000).toISOString().slice(0, 10);
    const quests = dailyQuests('en', date, progress);
    const titles = quests.map(quest => quest.title);
    assert.equal(new Set(titles).size, 3);
    assert.ok(titles.every(title => !previous.includes(title)));
    assert.deepEqual(quests, dailyQuests('en', date, progress));
    assert.deepEqual(quests.map(({ target, xp }) => [target, xp]), dailyQuests('sv', date, progress).map(({ target, xp }) => [target, xp]));
    previous = titles;
  }
});

test('counts distinct training modes once and marks the Daily Challenge only when finished', () => {
  const tomorrow = '2026-12-14';
  const dailyEvents = dailyItems('en', date).map((item, index) => newEvent('en', {
    ...attempt, mode: item.mode, exercise: item.id, challenge: { date, question: index + 1, total: 10 },
  }));
  const parsedEvents = dailyEvents.map(parseEvent);
  const halfway = fold(parsedEvents.slice(0, 5)).en;
  const incomplete = fold(parsedEvents.slice(0, -1)).en;
  const done = fold(parsedEvents).en;
  assert.equal(halfway.challenges[date], 5);
  assert.equal(dailyQuests('en', date, halfway)[2].current, 0);
  assert.equal(done.challenges[date], 10);
  assert.deepEqual(dailyQuests('en', date, incomplete)[2], { title: 'Complete the Daily Challenge', current: 0, target: 1, xp: 25 });
  assert.deepEqual(dailyQuests('en', date, done)[2], { title: 'Complete the Daily Challenge', current: 1, target: 1, xp: 25 });
  assert.equal(dailyQuests('en', date, done)[1].current, 3);
  assert.equal(dailyQuests('en', tomorrow, done)[2].current, 0);

  const next = fold([
    ...dailyEvents,
    newEvent('en', { ...attempt, date: tomorrow, mode: 'reverse' }),
    newEvent('en', { ...attempt, date: tomorrow, mode: 'reverse' }),
    newEvent('en', { ...attempt, date: tomorrow, mode: 'fill' }),
    newEvent('sv', { ...attempt, date: tomorrow }),
  ]).en;
  assert.equal(dailyQuests('en', tomorrow, next)[1].current, 2);
  assert.deepEqual(dailyQuests('en', tomorrow, next)[2], { title: 'Practice in 2 different modes', current: 2, target: 2, xp: 15 });
});

test('awards each completed quest once per date and keeps its XP after rotation', () => {
  const firstDay = '2026-12-29';
  const nextDay = '2026-12-30';
  const challengeEvents = (language, date, correct) => dailyItems(language, date).map((item, index) => newEvent(language, {
    ...attempt, date, correct, mode: item.mode, exercise: item.id, challenge: { date, question: index + 1, total: 10 },
  }));
  const old = challengeEvents('en', '2026-12-28', true);
  const first = challengeEvents('en', firstDay, true);
  const next = Array.from({ length: 15 }, () => newEvent('en', { ...attempt, date: nextDay }));
  assert.equal(earnedQuestXp(fold(old)), 0);
  assert.equal(earnedQuestXp(fold(first.slice(0, -1))), 20);
  const legacy = first.slice(0, 5).map(event => ({ ...event, challenge: { ...event.challenge, total: undefined } }));
  assert.equal(earnedQuestXp(fold(legacy.map(parseEvent))), 45);
  assert.equal(earnedQuestXp(fold([...legacy, ...first.slice(5)].map(parseEvent))), 45);
  assert.equal(earnedQuestXp(fold([...old, ...first, ...first])), 45);
  assert.equal(earnedQuestXp(fold([...old, ...first, ...next])), 95);
  assert.equal(earnedQuestXp(fold([...first, ...next, ...challengeEvents('sv', firstDay, false)])), 95);
});

test('adds two XP per known correct answer and lists only newly completed quest bonuses', () => {
  const rewardDay = '2026-12-29';
  const correct = Array.from({ length: 5 }, (_, index) => newEvent(index < 3 ? 'en' : 'sv', { ...attempt, date: rewardDay, correct: true }));
  const wrong = newEvent('sv', { ...attempt, date: rewardDay, correct: false });
  const unknown = newEvent('en', attempt);
  const before = fold([...correct.slice(0, -1), wrong, unknown]);
  const after = fold([...correct, wrong, unknown]);
  const rewards = newQuestRewards('sv', rewardDay, sharedActivity(before), sharedActivity(after));
  assert.equal(profileXp(before), 8);
  assert.equal(profileXp(after), 30);
  assert.deepEqual(rewards.map(({ title, xp }) => [title, xp]), [['Svara rätt på 5 frågor', 20]]);
  assert.deepEqual(newQuestRewards('en', rewardDay, sharedActivity(after), sharedActivity(after)), []);
  assert.deepEqual(xpLevel(99), { level: 1, levelXp: 99 });
  assert.deepEqual(xpLevel(100), { level: 2, levelXp: 0 });
});

test('attributes answer, quest and bonus XP to each day earned in every period', () => {
  const today = '2026-12-29';
  const yesterday = '2026-12-28';
  const progress = fold([
    ...Array.from({ length: 5 }, () => newEvent('sv', { ...attempt, date: today, correct: true })),
    newEvent('en', { ...attempt, date: yesterday, correct: true }),
  ]);
  const bonuses = { en: { [`${today}:quiz`]: 'correct' }, sv: { [`${today}:fill`]: 'incorrect' } };
  const totals = profileXpByDate(progress, bonuses);
  assert.equal(totals.get(today), 35);
  assert.equal(totals.get(yesterday), 2);
  assert.equal(profileXp(progress, bonuses), 37);
  const week = xpHistory(totals, today, 7);
  assert.equal(week.length, 7);
  assert.deepEqual(week[0], { date: '2026-12-23', xp: 0 });
  assert.deepEqual(week.map(day => day.xp), [0, 0, 0, 0, 0, 2, 35]);
  assert.equal(xpHistory(totals, today, 30).length, 30);
  const quarter = xpHistory(totals, today, 90);
  assert.equal(quarter.length, 90);
  assert.deepEqual(quarter.at(-2), { date: yesterday, xp: 2 });
  assert.deepEqual(quarter.at(-1), { date: today, xp: 35 });
  const allTime = xpHistory(totals, today, 'all', ['2026-09-01', '2027-01-01']);
  assert.deepEqual(allTime[0], { date: '2026-09-01', xp: 0 });
  assert.deepEqual(allTime.at(-1), { date: today, xp: 35 });
  assert.equal(allTime.reduce((sum, day) => sum + day.xp, 0), 37);
  assert.deepEqual(xpHistory(new Map(), today, 'all'), [{ date: today, xp: 0 }]);
});

test('preserves XP already earned under the old letter hint rule', () => {
  storage.clear();
  const expectedXp = [2, 2, 2, 1, 0, 0];
  for (const [letterHints, xp] of expectedXp.entries()) {
    for (const challenge of [undefined, { date, question: 1 }]) {
      const event = newEvent('sv', { ...attempt, mode: 'reverse', correct: true, letterHints, challenge });
      assert.equal(writeGuest(event), true);
      const projection = guestProjection();
      const progress = visibleProgress(projection);
      assert.equal(progress.sv.byMode[`correct:${date}`], 1);
      assert.equal(profileXpByDate(progress).get(date), xp);
      const incorrect = fold([parseEvent({ ...event, correct: false })]);
      assert.equal(profileXp(incorrect), 0);
      if (challenge) {
        const replayed = applyProgressEvent(projection, parseEvent(event));
        assert.equal(profileXp(visibleProgress(replayed)), xp);
      }
      storage.clear();
    }
  }
});

test('awards zero answer XP from the third letter hint and keeps the word queued after a correct answer', () => {
  for (const [letterHints, xp] of [2, 2, 2, 0, 0].entries()) {
    assert.equal(answerXpAfterHints(letterHints), xp);
    for (const challenge of [undefined, { date, question: 1 }]) {
      storage.clear();
      const event = newEvent('sv', { ...attempt, mode: 'reverse', correct: true, letterHints, challenge,
        tracksRepetition: true, ...(xp === 0 && { letterHintLimitExceeded: true }) });
      const queued = [{ id: wordId(event.exercise), mode: 'reverse' }];
      if (xp === 0) {
        writeGuest(newEvent('sv', { ...attempt, mode: 'repetition', exerciseMode: 'reverse', correct: false }));
        assert.deepEqual(wordsToRepeat(guestProjection()), queued);
        storage.clear();
      }
      writeGuest(event);
      const projection = guestProjection();
      const progress = visibleProgress(projection);
      assert.equal(progress.sv.byMode[`correct:${date}`], 1);
      assert.equal(profileXpByDate(progress).get(date), xp);
      assert.deepEqual(wordsToRepeat(projection), xp === 0 ? queued : []);
    }
  }
  storage.clear();
});

test('renders the round score, earned XP, bonuses, and level-up separately', () => {
  const props = { language: 'sv', total: 5, difficulty: 'Lätt', rewards: [], totalXp: 95 };
  const perfect = renderToStaticMarkup(createElement(RoundResult, {
    ...props, score: 5, answerXp: 10, newRecord: true, totalXp: 125,
    rewards: [{ key: 'today:0', title: 'Svara rätt på 5 frågor', xp: 20 }],
  }));
  assert.match(perfect, /Felfri omgång!/);
  assert.match(perfect, /<strong>5<\/strong><span> \/ 5<\/span>/);
  assert.match(perfect, /Nytt personbästa/);
  assert.match(perfect, /Rätta svar <\/span>\+10 XP/);
  assert.match(perfect, /Svara rätt på 5 frågor<\/dt><dd>\+20 XP/);
  assert.match(perfect, /Nivå 2 nådd!/);
  const missed = renderToStaticMarkup(createElement(RoundResult, { ...props, score: 0, answerXp: 0 }));
  assert.match(missed, /Omgång klar/);
  assert.match(missed, /Rätta svar <\/span>0 XP/);
  assert.doesNotMatch(missed, /round-quest-rewards/);
  assert.doesNotMatch(missed, /round-confetti|Nytt personbästa|nådd!/);
});

test('shows saved daily answers after reopening and handles older results without answers', () => {
  storage.clear();
  const language = 'sv';
  const items = dailyItems(language, date);
  assert.equal(items.length, 10);
  for (const [index, item] of items.entries()) {
    const question = index + 1;
    const event = newEvent(language, {
      ...attempt, mode: item.mode, exercise: item.id, correct: index !== 0,
      challenge: { date, question, response: index === 0 ? 'mitt svar, åäö!' : item.answer },
    }, `daily:${language}:${date}:${question}`);
    writeGuest(event);
  }
  const props = { items, language, date };
  const attempts = guestProjection().daily[language];
  const result = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, attempts }));
  assert.match(result, /Du fick 9 av 10 rätt/);
  assert.match(result, /<details /);
  assert.match(result, /Visa facit/);
  assert.match(result, /mitt svar, åäö!/);
  assert.equal((result.match(/<li data-correct="true">/g) ?? []).length, 9);
  assert.equal((result.match(/<li data-correct="false">/g) ?? []).length, 1);
  assert.doesNotMatch(result, /Bonusfråga · Dagens ord/);

  const firstKey = `${date}:1`;
  const first = attempts[firstKey];
  const legacyAttempts = { ...attempts, [firstKey]: { ...first, challenge: { date, question: 1 } } };
  const legacy = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, attempts: legacyAttempts }));
  assert.match(legacy, /Du fick 9 av 10 rätt/);
  assert.match(legacy, /Svaret saknas/);

  const correctLegacyAttempts = Object.fromEntries(Object.entries(attempts).map(([key, event]) => [
    key, { ...event, correct: true, challenge: { date, question: event.challenge.question } },
  ]));
  const correctLegacy = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, attempts: correctLegacyAttempts }));
  assert.match(correctLegacy, /Du fick 10 av 10 rätt/);
  assert.doesNotMatch(correctLegacy, /Svaret saknas/);
  for (const item of items) {
    assert.ok(correctLegacy.includes(`<dt>Ditt svar</dt><dd>${item.answer}</dd>`));
  }

  const missing = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, attempts: {} }));
  assert.match(missing, /Resultatet saknas/);
  assert.doesNotMatch(missing, /0 av 10 rätt/);
  assert.doesNotMatch(missing, /data-correct=/);
  assert.match(missing, /Rätt svar/);
  storage.clear();
});

test('resumes one daily challenge with answers from both languages and keeps older prompts in review', () => {
  storage.clear();
  const enItems = dailyItems('en', date);
  const svItems = dailyItems('sv', date);
  const oldItem = legacyDailyItems('en', date)[0];
  const save = (language, item, question, id = `daily:${date}:${question}`) => writeGuest(newEvent(language, {
    ...attempt, mode: item.mode, exercise: item.id, correct: true,
    challenge: { date, question, response: item.answer, total: enItems.length },
  }, id));

  save('en', oldItem, 1, `daily:en:${date}:1`);
  save('sv', svItems[0], 1);
  assert.equal(sharedActivity(visibleProgress(guestProjection())).challenges[date], 1);
  for (const [index, item] of svItems.entries()) {
    if (index > 0) save('sv', item, index + 1);
  }

  const projection = guestProjection();
  const activity = sharedActivity(visibleProgress(projection));
  assert.equal(activity.completed, enItems.length);
  assert.equal(activity.challenges[date], enItems.length);
  assert.equal(activity.byMode[`correct:${date}`], enItems.length);
  const props = { date, attempts: sharedDailyAttempts(projection.daily), finishedHere: false };
  const sv = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, language: 'sv', items: svItems }));
  const en = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, language: 'en', items: enItems }));
  assert.match(sv, /Du fick 10 av 10 rätt/);
  assert.match(en, /You got 10 out of 10 correct/);
  assert.ok(sv.includes(`<h3 lang="en">${oldItem.prompt}</h3>`));
  assert.ok(en.includes(`<h3>${enItems[1].prompt}</h3>`));
  assert.ok(en.includes(`<dd lang="sv">${svItems[1].answer}</dd>`));
  storage.clear();
});

test('keeps the first answered question from before the daily word moved to the bonus', () => {
  const language = 'sv';
  const word = wordForDate(language, date);
  const items = dailyItems(language, date);
  const event = newEvent(language, {
    ...attempt, exercise: word.id, correct: true,
    challenge: { date, question: 1, response: word.definition, total: items.length },
  }, `daily:${date}:1`);
  const projection = applyProgressEvent(emptyProjection(), event);
  const result = renderToStaticMarkup(createElement(DailyChallengeResult, {
    items, language, date, attempts: projection.daily[language],
  }));
  assert.notEqual(items[0].id, word.id);
  assert.ok(result.includes(`<h3>${word.term}</h3>`));
  assert.ok(result.includes(`<dt>Rätt svar</dt><dd>${word.definition}</dd>`));
  const english = renderToStaticMarkup(createElement(DailyChallengeResult, {
    items: dailyItems('en', date), language: 'en', date, attempts: projection.daily[language],
  }));
  assert.ok(english.includes(`<h3>${wordForDate('en', date).term}</h3>`));
  assert.ok(english.includes(`<dd lang="sv">${word.definition}</dd>`));
});

test('shows earned bonus XP on a reopened challenge without changing its score', () => {
  storage.clear();
  const language = 'sv';
  const items = dailyItems(language, date);
  const { mode: bonusMode } = items.at(-1);
  for (const [index, item] of items.entries()) {
    writeGuest(newEvent(language, {
      ...attempt, mode: item.mode, exercise: item.id, correct: false,
      challenge: { date, question: index + 1 },
    }, `daily:${language}:${date}:${index + 1}`));
  }
  const bonus = newEvent(language, {
    type: 'attempt', mode: 'daily-word-bonus', bonusMode,
    exercise: wordForDate(language, date).id, date, correct: true, challengeDate: date,
  }, `daily-word-bonus:${language}:${date}:${bonusMode}`);
  const render = (projection) => renderToStaticMarkup(createElement(DailyChallengeResult, {
    items, language, date, attempts: projection.daily[language], finishedHere: false,
    bonusEarned: projection.dailyBonusEarned?.[language][date],
  }));

  const completed = guestProjection();
  const practiceBonus = { ...bonus, id: `daily-word-bonus:${language}:practice:${date}:${bonusMode}`, challengeDate: undefined };
  const fromPractice = applyProgressEvent(completed, practiceBonus);
  const incorrect = applyProgressEvent(completed, { ...bonus, correct: false });
  assert.doesNotMatch(render(fromPractice), /Bonus \+5 XP/);
  assert.doesNotMatch(render(incorrect), /Bonus \+5 XP/);
  assert.match(render(applyProgressEvent(fromPractice, bonus)), /Bonus \+5 XP/);

  assert.equal(writeGuest(bonus), true);
  const bonusOnly = guestProjection();
  const reopened = render(bonusOnly);
  assert.match(reopened, /Du fick 0 av 10 rätt/);
  assert.match(reopened, /Bonus \+5 XP/);
  const renderQuest = projection => renderToStaticMarkup(createElement(DailyWordQuest, {
    language, date, bonuses: projection.bonuses?.[language],
  }));
  assert.match(renderQuest(bonusOnly), /<span>0 \/ 3<\/span>/);
  assert.match(renderQuest(incorrect), /<span>0 \/ 3<\/span>/);
  assert.equal(writeGuest(practiceBonus), true);
  const both = guestProjection();
  assert.match(renderQuest(both), /<span>1 \/ 3<\/span>/);
  assert.match(render(both), /Bonus \+5 XP/);
  assert.equal(profileXp(visibleProgress(both), both.bonuses), profileXp(visibleProgress(completed)) + 10);
  storage.clear();
});

test('an old review or legacy snapshot cannot undo an account word removal', () => {
  const review = { due: date, interval: 0 };
  const old = { ...emptyProgress().en, saved: { nuance: review, assertion: review } };
  const result = fold([
    newEvent('en', { type: 'word', word: 'nuance', review }),
    newEvent('en', { type: 'word', word: 'nuance', review: null }),
    newEvent('en', { ...attempt, mode: 'recall', review: { word: 'nuance', previous: review, next: { due: '2026-12-14', interval: 1 } } }),
    newEvent('en', { type: 'legacy', progress: old }),
  ]).en;
  assert.deepEqual(result.saved, { assertion: review });
});

test('rejects invalid events and sanitizes legacy records', () => {
  assert.equal(parseEvent({ ...newEvent('en', attempt), date: false }), null);
  const imported = parseEvent({ ...newEvent('en', { type: 'legacy', progress: emptyProgress().en }), progress: { completed: '10', saved: { invalid: false } } });
  assert.equal(imported.progress.completed, 0);
  assert.deepEqual(imported.progress.saved, {});
});

test('shows local history in guest mode and account history when signed in', () => {
  storage.clear();
  const old = emptyProgress();
  old.en.completed = 3;
  old.en.saved.nuance = { due: date, interval: 1 };
  storage.set('lexify-progress-v2', JSON.stringify(old));
  writeGuest(newEvent('en', { type: 'word', word: 'nuance', review: null }));
  writeGuest(newEvent('en', { type: 'word', word: 'assertion', review: { due: date, interval: 0 } }));
  writeGuest(newEvent('en', attempt));

  const accountId = 'account';
  const oldAccount = { ...emptyProgress().en, completed: 2 };
  const legacy = newEvent('en', { type: 'legacy', progress: oldAccount });
  saveCloud(accountId, { cursor: 1, projection: applyProgressEvent(emptyProjection(), legacy), acknowledged: [] });

  function ProgressSummary({ userId }) {
    const { progress } = useWorkspaceProgress(userId);
    const { completed, saved } = progress.en;
    return `${completed}:${Object.keys(saved).join(',')}`;
  }

  assert.equal(renderToStaticMarkup(createElement(ProgressSummary, { userId: accountId })), '2:');
  assert.deepEqual(cloudOutbox(accountId, readCloud(accountId)), []);
  assert.equal(renderToStaticMarkup(createElement(ProgressSummary)), '4:assertion');
});

test('keeps unsynced changes scoped to their account and clears acknowledged events', () => {
  storage.clear();
  const event = newEvent('en', attempt);
  writeCloudEvent('first-account', event);
  assert.deepEqual(cloudOutbox('second-account', readCloud('second-account')), []);
  assert.equal(cloudOutbox('first-account', readCloud('first-account')).length, 1);
  saveCloud('first-account', { cursor: 12, projection: applyProgressEvent(emptyProjection(), event), acknowledged: [event.id] });
  const cache = readCloud('first-account');
  assert.deepEqual(cloudOutbox('first-account', cache), []);
  assert.equal(visibleProgress(cache.projection).en.completed, 1);
});

test('stores a completed round together and replays its answers and score only once for a guest', () => {
  storage.clear();
  const round = [
    newEvent('en', { ...attempt, correct: true }),
    newEvent('en', { ...attempt, exercise: 'assertion', correct: false, quiz: { level: 'Level 1:5', score: 1 } }),
  ];
  assert.equal(visibleProgress(guestProjection()).en.completed, 0);
  assert.equal(writeGuestRound(round), true);
  assert.equal(writeGuestRound(round), false);
  assert.equal(storage.size, 1);
  const history = visibleProgress(guestProjection()).en;
  assert.equal(history.completed, 2);
  assert.equal(history.byMode[`correct:${date}`], 1);
  assert.equal(history.bestQuiz['Level 1:5'], 1);
});

test('sync keeps a completed round together and removes its queue entry after acknowledgement', () => {
  storage.clear();
  const accountId = 'round-account';
  const round = [
    newEvent('sv', { ...attempt, correct: true }),
    newEvent('sv', { ...attempt, exercise: 'sv-styrka', correct: true }),
  ];
  assert.equal(writeCloudRound(accountId, round), true);
  assert.deepEqual(cloudOutboxGroups(accountId, readCloud(accountId)), [round]);
  assert.deepEqual(cloudOutboxGroups('other-account', readCloud('other-account')), []);
  const cache = saveCloud(accountId, {
    cursor: 2, projection: round.reduce(applyProgressEvent, emptyProjection()), acknowledged: round.map(event => event.id),
  });
  assert.deepEqual(cloudOutbox(accountId, cache), []);
  assert.equal(storage.size, 1);
  assert.equal(visibleProgress(cache.projection).sv.completed, 2);
});

test('uploads a long repetition round in bounded batches without changing the saved round', () => {
  storage.clear();
  const accountId = 'long-round-account';
  const bank = sharedBank(bundledPracticeBanks, 'en');
  const queue = bank.words.slice(0, 205).map(word => ({ word, mode: 'reverse' }));
  const items = repetitionItems(queue, bank);
  assert.equal(items.length, 205);
  assert.deepEqual(repetitionItems(queue, bank, 5), items.slice(0, 5));
  assert.equal(repetitionItems(queue.slice(0, 3), bank, 20).length, 3);

  const round = items.map(item => newEvent('en', { ...attempt, mode: item.mode, exercise: item.id, correct: true }));
  assert.equal(writeCloudRound(accountId, round), true);
  const groups = cloudOutboxGroups(accountId, readCloud(accountId));
  assert.deepEqual(groups, [round]);
  const batches = [...progressUploadBatches(groups)];
  assert.deepEqual(batches.map(batch => batch.length), [100, 100, 5]);
  assert.deepEqual(batches.flat(), round);
  assert.deepEqual([...progressUploadBatches([round.slice(0, 95), round.slice(95, 105)])].map(batch => batch.length), [95, 10]);
});

test('preserves retired attempts and review schedules when replaying saved history', () => {
  storage.clear();
  const previous = { due: date, interval: 1 };
  const next = { due: '2026-12-15', interval: 2 };
  const events = [
    newEvent('en', { type: 'word', word: 'nuance', review: previous }),
    newEvent('en', { ...attempt, quiz: { level: 'Level 1', score: 9 } }),
    newEvent('en', { ...attempt, mode: 'elevate', exercise: 'e1', challenge: { date, question: 1 } }),
    newEvent('en', { ...attempt, mode: 'simplify', exercise: 's1' }),
    newEvent('en', { ...attempt, mode: 'articulate', exercise: 'a1' }),
    newEvent('en', { ...attempt, mode: 'vocabulary' }),
    newEvent('en', { ...attempt, mode: 'recall', review: { word: 'nuance', previous, next } }),
  ];
  events.forEach(writeGuest);
  const guest = visibleProgress(guestProjection()).en;
  assert.deepEqual(guest, fold(events.map(parseEvent)).en);
  assert.equal(guest.completed, 6);
  assert.equal(guest.challenges[date], 1);
  assert.equal(guest.bestQuiz['Level 1'], 9);
  assert.deepEqual(guest.saved, { nuance: next });
});

test('builds a repeatable ten-question daily challenge from the active modes in both languages', () => {
  for (const language of ['en', 'sv']) {
    const items = dailyItems(language, date);
    assert.deepEqual(dailyItems(language, date), items);
    assert.deepEqual(items.map(item => item.mode), ['quiz', 'fill', 'reverse', 'quiz', 'fill', 'reverse', 'quiz', 'reverse', 'quiz', 'fill']);
    assert.equal(new Set(items.map(item => item.id)).size, 10);
    for (const item of items) {
      const word = pairedDailyWords[language].find(word => word.id === item.id);
      assert.equal(item.answer, item.mode === 'quiz' ? word.definition : word.term);
      if (item.mode === 'reverse') {
        assert.equal(item.prompt, word.definition);
        assert.equal(item.choices, undefined);
      } else {
        assert.equal(item.choices.length, 4);
        assert.ok(item.choices.includes(item.answer));
      }
    }
  }
  assert.deepEqual(dailyItems('en', date).map(item => pairedDailyWords.en.findIndex(word => word.id === item.id)),
    dailyItems('sv', date).map(item => pairedDailyWords.sv.findIndex(word => word.id === item.id)));
});

test('rotates through all 80 words at each difficulty across all training modes, including with an older catalog', () => {
  for (const language of ['en', 'sv']) {
    const rows = bundledVocabulary(language);
    const bank = syncedPracticeBank(rows.slice(0, 170), language);
    const levels = bank.levels;
    assert.deepEqual(levels.map(level => level.name), ['Intermediate', 'Advanced', 'Expert']);
    assert.deepEqual(levels.map(level => level.scoreKey), ['Level 1', 'Level 2', 'Level 3']);
    const allIds = levels.flatMap(level => level.wordIds);
    assert.equal(new Set(allIds).size, allIds.length);
    assert.deepEqual(new Set(allIds), new Set(rows.map(word => word.id)));
    assert.equal(syncedPracticeBank(rows, language).words.length, rows.length);

    assert.equal(new Set(bank.words.map(word => word.term.toLowerCase())).size, allIds.length);
    for (const level of levels) {
      assert.equal(level.wordIds.length, 80);
      assert.deepEqual(quizItems(language, [level.wordIds[0]]).map(item => item.id), [level.wordIds[0]]);
      for (const mode of ['quiz', 'fill', 'reverse']) {
        const roundSize = 10;
        const practicedIds = new Set();
        let progress = emptyProgress()[language];
        for (let round = 0; round < level.wordIds.length / roundSize; round++) {
          const items = mode === 'quiz' ? quizItems(language, level.wordIds, progress, bank)
            : practiceItems(mode, language, level.wordIds, progress, date, bank);
          assert.equal(items.length, roundSize);
          for (const item of items) {
            assert.ok(!practicedIds.has(item.id), `${language}/${mode} repeated ${item.id} before covering the level`);
            practicedIds.add(item.id);
            progress = recordAttempt(progress, mode, item.id, date, true);
            if (mode === 'fill') assert.equal(item.prompt.split('___').length, 2);
            if (mode === 'reverse') assert.equal(item.hintSentence.split('___').length, 2);
            if (mode !== 'reverse') {
              assert.equal(new Set(item.choices).size, 4);
              assert.ok(item.choices.includes(item.answer));
            }
          }
        }
        assert.deepEqual(practicedIds, new Set(level.wordIds));
      }
    }
  }
});

test('switches every practice prompt and preserves the correct choice in both directions', () => {
  for (const language of ['en', 'sv']) {
    const bank = withDailyWords(bankFromRows(bundledVocabulary(language), language), language);
    for (const level of bank.levels) {
      for (const mode of ['quiz', 'fill', 'reverse']) {
        const questions = level.wordIds.flatMap(id => mode === 'quiz'
          ? quizItems(language, [id], undefined, bank)
          : practiceItems(mode, language, [id], emptyProgress()[language], date, bank));
        assert.equal(questions.length, 80);
        for (const question of bilingualRound(questions, language, bank)) {
          const other = question.translation;
          assert.ok(other, question.id);
          assert.equal(other.id, question.id);
          assert.equal(other.mode, mode);
          assert.ok(other.prompt && other.answer && other.example);
          if (mode === 'reverse') assert.equal(other.hintSentence.split('___').length, 2);
          else {
            assert.equal(new Set(other.choices).size, 4);
            assert.ok(other.choices.includes(other.answer));
            assert.equal(other.choices.indexOf(other.answer), question.choices.indexOf(question.answer));
          }
          if (mode === 'fill') {
            assert.equal(other.prompt.split('___').length, 2);
            assert.equal(Boolean(other.note), Boolean(question.note));
          }
        }
      }
    }
  }
});

test('gives every Word Quiz question a distinct feedback example in either language', () => {
  for (const language of ['en', 'sv']) {
    const other = language === 'en' ? 'sv' : 'en';
    const bank = sharedBank(bundledPracticeBanks, language);
    for (const id of bank.levels.flatMap(level => level.wordIds)) {
      const [question] = bilingualRound(quizItems(language, [id], undefined, bank), language, bank);
      for (const [item, locale, contexts] of [
        [question, language, bank.contexts.get(id)],
        [question.translation, other],
      ]) {
        const { hint, correct } = quizExamples(item, locale, contexts);
        assert.equal(hint, item.example, `${locale}/${id}`);
        assert.ok(correct && !matchesWord(correct, hint, locale), `${locale}/${id}`);
      }
    }
  }
});

test('includes a curated contrast with four distinct choices and feedback at every difficulty', () => {
  for (const language of ['en', 'sv']) {
    for (const level of levelsByLanguage[language]) {
      const questions = practiceItems('fill', language, level.wordIds, emptyProgress()[language], date);
      const question = questions.find(item => contrasts[language].some(([id]) => id === item.id));
      assert.ok(question);
      const [, sentence, alternatives, explanation] = contrasts[language].find(([id]) => id === question.id);
      assert.equal(question.prompt, sentence);
      assert.equal(question.note, explanation);
      assert.deepEqual(new Set(question.choices), new Set([
        question.answer,
        ...alternatives.map(id => wordBanks[language].find(word => word.id === id).term),
      ]));
      assert.equal(question.choices.length, 4);
    }
  }
});

test('exposes 240 words per language and uses additional database rows in practice', t => {
  for (const language of ['en', 'sv']) {
    const rows = bundledVocabulary(language);
    const legacy = new Set(wordBanks[language].map(word => word.id));
    assert.equal(rows.length, 240);
    assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
    assert.equal(new Set(rows.map(row => row.term.toLocaleLowerCase(language))).size, rows.length);
    assert.equal(rows.filter(row => !legacy.has(row.id)).length, 120);
    assert.ok(rows.every(row => row.contexts.length && row.contexts.every(prompt => prompt.split('___').length === 2)));
    assert.ok(rows.every(row => parseEvent(newEvent(language, { type: 'word', word: row.id, review: null }))));
  }

  const added = {
    id: 'database-test-word', language: 'en', difficulty: 'Intermediate', term: 'Distil', kind: 'verb',
    definition: 'To extract the essential meaning from something.',
    example: 'She had to distil a long report into one paragraph.',
    contexts: ['She tried to ___ a forty-page report into one paragraph.', 'The challenge was to ___ hours of discussion into three points.'],
  };
  const bank = bankFromRows([...bundledVocabulary('en'), added], 'en');
  const progress = emptyProgress().en;
  assert.ok(bank.levels[0].wordIds.includes(added.id));
  const [quiz] = quizItems('en', [added.id], progress, bank);
  assert.equal(quiz.answer, added.definition);
  assert.deepEqual(quizExamples(quiz, 'en', ['She had to ___ a long report into one paragraph!', ...added.contexts]), {
    hint: added.example,
    correct: 'She tried to distil a forty-page report into one paragraph.',
  });
  assert.deepEqual(quizExamples(quiz, 'en'), { hint: undefined, correct: added.example });
  assert.equal(practiceItems('reverse', 'en', [added.id], progress, date, bank)[0].answer, added.term);

  const random = t.mock.method(Math, 'random', () => 0);
  assert.equal(practiceItems('fill', 'en', [added.id], progress, date, bank)[0].prompt, added.contexts[0]);
  random.mock.mockImplementation(() => 0.75);
  assert.equal(practiceItems('fill', 'en', [added.id], progress, date, bank)[0].prompt, added.contexts[1]);
});

test('syncs missed words across modes and gives due reviews priority across difficulties', () => {
  storage.clear();
  const saved = newEvent('en', { type: 'word', word: 'perfunctory', review: { due: date, interval: 1 } });
  const miss = newEvent('en', { ...attempt, correct: false });
  const secondMiss = newEvent('en', { ...attempt, mode: 'fill', correct: false });
  const oldAttempt = newEvent('en', attempt);
  const passed = newEvent('en', { ...attempt, mode: 'reverse', correct: true });
  const before = fold([saved, miss, oldAttempt]).en;
  assert.deepEqual(weakWordItems('en', before, date).map(item => item.id), ['perfunctory']);

  [saved, miss, secondMiss, oldAttempt].forEach(writeGuest);
  const progress = visibleProgress(guestProjection());
  assert.deepEqual(progress.en.misses, { nuance: 2 });
  assert.deepEqual(progress.sv.misses, progress.en.misses);
  const items = weakWordItems('en', progress.en, date);
  assert.deepEqual(items.map(item => item.id), ['perfunctory', 'nuance']);
  assert.ok(items.every(item => item.mode === 'reverse'));

  const after = fold([saved, miss, secondMiss, oldAttempt, passed].map(parseEvent)).en;
  assert.deepEqual(weakWordItems('en', after, date).map(item => item.id), ['perfunctory']);
});

test('persists one repetition entry per word until a correct answer in its own round', () => {
  storage.clear();
  const [en, sv] = [pairedDailyWords.en[0].id, pairedDailyWords.sv[0].id];
  const id = wordId(en);
  const result = (language, exercise, correct, at, exerciseMode) => ({
    ...newEvent(language, { ...attempt, mode: 'repetition', exercise, correct, exerciseMode }), at,
  });
  const miss = result('en', en, false, 10, 'quiz');
  assert.equal(parseEvent(miss).exerciseMode, 'quiz');
  [miss, result('sv', sv, false, 20, 'fill')].forEach(writeGuest);
  assert.deepEqual(wordsToRepeat(guestProjection()), [{ id, mode: 'fill' }]);
  assert.equal(visibleProgress(guestProjection()).en.completed, 0);

  const regularCorrect = { ...newEvent('en', { ...attempt, exercise: en, correct: true, tracksRepetition: true }), at: 30 };
  writeGuestRound([regularCorrect]);
  assert.deepEqual(wordsToRepeat(guestProjection()), [{ id, mode: 'fill' }]);
  const bank = sharedBank(bundledPracticeBanks, 'sv');
  const items = repetitionItems([{ word: bank.words.find(word => word.id === id), mode: 'fill' }], bank);
  assert.deepEqual(items.map(item => [item.mode, item.id]), [['fill', id]]);

  writeGuest(result('sv', sv, true, 40));
  const cleared = guestProjection();
  assert.deepEqual(wordsToRepeat(cleared), []);
  assert.deepEqual(wordsToRepeat(applyProgressEvent(cleared, parseEvent(miss))), []);
  writeGuest(result('en', en, false, 50, 'reverse'));
  assert.deepEqual(wordsToRepeat(guestProjection()), [{ id, mode: 'reverse' }]);

  const legacyMiss = parseEvent(newEvent('en', { ...attempt, exercise: en, correct: false }));
  const legacy = applyProgressEvent(emptyProjection(), legacyMiss);
  assert.deepEqual(wordsToRepeat(applyProgressEvent(legacy, parseEvent(regularCorrect))), [{ id, mode: 'quiz' }]);
  const oldQueuedMiss = parseEvent(result('sv', sv, false, 10));
  assert.deepEqual(wordsToRepeat(applyProgressEvent(emptyProjection(), oldQueuedMiss)), [{ id, mode: 'reverse' }]);
  assert.deepEqual(wordsToRepeat(applyProgressEvent(legacy, oldQueuedMiss)), [{ id, mode: 'quiz' }]);
});

test('builds a mixed repetition round in the modes of incorrect daily and bonus answers', () => {
  const questions = dailyItems('en', date).slice(0, 3);
  const bonus = dailyItems('en', date)[3];
  const events = questions.map((daily, index) => newEvent('en', { ...attempt, mode: daily.mode, exercise: daily.id,
    correct: false, tracksRepetition: true, challenge: { date, question: index + 1 } }));
  events.push(newEvent('en', { ...attempt, mode: 'daily-word-bonus', bonusMode: bonus.mode, exercise: bonus.id,
    correct: false, tracksRepetition: true }));
  const projection = events.map(parseEvent).reduce(applyProgressEvent, emptyProjection());
  const queued = wordsToRepeat(projection);
  assert.deepEqual(queued, [...questions, bonus].map(item => ({ id: wordId(item.id), mode: item.mode })));
  const bank = sharedBank(bundledPracticeBanks, 'en');
  const items = repetitionItems(queued.map(({ id, mode }) => ({ word: bank.words.find(word => word.id === id), mode })), bank);
  const round = bilingualRound(items, 'en', bank);
  assert.deepEqual(round.map(({ mode }) => mode), ['quiz', 'fill', 'reverse', 'quiz']);
  for (const item of round) {
    assert.equal(item.translation.mode, item.mode);
    if (item.choices) assert.ok(item.choices.includes(item.answer));
    if (item.mode === 'fill') assert.match(item.prompt, /___/);
  }
});

test('supports every practice length in both languages and keeps due words first', () => {
  for (const language of ['en', 'sv']) {
    const [selected, other] = levelsByLanguage[language];
    const [later, first, future] = selected.wordIds;
    const progress = emptyProgress()[language];
    progress.saved[later] = { due: date, interval: 1 };
    progress.saved[first] = { due: '2026-12-12', interval: 2 };
    progress.saved[future] = { due: '2026-12-14', interval: 4 };
    progress.saved[other.wordIds[0]] = { due: '2026-12-11', interval: 2 };

    assert.equal(practiceItems('reverse', language, selected.wordIds, progress, date).length, 10);
    assert.equal(practiceItems('fill', language, selected.wordIds, progress, date).length, 10);
    for (const size of roundSizes) {
      const reverse = practiceItems('reverse', language, selected.wordIds, progress, date, undefined, size);
      assert.equal(new Set(reverse.map(item => item.id)).size, size);
      assert.deepEqual(reverse.slice(0, 2).map(item => item.id), [first, later]);
      assert.ok(reverse.every(item => selected.wordIds.includes(item.id)));
      assert.ok(reverse.every(item => item.mode === 'reverse' && matchesWord(` ${item.answer.toLocaleLowerCase(language)}! `, item.answer, language)));

      const fill = practiceItems('fill', language, selected.wordIds, progress, date, undefined, size);
      assert.equal(new Set(fill.map(item => item.id)).size, size);
      assert.ok(fill.every(item => item.mode === 'fill' && selected.wordIds.includes(item.id)));
    }
  }
});

test('updates only due Reverse Quiz reviews and keeps missed words due', () => {
  const now = new Date(2026, 11, 13);
  const today = { due: date, interval: 4 };
  assert.equal(reviewAnswer(undefined, true, now), undefined);
  assert.equal(reviewAnswer({ ...today, due: '2026-12-14' }, true, now), undefined);
  assert.deepEqual(reviewAnswer(today, true, now).next, { due: '2026-12-21', interval: 8 });
  assert.deepEqual(reviewAnswer({ ...today, interval: 0 }, true, now).next, { due: '2026-12-14', interval: 1 });
  assert.equal(reviewAnswer({ ...today, interval: 32 }, true, now).next.interval, 60);
  const review = reviewAnswer(today, false, now);
  const result = fold([
    newEvent('en', { type: 'word', word: 'nuance', review: today }),
    parseEvent(newEvent('en', { ...attempt, mode: 'reverse', review: { word: 'nuance', ...review } })),
  ]);
  assert.deepEqual(result.en.saved.nuance, { due: date, interval: 0 });
});

test('shares the entire catalog and review queue, including words unique to either original bank', () => {
  const en = sharedBank(bundledPracticeBanks, 'en');
  const sv = sharedBank(bundledPracticeBanks, 'sv');
  assert.deepEqual(en.levels, sv.levels);
  const ids = en.levels.flatMap(level => level.wordIds);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 390);
  assert.deepEqual(en.words.map(w => w.id), sv.words.map(w => w.id));
  const review = { due: date, interval: 2 };
  for (const language of ['en', 'sv']) {
    const other = language === 'en' ? sv : en;
    const bank = language === 'en' ? en : sv;
    for (const word of [...bundledPracticeBanks[language].words, ...pairedDailyWords[language]]) {
      const id = wordId(word.id);
      const local = bank.words.find(w => w.id === id);
      assert.equal(local.term, word.term);
      const progress = fold([newEvent(language, { type: 'word', word: word.id, review })]);
      const target = language === 'en' ? 'sv' : 'en';
      const [item] = weakWordItems(target, progress[target], date, other);
      assert.equal(item.id, id);
      const [question] = bilingualRound([item], target, other);
      assert.equal(question.translation.answer, word.term);
      assert.equal(question.translation.prompt, local.definition);
      assert.equal(question.translation.example, local.example);
    }
    for (const level of bank.levels) {
      for (const mode of ['quiz', 'fill', 'reverse']) {
        const questions = level.wordIds.flatMap(id => mode === 'quiz'
          ? quizItems(language, [id], undefined, bank)
          : practiceItems(mode, language, [id], emptyProgress()[language], date, bank));
        assert.equal(questions.length, level.wordIds.length);
        for (const item of bilingualRound(questions, language, bank)) {
          const translated = item.translation;
          assert.equal(translated.id, item.id);
          assert.equal(translated.example, other.words.find(w => w.id === item.id).example);
          if (mode === 'reverse') continue;
          assert.equal(new Set(translated.choices).size, 4);
          assert.equal(new Set(item.choices).size, 4);
          assert.equal(translated.choices.indexOf(translated.answer), item.choices.indexOf(item.answer));
          assert.ok(item.choices.includes(item.answer));
        }
      }
    }
  }
});

test('shows the full word bank, with difficulty options and the shared saved-word state', () => {
  const bank = sharedBank(bundledPracticeBanks, 'sv');
  const [en, sv] = [pairedDailyWords.en[0], pairedDailyWords.sv[0]];
  const id = wordId(sv.id);
  const saved = fold([newEvent('en', { type: 'word', word: en.id, review: { due: date, interval: 0 } })]).sv.saved;
  const word = bank.words.find(word => word.id === id);
  assert.ok(wordMatchesSearch(word, ` ${en.term.toUpperCase()} `));
  assert.ok(wordMatchesSearch(word, sv.definition.normalize('NFD')));
  assert.equal(wordMatchesSearch(word, 'no_such_word'), false);

  const html = renderToStaticMarkup(createElement(WordBank, { bank, language: 'sv', saved, onToggleWord: () => {} }));
  assert.match(html, /<h1>Ordbanken<\/h1>/);
  assert.match(html, /<option value="" selected="">Alla svårighetsgrader<\/option>/);
  assert.match(html, /<option value="Expert">Avancerad<\/option>/);
  assert.equal((html.match(/<article /g) ?? []).length, bank.words.length);
  assert.equal((html.match(/data-saved="true"/g) ?? []).length, 1);
  assert.ok(html.includes(`Sparat. Ta bort ${sv.term}`));
});

test('replays saves, reviews, misses, removals and stale offline answers across both IDs', () => {
  const en = pairedDailyWords.en[0].id;
  const sv = pairedDailyWords.sv[0].id;
  const id = wordId(en);
  assert.equal(id, wordId(sv));
  const previous = { due: date, interval: 2 };
  const next = { due: '2026-12-17', interval: 4 };
  const events = [
    newEvent('sv', { type: 'legacy', progress: { ...emptyProgress().sv, saved: { [sv]: previous } } }),
    newEvent('en', { ...attempt, exercise: en, correct: false }),
    newEvent('sv', { ...attempt, exercise: sv, correct: false }),
  ];
  const before = fold(events);
  assert.deepEqual(before.en.saved, { [id]: previous });
  assert.deepEqual(before.sv.misses, { [id]: 2 });
  assert.deepEqual(before.en.seen, before.sv.seen);
  const review = newEvent('en', { ...attempt, mode: 'reverse', exercise: en, correct: true, review: { word: en, previous, next } });
  events.push(review);
  const after = fold(events);
  assert.deepEqual(after.sv.saved, { [id]: next });
  assert.deepEqual(after.en.misses, {});
  assert.equal(sharedActivity(after).completed, 3);
  assert.equal(profileXp(after), 2);
  events.push(newEvent('sv', { type: 'word', word: sv, review: null }), review);
  assert.deepEqual(fold(events).en.saved, {});
  events.push(newEvent('en', { type: 'schedule', words: [en, sv], today: date }));
  assert.deepEqual(fold(events).sv.saved, { [id]: { due: date, interval: 0 } });
});

test('keeps daily challenge choices in the same position throughout the year', () => {
  for (let day = 0; day < 365; day++) {
    const today = new Date(Date.parse(date) + day * 86400000).toISOString().slice(0, 10);
    const sv = dailyItems('sv', today);
    dailyItems('en', today).forEach((item, index) => {
      const other = sv[index];
      assert.equal(wordId(item.id), wordId(other.id));
      if (!item.choices) return;
      assert.equal(new Set(item.choices).size, 4);
      assert.equal(new Set(other.choices).size, 4);
      const field = item.mode === 'quiz' ? 'definition' : 'term';
      assert.deepEqual(item.choices.map(choice => pairedDailyWords.en.findIndex(word => word[field] === choice)),
        other.choices.map(choice => pairedDailyWords.sv.findIndex(word => word[field] === choice)));
    });
  }
});

test('upgrades offline account snapshots and applies pending changes before reconnecting', () => {
  storage.clear();
  const en = pairedDailyWords.en[0].id;
  const sv = pairedDailyWords.sv[0].id;
  const id = wordId(sv);
  const review = { due: date, interval: 3 };
  const practice = emptyProgress();
  practice.en.misses[en] = 1;
  practice.sv.misses[sv] = 1;
  practice.sv.seen[`reverse:${sv}`] = 40;
  const old = {
    practice, legacy: emptyProgress(), daily: { en: {}, sv: {} },
    words: { en: { [en]: null }, sv: { [sv]: review } },
  };
  storage.set('lexify-cloud-cache:offline', JSON.stringify({ version: 5, cursor: 9, projection: old, acknowledged: [] }));
  const cache = readCloud('offline');
  const progress = visibleProgress(cache.projection);
  assert.deepEqual(progress.en.saved, { [id]: review });
  assert.deepEqual(progress.sv.saved, progress.en.saved);
  assert.deepEqual(progress.en.misses, { [id]: 2 });
  assert.equal(progress.en.seen[`reverse:${id}`], 40);
  writeCloudEvent('offline', newEvent('sv', { type: 'word', word: sv, review: null }));
  const pending = cloudOutbox('offline', cache).reduce(applyProgressEvent, cache.projection);
  assert.deepEqual(visibleProgress(pending).en.saved, {});
  assert.deepEqual(visibleProgress(pending).sv.saved, {});
  storage.clear();
});
