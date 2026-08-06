-- MyoScope initial schema
-- Run with: supabase db push   (or paste into the SQL editor)

-- Reference table for known gesture types (matches firmware taxonomy)
create table if not exists public.gestures (
  id smallint primary key,
  name text not null unique,
  description text not null default ''
);

insert into public.gestures (id, name, description) values
  (0, 'rest', 'Relaxed baseline — no intentional contraction.'),
  (1, 'fist', 'Closed hand / power grip contraction.'),
  (2, 'open_hand', 'Fingers extended, hand open.'),
  (3, 'wrist_flexion', 'Wrist bent toward the palm.'),
  (4, 'pinch', 'Precision pinch between thumb and finger.')
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description;

-- Recording sessions (one row per start/stop)
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  device_info jsonb not null default '{}'::jsonb,
  duration_ms integer not null default 0,
  sample_rate integer not null default 1000,
  source text not null check (source in ('serial', 'mock')),
  storage_path text,
  notes text
);

create index if not exists sessions_user_id_created_at_idx
  on public.sessions (user_id, created_at desc);

-- Classification timeline (gesture changes + ~100 ms heartbeats) — NOT raw samples
create table if not exists public.session_gesture_events (
  id bigserial primary key,
  session_id uuid not null references public.sessions (id) on delete cascade,
  t_ms integer not null,
  gesture_id smallint not null references public.gestures (id),
  confidence real not null check (confidence >= 0 and confidence <= 1)
);

create index if not exists session_gesture_events_session_id_t_ms_idx
  on public.session_gesture_events (session_id, t_ms);

-- Pre-aggregated stats for Analytics (avoids scanning waveform blobs)
create table if not exists public.session_metrics (
  session_id uuid primary key references public.sessions (id) on delete cascade,
  ch1_mean real not null default 0,
  ch1_rms real not null default 0,
  ch1_peak real not null default 0,
  ch2_mean real not null default 0,
  ch2_rms real not null default 0,
  ch2_peak real not null default 0,
  quality_score real not null default 0,
  gesture_counts jsonb not null default '{}'::jsonb
);

-- Row Level Security: each user only sees their own session data
alter table public.gestures enable row level security;
alter table public.sessions enable row level security;
alter table public.session_gesture_events enable row level security;
alter table public.session_metrics enable row level security;

-- Gestures are a shared reference table — readable by anyone signed in
drop policy if exists "gestures_select_authenticated" on public.gestures;
create policy "gestures_select_authenticated"
  on public.gestures for select
  to authenticated
  using (true);

-- Also allow anon read of gesture taxonomy for marketing demos
drop policy if exists "gestures_select_anon" on public.gestures;
create policy "gestures_select_anon"
  on public.gestures for select
  to anon
  using (true);

drop policy if exists "sessions_select_own" on public.sessions;
create policy "sessions_select_own"
  on public.sessions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "sessions_insert_own" on public.sessions;
create policy "sessions_insert_own"
  on public.sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "sessions_update_own" on public.sessions;
create policy "sessions_update_own"
  on public.sessions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "sessions_delete_own" on public.sessions;
create policy "sessions_delete_own"
  on public.sessions for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "gesture_events_select_own" on public.session_gesture_events;
create policy "gesture_events_select_own"
  on public.session_gesture_events for select
  to authenticated
  using (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

drop policy if exists "gesture_events_insert_own" on public.session_gesture_events;
create policy "gesture_events_insert_own"
  on public.session_gesture_events for insert
  to authenticated
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

drop policy if exists "metrics_select_own" on public.session_metrics;
create policy "metrics_select_own"
  on public.session_metrics for select
  to authenticated
  using (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

drop policy if exists "metrics_insert_own" on public.session_metrics;
create policy "metrics_insert_own"
  on public.session_metrics for insert
  to authenticated
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );

-- Storage bucket for waveform binaries
insert into storage.buckets (id, name, public)
values ('session-waveforms', 'session-waveforms', false)
on conflict (id) do nothing;

-- Path convention: {user_id}/{session_id}.bin
drop policy if exists "waveforms_select_own" on storage.objects;
create policy "waveforms_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'session-waveforms'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "waveforms_insert_own" on storage.objects;
create policy "waveforms_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'session-waveforms'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "waveforms_update_own" on storage.objects;
create policy "waveforms_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'session-waveforms'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'session-waveforms'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "waveforms_delete_own" on storage.objects;
create policy "waveforms_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'session-waveforms'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
