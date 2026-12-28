-- The shared daily scoreboard. The game has no passwords, so each visitor uses the role `anon`.

create table public.wins (
  id bigint generated always as identity primary key,
  mode text not null,
  name text not null check (char_length(name) between 1 and 16 and name = btrim(name)),
  guesses integer not null,
  created_at timestamptz not null default now(),
  -- The limits are the number of classes, items and towns. In the mode `skills`, the player guesses a class.
  constraint wins_mode_guesses check (
    guesses >= 1
    and guesses <= case mode when 'classes' then 31 when 'items' then 183 when 'music' then 15 when 'skills' then 31 else 0 end
  )
);

-- One win for each player, mode and UTC day, as in the game.
create unique index wins_one_each_day
  on public.wins (mode, lower(name), date_trunc('day', created_at at time zone 'utc'));
create index wins_created_at on public.wins (created_at);

alter table public.wins enable row level security;
create policy "Everybody can read the wins" on public.wins for select to anon using (true);
create policy "Everybody can add a win" on public.wins for insert to anon with check (true);

-- The server sets the time. Nobody can change or delete a win through the API.
revoke all on table public.wins from public, anon, authenticated;
grant select on table public.wins to anon;
grant insert (mode, name, guesses) on table public.wins to anon;

-- One row for each player and mode in the current UTC day.
create view public.daily_scores with (security_invoker = true) as
select
  mode,
  (array_agg(name order by created_at))[1] as name,
  min(guesses) as best,
  count(*)::integer as wins,
  (array_agg(created_at order by guesses, created_at))[1] as at
from public.wins
where created_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'
group by mode, lower(name);

revoke all on table public.daily_scores from public, anon, authenticated;
grant select on table public.daily_scores to anon;
