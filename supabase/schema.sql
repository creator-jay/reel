create table public.reel_list (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  media_type text not null check (media_type in ('movie','tv')),
  tmdb_id integer not null,
  item jsonb not null check (pg_column_size(item) < 2000),
  created_at timestamptz not null default now(),
  primary key (user_id, media_type, tmdb_id)
);
alter table public.reel_list enable row level security;
grant select, insert, update, delete on public.reel_list to authenticated;
create policy "own list" on public.reel_list for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
