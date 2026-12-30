import { applyProgressEvent, emptyProjection, newEvent, parseEvent, sanitizeLegacy, upgradeProjection, type ProgressEvent } from './progress-events';
import { loadProgress } from './progress';

type Projection = ReturnType<typeof emptyProjection>;
const guestPrefix = 'lexify-guest-event:';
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

function readEvents(key: string) {
  const stored = read<unknown>(key, null);
  return (Array.isArray(stored) ? stored : [stored]).map(parseEvent)
    .filter((event): event is ProgressEvent => Boolean(event));
}

function eventGroups(prefix: string) {
  return entries(prefix).map(readEvents).filter(group => group.length > 0)
    .sort((a, b) => a[0].at - b[0].at);
}

function guestEvents() {
  const base = loadProgress();
  const legacyEvents = (['en', 'sv'] as const).flatMap(language => {
    const progress = sanitizeLegacy(base[language]);
    return progress.completed || Object.keys(progress.saved).length || progress.days.length || Object.keys(progress.bestQuiz).length
      ? [newEvent(language, { type: 'legacy', progress }, `legacy:${language}`)] : [];
  });
  return [...legacyEvents, ...eventGroups(guestPrefix).flat()];
}

export function guestProjection() {
  return guestEvents().reduce(applyProgressEvent, emptyProjection());
}

export function writeGuest(event: ProgressEvent) {
  const key = `${guestPrefix}${event.id}`;
  if (read(key, null)) return false;
  write(key, event);
  return true;
}

function writeRound(prefix: string, events: ProgressEvent[]) {
  if (!events.length) return false;
  const key = `${prefix}round:${events[0].id}`;
  if (read(key, null)) return false;
  write(key, events);
  return true;
}

export function writeGuestRound(events: ProgressEvent[]) {
  return writeRound(guestPrefix, events);
}

export type CloudCache = { cursor: number; projection: Projection; acknowledged: string[]; version?: number };
export const cloudCacheVersion = 6;
const cloudKey = (userId: string) => `lexify-cloud-cache:${userId}`;
const outboxPrefix = (userId: string) => `lexify-cloud-outbox:${userId}:`;

export function readCloud(userId: string): CloudCache {
  const cache = read<CloudCache>(cloudKey(userId), { cursor: 0, projection: emptyProjection(), acknowledged: [], version: cloudCacheVersion });
  return { ...cache, projection: upgradeProjection(cache.projection) };
}

export function cloudOutbox(userId: string, cache: CloudCache) {
  return cloudOutboxGroups(userId, cache).flat();
}

export function cloudOutboxGroups(userId: string, cache: CloudCache) {
  const acknowledged = new Set(cache.acknowledged);
  return eventGroups(outboxPrefix(userId))
    .map(group => group.filter(event => !acknowledged.has(event.id)))
    .filter(group => group.length > 0);
}

export function writeCloudEvent(userId: string, event: ProgressEvent) {
  const key = `${outboxPrefix(userId)}${event.id}`;
  if (!read(key, null)) write(key, event);
}

export function writeCloudRound(userId: string, events: ProgressEvent[]) {
  return writeRound(outboxPrefix(userId), events);
}

export function saveCloud(userId: string, cache: CloudCache) {
  const next = readCloud(userId);
  if (next.cursor > cache.cursor) return next;
  write(cloudKey(userId), cache);
  const acknowledged = new Set(cache.acknowledged);
  for (const key of entries(outboxPrefix(userId))) {
    if (!readEvents(key).every(event => acknowledged.has(event.id))) continue;
    try { localStorage.removeItem(key); } catch { /* Keep acknowledgement if storage is unavailable. */ }
    fallback.delete(key);
  }
  return cache;
}

export function isProgressKey(key: string | null, userId?: string) {
  if (key === null) return true;
  return userId ? key === cloudKey(userId) || key.startsWith(outboxPrefix(userId)) : key.startsWith(guestPrefix);
}
