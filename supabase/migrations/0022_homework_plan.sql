-- Homework plan (owner, 2026-12-05): a start date ("don't say due") and the
-- teacher's settings (how the game ends, computer level, power-ups, every
-- game setting, the theme) travel with the code to students' own devices.
-- Safe to run twice.
alter table public.game_codes add column if not exists starts date;
alter table public.game_codes add column if not exists settings jsonb not null default '{}'::jsonb;

drop function if exists public.game_by_code(text);
create function public.game_by_code(c text)
returns table (code text, game_id text, set_id text, kind text, set_snapshot jsonb, roster_class uuid, created_at timestamptz, due date, starts date, settings jsonb)
language sql stable security definer set search_path = public as $$
  select g.code, g.game_id, g.set_id, g.kind, g.set_snapshot, g.roster_class, g.created_at, g.due, g.starts, g.settings
  from public.game_codes g
  where g.code = upper(c)
    and case when g.due is not null then current_date <= g.due
             else g.created_at > now() - interval '14 days' end
$$;
grant execute on function public.game_by_code(text) to anon, authenticated;
