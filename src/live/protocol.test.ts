import { describe, expect, it } from 'vitest';
import { ranked, reduceHost, type LiveState } from './protocol';

const base: LiveState = { code: 'BCDFG', gameId: 'cast-catch', setId: 's', phase: 'lobby', players: [], locks: {}, roomLocked: false, at: 0, round: 1 };

describe('live host', () => {
  it('names wait for approval when asked, and a locked room takes no one new', () => {
    const a = reduceHost(base, { t: 'join', pid: 'p1', name: ' Ava ' }, true, 1);
    expect(a.players).toMatchObject([{ pid: 'p1', name: 'Ava', status: 'pending' }]);
    const b = reduceHost(base, { t: 'join', pid: 'p1', name: 'Ava' }, false, 1);
    expect(b.players[0].status).toBe('in');
    expect(reduceHost({ ...base, roomLocked: true }, { t: 'join', pid: 'p2', name: 'Ben' }, false).players).toHaveLength(0);
  });
  it('a removed name stays out even if it joins again', () => {
    const s = { ...base, players: [{ pid: 'p1', name: 'Ava', status: 'removed' as const, answered: 0, right: 0, askedAt: null, lastSeen: 0 }] };
    expect(reduceHost(s, { t: 'join', pid: 'p1', name: 'Ava' }, false).players[0].status).toBe('removed');
  });
  it('progress from an old round is ignored; the board ranks right answers, then accuracy', () => {
    let s = reduceHost(base, { t: 'join', pid: 'p1', name: 'Ava' }, false);
    s = reduceHost(s, { t: 'join', pid: 'p2', name: 'Ben' }, false);
    s = reduceHost(s, { t: 'progress', pid: 'p1', round: 1, answered: 6, right: 4, askedAt: null }, false);
    s = reduceHost(s, { t: 'progress', pid: 'p2', round: 1, answered: 4, right: 4, askedAt: 5 }, false);
    s = reduceHost(s, { t: 'progress', pid: 'p2', round: 0, answered: 99, right: 99, askedAt: null }, false);
    expect(ranked(s.players).map((p) => p.name)).toEqual(['Ben', 'Ava']);
  });
});

import { routeFor } from './protocol';
describe('lobby routes', () => {
  const p = (pid: string) => ({ pid, name: pid, status: 'in' as const, answered: 0, right: 0, askedAt: null, lastSeen: 0 });
  const base: LiveState = { code: 'BCDFG', gameId: 'cast-catch', setId: 's1', phase: 'play', players: [p('a'), p('b'), p('c')], locks: {}, roomLocked: false, at: 0, round: 1 };
  it('sends each student to their group game with the class question set (no sets per student, owner 2026-12-05)', () => {
    const s = { ...base, groups: [{ gameId: 'cast-catch' }, { gameId: 'flashcards' }], assign: { b: { group: 1 } } };
    expect(routeFor(s, 'a')).toEqual({ gameId: 'cast-catch', setId: 's1' });
    expect(routeFor(s, 'b')).toEqual({ gameId: 'flashcards', setId: 's1' });
  });
  it('pairs a two-player group; the odd one out plays the computer', () => {
    const s = { ...base, groups: [{ gameId: 'four-in-a-row' }] };
    expect(routeFor(s, 'a').pair).toEqual({ code: 'BCDFG-1-0-0', seat: 0 });
    expect(routeFor(s, 'b').pair).toEqual({ code: 'BCDFG-1-0-0', seat: 1 });
    expect(routeFor(s, 'c').pair).toBeUndefined();
  });
});

import { emptyLog, firstPicks, foldAnswer } from './protocol';
describe('the teacher\'s private answer log', () => {
  it('keeps each student\'s first answer to a question, the question they are on, and starts over each round', () => {
    let log = emptyLog(1);
    log = foldAnswer(log, { t: 'progress', pid: 'p1', round: 1, answered: 0, right: 0, askedAt: 1, q: 'q1' }, 1);
    expect(log.on).toEqual({ p1: 'q1' });
    log = foldAnswer(log, { t: 'progress', pid: 'p1', round: 1, answered: 1, right: 0, askedAt: null, last: { q: 'q1', pick: 'monday', right: false } }, 2);
    log = foldAnswer(log, { t: 'progress', pid: 'p1', round: 1, answered: 2, right: 1, askedAt: null, last: { q: 'q1', pick: 'Monday', right: true } }, 3);
    log = foldAnswer(log, { t: 'progress', pid: 'p2', round: 1, answered: 1, right: 1, askedAt: null, last: { q: 'q1', pick: 'Monday', right: true } }, 4);
    expect(log.on).toEqual({});
    expect(firstPicks(log, 'q1')).toEqual({ p1: { pick: 'monday', right: false }, p2: { pick: 'Monday', right: true } });
    expect(foldAnswer(log, { t: 'progress', pid: 'p1', round: 0, answered: 9, right: 9, askedAt: null, last: { q: 'q2', pick: 'x', right: true } })).toBe(log);
    const next = foldAnswer(log, { t: 'progress', pid: 'p1', round: 2, answered: 0, right: 0, askedAt: 5, q: 'q3' });
    expect(next.picks).toEqual({});
    expect(next.on).toEqual({ p1: 'q3' });
  });
});
