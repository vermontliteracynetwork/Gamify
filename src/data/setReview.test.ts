import { describe, expect, it } from 'vitest';
import { setAutoReview } from './setReview';
import type { QuestionSet } from './types';

const q = (prompt: string, i = 0) => ({ id: `q${i}`, kind: 'mc' as const, prompt, choices: ['4', '5', '6'], correctIndex: 0 });
const set = (name: string, prompts: string[]): QuestionSet => ({ id: 's', name, questions: prompts.map(q), ownerId: 't', visibility: 'public', createdAt: '', updatedAt: '' });
const five = ['2 + 2', '1 + 3', '0 + 4', '3 + 1', '4 + 0'];

describe('setAutoReview', () => {
  it('approves a clean set with five or more questions', () => expect(setAutoReview(set('Adding to 4', five)).lane).toBe('approve'));
  it('strikes a slur anywhere', () => expect(setAutoReview(set('Adding', [...five, 'porn']))).toMatchObject({ lane: 'strike' }));
  it('holds brands, links, contact details and short sets', () => {
    expect(setAutoReview(set('Minecraft math', five)).lane).toBe('hold');
    expect(setAutoReview(set('Adding', [...five, 'see www.example.com'])).lane).toBe('hold');
    expect(setAutoReview(set('Adding', [...five, 'call 802-555-1234'])).lane).toBe('hold');
    expect(setAutoReview(set('Adding', five.slice(0, 3))).lane).toBe('hold');
  });
  it('holds a question with no right answer', () => {
    const s = set('Adding to 4', five); s.questions[0] = { ...s.questions[0], choices: ['', '5'], correctIndex: 0 };
    expect(setAutoReview(s).lane).toBe('hold');
  });
});
