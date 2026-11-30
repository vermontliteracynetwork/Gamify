import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { WAITING, doLinks } from './waiting';
import { PATH } from './path';
import { GIT_REF } from './repo';

// Every GitHub button on the owner's lists opens a file that exists in this
// version of the code (owner, 2026-11-30: "make sure they are always right").
const ROOT = resolve(__dirname, '../..');
const pathOf = (href: string) => href.replace(/^https:\/\/github\.com\/vermontliteracynetwork\/Gamify\/(?:blob|tree)\/[^/]+\//, '');

describe('owner to-do links', () => {
  const github = [
    ...WAITING.flatMap((w) => doLinks(w).map((l) => ({ from: w.id, href: l.href }))),
    ...PATH.flatMap((s) => s.tasks.map((t) => ({ from: `${s.id}/${t.id}`, href: t.to }))),
  ].filter((l) => l.href.startsWith('https://github.com/'));
  it('finds GitHub links to check', () => expect(github.length).toBeGreaterThan(5));
  for (const l of github) {
    it(`${l.from}: ${pathOf(l.href)} exists`, () => {
      expect(l.href).toContain(`/${GIT_REF}/`);
      expect(existsSync(resolve(ROOT, pathOf(l.href)))).toBe(true);
    });
  }
});
