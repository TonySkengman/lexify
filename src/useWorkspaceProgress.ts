import { useCallback, useEffect, useRef, useState } from 'react';
import { applyProgressEvent, emptyProjection, parseEvent, visibleProgress, type ProgressEvent } from './progress-events';
import {
  cloudOutbox, guestProjection, isProgressKey, readCloud, saveCloud, writeCloudEvent, writeGuest,
} from './progress-storage';
import { supabase } from './supabase';

type Status = 'syncing' | 'synced' | 'offline';
const pageSize = 250;

async function uploadProgress(userId: string, events: ProgressEvent[]) {
  if (!supabase) return;
  const { error } = await supabase.rpc('append_progress_events', { expected_owner: userId, events })
    .abortSignal(AbortSignal.timeout(15_000));
  if (error) throw error;
}

export function useWorkspaceProgress(userId?: string) {
  const [cache, setCache] = useState(() => userId ? readCloud(userId) : null);
  const [status, setStatus] = useState<Status>('syncing');
  const [guest, setGuest] = useState(userId ? emptyProjection : guestProjection);
  const active = useRef(true);
  const running = useRef(false);
  const requested = useRef(false);

  const sync = useCallback(async () => {
    if (!userId || !supabase || !active.current) return;
    requested.current = true;
    if (running.current) return;
    running.current = true;
    setStatus('syncing');
    try {
      while (requested.current && active.current) {
        requested.current = false;
        let next = readCloud(userId);
        const pending = cloudOutbox(userId, next);
        const acknowledged = new Set(pending.map(event => event.id));
        let batch: ProgressEvent[] = [];
        let bytes = 2;
        for (const event of pending) {
          const size = new TextEncoder().encode(JSON.stringify(event)).length + 1;
          if (batch.length >= 100 || (batch.length && bytes + size > 200_000)) {
            await uploadProgress(userId, batch);
            if (!active.current) return;
            batch = [];
            bytes = 2;
          }
          batch.push(event);
          bytes += size;
        }
        if (batch.length) {
          await uploadProgress(userId, batch);
          if (!active.current) return;
        }
        while (active.current) {
          const { data, error } = await supabase.from('progress_events').select('sequence,event_id,event')
            .eq('user_id', userId).gt('sequence', next.cursor).order('sequence').limit(pageSize)
            .abortSignal(AbortSignal.timeout(15_000));
          if (error) throw error;
          if (!active.current) return;
          for (const row of data) {
            const event = parseEvent({ ...row.event, id: row.event_id });
            next = { ...next, cursor: row.sequence, projection: event ? applyProgressEvent(next.projection, event) : next.projection };
          }
          if (!data.length) break;
        }
        if (active.current) setCache(saveCloud(userId, { ...next, acknowledged: [...acknowledged] }));
      }
      if (active.current) setStatus('synced');
    } catch {
      if (active.current) setStatus('offline');
    } finally {
      running.current = false;
    }
  }, [userId]);

  useEffect(() => {
    active.current = true;
    const changed = (event: StorageEvent) => {
      if (!isProgressKey(event.key, userId)) return;
      if (userId) setCache(readCloud(userId));
      else setGuest(guestProjection());
    };
    const refresh = () => { if (!document.hidden) void sync(); };
    window.addEventListener('storage', changed);
    window.addEventListener('online', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    const timer = userId ? window.setInterval(refresh, 30_000) : undefined;
    void sync();
    return () => {
      active.current = false;
      window.removeEventListener('storage', changed);
      window.removeEventListener('online', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
      window.clearInterval(timer);
    };
  }, [sync, userId]);

  function dispatch(event: ProgressEvent) {
    if (userId) {
      writeCloudEvent(userId, event);
      setCache(readCloud(userId));
      void sync();
    } else if (writeGuest(event)) {
      setGuest(current => applyProgressEvent(current, event));
    }
  }

  const projection = userId && cache ? cloudOutbox(userId, cache).reduce(applyProgressEvent, cache.projection) : guest;
  return { progress: visibleProgress(projection), dailyAttempts: projection.daily, dispatch, status, sync };
}
