import { describe, expect, it } from 'vitest';
import { POSTS, type Post } from './plan';
import { buildReport, timeSlot, weeklyRange } from './reports';

const base = POSTS[0];
const post = (id: string, over: Partial<Post>): Post => ({ ...base, id, ...over });

describe('adaptive marketing reports', () => {
  it('ranks platforms by paid subscriptions, then sign-ups', () => {
    const posts = [
      post('a', { platform: 'tiktok', date: '2027-01-05', time: '07:00', results: { reach: 1000, clicks: 50, signups: 5, paid: 0 } }),
      post('b', { platform: 'instagram', date: '2027-01-05', time: '20:00', results: { reach: 300, clicks: 10, signups: 2, paid: 1 } }),
    ];
    const r = buildReport(posts, '2027-01-01', '2027-01-07');
    expect(r.byPlatform[0].key).toBe('instagram');
    expect(r.top?.id).toBe('b');
    expect(r.total.signups).toBe(7);
    expect(r.findings[0]).toMatch(/paid subscriptions \(1\)/);
  });
  it('says nothing when there are no results in range', () => {
    const r = buildReport(POSTS.map((p) => ({ ...p, results: undefined })), '2027-01-01', '2027-01-07');
    expect(r.findings).toEqual([]);
    expect(r.total.posts).toBe(0);
  });
  it('names teacher time slots and a 7-day week', () => {
    expect(timeSlot('06:30')).toBe('before school');
    expect(timeSlot('15:45')).toBe('after school');
    expect(weeklyRange(new Date('2027-01-08T12:00:00'))).toEqual({ from: '2027-01-01', to: '2027-01-07' });
  });
});
