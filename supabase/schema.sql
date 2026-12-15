-- Keyfall tables (applied to the "keyfall" Supabase project as migration "keyfall_tables").
-- Each signed-in account reads and changes only its own rows.
create table public.keyfall_songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  emoji text not null default '🎵' check (char_length(emoji) <= 16),
  source text not null default 'midi' check (source in ('midi','audio')),
  notes jsonb not null check (jsonb_typeof(notes) = 'array' and pg_column_size(notes) < 300000),
  created_at timestamptz not null default now()
);
create index keyfall_songs_user_idx on public.keyfall_songs(user_id, created_at);
create table public.keyfall_progress (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 100000),
  updated_at timestamptz not null default now()
);
alter table public.keyfall_songs enable row level security;
alter table public.keyfall_progress enable row level security;
create policy "keyfall songs: read own" on public.keyfall_songs for select to authenticated using (user_id = (select auth.uid()));
create policy "keyfall songs: add own" on public.keyfall_songs for insert to authenticated with check (user_id = (select auth.uid()));
create policy "keyfall songs: change own" on public.keyfall_songs for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "keyfall songs: delete own" on public.keyfall_songs for delete to authenticated using (user_id = (select auth.uid()));
create policy "keyfall progress: read own" on public.keyfall_progress for select to authenticated using (user_id = (select auth.uid()));
create policy "keyfall progress: add own" on public.keyfall_progress for insert to authenticated with check (user_id = (select auth.uid()));
create policy "keyfall progress: change own" on public.keyfall_progress for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.keyfall_songs, public.keyfall_progress from anon;
grant select, insert, update, delete on public.keyfall_songs to authenticated;
grant select, insert, update on public.keyfall_progress to authenticated;
