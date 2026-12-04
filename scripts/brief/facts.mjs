#!/usr/bin/env node
// Morning Brief fact gatherer (owner, 2026-12-04; spec docs/morning-brief.md).
// Reads the project's own files and git history and prints the facts a brief
// may use as JSON. No guesses: anything it cannot read is left out, and the
// brief says "not connected yet". No dependencies, so a fresh scheduled
// session can run it before `npm ci`.
//   node scripts/brief/facts.mjs [--date YYYY-MM-DD]
// --date is the edition date (Eastern). Daily editions cover the day before;
// a Sunday edition covers the prior Sunday to Saturday and that Saturday.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const easternToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const date = arg('--date') ?? easternToday();
const day = (s, n) => { const d = new Date(`${s}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekday = (s) => new Date(`${s}T12:00:00Z`).getUTCDay();
const read = (p) => { try { return readFileSync(p, 'utf8'); } catch { return ''; } };
const q = (s, k) => s.match(new RegExp(`\\b${k}: '((?:[^'\\\\]|\\\\.)*)'`))?.[1]?.replace(/\\'/g, "'");
const isSunday = weekday(date) === 0;
const from = isSunday ? day(date, -7) : day(date, -1);
const to = day(date, -1);

// Waiting on you: one object per line that starts with "  { id: '".
const waitingSrc = read('src/owner/waiting.ts');
const waiting = waitingSrc.split('\n  { id: ').slice(1).map((b) => {
  const s = `id: ${b}`;
  return { id: q(s, 'id'), kind: q(s, 'kind'), added: q(s, 'added'), urgent: /urgent: true/.test(s.split('\n')[0]), title: q(s, 'title'), how: q(s, 'how') };
}).filter((w) => w.id && w.title);
const byKind = {};
for (const w of waiting) byKind[w.kind] = (byKind[w.kind] ?? 0) + 1;

// Marketing posts.
const planSrc = read('src/owner/marketing/plan.ts');
const posts = planSrc.split('\n  { id: ').slice(1).map((b) => {
  const s = `id: ${b}`;
  const res = s.match(/results: \{([^}]*)\}/)?.[1];
  return { id: q(s, 'id'), date: q(s, 'date'), time: q(s, 'time'), platform: q(s, 'platform'), campaign: q(s, 'campaign'), hook: q(s, 'hook'), status: [...s.matchAll(/\bstatus: '([a-z-]+)'/g)].pop()?.[1], results: res ? Object.fromEntries([...res.matchAll(/(\w+): (\d+)/g)].map((m) => [m[1], Number(m[2])])) : undefined };
}).filter((p) => p.id?.startsWith('p-'));
const postsByStatus = {};
for (const p of posts) postsByStatus[p.status] = (postsByStatus[p.status] ?? 0) + 1;
const next7 = [...Array(7)].map((_, i) => day(date, i)).map((d) => ({ date: d, posts: posts.filter((p) => p.date === d).map(({ id, time, platform, hook, status }) => ({ id, time, platform, hook, status })) }));

// Vermont reminders.
const vt = read('src/owner/vermont.ts').split('\n  { id: ').slice(1).map((b) => { const s = `id: ${b}`; return { id: q(s, 'id'), when: q(s, 'when'), title: q(s, 'title') }; });

// Team asks.
const team = read('src/owner/agents.ts').split('\n  {').slice(1).map((b) => ({ name: q(b, 'name'), status: q(b, 'status'), asks: [...b.matchAll(/\{ text: '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'")) })).filter((t) => t.name);

// Git: shipped work per day (merges left out), last 14 days and the covered range.
let log = [];
try {
  log = execSync(`git log --no-merges --since=${day(date, -14)}T00:00 --until=${date}T00:00 --format=%ad%x09%s --date=short`, { encoding: 'utf8' }).trim().split('\n').filter(Boolean).map((l) => { const [d, ...r] = l.split('\t'); return { date: d, subject: r.join('\t') }; });
} catch { /* no git: leave empty */ }
const perDay = [...Array(14)].map((_, i) => day(date, i - 14)).map((d) => ({ date: d, n: log.filter((c) => c.date === d).length }));
const lastShip = log[0]?.date;
const covered = log.filter((c) => c.date >= from && c.date <= to);

console.log(JSON.stringify({
  edition: { date, kind: isSunday ? 'sunday' : 'daily', covers: { from, to }, saturday: isSunday ? to : undefined },
  waiting: { open: waiting.length, byKind, urgent: waiting.filter((w) => w.urgent), addedInRange: waiting.filter((w) => w.added >= from && w.added <= to), all: waiting.map(({ id, kind, added, title }) => ({ id, kind, added, title })) },
  posts: { total: posts.length, byStatus: postsByStatus, today: next7[0].posts, next7, withResults: posts.filter((p) => p.results) },
  vermont: vt,
  team: team.filter((t) => t.asks.length),
  shipped: { lastShip, daysSinceLastShip: lastShip ? Math.round((Date.parse(date) - Date.parse(lastShip)) / 864e5) : null, perDay, inRange: covered },
  notConnected: ['revenue and subscribers (Stripe)', 'post reach and results (social accounts)', 'site visits and sign-ups (analytics on the live domain)', 'beta applications (cloud database)'],
}, null, 1));
