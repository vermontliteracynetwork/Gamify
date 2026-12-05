// Player settings (product plan 4A). They follow the student across every
// game. Teachers can set defaults and lock items (locks applied in Stage 4).

export type Level = 0 | 1 | 2 | 3 | 4 | 5; // 0 = off
export type Motion = 'full' | 'gentle' | 'still';
export type Celebrations = 'big' | 'small' | 'off';
export type Backgrounds = 'moving' | 'still' | 'plain';
// GIFs play, or show as still pictures (teacher, 2026-11-23: a sensory setting; Calm turns them still).
export type Gifs = 'moving' | 'still';
export type TextSize = 'normal' | 'large' | 'larger';
export type Timers = 'off' | 'relaxed' | 'normal';
export type Speed = 'slow' | 'normal' | 'fast';

export interface PlayerSettings {
  allSoundOff: boolean;
  effects: Level; // 0 Off, 1 Low, 2 Medium, 3 High
  music: Level; // 0 Off, 1 Low, 2 Medium, 3 High
  soundScale?: number; // 3 once effects and music use the Low/Medium/High scale
  voice: Level;
  voiceRate: Speed;
  haptics: boolean;
  calm: boolean;
  motion: Motion;
  celebrations: Celebrations;
  backgrounds: Backgrounds;
  gifs?: Gifs;
  screenShake: boolean;
  dim: boolean;
  textSize: TextSize;
  readingComfort: boolean;
  highContrast: boolean;
  colorSafe: boolean;
  timers: Timers;
  gameSpeed: Speed;
  // Question screen accommodations (teacher sets them per student; the
  // teacher side and locks arrive with classrooms in Stage 4).
  readFirstSeconds: number; // retired 2026-12-04: no countdown before questions in any game; always 0
  shuffleAnswers: boolean;
  triesPerQuestion: 1 | 2 | 3 | 4;
  tools: { listen: boolean; calculator: boolean; scratchpad: boolean; highlighter: boolean; timesTable: boolean };
  tapOnly: boolean;
  // Little readers (market research, 2026-10-31): every question and its answers are read aloud on their own.
  autoRead: boolean;
  leftHanded: boolean;
  // Number the spots (owner, 2026-11-30): in Share games, every choice gets a
  // number (Bowling's aim zones, Game Show's cards) so a student on a video
  // call can say "zone 3" or "card 5" and the teacher makes the move.
  callouts?: boolean;
  language: 'en';
}

export const DEFAULT_SETTINGS: PlayerSettings = {
  allSoundOff: false,
  // Sound effects and Music go Off, Low, Medium, High and start on Medium
  // (owner, 2026-12-05: "Sound effects should also be out of 3 - So it would
  // be like low, medium, high. All should start on medium").
  effects: 2,
  music: 2,
  voice: 4,
  voiceRate: 'normal',
  haptics: true,
  calm: false,
  motion: 'full',
  celebrations: 'big',
  backgrounds: 'moving',
  gifs: 'moving',
  screenShake: false,
  dim: false,
  textSize: 'normal',
  readingComfort: false,
  highContrast: false,
  colorSafe: false,
  timers: 'relaxed',
  gameSpeed: 'normal',
  readFirstSeconds: 0,
  shuffleAnswers: true,
  triesPerQuestion: 1,
  tools: { listen: true, calculator: true, scratchpad: true, highlighter: true, timesTable: false },
  tapOnly: false,
  autoRead: false,
  leftHanded: false,
  language: 'en',
};

// One tap Calm mode: everything soothing at once, still adjustable after.
export function applyCalm(s: PlayerSettings, on: boolean): PlayerSettings {
  return on
    ? { ...s, calm: true, motion: 'still', celebrations: 'small', backgrounds: 'plain', gifs: 'still', screenShake: false, music: 0, effects: Math.min(s.effects, 2) as Level, timers: 'off' }
    : { ...s, calm: false, motion: 'full', celebrations: 'big', backgrounds: 'moving', gifs: 'moving' };
}

export type PresetId = 'calm' | 'quiet' | 'little-reader' | 'low-vision' | 'hearing' | 'quick-start';

export const PRESETS: Record<PresetId, (s: PlayerSettings) => PlayerSettings> = {
  calm: (s) => applyCalm(s, true),
  // Quiet room (market research, 2026-10-31): soft effects, no music and small
  // celebrations, so the class hears the teacher and the read-aloud.
  // Little reader (K-1): big text, every question read aloud, no read-first wait, no timers.
  'little-reader': (s) => ({ ...s, autoRead: false, textSize: 'larger', readingComfort: true, voice: Math.max(s.voice, 4) as Level, allSoundOff: false, readFirstSeconds: 0, timers: 'off' }),
  quiet: (s) => ({ ...s, allSoundOff: false, effects: 1, music: 0, celebrations: 'small', voice: Math.max(s.voice, 4) as Level }),
  'low-vision': (s) => ({ ...s, textSize: 'larger', highContrast: true, readingComfort: true, voice: 5, colorSafe: true }),
  hearing: (s) => ({ ...s, allSoundOff: true, haptics: true }),
  'quick-start': () => ({ ...DEFAULT_SETTINGS }),
};

// Starting settings for a new player: respects the iPad's own Reduce Motion.
export function initialSettings(prefersReducedMotion: boolean): PlayerSettings {
  // A device set to reduce motion starts in Gentle, not Still: movement is
  // core to every game (teacher, 2026-11-06). Still stays one tap away.
  return prefersReducedMotion ? { ...DEFAULT_SETTINGS, motion: 'gentle' } : { ...DEFAULT_SETTINGS };
}

// Loudness 0..1 for a sound channel, after the all-off switch.
// One loudness for every game (owner, 2026-12-05): Music on High is as loud as
// Game Show's song used to be at 1 of 5 ("the very loudest the background music
// ever gets"), and every song and clip file is evened to one loudness (songs
// about -12 LUFS, clips about -18 LUFS), so a level means the same everywhere.
const MUSIC_GAIN = [0, 0.07, 0.135, 0.2];
const EFFECTS_GAIN = [0, 0.3, 0.45, 0.6];
export const SOUND_LEVELS = 3;
export function volume(s: PlayerSettings, channel: 'effects' | 'music' | 'voice'): number {
  if (s.allSoundOff) return 0;
  if (channel === 'voice') return s.voice / 5;
  const lv = Math.max(0, Math.min(SOUND_LEVELS, s[channel]));
  return (channel === 'music' ? MUSIC_GAIN : EFFECTS_GAIN)[lv];
}

// Settings saved before new fields existed still load with defaults.
export function withDefaults(saved: Partial<PlayerSettings> | undefined): PlayerSettings {
  const s: PlayerSettings = { ...DEFAULT_SETTINGS, ...(saved ?? {}), tools: { ...DEFAULT_SETTINGS.tools, ...(saved?.tools ?? {}) } };
  // Saved on the old 0-5 scale: Off stays Off, anything else starts on Medium.
  if (saved && saved.soundScale !== SOUND_LEVELS) {
    if (saved.effects !== undefined) s.effects = (saved.effects === 0 ? 0 : 2) as Level;
    if (saved.music !== undefined) s.music = (saved.music === 0 ? 0 : 2) as Level;
  }
  s.soundScale = SOUND_LEVELS;
  return s;
}
