import { volume, type PlayerSettings } from '../settings/settings';
import { duckMusic } from './music';
import type { SoundPack } from '../theme/types';

// Sound effects (recorded for Classic, generated in code for theme packs),
// haptics and the read-aloud voice. Every call respects the player's settings.

export type Effect = 'right' | 'miss' | 'tap' | 'win' | 'whoosh' | 'blip' | 'open' | 'close' | 'cancel' | 'swipe';
const TONES: Record<Effect, { freqs: number[]; type: OscillatorType; step: number; length: number }> = {
  right: { freqs: [660, 880, 1175], type: 'sine', step: 0.08, length: 0.18 },
  miss: { freqs: [330, 262], type: 'triangle', step: 0.12, length: 0.2 }, // soft, never harsh
  tap: { freqs: [520], type: 'sine', step: 0, length: 0.06 },
  win: { freqs: [523, 659, 784, 1047], type: 'sine', step: 0.11, length: 0.28 },
  whoosh: { freqs: [400, 300], type: 'sine', step: 0.05, length: 0.12 },
  blip: { freqs: [300, 240], type: 'sine', step: 0.06, length: 0.1 },
  open: { freqs: [440, 660], type: 'sine', step: 0.05, length: 0.1 },
  close: { freqs: [660, 440], type: 'sine', step: 0.05, length: 0.1 },
  cancel: { freqs: [392, 330], type: 'sine', step: 0.06, length: 0.1 },
  swipe: { freqs: [500, 620], type: 'sine', step: 0.03, length: 0.08 },
};

// The universal UI pack (teacher, 2026-11-23): JDSherbert's Ultimate UI SFX
// Pack (commercial use with credit; files used exactly as supplied, never
// edited, so loudness is set here). Other effects use public/sounds/<name>.mp3.
const FILES: Partial<Record<Effect, { path: string; gain: number }>> = {
  tap: { path: 'ui/select', gain: 1 },
  blip: { path: 'ui/error', gain: 0.6 },
  open: { path: 'ui/open', gain: 0.8 },
  close: { path: 'ui/close', gain: 0.8 },
  cancel: { path: 'ui/cancel', gain: 1 },
  swipe: { path: 'ui/swipe', gain: 0.6 },
};

// A theme's sound pack reshapes the same effects (set by the themed page).
const PACKS: Record<SoundPack, { type?: OscillatorType; freq: number; length: number; gain: number; slide?: number }> = {
  classic: { freq: 1, length: 1, gain: 1 },
  soft: { type: 'triangle', freq: 0.8, length: 1.3, gain: 0.6 },
  chimes: { type: 'sine', freq: 2, length: 2.4, gain: 0.6 },
  bloops: { type: 'sine', freq: 0.9, length: 1.1, gain: 1, slide: 0.55 },
  zaps: { type: 'triangle', freq: 1.1, length: 0.9, gain: 0.8, slide: 1.8 },
};
let pack: SoundPack = 'classic';
export function setSoundPack(next: SoundPack | undefined) { pack = next ?? 'classic'; }

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === 'suspended') {
    // The device may block sound until a tap (autoplay rules, managed
    // school devices): if it stays suspended, show the tap-for-sound hint.
    const c = ctx;
    void c.resume().then(() => setSoundBlocked(c.state !== 'running'), () => setSoundBlocked(true));
    window.setTimeout(() => { if (c.state !== 'running') setSoundBlocked(true); }, 600);
  }
  return ctx;
}

// Sound blocked (queue 179): a tiny store the SoundHint reads.
let blocked = false;
const blockedListeners = new Set<(b: boolean) => void>();
function setSoundBlocked(b: boolean) { if (b === blocked) return; blocked = b; blockedListeners.forEach((f) => f(b)); }
export const soundBlocked = () => blocked;
export function onSoundBlocked(f: (b: boolean) => void) { blockedListeners.add(f); return () => { blockedListeners.delete(f); }; }
export async function unblockSound() {
  if (!ctx) return;
  try { await ctx.resume(); } catch { /* still blocked */ }
  setSoundBlocked(ctx.state !== 'running');
}

