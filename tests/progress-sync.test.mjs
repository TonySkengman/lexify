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
const { WordOfTheDay } = await server.ssrLoadModule('/src/WordOfTheDay.tsx');
const { greetingPeriod, selectGreeting } = await server.ssrLoadModule('/src/greetings.ts');
const { emptyProgress, recordAttempt, reviewAnswer } = await server.ssrLoadModule('/src/progress.ts');
const { dailyItems, matchesWord, practiceItems, quizItems, weakWordItems } = await server.ssrLoadModule('/src/practice.ts');
const { contrasts } = await server.ssrLoadModule('/src/additional-words.ts');
const { levelsByLanguage, wordBanks } = await server.ssrLoadModule('/src/practice-content.ts');
const { bankFromRows, bundledVocabulary } = await server.ssrLoadModule('/src/vocabulary.ts');
const { roundSizes, quizScoreKey } = await server.ssrLoadModule('/src/content.ts');
const { cloudOutbox, guestProjection, readCloud, saveCloud, writeCloudEvent, writeGuest } = await server.ssrLoadModule('/src/progress-storage.ts');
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
  const first = newEvent('en', { ...attempt, challenge: { date, question: 1 } }, `daily:en:${date}:1`);
  const second = newEvent('en', { ...attempt, challenge: { date, question: 2 } }, `daily:en:${date}:2`);
  const result = fold([first, second, first, newEvent('en', { type: 'legacy', progress: old })]).en;
  assert.equal(result.completed, 2);
  assert.equal(result.byMode[`day:${date}`], 2);
  assert.equal(result.challenges[date], 2);
});

test('shows saved daily answers after reopening and handles older results without answers', () => {
  storage.clear();
  const language = 'sv';
  const items = dailyItems(language, date);
  assert.equal(items.length, 5);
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
  assert.match(result, /Du fick 4 av 5 rätt/);
  assert.match(result, /<details /);
  assert.match(result, /Visa facit/);
  assert.match(result, /mitt svar, åäö!/);
  assert.equal((result.match(/<li data-correct="true">/g) ?? []).length, 4);
  assert.equal((result.match(/<li data-correct="false">/g) ?? []).length, 1);
  assert.ok(result.indexOf('Bonusfråga · Dagens ord') > result.indexOf('</details>'));
  const overviewWord = renderToStaticMarkup(createElement(WordOfTheDay, { language, date }));
  const definition = overviewWord.match(/class="daily-word-details"><p>([^<]+)<\/p>/)?.[1];
  assert.ok(definition);
  assert.ok(result.includes(`<p id="daily-word-bonus-definition">${definition}</p>`));

  const firstKey = `${date}:1`;
  const first = attempts[firstKey];
  const legacyAttempts = { ...attempts, [firstKey]: { ...first, challenge: { date, question: 1 } } };
  const legacy = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, attempts: legacyAttempts }));
  assert.match(legacy, /Du fick 4 av 5 rätt/);
  assert.match(legacy, /Svaret saknas/);

  const correctLegacyAttempts = Object.fromEntries(Object.entries(attempts).map(([key, event]) => [
    key, { ...event, correct: true, challenge: { date, question: event.challenge.question } },
  ]));
  const correctLegacy = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, attempts: correctLegacyAttempts }));
  assert.match(correctLegacy, /Du fick 5 av 5 rätt/);
  assert.doesNotMatch(correctLegacy, /Svaret saknas/);
  for (const item of items) {
    assert.ok(correctLegacy.includes(`<dt>Ditt svar</dt><dd>${item.answer}</dd>`));
  }

  const missing = renderToStaticMarkup(createElement(DailyChallengeResult, { ...props, attempts: {} }));
  assert.match(missing, /Resultatet saknas/);
  assert.doesNotMatch(missing, /0 av 5 rätt/);
  assert.doesNotMatch(missing, /data-correct=/);
  assert.match(missing, /Rätt svar/);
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

test('builds a repeatable five-question daily challenge from the active modes in both languages', () => {
  for (const language of ['en', 'sv']) {
    const items = dailyItems(language, date);
    assert.deepEqual(dailyItems(language, date), items);
    assert.deepEqual(items.map(item => item.mode), ['quiz', 'fill', 'reverse', 'quiz', 'fill']);
    assert.equal(new Set(items.map(item => item.id)).size, 5);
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
