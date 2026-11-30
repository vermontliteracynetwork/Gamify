import { openLink, SCORE_GAMES, type LiveState } from '../live/protocol';

// Pretend students for testing a live game alone (owner, 2026-11-27: "simulate
// X number of students (all computer) for live games so i have the ability to
// test that on my own"). Each bot joins the code like a real student, keeps
// saying hello, and once the game starts answers on the pace set at the
// chosen accuracy. Developer menu only; nothing is saved.
// Owner, 2026-11-30: "ensure that my develper menu actually shows the progress
// of a live mode. let me set a setting for time and match the percentage
// accuracy i set to the view so i can see it": the pace (seconds between
// answers) and a play time are set in the menu; every bot keeps its right
// answers at the set accuracy (not a coin flip, so the host's views show that
// number); score games (Googler) also earn googly eyes for right answers, so
// the class goal and the columns move; the menu shows the live totals.
const NAMES = ['Ava', 'Ben', 'Cleo', 'Dev', 'Eli', 'Fern', 'Gus', 'Hana', 'Ira', 'Jade', 'Kai', 'Lux', 'Mo', 'Nia', 'Oli', 'Pip', 'Quin', 'Rae', 'Sol', 'Tia', 'Uma', 'Vic', 'Wren', 'Xan', 'Yara', 'Zed', 'Ari', 'Bo', 'Cy', 'Dot'];

export interface BotStats { phase: string; answered: number; right: number; score: number; scoreGame: boolean; playedMs: number; done: boolean }
export interface BotOptions { count: number; accuracy: number; every: number; minutes: number }
export interface BotRun { stop(): void }

export function startBots(code: string, { count, accuracy, every, minutes }: BotOptions, onStats?: (s: BotStats) => void): BotRun {
  const link = openLink(code.trim().toUpperCase());
  const bots = Array.from({ length: count }, (_, i) => ({ pid: `bot-${Date.now().toString(36)}-${i}`, name: `${NAMES[i % NAMES.length]} (bot)`, answered: 0, right: 0, score: 0, round: -1, nextAt: 0 }));
  let state: LiveState | null = null;
  let playedMs = 0;
  let last = Date.now();
  let done = false;
  const report = () => onStats?.({
    phase: state?.phase ?? '', answered: bots.reduce((n, b) => n + b.answered, 0), right: bots.reduce((n, b) => n + b.right, 0),
    score: bots.reduce((n, b) => n + b.score, 0), scoreGame: !!state && SCORE_GAMES.includes(state.gameId), playedMs, done,
  });
  const off = link.listen((m) => { if (m.t === 'state') { state = m.state; report(); } });
  bots.forEach((b, i) => window.setTimeout(() => { link.send({ t: 'join', pid: b.pid, name: b.name }); link.send({ t: 'hello', pid: b.pid }); }, i * 120));
  const beat = window.setInterval(() => bots.forEach((b) => link.send({ t: 'hello', pid: b.pid })), 4000);
  const play = window.setInterval(() => {
    const now = Date.now();
    const s = state as LiveState | null;
    const dt = now - last;
    last = now;
    if (!s || s.phase !== 'play' || done) return;
    playedMs += dt;
    if (minutes > 0 && playedMs >= minutes * 60000) { done = true; report(); return; }
    const scoreGame = SCORE_GAMES.includes(s.gameId);
    for (const b of bots) {
      if (b.round !== s.round) { b.round = s.round; b.answered = 0; b.right = 0; b.score = 0; b.nextAt = now + Math.random() * every * 1000; }
      if (now < b.nextAt) continue;
      // Not everyone answers at once: each bot waits about the set pace.
      b.nextAt = now + every * 1000 * (0.7 + Math.random() * 0.6);
      // Right answers held at the set accuracy for every bot.
      const right = b.right + 1 <= accuracy * (b.answered + 1) + 1e-9;
      b.answered += 1;
      if (right) { b.right += 1; if (scoreGame) b.score += 1 + Math.floor(Math.random() * 3); }
      link.send({ t: 'progress', pid: b.pid, round: s.round, answered: b.answered, right: b.right, askedAt: null, last: { q: `bot-q-${b.answered}`, pick: right ? 'A' : 'B', right }, ...(scoreGame ? { score: b.score } : {}) });
    }
    report();
  }, 250);
  return {
    stop() {
      window.clearInterval(beat); window.clearInterval(play); off();
      bots.forEach((b) => link.send({ t: 'leave', pid: b.pid }));
      window.setTimeout(() => link.close(), 300);
    },
  };
}
