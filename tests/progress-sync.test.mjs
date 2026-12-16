import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const cacheDir = await mkdtemp(join(tmpdir(), 'lexify-test-vite-'));
const server = await createServer({
  cacheDir,
  configFile: false,
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
});
after(async () => {
  await server.close();
  await rm(cacheDir, { recursive: true, force: true });
});
const { applyProgressEvent, emptyProjection, newEvent, parseEvent, visibleProgress } = await server.ssrLoadModule('/src/progress-events.ts');
const { emptyProgress } = await server.ssrLoadModule('/src/progress.ts');
const { cloudOutbox, guestImport, guestProjection, readCloud, saveCloud, writeCloudEvent, writeGuest } = await server.ssrLoadModule('/src/progress-storage.ts');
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

test('counts a daily question once across retries and legacy imports', () => {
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

test('an old review or guest import cannot undo an account word removal', () => {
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

test('imports existing guest progress while preserving the original guest data', () => {
  storage.clear();
  const old = emptyProgress();
  old.en.completed = 3;
  old.en.saved.nuance = { due: date, interval: 1 };
  storage.set('lexify-progress-v2', JSON.stringify(old));
  writeGuest(newEvent('en', { type: 'word', word: 'nuance', review: null }));
  writeGuest(newEvent('en', { type: 'word', word: 'assertion', review: { due: date, interval: 0 } }));
  const fourth = newEvent('en', attempt);
  writeGuest(fourth);
  const imported = guestImport();
  assert.ok(imported.some(event => event.id === fourth.id));
  assert.deepEqual(fold(imported), visibleProgress(guestProjection()));
  assert.deepEqual(imported.map(event => event.id), guestImport().map(event => event.id));
  assert.equal(visibleProgress(guestProjection()).en.completed, 4);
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
