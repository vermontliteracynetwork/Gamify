import { useEffect } from 'react';
import type { PlayerSettings } from '../settings/settings';
import { volume } from '../settings/settings';
import { isSpeaking } from './feedback';

// Game music and named sound clips (teacher, 2026-11-01: Game Show plays a
// brass intro, then its music fades in; correct, wrong, brass fail and page
// turn sounds). Clips follow the Effects volume, music the Music volume, and
// Quiet room or calm mode (music at 0) keeps the music off.

const clips = new Map<string, HTMLAudioElement>();
// The right and wrong answer sounds (teacher's uploads, 2026-11-01), used by
// every game that asks questions.
// Up chime for right, boing for wrong or try again (teacher, 2026-11-05).
// Level up for right answers (teacher, 2026-11-23; replaces the up chime).
// The turn card's whoop when it is tapped (owner, 2026-12-05: "play this sound on click of the player turn icon thing"; cabled_mess "Whoop", CC0).
export const TURN_TAP_SOUND = '/sounds/ui/turn-whoop.mp3';

// Bowling's own sound effects, not its background (owner, 2026-12-05: "Add the
// ball rolling and the D6 file, which is the pins crushing").
export const BOWLING_SOUNDS = { roll: '/sounds/bowling/ball-roll.mp3', pins: '/sounds/bowling/pins-crash.mp3' };

export const ANSWER_SOUNDS = { right: '/sounds/answers/level-up.mp3', wrong: '/sounds/answers/boing.mp3' };

// Power-up sounds (teacher's uploads, 2026-11-01): a zap for magnets, wind
// for the tornado, an 8-bit chest opening for prize chests.
// Mystery Box: her level-win sound (owner, 2026-12-05: "play this sound when a mystery box is earned"). Shield: her fanfare ("play for shield"). Two Dice: her jingle ("play for two dice").
// Lightning: her comedy sting (jalastram, CC0; owner, 2026-12-05: "use for lightning", replacing the magic spell). Potion: her heal-restore ("use this for potion"). Freeze: her sad trombone (Benboncan, CC BY 4.0). Wheel: her achievement jingle ("use for wheel"), played when it lands. Double Star: her violin riff (owstu, CC0; "at the same volume as all others": every power-up sound is evened to about -18 LUFS). Bag O' Gems: her magic wand sparkle (qvantor, CC0; "this for bag o gems").
// Tornado: her "result-8" (DZeDeNZ, CC0; owner, 2026-12-05: "replace this for tornado", replacing the blowing sound that replaced the wind).
// One sound per power-up and one song per game (owner, 2026-12-05: "never allow me to upload the same sound effect to multiple power ups, or background songs to the same games"); music.test.ts fails on a repeat.
export const POWER_SOUNDS = { magnet: '/sounds/board/magnet.mp3', tornado: '/sounds/board/tornado-result.mp3', lightning: '/sounds/board/lightning-comedy.mp3', potion: '/sounds/board/potion-heal.mp3', freeze: '/sounds/board/freeze-trombone.mp3', spinner: '/sounds/board/wheel-jingle.mp3', double: '/sounds/board/double-violin.mp3', gems: '/sounds/board/gems-sparkle.mp3', chest: '/sounds/board/chest.mp3', mystery: '/sounds/board/mystery-win.mp3', shield: '/sounds/board/shield-fanfare.mp3', dice: '/sounds/board/two-dice-win.mp3' };

