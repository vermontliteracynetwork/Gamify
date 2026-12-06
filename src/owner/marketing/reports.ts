import type { Platform, Post, Results } from './plan';

// The adaptive marketing engine's reports (owner, 2026-12-06, queue 327: "the
// adaptive marketing team works without me to interpret the data and present
// it to me in the daily and weekly reports"; design in
// docs/marketing-adaptive-engine.md). The team reads every metric; she reads
// the plain-words summary first and the charts only if she wants them. The
// goal is always sales: paid subscriptions, then sign-ups, lead every ranking.
export interface Totals { posts: number; reach: number; saves: number; shares: number; clicks: number; signups: number; paid: number; spend: number }
export interface Slice extends Totals { key: string; clickRate: number; signupRate: number; costPerSignup: number | null }
export interface Report { from: string; to: string; total: Totals; byPlatform: Slice[]; byFormat: Slice[]; byTime: Slice[]; top?: Post; findings: string[] }

const zero = (): Totals => ({ posts: 0, reach: 0, saves: 0, shares: 0, clicks: 0, signups: 0, paid: 0, spend: 0 });
function add(t: Totals, r: Results) {
  t.posts += 1; t.reach += r.reach ?? 0; t.saves += r.saves ?? 0; t.shares += r.shares ?? 0; t.clicks += r.clicks ?? 0;
  t.signups += r.signups ?? 0; t.paid += r.paid ?? 0; t.spend += r.spend ?? 0;
}
const slice = (key: string, t: Totals): Slice => ({ key, ...t, clickRate: t.reach ? t.clicks / t.reach : 0, signupRate: t.clicks ? t.signups / t.clicks : 0, costPerSignup: t.spend && t.signups ? t.spend / t.signups : null });
const rank = (a: Slice, b: Slice) => b.paid - a.paid || b.signups - a.signups || b.clickRate - a.clickRate;
export const timeSlot = (time: string) => { const h = Number(time.slice(0, 2)); return h < 9 ? 'before school' : h < 15 ? 'during the school day' : h < 18 ? 'after school' : 'in the evening'; };

function group(posts: Post[], key: (p: Post) => string): Slice[] {
  const m = new Map<string, Totals>();
  for (const p of posts) { const k = key(p); if (!m.has(k)) m.set(k, zero()); add(m.get(k)!, p.results!); }
  return [...m].map(([k, t]) => slice(k, t)).sort(rank);
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const money = (n: number) => '$' + n.toFixed(2);

export function buildReport(posts: Post[], from: string, to: string, label: (p: Platform) => string = (p) => p): Report {
  const inRange = posts.filter((p) => p.results && p.date >= from && p.date <= to);
  const total = zero(); for (const p of inRange) add(total, p.results!);
  const byPlatform = group(inRange, (p) => p.platform);
  const byFormat = group(inRange, (p) => p.format);
  const byTime = group(inRange, (p) => timeSlot(p.time));
  const score = (p: Post) => [p.results!.paid ?? 0, p.results!.signups ?? 0, p.results!.clicks ?? 0];
  const top = inRange.slice().sort((a, b) => { const x = score(a), y = score(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; })[0];
  const findings: string[] = [];
  if (inRange.length) {
    const best = byPlatform[0];
    findings.push(`${label(best.key as Platform)} brought the most ${best.paid ? `paid subscriptions (${best.paid})` : `sign-ups (${best.signups})`} from ${plural(best.posts, 'post')}.`);
    if (byTime.length > 1) findings.push(`Posts ${byTime[0].key} did best and posts ${byTime[byTime.length - 1].key} did least, so the team moves more posts ${byTime[0].key}.`);
    if (byFormat.length > 1) findings.push(`The ${byFormat[0].key} format beat ${byFormat[byFormat.length - 1].key}; next week leans toward ${byFormat[0].key}.`);
    const quiet = inRange.filter((p) => (p.results!.reach ?? 0) > 0 && !(p.results!.clicks ?? 0));
    if (quiet.length) findings.push(`${plural(quiet.length, 'post')} got seen but no clicks: the team rewrites the hook or the call to action.`);
    if (total.spend) findings.push(total.signups ? `Ads cost ${money(total.spend / total.signups)} per sign-up.` : `Ads spent ${money(total.spend)} with no sign-ups yet: the Ads Strategist asks your OK to pause the weakest ad.`);
  }
  return { from, to, total, byPlatform, byFormat, byTime, top, findings };
}

const ymd = (d: Date) => d.toLocaleDateString('en-CA');
export function dailyRange(now = new Date()) { const d = new Date(now); d.setDate(d.getDate() - 1); return { from: ymd(d), to: ymd(d) }; }
export function weeklyRange(now = new Date()) { const to = new Date(now); to.setDate(to.getDate() - 1); const from = new Date(to); from.setDate(from.getDate() - 6); return { from: ymd(from), to: ymd(to) }; }
