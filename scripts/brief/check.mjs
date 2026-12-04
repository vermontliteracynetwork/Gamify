#!/usr/bin/env node
// Checks a Morning Brief edition before it is published (spec docs/morning-brief.md).
//   node scripts/brief/check.mjs path/to/YYYY-MM-DD.json
import { readFileSync } from 'node:fs';
const file = process.argv[2];
const e = JSON.parse(readFileSync(file, 'utf8'));
const bad = [];
const need = (ok, msg) => { if (!ok) bad.push(msg); };
const arr = (v) => Array.isArray(v);
need(/^\d{4}-\d{2}-\d{2}$/.test(e.date), 'date YYYY-MM-DD');
need(['daily', 'sunday'].includes(e.kind), 'kind daily|sunday');
need(new Date(`${e.date}T12:00:00Z`).getUTCDay() === 0 ? e.kind === 'sunday' : e.kind === 'daily', 'Sundays are kind sunday, other days daily');
need(typeof e.covers === 'string' && e.covers, 'covers');
need(arr(e.bottomLine) && e.bottomLine.length >= 1 && e.bottomLine.length <= 3, 'bottomLine: 1 to 3 lines');
need(arr(e.todos) && e.todos.length <= (e.kind === 'sunday' ? 5 : 3), 'todos: at most 3 (5 on Sunday)');
for (const t of e.todos ?? []) need(t.text && t.why && t.dept, `todo needs text, why, dept: ${t.text}`);
need(arr(e.scorecard) && e.scorecard.length >= 3, 'scorecard: 3+ rows');
for (const s of e.scorecard ?? []) {
  need(s.label && s.value !== undefined && s.goal && s.source, `scorecard row needs label, value, goal, source: ${s.label}`);
  need(['on', 'off', 'na'].includes(s.status), `scorecard status on|off|na: ${s.label}`);
  if (/not connected/i.test(s.source)) need(['0', '$0', '—'].includes(String(s.value)), `unconnected source must show 0, $0 or —, never a guess: ${s.label}`);
}
const c = e.charts ?? {};
need(arr(c.shipped) && arr(c.posts) && c.waiting && c.postStatus, 'charts: shipped, posts, waiting, postStatus');
need(arr(e.board) && e.board.length >= 1, 'board: at least one department presenting');
for (const d of e.board ?? []) need(d.dept && d.who && d.headline && arr(d.points) && ['on', 'off', 'na'].includes(d.status), `board entry incomplete: ${d.dept}`);
need(e.forecast?.headline && e.forecast?.prices?.plus && e.forecast?.prices?.pro, 'forecast: headline and prices');
need(typeof e.question === 'string' && e.question.trim().endsWith('?'), 'question ends with ?');
if (e.kind === 'sunday') {
  need(e.saturday?.headline && arr(e.saturday?.points), 'sunday: saturday news');
  const w = e.week ?? {};
  for (const k of ['summary', 'wins', 'misses', 'promises', 'priorities', 'decisions', 'deadlines']) need(arr(w[k]), `sunday: week.${k}`);
}
const text = JSON.stringify(e);
need(!/\p{Extended_Pictographic}/u.test(text), 'no emojis (owner, 2026-12-04)');
if (bad.length) { console.error(`NOT READY ${file}\n- ${bad.join('\n- ')}`); process.exit(1); }
console.log(`ready ${file}`);
