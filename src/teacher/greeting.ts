import { t } from '../i18n';
import type { StringKey } from '../i18n/en';

// The Teacher Home greeting (owner, 2026-12-06: "change the top message 'Welcome
// back' to be responsive to time of day and also lets just cycle through
// messages"). Each visit shows the next line: the time of day, game time, the
// theme question (Plus and Pro only: Free has no Theme Builder) and the day of
// the week. With no name saved, the line drops the name.
export function greetings(hour: number, day: number, themes: boolean): { key: StringKey; vars?: Record<string, string> }[] {
  const time: StringKey = hour < 12 ? 'teacherHome.hi.morning' : hour < 17 ? 'teacherHome.hi.afternoon' : 'teacherHome.hi.evening';
  const weekday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day];
  return [
    { key: time },
    { key: 'teacherHome.hi.game' },
    ...(themes ? [{ key: 'teacherHome.hi.theme' as StringKey }] : []),
    { key: 'teacherHome.hi.day', vars: { day: weekday } },
  ];
}

export function greeting(name: string | undefined, themes: boolean, visit: number, now = new Date()): string {
  const list = greetings(now.getHours(), now.getDay(), themes);
  const g = list[((visit % list.length) + list.length) % list.length];
  const first = (name ?? '').trim().split(/\s+/)[0];
  const line = t(g.key, { ...g.vars, name: first || '' });
  // No name: "Good morning, !" becomes "Good morning!".
  return first ? line : line.replace(/,\s*([!?])/, '$1');
}

// Each Home visit moves to the next line.
const KEY = 'gamify-home-greeting';
export function nextVisit(): number {
  try {
    const n = Number(localStorage.getItem(KEY) ?? -1) + 1;
    localStorage.setItem(KEY, String(n));
    return n;
  } catch { return 0; }
}
