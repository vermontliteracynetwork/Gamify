import type { QuestionSet } from './types';

// The automatic first look at a question set shared with every teacher
// (owner, 2026-12-05: "We will need to set a system to review question sets,
// similar to reviewing themes"). The same three lanes as themes
// (src/theme/autoReview.ts, docs/community-theme-guidelines.md):
// - approve: a real name, enough questions, every question answerable;
// - hold: anything a person should look at (brands, politics, scary or adult
//   topics, links, contact details, a student's name pattern, too few or
//   broken questions) goes to the owner's Review tab;
// - strike: only clear slurs or sexual words anywhere in the set.
// A false strike is worse than a false hold, so the strike list is short.
export type SetLane = 'approve' | 'hold' | 'strike';
export interface SetReview { lane: SetLane; why: string }

const STRIKE = ['porn', 'sex', 'nazi', 'kkk', 'slut', 'whore', 'nigger', 'faggot', 'retard', 'rape'];
const HOLD = ['disney', 'marvel', 'pokemon', 'minecraft', 'roblox', 'fortnite', 'kahoot', 'blooket', 'gimkit', 'trump', 'biden', 'harris', 'democrat', 'republican', 'election', 'gun', 'guns', 'kill', 'blood', 'beer', 'wine', 'vape', 'weed', 'casino', 'suicide', 'abortion'];
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9@. ]+/g, ' ').split(/\s+/).filter(Boolean);

export function setAutoReview(set: QuestionSet): SetReview {
  const text = [set.name, ...set.questions.flatMap((q) => [q.prompt, ...q.choices])].join(' ');
  const w = words(text);
  const joined = ` ${w.join(' ')} `;
  if (STRIKE.some((x) => w.includes(x))) return { lane: 'strike', why: 'A word in the set breaks the community rules.' };
  const flagged = HOLD.find((x) => joined.includes(` ${x} `));
  if (flagged) return { lane: 'hold', why: `Check for "${flagged}" (brands, politics or adult topics need a person).` };
  if (/https?:\/\/|www\./i.test(text)) return { lane: 'hold', why: 'Has a link: check where it goes.' };
  if (/[\w.+-]+@[\w-]+\.\w+/.test(text) || /\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/.test(text)) return { lane: 'hold', why: 'Has an email address or phone number.' };
  if (!set.name.trim() || set.name.trim().length < 3) return { lane: 'hold', why: 'The set needs a real name.' };
  if (set.questions.length < 5) return { lane: 'hold', why: 'Fewer than 5 questions.' };
  if (set.questions.some((q) => !q.prompt?.trim() || !q.choices[q.correctIndex]?.trim())) return { lane: 'hold', why: 'A question has no words or no right answer.' };
  return { lane: 'approve', why: 'Passed the automatic check.' };
}
