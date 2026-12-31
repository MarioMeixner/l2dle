-- The number of used enchant scrolls of each player. The game calculates the level of the weapon from it.
-- Run this one time in the SQL editor. A second run changes nothing.
begin;

create table if not exists public.maces (
  -- Upper and lower case letters are the same player.
  player text primary key,
  name text not null check (char_length(name) between 1 and 16 and name = btrim(name)),
  used integer not null check (used between 1 and 10000),
  check (player = lower(name))
);

alter table public.maces enable row level security;
drop policy if exists "Everybody can read the maces" on public.maces;
create policy "Everybody can read the maces" on public.maces for select to anon using (true);

revoke all on table public.maces from public, anon, authenticated;
grant select on table public.maces to anon;

-- The only way to write. The number can only increase, so an old browser tab does not change a newer result.
create or replace function public.save_mace(player_name text, used_scrolls integer)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.maces as m (player, name, used)
  values (lower(player_name), player_name, used_scrolls)
  on conflict (player) do update set name = excluded.name, used = excluded.used
  where excluded.used > m.used;
$$;

revoke all on function public.save_mace(text, integer) from public, anon, authenticated;
grant execute on function public.save_mace(text, integer) to anon;

commit;
