import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ACCURACY_MIN } from '../data/gameCodes';
import { getSession, useSession } from '../student/session';

// Homework ends the way the teacher picked in Create an Activity (owner,
// 2026-12-05: "a drop-down ... finish the question set or a number of
// questions, reach an accuracy percentage, at a certain time, reach a game
// XP"). Answers are counted for this tab; when the goal is met the student
// goes to the homework done screen (never a "look at your teacher" screen,
// owner 2026-12-05: "there is absolutely no ability for them to look up and
// see the teacher").
const TALLY = 'gamify:homework-tally';
const DONE = 'gamify-homework-done';
export const HOMEWORK_DONE_PATH = '/homework-done';
// Games that report their XP to the shared play clock, so "reach a game XP"
// can end them.
export const XP_GAMES = ['bowling', 'match-three', 'googler', 'bubble-pop', 'question-tracker', 'cast-catch', 'pinball'];

export function homeworkTally(): { asked: number; right: number } {
  try { return JSON.parse(sessionStorage.getItem(TALLY) ?? '') as { asked: number; right: number }; } catch { return { asked: 0, right: 0 }; }
}
export function resetHomeworkTally() { try { sessionStorage.removeItem(TALLY); } catch { /* this tab only */ } }

// Whether this tally meets the teacher's goal.
export function homeworkMet(endBy: string, n: number, tally: { asked: number; right: number }): boolean {
  if (endBy === 'questions') return tally.right >= n;
  if (endBy === 'accuracy') return tally.asked >= ACCURACY_MIN && (tally.right / tally.asked) * 100 >= n;
  return false;
}

// Called by the shared question hook after every answer.
export function homeworkAnswered(right: boolean) {
  const hw = getSession()?.homework;
  if (!hw) return;
  const tally = homeworkTally();
  const next = { asked: tally.asked + 1, right: tally.right + (right ? 1 : 0) };
  try { sessionStorage.setItem(TALLY, JSON.stringify(next)); } catch { /* this tab only */ }
  if (homeworkMet(hw.endBy, hw.n, next)) window.dispatchEvent(new Event(DONE));
}
export function homeworkDone() { window.dispatchEvent(new Event(DONE)); }

// Mounted once in the app: moves a homework student to the done screen when
// the goal is met or the time runs out (a moment after, so the last motion lands).
export function HomeworkWatch() {
  const session = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const hw = session?.homework;
  const playing = pathname.startsWith('/games/') || pathname === '/choose';
  useEffect(() => {
    if (!hw) return;
    const go = () => { if (window.location.pathname !== HOMEWORK_DONE_PATH) navigate(HOMEWORK_DONE_PATH, { state: { fromGame: true } }); };
    const on = () => window.setTimeout(go, 1200);
    window.addEventListener(DONE, on);
    let timer = 0;
    if (hw.endBy === 'time' && session?.endAt && playing) timer = window.setTimeout(go, Math.max(0, session.endAt - Date.now()) + 2500);
    return () => { window.removeEventListener(DONE, on); window.clearTimeout(timer); };
  }, [hw, session?.endAt, playing, navigate]);
  return null;
}
