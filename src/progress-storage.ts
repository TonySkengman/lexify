import { applyProgressEvent, emptyProjection, newEvent, newProgressId, parseEvent, sanitizeLegacy, visibleProgress, type ProgressEvent } from './progress-events';
import { loadProgress } from './progress';

type Projection = ReturnType<typeof emptyProjection>;
const guestPrefix = 'lexify-guest-event:';
const guestIdKey = 'lexify-guest-id';
const fallback = new Map<string, string>();

export function read<T>(key: string, defaultValue: T): T {
  try { return JSON.parse(fallback.get(key) ?? localStorage.getItem(key) ?? 'null') as T ?? defaultValue; }
  catch { return defaultValue; }
}

export function write(key: string, value: unknown) {
  const serialized = JSON.stringify(value);
  try { localStorage.setItem(key, serialized); fallback.delete(key); }
  catch { fallback.set(key, serialized); }
}

function entries(prefix: string) {
  const keys = new Set(fallback.keys());
  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (key?.startsWith(prefix)) keys.add(key);
    }
  } catch { /* The in-memory copy is still available. */ }
  return [...keys].filter(key => key.startsWith(prefix));
}

function events(prefix: string) {
  return entries(prefix).map(key => parseEvent(read(key, null)))
    .filter((event): event is ProgressEvent => Boolean(event))
    .sort((a, b) => a.at - b.at);
}

function guestId() {
  const id = read(guestIdKey, '');
  if (id) return id;
  const next = newProgressId();
  write(guestIdKey, next);
  return next;
}

export function guestEvents() {
  const base = loadProgress();
  const id = guestId();
  const imported = (['en', 'sv'] as const).flatMap(language => {
    const progress = sanitizeLegacy(base[language]);
    return progress.completed || Object.keys(progress.saved).length || progress.days.length || Object.keys(progress.bestQuiz).length
      ? [newEvent(language, { type: 'legacy', progress }, `legacy:${id}:${language}`)] : [];
  });
  return [...imported, ...events(guestPrefix)];
}

export function guestProjection() {
  return guestEvents().reduce(applyProgressEvent, emptyProjection());
}

export function guestImport() {
  const localEvents = guestEvents();
  const finalProgress = visibleProgress(localEvents.reduce(applyProgressEvent, emptyProjection()));
  const base = loadProgress();
  const id = guestId();
  const snapshots = (['en', 'sv'] as const).map(language => newEvent(language, {
    type: 'legacy',
    progress: { ...sanitizeLegacy(base[language]), saved: finalProgress[language].saved },
  }, `legacy:${id}:${language}`));
  const attempts = localEvents.flatMap(event => event.type === 'attempt' ? [{ ...event, review: undefined }] : []);
  return [...snapshots, ...attempts];
}

export function writeGuest(event: ProgressEvent) {
  const key = `${guestPrefix}${event.id}`;
  if (read(key, null)) return false;
  write(key, event);
  return true;
}

export type CloudCache = { cursor: number; projection: Projection; acknowledged: string[] };
const cloudKey = (userId: string) => `lexify-cloud-cache:${userId}`;
const outboxPrefix = (userId: string) => `lexify-cloud-outbox:${userId}:`;

export function readCloud(userId: string): CloudCache {
  return read(cloudKey(userId), { cursor: 0, projection: emptyProjection(), acknowledged: [] });
}

export function cloudOutbox(userId: string, cache: CloudCache) {
  const acknowledged = new Set(cache.acknowledged);
  return events(outboxPrefix(userId)).filter(event => !acknowledged.has(event.id));
}

export function writeCloudEvent(userId: string, event: ProgressEvent) {
  const key = `${outboxPrefix(userId)}${event.id}`;
  if (!read(key, null)) write(key, event);
}

export function saveCloud(userId: string, cache: CloudCache) {
  const next = readCloud(userId);
  if (next.cursor > cache.cursor) return next;
  write(cloudKey(userId), cache);
  for (const id of cache.acknowledged) {
    const key = `${outboxPrefix(userId)}${id}`;
    try { localStorage.removeItem(key); } catch { /* Keep acknowledgement if storage is unavailable. */ }
    fallback.delete(key);
  }
  return cache;
}

export function isProgressKey(key: string | null) {
  return !key || key.startsWith('lexify-cloud-') || key.startsWith(guestPrefix);
}
