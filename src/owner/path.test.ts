import { describe, expect, it } from 'vitest';
import { PATH } from './path';
import { WAITING } from './waiting';
import { RELEASE } from './release';
import { FOCUS_LISTS } from './focus';

// Every task on My path ticks a real item and opens a real place.
describe('owner path', () => {
  const waiting = new Set(WAITING.map((w) => w.id));
  const release = new Set(RELEASE.flatMap((s) => s.items.map((i) => i.id)));
  const lists = new Set(FOCUS_LISTS.map((l) => l.id));
  for (const stop of PATH) for (const task of stop.tasks) {
    it(`${stop.id}/${task.id} points at a real item and screen`, () => {
      const s = task.source;
      if ('waiting' in s) expect(waiting.has(s.waiting)).toBe(true);
      if ('release' in s) expect(release.has(s.release)).toBe(true);
      if ('list' in s) expect(lists.has(s.list)).toBe(true);
      expect(task.to.startsWith('/') || task.to.startsWith('https://')).toBe(true);
    });
  }
});
