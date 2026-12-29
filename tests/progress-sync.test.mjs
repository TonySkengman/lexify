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
const { applyProgressEvent, emptyProjection, newEvent, parseEvent, visibleProgress } = await server.ssrLoadModule('/src/progress-events.ts');
const { DailyChallengeResult } = await server.ssrLoadModule('/src/DailyChallengeResult.tsx');
const { DailyWordBonus } = await server.ssrLoadModule('/src/DailyWordBonus.tsx');
const { ExitExerciseDialog } = await server.ssrLoadModule('/src/ExitExerciseDialog.tsx');
const { selectPronunciationVoice } = await server.ssrLoadModule('/src/usePronunciation.ts');
const { dailyQuests, earnedQuestXp, newQuestRewards } = await server.ssrLoadModule('/src/daily-quests.ts');
const { profileXp, profileXpByDate, xpHistory, xpLevel } = await server.ssrLoadModule('/src/profile-xp.ts');
const { RoundResult } = await server.ssrLoadModule('/src/RoundResult.tsx');
const { DailyWordQuest, WordOfTheDay } = await server.ssrLoadModule('/src/WordOfTheDay.tsx');
const { greetingPeriod, selectGreeting } = await server.ssrLoadModule('/src/greetings.ts');
const { dailyModeKey, emptyProgress, recordAttempt, reviewAnswer } = await server.ssrLoadModule('/src/progress.ts');
const { dailyItems, dailyWordItem, matchesWord, practiceItems, quizItems, weakWordItems } = await server.ssrLoadModule('/src/practice.ts');
const { contrasts } = await server.ssrLoadModule('/src/additional-words.ts');
const { levelsByLanguage, wordBanks } = await server.ssrLoadModule('/src/practice-content.ts');
const { bankFromRows, bundledVocabulary, wordForDate } = await server.ssrLoadModule('/src/vocabulary.ts');
const { roundSizes, quizScoreKey } = await server.ssrLoadModule('/src/content.ts');
const {
  cloudOutbox, cloudOutboxGroups, guestProjection, readCloud, saveCloud, writeCloudEvent, writeCloudRound, writeGuest, writeGuestRound,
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
  assert.match(html, /Dina framsteg i den här omgången sparas inte/);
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

test('formats the word of the day as a bonus question in each training mode', () => {
  for (const language of ['en', 'sv']) {
    for (let offset = 0; offset < bundledVocabulary(language).length; offset++) {
      const day = new Date(Date.parse(date) + offset * 86_400_000).toISOString().slice(0, 10);
      const word = wordForDate(language, day);
      for (const mode of ['quiz', 'fill', 'reverse']) {
        const item = dailyWordItem(mode, language, day);
        assert.equal(item.mode, mode);
        assert.equal(item.id, word.id);
        assert.equal(item.answer, word.term);
        assert.equal(item.example, word.example);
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

test('remembers bonus answers once per date, language and mode without changing round scores', () => {
  storage.clear();
  const recordBonus = (language, bonusMode, day, correct) => newEvent(language, {
    type: 'attempt', mode: 'daily-word-bonus', bonusMode, exercise: wordForDate(language, day).id, date: day, correct,
  }, `daily-word-bonus:${language}:${day}:${bonusMode}`);
  const first = recordBonus('en', 'quiz', date, false);
  assert.equal(writeGuest(first), true);
  assert.equal(writeGuest({ ...first, correct: true }), false);
  writeGuest(recordBonus('en', 'fill', date, true));
  writeGuest(recordBonus('sv', 'reverse', date, true));
  writeGuest(recordBonus('en', 'quiz', '2026-12-14', true));
  const saved = guestProjection();
  assert.deepEqual(saved.bonuses, {
    en: { [`${date}:quiz`]: 'incorrect', [`${date}:fill`]: 'correct', '2026-12-14:quiz': 'correct' },
    sv: { [`${date}:reverse`]: 'correct' },
  });
  assert.deepEqual(visibleProgress(saved), emptyProgress());
  assert.equal(profileXp(visibleProgress(saved), saved.bonuses), 15);
  const duplicate = applyProgressEvent(saved, { ...first, correct: true });
  assert.equal(profileXp(visibleProgress(duplicate), duplicate.bonuses), 15);
  assert.equal(profileXp(emptyProgress(), { en: { [`${date}:quiz`]: true }, sv: {} }), 0);
  const overview = renderToStaticMarkup(createElement(DailyWordQuest, { language: 'en', date, bonuses: saved.bonuses.en }));
  assert.match(overview, /Word Quiz<\/span><span[^>]*>Done<\/span>/);
  assert.match(overview, /Fill in the Blank<\/span><span[^>]*>Done · \+5 XP<\/span>/);
  assert.match(overview, /Reverse Quiz<\/span><span[^>]*>Remaining<\/span>/);
  const barSegments = /<span data-mode="([^"]+)" data-done="(true|false)"><\/span>/g;
  assert.deepEqual([...overview.matchAll(barSegments)].map(match => match.slice(1)),
    [['quiz', 'true'], ['fill', 'true'], ['reverse', 'false']]);
  const reverseOnly = renderToStaticMarkup(createElement(DailyWordQuest, { language: 'sv', date, bonuses: saved.bonuses.sv }));
  assert.deepEqual([...reverseOnly.matchAll(barSegments)].map(match => match.slice(1)),
    [['quiz', 'false'], ['fill', 'false'], ['reverse', 'true']]);
  assert.match(overview, /<span>2 \/ 3<\/span>/);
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

test('merges attempts and retains each language’s best score', () => {
  const result = fold([
    newEvent('en', { ...attempt, quiz: { level: 'Level 1', score: 9 } }),
    newEvent('sv', { ...attempt, exercise: 'sv-styrka', quiz: { level: 'Level 1', score: 6 } }),
    newEvent('en', { ...attempt, quiz: { level: 'Level 1', score: 7 } }),
  ]);
  assert.equal(result.en.completed, 2);
  assert.equal(result.en.bestQuiz['Level 1'], 9);
  assert.equal(result.sv.completed, 1);
  assert.equal(result.sv.bestQuiz['Level 1'], 6);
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

test('awards each completed quest once per language and date and keeps its XP after rotation', () => {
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
  assert.equal(earnedQuestXp(fold([...first, ...next, ...challengeEvents('sv', firstDay, false)])), 120);
});

test('adds two XP per known correct answer and lists only newly completed quest bonuses', () => {
  const rewardDay = '2026-12-29';
  const correct = Array.from({ length: 5 }, () => newEvent('sv', { ...attempt, date: rewardDay, correct: true }));
  const wrong = newEvent('sv', { ...attempt, date: rewardDay, correct: false });
  const unknown = newEvent('en', attempt);
  const before = fold([...correct.slice(0, -1), wrong, unknown]);
  const after = fold([...correct, wrong, unknown]);
  const rewards = newQuestRewards('sv', rewardDay, before.sv, after.sv);
  assert.equal(profileXp(before), 8);
  assert.equal(profileXp(after), 30);
  assert.deepEqual(rewards.map(({ title, xp }) => [title, xp]), [['Svara rätt på 5 frågor', 20]]);
  assert.deepEqual(newQuestRewards('sv', rewardDay, after.sv, after.sv), []);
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
  const fromPractice = applyProgressEvent(completed, { ...bonus, challengeDate: undefined });
  const incorrect = applyProgressEvent(completed, { ...bonus, correct: false });
  assert.doesNotMatch(render(fromPractice), /Bonus \+5 XP/);
  assert.doesNotMatch(render(incorrect), /Bonus \+5 XP/);
  assert.doesNotMatch(render(applyProgressEvent(fromPractice, bonus)), /Bonus \+5 XP/);

  writeGuest(bonus);
  const reopened = render(guestProjection());
  assert.match(reopened, /Du fick 0 av 10 rätt/);
  assert.match(reopened, /Bonus \+5 XP/);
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
      const word = wordBanks[language].find(word => word.id === item.id);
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
});

test('rotates through all 40 words at each difficulty across all training modes', () => {
  for (const language of ['en', 'sv']) {
    const levels = levelsByLanguage[language];
    assert.deepEqual(levels.map(level => level.name), ['Intermediate', 'Advanced', 'Expert']);
    assert.deepEqual(levels.map(level => level.scoreKey), ['Level 1', 'Level 2', 'Level 3']);
    const allIds = levels.flatMap(level => level.wordIds);
    assert.equal(new Set(allIds).size, allIds.length);
    assert.deepEqual(new Set(allIds), new Set(wordBanks[language].map(word => word.id)));

    assert.equal(new Set(wordBanks[language].map(word => word.term.toLowerCase())).size, allIds.length);
    for (const level of levels) {
      assert.equal(level.wordIds.length, 40);
      assert.deepEqual(quizItems(language, [level.wordIds[0]]).map(item => item.id), [level.wordIds[0]]);
      for (const mode of ['quiz', 'fill', 'reverse']) {
        const roundSize = 10;
        const practicedIds = new Set();
        let progress = emptyProgress()[language];
        for (let round = 0; round < level.wordIds.length / roundSize; round++) {
          const items = mode === 'quiz' ? quizItems(language, level.wordIds, progress)
            : practiceItems(mode, language, level.wordIds, progress, date);
          assert.equal(items.length, roundSize);
          for (const item of items) {
            assert.ok(!practicedIds.has(item.id), `${language}/${mode} repeated ${item.id} before covering the level`);
            practicedIds.add(item.id);
            progress = recordAttempt(progress, mode, item.id, date, true);
            if (mode === 'fill') assert.equal(item.prompt.split('___').length, 2);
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

test('exposes 50 new words per language and uses additional database rows in practice', t => {
  for (const language of ['en', 'sv']) {
    const rows = bundledVocabulary(language);
    const legacy = new Set(wordBanks[language].map(word => word.id));
    assert.equal(rows.length, 170);
    assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
    assert.equal(new Set(rows.map(row => row.term.toLocaleLowerCase(language))).size, rows.length);
    assert.equal(rows.filter(row => !legacy.has(row.id)).length, 50);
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
  assert.equal(quizItems('en', [added.id], progress, bank)[0].answer, added.definition);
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
  assert.deepEqual(progress.sv.misses, {});
  const items = weakWordItems('en', progress.en, date);
  assert.deepEqual(items.map(item => item.id), ['perfunctory', 'nuance']);
  assert.ok(items.every(item => item.mode === 'reverse'));

  const after = fold([saved, miss, secondMiss, oldAttempt, passed].map(parseEvent)).en;
  assert.deepEqual(weakWordItems('en', after, date).map(item => item.id), ['perfunctory']);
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
