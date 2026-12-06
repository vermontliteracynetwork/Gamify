import { describe, expect, it } from 'vitest';
import { migrateLocalIds, normGameId, renameLegacyIdsIn } from './legacyIds';

const OLD = 'star' + '-quiz';

class Mem implements Storage {
  m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.get(k) ?? null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, v); }
}

describe('Question Tracker is never stored under its old id', () => {
  it('reads the old id as question-tracker', () => {
    expect(normGameId(OLD)).toBe('question-tracker');
    expect(normGameId('bowling')).toBe('bowling');
    expect(renameLegacyIdsIn({ gameId: OLD, [`setup:${OLD}`]: { rounds: 5 } })).toEqual({ gameId: 'question-tracker', 'setup:question-tracker': { rounds: 5 } });
  });
  it('rewrites saved keys and values on this device', () => {
    const s = new Mem();
    s.setItem('gamify:settings', JSON.stringify({ [`setup:${OLD}`]: { rounds: 7 } }));
    s.setItem(`gamify:theme:${OLD}`, JSON.stringify({ gameId: OLD }));
    s.setItem('other', OLD);
    migrateLocalIds(s);
    expect([...s.m.keys()].sort()).toEqual(['gamify:settings', 'gamify:theme:question-tracker', 'other']);
    expect(s.getItem('gamify:settings')).toBe(JSON.stringify({ 'setup:question-tracker': { rounds: 7 } }));
    expect(s.getItem('gamify:theme:question-tracker')).toBe(JSON.stringify({ gameId: 'question-tracker' }));
    expect(s.getItem('other')).toBe(OLD);
  });
});

describe('no file in the app writes the old id', () => {
  it('src has no old Question Tracker id outside legacyIds', async () => {
    const { readdirSync, readFileSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx|css|json)$/.test(name) && !/legacyIds/.test(name) && readFileSync(p, 'utf8').includes(OLD)) hits.push(p);
      }
    };
    walk('src');
    expect(hits).toEqual([]);
  });
});
