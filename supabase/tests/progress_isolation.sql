-- Run against a development Supabase database after applying the progress migration.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'lexify-test-a@example.test'),
  ('00000000-0000-4000-8000-0000000000b1', 'lexify-test-b@example.test');

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', true);

select public.append_progress_events('00000000-0000-4000-8000-0000000000a1', '[{"id":"test-1","language":"en","type":"word"}]');
select public.append_progress_events('00000000-0000-4000-8000-0000000000a1', '[{"id":"test-1","language":"en","type":"word"}]');

do $$
begin
  if (select count(*) from public.progress_events) <> 1 then
    raise exception 'An owner should see exactly one copy of their retried event';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000b1', true);

do $$
begin
  if exists (select 1 from public.progress_events) then
    raise exception 'Another user could read a private event';
  end if;
  begin
    perform public.append_progress_events('00000000-0000-4000-8000-0000000000a1', '[{"id":"test-2","language":"en","type":"word"}]');
    raise exception 'Another user could append to a private event stream';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.progress_events set event = '{}' where event_id = 'test-1';
    raise exception 'An authenticated user could modify an existing event';
  exception when insufficient_privilege then null;
  end;
end;
$$;

select public.append_progress_events('00000000-0000-4000-8000-0000000000b1', '[{"id":"test-1","language":"sv","type":"word"}]');

do $$
begin
  if (select count(*) from public.progress_events where event ->> 'language' = 'sv') <> 1 then
    raise exception 'Event IDs must be scoped to the owning account';
  end if;
end;
$$;

set local role anon;
select set_config('request.jwt.claim.sub', '', true);

do $$
begin
  begin
    perform 1 from public.progress_events;
    raise exception 'A guest could read private progress';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.append_progress_events('00000000-0000-4000-8000-0000000000b1', '[]');
    raise exception 'A guest could call the sync function';
  exception when insufficient_privilege then null;
  end;
end;
$$;

rollback;
