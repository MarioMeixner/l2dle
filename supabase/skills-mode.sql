-- Run this one time in a project from before the "Skilly" mode. The server then accepts its wins.
begin;
alter table public.wins drop constraint wins_mode_guesses;
alter table public.wins add constraint wins_mode_guesses check (
  guesses >= 1
  and guesses <= case mode when 'classes' then 31 when 'items' then 183 when 'music' then 15 when 'skills' then 31 else 0 end
);
commit;
