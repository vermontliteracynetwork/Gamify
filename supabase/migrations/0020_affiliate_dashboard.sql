-- Gamify 0020: the affiliate dashboard (owner, 2026-11-30: "the affiliate
-- dashboard that affiliates will see, and my side"). Safe to run again.
-- 1. affiliate_codes links each approved code to the affiliate's Gamify
--    account email, so the affiliate can see their own numbers.
-- 2. affiliate_clicks counts visits to /a/CODE per day (a number only: no
--    names, devices, IPs or cookies are stored).
-- 3. affiliate_payouts mirrors the payouts the owner records.
-- Counts only leave the database; never a referred teacher's name or email.

create table if not exists public.affiliate_codes (
  code text primary key check (code ~ '^[A-Z0-9]{3,20}$'),
  user_email text not null,
  status text not null default 'approved' check (status in ('approved', 'paused', 'ended')),
  created_at timestamptz not null default now()
);
create table if not exists public.affiliate_clicks (
  code text not null references public.affiliate_codes(code) on delete cascade,
  day date not null default current_date,
  n integer not null default 0,
  primary key (code, day)
);
create table if not exists public.affiliate_payouts (
  id text primary key,
  code text not null references public.affiliate_codes(code) on delete cascade,
  paid_on date not null,
  amount numeric(10, 2) not null check (amount > 0),
  method text not null
);
-- No policies: the tables are reached only through the functions below.
alter table public.affiliate_codes enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.affiliate_payouts enable row level security;

-- A visit to an affiliate link: one more click today, for approved codes only.
create or replace function public.count_ref_click(c text) returns void
language plpgsql security definer set search_path = public as $$
declare k text := upper(regexp_replace(coalesce(c, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if not exists (select 1 from public.affiliate_codes where code = k and status = 'approved') then return; end if;
  insert into public.affiliate_clicks (code, day, n) values (k, current_date, 1)
  on conflict (code, day) do update set n = public.affiliate_clicks.n + 1;
end $$;
revoke all on function public.count_ref_click(text) from public;
grant execute on function public.count_ref_click(text) to anon, authenticated;

-- The owner adds, pauses or ends a code and links it to the affiliate's email.
create or replace function public.owner_set_affiliate(c text, email text, st text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'owner only'; end if;
  insert into public.affiliate_codes (code, user_email, status) values (upper(c), lower(trim(email)), st)
  on conflict (code) do update set user_email = excluded.user_email, status = excluded.status;
end $$;
revoke all on function public.owner_set_affiliate(text, text, text) from public, anon;
grant execute on function public.owner_set_affiliate(text, text, text) to authenticated;

create or replace function public.owner_record_affiliate_payout(pid text, c text, paid date, amt numeric, how text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'owner only'; end if;
  insert into public.affiliate_payouts (id, code, paid_on, amount, method) values (pid, upper(c), paid, amt, how)
  on conflict (id) do nothing;
end $$;
revoke all on function public.owner_record_affiliate_payout(text, text, date, numeric, text) from public, anon;
grant execute on function public.owner_record_affiliate_payout(text, text, date, numeric, text) to authenticated;

-- Clicks per code per day for the last 90 days (owner only).
create or replace function public.owner_affiliate_clicks() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_owner() then raise exception 'owner only'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('code', code, 'day', day, 'n', n) order by day), '[]'::jsonb) into result
  from public.affiliate_clicks where day > current_date - 90;
  return result;
end $$;
revoke all on function public.owner_affiliate_clicks() from public, anon;
grant execute on function public.owner_affiliate_clicks() to authenticated;

-- The signed-in affiliate's own numbers: their code, clicks and sign-ups per
-- day (90 days), paid plans by tier, and payouts. Null when the account has
-- no code.
create or replace function public.my_affiliate() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare k text; st text;
begin
  select code, status into k, st from public.affiliate_codes
  where user_email = lower(coalesce(auth.jwt() ->> 'email', '')) order by created_at limit 1;
  if k is null then return null; end if;
  return jsonb_build_object(
    'code', k, 'status', st,
    'clicks', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'n', n) order by day), '[]'::jsonb) from public.affiliate_clicks where code = k and day > current_date - 90),
    'signups', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'n', c) order by d), '[]'::jsonb) from (select created_at::date d, count(*) c from public.profiles where referred_by = k and created_at > now() - interval '90 days' group by 1) s),
    'total', (select count(*) from public.profiles where referred_by = k),
    'paid', (select count(*) from public.profiles where referred_by = k and tier <> 'free'),
    'tiers', (select jsonb_object_agg(tier, c) from (select tier, count(*) c from public.profiles where referred_by = k group by tier) t),
    'payouts', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'date', paid_on, 'amount', amount, 'method', method) order by paid_on desc), '[]'::jsonb) from public.affiliate_payouts where code = k)
  );
end $$;
revoke all on function public.my_affiliate() from public, anon;
grant execute on function public.my_affiliate() to authenticated;