// The Classic pack plays recorded sounds (teacher, 2026-10-31): Casual
// SoundFX by Tim Beek (CC BY 4.0) and Kenney Interface Sounds (CC0), trimmed
// short and quiet in public/sounds. Until a file has loaded (or if it can't),
// the made-in-code tone plays instead.
const buffers = new Map<Effect, AudioBuffer | 'loading' | 'failed'>();
function sample(ac: AudioContext, name: Effect): AudioBuffer | null {
  const b = buffers.get(name);
  if (b && b !== 'loading' && b !== 'failed') return b;
  if (!b) {
    buffers.set(name, 'loading');
    void fetch(`/sounds/${FILES[name]?.path ?? name}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((a) => ac.decodeAudioData(a))
      .then((buf) => { buffers.set(name, buf); }).catch(() => { buffers.set(name, 'failed'); });
  }
  return null;
}
export function preloadSounds() { const ac = audio(); if (ac) (Object.keys(TONES) as Effect[]).forEach((n) => sample(ac, n)); }

// `rate` raises the pitch (1 = as recorded), so a chain of hits climbs
// (engagement audit, 2026-11-08).
// The UI click plays for every tap on the site (teacher, 2026-11-23), so a
// game's own tap right after it is skipped instead of doubling up.
let lastTap = 0;
export function playEffect(name: Effect, s: PlayerSettings, with_: SoundPack = pack, rate = 1): void {
  if (name === 'tap' || name === 'cancel' || name === 'swipe') { const now = Date.now(); if (now - lastTap < 90) return; lastTap = now; }
  const p = PACKS[with_];
  // Effects dip while the read-aloud talks, so the words come through.
  // The main UI click is much quieter than every other sound (owner,
  // 2026-11-30: "decrease the volume of the main ui click dramatically").
  const quiet = name === 'tap' ? 0.2 : 1;
  const gain = volume(s, 'effects') * 0.25 * p.gain * quiet * (isSpeaking() ? 0.3 : 1);
  if (gain <= 0) return;
  if (name !== 'tap' && name !== 'swipe') duckMusic(700);
  const ac = audio();
  if (!ac) return;
  if (with_ === 'classic') {
    const buf = sample(ac, name);
    if (buf) {
      const src = ac.createBufferSource();
      const g = ac.createGain();
      g.gain.value = Math.min(1, gain * 3.2 * (FILES[name]?.gain ?? 1));
      src.buffer = buf;
      src.playbackRate.value = rate;
      src.connect(g).connect(ac.destination);
      src.start();
      return;
    }
  }
  const tone = TONES[name];
  tone.freqs.forEach((freq, i) => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = p.type ?? tone.type;
    const start = ac.currentTime + i * tone.step;
    const length = tone.length * p.length;
    osc.frequency.setValueAtTime(freq * p.freq * rate, start);
    if (p.slide) osc.frequency.exponentialRampToValueAtTime(freq * p.freq * p.slide, start + length);
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(g).connect(ac.destination);
    osc.start(start);
    osc.stop(start + length + 0.02);
  });
}

// iPads can't vibrate; Android can. Never the only signal.
// A musical note for a peg bounce (teacher, 2026-11-13): each bounce in a
// shot plays the next note up a pentatonic scale, like a tune.
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
export function playNote(step: number, s: PlayerSettings): void {
  const gain = volume(s, 'effects') * 0.22 * (isSpeaking() ? 0.3 : 1);
  const ac = gain > 0 ? audio() : null;
  if (!ac) return;
  const f = SCALE[Math.max(0, step) % SCALE.length];
  [1, 2].forEach((h, k) => {
    const osc = ac.createOscillator(); const g = ac.createGain();
    osc.type = k ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f * h, ac.currentTime);
    g.gain.setValueAtTime(gain / (k ? 3 : 1), ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.45);
    osc.connect(g).connect(ac.destination); osc.start(); osc.stop(ac.currentTime + 0.5);
  });
}
// A bubbly pop (a star collected).
export function playPop(s: PlayerSettings): void {
  const gain = volume(s, 'effects') * 0.35 * (isSpeaking() ? 0.3 : 1);
  const ac = gain > 0 ? audio() : null;
  if (!ac) return;
  const osc = ac.createOscillator(); const g = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1500, ac.currentTime + 0.07);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.14);
  osc.connect(g).connect(ac.destination); osc.start(); osc.stop(ac.currentTime + 0.16);
}

export const canVibrate = (): boolean => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

export function buzz(pattern: number | number[], s: PlayerSettings): void {
  if (s.haptics && canVibrate()) navigator.vibrate(pattern);
}

// Device voice for now; a human neural voice comes later behind a cost switch.
const NOVELTY = /bells|boing|bubbles|cellos|zarvox|whisper|trinoids|bahh|albert|jester|organ|superstar|wobble|bad news|good news/i;
function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en') && !NOVELTY.test(v.name));
  return voices.find((v) => /premium|enhanced|natural|neural/i.test(v.name)) ?? voices.find((v) => v.lang === 'en-US') ?? voices[0];
}

// The natural voice (api/tts.ts) when the site has one; the device's own
// voice when it doesn't, when offline, or if the audio fails.
let natural: 'unknown' | 'on' | 'off' = typeof window !== 'undefined' && /^(localhost|127\.)/.test(window.location.hostname) ? 'off' : 'unknown';
let playing: HTMLAudioElement | null = null;

export function speak(text: string, s: PlayerSettings): void {
  stopSpeaking();
  const v = volume(s, 'voice');
  if (v <= 0 || !text.trim()) return;
  if (natural !== 'off' && typeof Audio !== 'undefined') {
    const a = new Audio(`/api/tts?t=${encodeURIComponent(text.trim().slice(0, 400))}`);
    a.volume = v;
    a.playbackRate = s.voiceRate === 'slow' ? 0.85 : s.voiceRate === 'fast' ? 1.15 : 1;
    playing = a;
    a.play().then(() => { natural = 'on'; }, (e: unknown) => {
      if (playing !== a) return;
      playing = null;
      // A blocked autoplay is not a missing voice; anything else is.
      if (natural === 'unknown' && !(e instanceof DOMException && e.name === 'NotAllowedError')) natural = 'off';
      deviceSpeak(text, s, v);
    });
    a.onerror = () => { if (playing === a) { playing = null; natural = 'off'; deviceSpeak(text, s, v); } };
    return;
  }
  deviceSpeak(text, s, v);
}

function deviceSpeak(text: string, s: PlayerSettings, v: number): void {
  if (typeof speechSynthesis === 'undefined') return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = pickVoice() ?? null;
  u.volume = v;
  u.rate = s.voiceRate === 'slow' ? 0.8 : s.voiceRate === 'fast' ? 1.15 : 0.95;
  speechSynthesis.speak(u);
}

// A question read aloud (teacher's own recording first, when the set has
// one: market gaps, 2026-11-01), then its answers in the reading voice.
export function speakQuestion(q: { prompt: string; choices: string[]; audioUrl?: string }, s: PlayerSettings): void {
  const answers = q.choices.map((c, i) => `${'ABCD'[i]}: ${c}`).join('. ');
  if (!q.audioUrl || typeof Audio === 'undefined') { speak(`${q.prompt}. ${answers}`, s); return; }
  stopSpeaking();
  const v = volume(s, 'voice');
  if (v <= 0) return;
  const a = new Audio(q.audioUrl);
  a.volume = v;
  playing = a;
  a.onended = () => { if (playing === a) { playing = null; speak(answers, s); } };
  a.play().catch(() => { if (playing === a) { playing = null; speak(`${q.prompt}. ${answers}`, s); } });
}

export function isSpeaking(): boolean {
  return (!!playing && !playing.paused && !playing.ended) || (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking);
}

export function stopSpeaking(): void {
  if (playing) { playing.pause(); playing = null; }
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
