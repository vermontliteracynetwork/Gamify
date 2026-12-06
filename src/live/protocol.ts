import { openChannel } from './channel';
import type { QuestionSet } from '../data/types';

// Class Live (development plan Stage 6): one host screen, every student on
// their own device. Messages travel over a LiveLink: across tabs on one
// device today (BroadcastChannel), across devices once the cloud connects
// (Stage 5), with the same messages. Nothing here is shown on a projector
// except names and scores.

export type PlayerStatus = 'pending' | 'in' | 'removed';
// `score`: a game's own count when it ranks by something other than right
// answers (Googler: googly eyes collected, teacher 2026-11-26).
export interface LivePlayer { pid: string; name: string; status: PlayerStatus; answered: number; right: number; askedAt: number | null; lastSeen: number; score?: number }
export type LivePhase = 'lobby' | 'play' | 'paused' | 'ended';
export interface LiveState {
  code: string; gameId: string; setId: string; phase: LivePhase;
  // The look the teacher picked (owner, 2026-11-30).
  themeId?: string;
  players: LivePlayer[]; locks: Record<string, string>; roomLocked: boolean; at: number;
  // A new round (Play again) starts every student's count from zero.
  round: number;
  // How the class plays (teacher, 2026-10-26): against each other on a
  // leaderboard, or together toward a class goal of right answers.
  mode?: 'compete' | 'together';
  // The teacher closed the game page (teacher, 2026-11-06): students are told and sent back to Join.
  closedByTeacher?: boolean;
  goal?: number;
  // Groups, each playing its own game (Plus, Homeschool and Pro), and each
  // student's group. Every student plays the class's one question set: no
  // sets assigned per student, ever (owner, 2026-12-05).
  groups?: { gameId: string }[];
  assign?: Record<string, { group?: number }>;
  // Compete ends when someone reaches `right`, or `minutes` after the start
  // (teacher, 2026-10-26); neither means the teacher ends it.
  endAt?: { right?: number; minutes?: number };
  startedAt?: number;
  // Territory (teacher, 2026-11-24): each student's side in Compete, the
  // teacher's options (pace, rule), and how the room on the class screen stands.
  teams?: Record<string, 'defender' | 'invader'>;
  options?: Record<string, string>;
  room?: { defenders: number; invaders: number; caught: number; scared: number };
}

// Each student's star color in the class sky (Question Tracker), by the
// order they came in. Never the only cue: names show beside the colors.
export const STAR_COLORS = ['#ffd166', '#ff8fab', '#7dd3fc', '#86efac', '#c4b5fd', '#fdba74', '#f9a8d4', '#5eead4', '#fde047', '#a5b4fc', '#fca5a5', '#bef264'];
export function starColor(players: LivePlayer[], pid: string): string {
  const i = players.filter((p) => p.status === 'in').findIndex((p) => p.pid === pid);
  return STAR_COLORS[Math.max(0, i) % STAR_COLORS.length];
}

// Where one student goes when the game starts: their group's game with the
// class's question set. In a two-player game the group plays in pairs (seat 0 hosts); an
// odd one out plays the computer.
export function routeFor(s: LiveState, pid: string): { gameId: string; setId: string; pair?: { code: string; seat: 0 | 1 } } {
  const a = s.assign?.[pid] ?? {};
  const g = Math.min(a.group ?? 0, (s.groups?.length ?? 1) - 1);
  const gameId = s.groups?.[g]?.gameId ?? s.gameId;
  const setId = s.setId;
  if (gameId !== 'four-in-a-row') return { gameId, setId };
  const members = s.players.filter((p) => p.status === 'in' && Math.min(s.assign?.[p.pid]?.group ?? 0, (s.groups?.length ?? 1) - 1) === g).map((p) => p.pid);
  const i = members.indexOf(pid);
  const pairIdx = Math.floor(i / 2);
  if (i < 0 || (i % 2 === 0 && i === members.length - 1)) return { gameId, setId };
  return { gameId, setId, pair: { code: `${s.code}-${s.round}-${g}-${pairIdx}`, seat: (i % 2) as 0 | 1 } };
}

