import { WAITING, type WaitingItem } from './waiting';
import { POSTS } from './marketing/plan';

// The Morning Brief (owner, 2026-12-04: "I want the brief to be an artifact ...
// in the developer portal ... emailed to me every morning ... 7 a.m. Eastern";
// spec docs/morning-brief.md). The full brief is the artifact below, written
// each morning by a scheduled run; the portal shows today's to-dos from the
// live lists and opens the brief.
export const BRIEF_URL = 'https://claude.ai/artifact/4G7cYLYcBLvwhovCw1ECpa';
export const BRIEF_SCHEDULE = 'Emailed every day at 7 am Eastern. Sunday brings the Sunday Edition: the week from Sunday to Saturday, plus Saturday\'s news.';

const clock = (hm: string) => { const [h, m] = hm.split(':').map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`; };

const PLATFORM: Record<string, string> = { tiktok: 'TikTok', facebook: 'Facebook', instagram: 'Instagram', pinterest: 'Pinterest', 'meta-ads': 'Meta ads', 'google-ads': 'Google ads' };

export interface BriefTodo { text: string; why: string; urgent: boolean; to?: string }

// Local calendar date as YYYY-MM-DD (never toISOString: that is UTC).
export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Urgent asks first, then today's posts waiting for her OK, at most three
// lines (the brief's "Needs you today" rule).
export function briefTodos(day = localDay(), waiting: WaitingItem[] = WAITING): BriefTodo[] {
  const urgent = waiting.filter((w) => w.urgent).map((w) => ({ text: w.title, why: w.why.split('. ')[0].replace(/\.$/, '') + '.', urgent: true, to: '/owner?s=todo' }));
  const posts = POSTS.filter((p) => p.date === day && p.status === 'needs-ok');
  const postLine: BriefTodo[] = posts.length ? [{ text: `OK or change today's ${posts.length} post${posts.length > 1 ? 's' : ''}`, why: posts.map((p) => `${PLATFORM[p.platform] ?? p.platform} at ${clock(p.time)}`).join(', ') + '.', urgent: false, to: '/owner?s=marketing' }] : [];
  return [...urgent, ...postLine].slice(0, 3);
}

export function asksByKind(waiting: WaitingItem[] = WAITING): [WaitingItem['kind'], number][] {
  const n = new Map<WaitingItem['kind'], number>();
  for (const w of waiting) n.set(w.kind, (n.get(w.kind) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1]);
}
