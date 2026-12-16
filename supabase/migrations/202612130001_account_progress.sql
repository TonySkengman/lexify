create table public.progress_events (
  sequence bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  event_id text not null check (char_length(event_id) between 1 and 100),
  event jsonb not null,
  unique (user_id, event_id),
  check (jsonb_typeof(event) = 'object'),
  check ((event ->> 'language') in ('en', 'sv') and event ->> 'language' is not null),
  check ((event ->> 'type') in ('attempt', 'word', 'schedule', 'legacy') and event ->> 'type' is not null)
);

create index progress_events_user_sequence on public.progress_events (user_id, sequence);

alter table public.progress_events enable row level security;
revoke all on public.progress_events from public, anon, authenticated;
grant select on public.progress_events to authenticated;

create policy "Read own progress events"
  on public.progress_events for select to authenticated
  using (user_id = (select auth.uid()));

create function public.append_progress_events(expected_owner uuid, events jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
begin
  if owner_id is null or owner_id is distinct from expected_owner then
    raise exception 'Sign in to sync progress.' using errcode = '42501';
  end if;
  if jsonb_typeof(events) is distinct from 'array' or octet_length(events::text) > 262144 then
    raise exception 'Invalid progress batch.' using errcode = '22023';
  end if;
  if jsonb_array_length(events) > 100 then
    raise exception 'Progress batches accept at most 100 events.' using errcode = '22023';
  end if;

  -- A reader can page by sequence because batches for a user commit in sequence order.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(owner_id::text, 127134));

  insert into public.progress_events (user_id, event_id, event)
  select owner_id, entry.value ->> 'id', entry.value - 'id'
  from pg_catalog.jsonb_array_elements(events) with ordinality as entry(value, position)
  order by entry.position
  on conflict (user_id, event_id) do nothing;
end;
$$;

revoke all on function public.append_progress_events(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.append_progress_events(uuid, jsonb) to authenticated;
