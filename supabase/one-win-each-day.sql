-- Run this one time in a project that has the index for one win in each hour.
-- The new index ignores the wins before 2026-12-28, because one day can have more wins from the hourly puzzles.
begin;
drop index if exists public.wins_one_each_hour;
create unique index wins_one_each_day
  on public.wins (mode, lower(name), date_trunc('day', created_at at time zone 'utc'))
  where created_at >= timestamptz '2026-12-28 00:00:00+00';
commit;