export type ToHost =
  | { t: 'hello'; pid: string }
  | { t: 'join'; pid: string; name: string }
  | { t: 'leave'; pid: string }
  // `q` is the question on the student's screen now; `last` is the question
  // just answered and the answer tapped first (the teacher's whole class on
  // one question, 2026-11-24). Both stay on the teacher's device: they are
  // never put in the state every student receives.
  | { t: 'progress'; pid: string; round: number; answered: number; right: number; askedAt: number | null; q?: string; last?: { q: string; pick: string; right: boolean }; score?: number };
// Question sets go out once (not in every state update): each student's own.
export type ToPlayers = { t: 'state'; state: LiveState } | { t: 'closed'; pid: string } | { t: 'sets'; sets: QuestionSet[] };
export type LiveMsg = ToHost | ToPlayers;

export interface LiveLink { send(msg: LiveMsg): void; listen(fn: (msg: LiveMsg) => void): () => void; close(): void }

// One channel per room code: same-device tabs, and other devices once cloud
// accounts are on (src/live/channel.ts).
export function openLink(code: string): LiveLink {
  return openChannel<LiveMsg>(`live-${code}`);
}

// Games that rank the class by their own count instead of right answers.
export const SCORE_GAMES = ['googler'];
export const pointsOf = (p: LivePlayer, byScore: boolean) => (byScore ? p.score ?? 0 : p.right);
// The leaderboard: most right answers (or the game's own count) first, then fewest answered (accuracy).
export const ranked = (players: LivePlayer[], byScore = false) => players.filter((p) => p.status === 'in').sort((a, b) => pointsOf(b, byScore) - pointsOf(a, byScore) || a.answered - b.answered || a.name.localeCompare(b.name));

// Fold one student message into the host's state (pure, so it is tested).
export function reduceHost(s: LiveState, m: ToHost, approveNames: boolean, now = Date.now()): LiveState {
  const find = (pid: string) => s.players.find((p) => p.pid === pid);
  switch (m.t) {
    case 'join': {
      const name = m.name.trim().slice(0, 24);
      if (find(m.pid)) return { ...s, players: s.players.map((p) => (p.pid === m.pid && p.status !== 'removed' ? { ...p, lastSeen: now } : p)), at: now };
      if (s.roomLocked || !name) return s;
      return { ...s, players: [...s.players, { pid: m.pid, name, status: approveNames ? 'pending' : 'in', answered: 0, right: 0, askedAt: null, lastSeen: now }], at: now };
    }
    case 'leave': return { ...s, players: s.players.filter((p) => p.pid !== m.pid || p.status === 'removed'), at: now };
    case 'progress': if (m.round !== s.round) return s; return { ...s, players: s.players.map((p) => (p.pid === m.pid ? { ...p, answered: m.answered, right: m.right, askedAt: m.askedAt, lastSeen: now, ...(m.score !== undefined ? { score: m.score } : {}) } : p)), at: now };
    default: return s;
  }
}

// The teacher's private answer log (Live class view): every student's
// answers this round, in order, and the question each one is on now. Kept on
// the teacher's device only, never sent to students or the big screen.
export interface AnswerLog { round: number; picks: Record<string, { q: string; pick: string; right: boolean; at: number }[]>; on: Record<string, string> }
export const emptyLog = (round: number): AnswerLog => ({ round, picks: {}, on: {} });
export function foldAnswer(log: AnswerLog, m: ToHost, now = Date.now()): AnswerLog {
  if (m.t !== 'progress') return log;
  if (m.round !== log.round) return m.round > log.round ? foldAnswer(emptyLog(m.round), m, now) : log;
  const on = { ...log.on };
  if (m.q) on[m.pid] = m.q; else if (m.last) delete on[m.pid];
  const picks = m.last ? { ...log.picks, [m.pid]: [...(log.picks[m.pid] ?? []), { ...m.last, at: now }] } : log.picks;
  return { ...log, picks, on };
}
// Who picked what on one question: each student's first answer to it.
export function firstPicks(log: AnswerLog, q: string): Record<string, { pick: string; right: boolean }> {
  const out: Record<string, { pick: string; right: boolean }> = {};
  for (const [pid, list] of Object.entries(log.picks)) { const a = list.find((x) => x.q === q); if (a) out[pid] = { pick: a.pick, right: a.right }; }
  return out;
}