export function playClip(src: string, s: PlayerSettings, level = 0.8) {
  const v = volume(s, 'effects') * level * (isSpeaking() ? 0.35 : 1);
  if (v <= 0 || typeof Audio === 'undefined') return;
  let base = clips.get(src);
  if (!base) { base = new Audio(src); base.preload = 'auto'; clips.set(src, base); }
  const a = base.cloneNode(true) as HTMLAudioElement;
  a.volume = Math.min(1, v);
  // Engagement audit 2026-11-08: the right-answer chime climbs a step for
  // every answer in a row (a quiet reset on a miss), and every other clip
  // varies a touch so repeated hops and rolls never sound canned.
  let rate = 0.96 + Math.random() * 0.08;
  if (src === ANSWER_SOUNDS.right) { streak++; rate = 1 + Math.min(streak - 1, 7) * 0.06; }
  else if (src === ANSWER_SOUNDS.wrong) { streak = 0; rate = 1; }
  (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = false;
  a.playbackRate = rate;
  void a.play().catch(() => undefined);
  // Dip the music for as long as the clip plays (her clips are about 3 seconds).
  duckMusic(Number.isFinite(base.duration) && base.duration > 0 ? (base.duration * 1000) / rate : 1500);
}
let streak = 0;

let current: { el: HTMLAudioElement; src: string; timer: number } | null = null;
const fades = new WeakMap<HTMLAudioElement, number>();
function fadeTo(el: HTMLAudioElement, target: number, ms: number, done?: () => void) {
  const from = el.volume, t0 = performance.now();
  const me = (fades.get(el) ?? 0) + 1; fades.set(el, me); // the newest fade wins
  const step = () => {
    if (fades.get(el) !== me) return;
    const f = Math.min(1, (performance.now() - t0) / ms);
    el.volume = Math.max(0, Math.min(1, from + (target - from) * f));
    if (f < 1) requestAnimationFrame(step); else done?.();
  };
  requestAnimationFrame(step);
}

// The music dips under a sound effect, then comes back (owner, 2026-12-05: "when
// a sound effect happens from a power-up or otherwise, I need the background
// music to like fade lower slightly so you can hear the sound effect ... and
// then it can fade back up").
let duckTimer = 0, musicSettings: PlayerSettings | null = null;
export function duckMusic(ms = 900) {
  const c = current;
  if (!c || c.el.paused || !musicSettings) return;
  const full = volume(musicSettings, 'music');
  if (full <= 0) return;
  fadeTo(c.el, full * 0.35, 180);
  window.clearTimeout(duckTimer);
  duckTimer = window.setTimeout(() => { if (current === c && musicSettings) fadeTo(c.el, volume(musicSettings, 'music'), 700); }, Math.max(400, ms));
}

export function stopMusic(ms = 800) {
  const c = current;
  current = null;
  if (!c) return;
  window.clearTimeout(c.timer);
  fadeTo(c.el, 0, ms, () => { c.el.pause(); });
}

// Music that loops and fades in, after an optional intro clip.
export function startMusic(src: string, s: PlayerSettings, opts: { intro?: string; delay?: number } = {}) {
  stopMusic(300);
  if (opts.intro) playClip(opts.intro, s, 0.9);
  musicSettings = s;
  const target = volume(s, 'music');
  if (target <= 0 || typeof Audio === 'undefined') return;
  const el = new Audio(src);
  el.loop = true;
  el.volume = 0;
  const me = { el, src, timer: 0 };
  current = me;
  me.timer = window.setTimeout(() => {
    if (current !== me) return;
    void el.play().then(() => fadeTo(el, target, 2500)).catch(() => undefined);
  }, opts.delay ?? 0);
}

// Plays a game's music while `on`, and stops it when the game ends or leaves.
export function useGameMusic(on: boolean, src: string, s: PlayerSettings, intro?: string) {
  useEffect(() => {
    if (!on) return;
    startMusic(src, s, { intro, delay: intro ? 2200 : 0 });
    return () => stopMusic();
  }, [on, src]); // eslint-disable-line react-hooks/exhaustive-deps
  // The Music volume follows the settings while it plays.
  useEffect(() => { musicSettings = s; if (current) current.el.volume = volume(s, 'music'); }, [s.music, s.allSoundOff]); // eslint-disable-line react-hooks/exhaustive-deps
}

// Each game's background songs. A song belongs to one game only (owner,
// 2026-12-05); music.test.ts fails if two games share one.
export const GAME_SONGS = {
  // One song for both boards (owner, 2026-12-05: the Surprise cards music plays on Categories too).
  'game-show': { cards: '/sounds/game-show/music-cards.mp3' },
  // Owner, 2026-12-05: "Splash Song is for Bubble Pop. Funny Song is for Googler."
  googler: { funny: '/sounds/googler/music-funny.mp3' },
  'bubble-pop': { splash: '/sounds/bubble-pop/music-splash.mp3' },
  // Owner, 2026-12-05: "Happy is for board game, cheerful is for 4 in a row."
  'castle-quest': { happy: '/sounds/castle-quest/music-happy.mp3' },
  'four-in-a-row': { cheerful: '/sounds/four-in-a-row/music-cheerful.mp3' },
  // Owner, 2026-12-05: Tropical Cruise "for cast and catch".
  'cast-catch': { tropical: '/sounds/cast-catch/music-tropical.mp3' },
  // Owner, 2026-12-05: Funny music (orchestra) "add to bowling".
  bowling: { orchestra: '/sounds/bowling/music-funny-orchestra.mp3' },
  // Owner, 2026-12-05: HipHopPiano for "match thee" (an 11-second loop).
  'match-three': { piano: '/sounds/match-three/music-hiphop-piano.mp3' },
} as const;
