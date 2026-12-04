import { describe, expect, it } from 'vitest';
import { asksByKind, briefTodos, localDay } from './brief';
import { WAITING } from './waiting';

describe('Morning Brief to-dos', () => {
  it('puts urgent asks first and never lists more than three', () => {
    const t = briefTodos('2026-12-04');
    expect(t.length).toBeLessThanOrEqual(3);
    const firstPlain = t.findIndex((x) => !x.urgent);
    if (firstPlain >= 0) expect(t.slice(firstPlain).every((x) => !x.urgent)).toBe(true);
  });
  it('names the day\'s posts waiting for an OK', () => {
    const t = briefTodos('2026-12-04', []);
    expect(t[0]?.text).toMatch(/today's \d+ post/);
  });
  it('counts every ask once by kind', () => {
    expect(asksByKind().reduce((n, [, v]) => n + v, 0)).toBe(WAITING.length);
  });
  it('uses the local date', () => {
    expect(localDay(new Date(2026, 11, 4, 23, 30))).toBe('2026-12-04');
  });
});
