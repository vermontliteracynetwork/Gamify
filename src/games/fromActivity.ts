// Opened from Create an Activity (owner, 2026-12-04: "if a teacher is going
// through all of those steps to create an activity and then still have to see
// [the start screen] to have all of those settings presented again and more
// settings, it's redundant"): ?from=activity skips the start screen, the theme
// screen and every setup page, once per visit; the game opens straight to play.
export function fromActivity(search = window.location.search): boolean {
  return new URLSearchParams(search).get('from') === 'activity';
}
// Remembered per visit; a second call in the same moment (React's dev double
// call) still counts as the first, so Back from play can show the start screen.
const started = new Map<string, number>();
export function activityStartOnce(): boolean {
  const key = window.location.pathname + window.location.search;
  if (!fromActivity()) return false;
  const at = started.get(key);
  if (at !== undefined) return Date.now() - at < 1500;
  started.set(key, Date.now());
  return true;
}
