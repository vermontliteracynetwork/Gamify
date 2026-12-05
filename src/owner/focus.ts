import { GAMES } from '../games/registry';
import { gameSlug, guidePath } from '../games/slugs';

// The owner's saved checklists (owner, 2026-11-27: "I also want like more
// checklists that are saving and responsive. Like I want like final check for
// all of the games. I want before release. I want to approve all of the
// classic themes for each of the games, and I want to have 1 to 3 other
// themes of varying designs for each of the games. I will also need to make
// the training for the students. We will need to improve the help pages").
// The Chief of Staff agent keeps these lists current; ticks are hers only.
// group: the game (or part) the item belongs to, shown as its own small list.
export interface FocusItem { id: string; label: string; to?: string; group?: string }
export interface FocusList { id: string; title: string; why: string; items: FocusItem[] }

const FINAL_CHECKS: { id: string; label: string; share?: boolean; live?: boolean }[] = [
  { id: 'music', label: 'Background music plays and loops' },
  { id: 'sfx', label: 'Sound effects: taps, right, wrong, win' },
  { id: 'visuals', label: 'Visuals match the approved Classic look' },
  { id: 'motion', label: 'Motion is smooth, with weight' },
  { id: 'powers', label: 'Power-ups work and feel special' },
  { id: 'questions', label: 'Questions, read-aloud and tries' },
  { id: 'goal', label: 'The goal visibly builds' },
  { id: 'results', label: 'Results box and Play again' },
  { id: 'teams', label: 'Teams on one screen', share: true },
  { id: 'callouts', label: 'Number the spots for video calls', share: true },
  { id: 'live', label: 'Live lobby with a class', live: true },
  { id: 'ipad-p', label: 'iPad portrait: fits, no scrolling' },
  { id: 'ipad-l', label: 'iPad landscape: fits, no scrolling' },
  { id: 'laptop', label: 'Laptop and short laptop window' },
  { id: 'calm', label: 'Calm mode and Still motion' },
];
const CLASSIC_CHECKS = [
  { id: 'cover', label: 'Cover (board only)' },
  { id: 'background', label: 'Background' },
  { id: 'board', label: 'Board and pieces' },
  { id: 'powerups', label: 'Power-up art' },
  { id: 'celebrate', label: 'Celebrations and results' },
];

export const FOCUS_LISTS: FocusList[] = [
  // Broken down per game (owner, 2026-11-30: "for each game, it needs to be
  // like background music, sound effects, visuals, all the specific checks").
  { id: 'final', title: 'Final check before release', why: 'Play each game start to finish and tick each part.', items: GAMES.flatMap((g) => FINAL_CHECKS.filter((c) => !c.share || g.modes.includes('share')).filter((c) => !c.live || g.modes.includes('live')).map((c) => ({ id: `final:${g.id}:${c.id}`, label: c.label, group: g.name, to: `/games/${gameSlug(g.id)}` }))) },
  { id: 'classic', title: 'Approve each Classic theme', why: 'Look at each part of the Classic look and approve it.', items: GAMES.flatMap((g) => CLASSIC_CHECKS.map((c) => ({ id: `classic:${g.id}:${c.id}`, label: c.label, group: g.name, to: c.id === 'cover' ? '/themes' : guidePath(g.id, true) }))) },
  { id: 'extra', title: '1 to 3 more themes per game', why: 'Different styles and mediums: paint, collage, clay, found things, digital. Never for one grade.', items: GAMES.flatMap((g) => [1, 2, 3].map((k) => ({ id: `extra:${g.id}:${k}`, label: `${g.name}: theme ${k}${k > 1 ? ' (optional)' : ''}`, to: `/owner/themes/${g.id}` }))) },
  { id: 'training', title: 'Student training', why: 'What students learn on day one.', items: [
    { id: 'training:join', label: 'Joining with a code and tapping their name', to: '/beta-kit' },
    { id: 'training:play', label: 'Answering, power-ups and turns', to: '/blog' },
    { id: 'training:report', label: 'The Report button and the feedback faces', to: '/beta-kit' },
    { id: 'training:supports', label: 'Read-aloud, calm mode and bigger text', to: '/help' },
    { id: 'training:video', label: 'A short class video or slides', to: '/owner?s=marketing' },
  ] },
  { id: 'help', title: 'Help pages up to date', why: 'New design, buttons and words on every page.', items: [
    { id: 'help:start', label: 'Getting started', to: '/help' },
    { id: 'help:activity', label: 'Create an Activity', to: '/help' },
    { id: 'help:sets', label: 'Question sets and import', to: '/help' },
    { id: 'help:classes', label: 'Classes and sign-in', to: '/help' },
    { id: 'help:themes', label: 'Theme Builder (physical and digital)', to: '/help' },
    { id: 'help:live', label: 'Live view, Lock and reports', to: '/help' },
    { id: 'help:games', label: 'Each game\'s How to Play', to: '/help' },
    { id: 'help:plans', label: 'Plans and billing', to: '/help' },
  ] },
];
export const FOCUS_KEY = 'owner-focus-done';
