-- Gamify 0021: every account with its plan, as line items for the owner's
-- Subscriptions table (owner, 2026-11-30: "show me in table form a list of
-- all of the details specific with line items for each subscription").
-- Owner only. Test accounts (the owner's own account, and accounts whose plan
-- note says tester or payment waived) are flagged so the income forecast
-- never counts them. Safe to run again.
create or replace function public.owner_accounts()
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_owner() then raise exception 'owner only'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id,
    'email', u.email,
    'name', coalesce(nullif(p.display_name, ''), p.username, ''),
    'username', p.username,
    'tier', p.tier,
    'planUntil', p.plan_until,
    'planNote', p.plan_note,
    'trialStarted', p.trial_started_at,
    'referredBy', p.referred_by,
    'joined', p.created_at,
    'owner', coalesce(p.is_owner, false),
    'test', coalesce(p.is_owner, false) or coalesce(p.plan_note, '') ilike '%tester%' or coalesce(p.plan_note, '') ilike '%waived%',
    'classes', (select count(*) from public.classrooms c where c.owner_id = p.id),
    'sets', (select count(*) from public.question_sets q where q.owner_id = p.id)
  ) order by p.created_at), '[]'::jsonb)
  into result
  from public.profiles p left join auth.users u on u.id = p.id;
  return result;
end $$;
revoke all on function public.owner_accounts() from public, anon;
grant execute on function public.owner_accounts() to authenticated;
