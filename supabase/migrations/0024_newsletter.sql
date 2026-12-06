-- The Gamify newsletter (owner, 2026-12-06: "newsletter at launch and blog
-- posts sent as emails"). Adults sign up on the blog with their email and a
-- yes to the newsletter; no names, no student data. Only the server (service
-- role) reads or writes this table: no public policies.
create table if not exists public.newsletter_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 120),
  source text not null default 'blog' check (char_length(source) <= 40),
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);
alter table public.newsletter_signups enable row level security;
