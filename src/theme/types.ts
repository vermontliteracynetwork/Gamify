// Themes are designed per game (teacher rule, 2026-10-24): each game declares
// the pieces a theme can design, and every theme belongs to one game.

export interface ThemeColors {
  background: string;
  // Text that sits straight on the background (titles, banners).
  backgroundText: string;
  surface: string;
  text: string;
  accent: string;
  accentText: string;
  success: string;
  miss: string;
}

// Title fonts a theme can pick. Grow Year and Inclusive Sans ship with
// Gamify (licenses in docs/asset-ledger.md); the others are fonts already on
// the device, so nothing is downloaded or licensed. Question and answer text
// always stays in Inclusive Sans.
export const THEME_FONTS = {
  'Grow Year': "'Grow Year', 'Segoe UI', system-ui, sans-serif",
  'Inclusive Sans': "'Inclusive Sans', 'Segoe UI', system-ui, sans-serif",
  Rounded: "ui-rounded, 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif",
  Storybook: "Georgia, 'Times New Roman', serif",
  Typewriter: "ui-monospace, 'Courier New', monospace",
} as const;
export type FontName = keyof typeof THEME_FONTS;
export const APPROVED_FONTS = Object.keys(THEME_FONTS) as FontName[];

// Sound packs a theme can pick; every sound is made in code (no files).
export const SOUND_PACKS = ['classic', 'soft', 'chimes', 'bloops', 'zaps'] as const;
export type SoundPack = (typeof SOUND_PACKS)[number];

export type Backdrop =
  | { kind: 'color' }
  | { kind: 'pattern'; pattern: 'dots' | 'stripes' | 'waves' | 'checks' }
  | { kind: 'image'; src: string; alt: string; tile?: boolean }
  // One of the Brand Kit's universal patterns (src/brand/PatternProposal
  // PATTERNS, by id), drawn in code; Calm mode wears its Calm version.
  | { kind: 'kit'; pattern: string };

export type Celebration = 'confetti' | 'stars' | 'bubbles' | 'gentle';

// A designable piece a game declares, e.g. Pinball's "ball" at 128x128.
// Sizes drive the printable theme template and the Theme Builder cards.
export interface ThemePieceSpec {
  id: string;
  label: string;
  width: number;
  height: number;
  // Shown on the template so students know what they're drawing.
  hint: string;
  // The Classic color a theme can change (pieces without one are art only).
  color?: string;
  // A color piece (owner, 2026-12-05): a part that changes size with the board
  // or the players (scoreboard back, game board back). The Theme Builder offers
  // only a color for it: no upload, no paintbrush, no template page.
  colorOnly?: boolean;
  // Backgrounds only (teacher, 2026-12-04): the parts the game board and
  // its panels sit on top of, measured in the real game on laptop and iPad
  // screens, in fractions (0 to 1) of the piece. Every template fills them
  // solid black so nobody's drawing hides under the board.
  covered?: PieceZone[];
  // Retired (owner, 2026-12-04: "cover only where the game is with a black
  // area. otherwise, no checkers or anything"): no piece sets it and nothing
  // draws it. Kept only so a scan of a sheet printed before then can still
  // have its old gray checks cleaned out (scan.ts clearCutChecks).
  safe?: PieceZone;
  // A setting the teacher marks on the piece's picture after it is uploaded
  // (owner, 2026-12-05: Territory's entrance, drawn as a line across the gap
  // in the paintbrush editor's Setting tool). Required ones block saving.
  setting?: PieceSettingSpec;
}
// What a piece asks the teacher to mark on its picture. Only 'line' so far.
export interface PieceSettingSpec { id: string; kind: 'line'; label: string; hint: string; required?: boolean }
// A marked setting, in fractions (0 to 1) of the piece's picture.
export interface PieceSetting { id: string; kind: 'line'; points: [number, number][] }
// `card`: the question card's place on the question background (owner, 2026-12-05).
export interface PieceZone { x: number; y: number; w: number; h: number; round?: boolean; card?: boolean }

// Power-ups (teacher, 2026-10-26; owner, 2026-12-05): each game declares the
// abilities its code can do and one Classic power-up for each. A theme only
// renames and retextures those default power-ups (owner, 2026-12-05: "REMOVE
// CUSTOM POWER UP FROM ALL GAMES. the only custom will be the
// retexture/retheme of the designs for the power ups we have set as default
// for the game ... the user should NOT be able to change the action of the
// power up. they should only be able to rename and retexture"). What each one
// does, how much and how it moves always come from Classic (themeItems).
export interface AbilitySpec {
  id: string;
  label: string;
  hint: string;
  // The ability's number (points, seconds), always the game's default.
  amount?: { label: string; min: number; max: number; step: number; default: number };
}
export const ITEM_MOTIONS = ['wiggle', 'bob', 'sparkle', 'spin', 'none'] as const;
export type ItemMotion = (typeof ITEM_MOTIONS)[number];
// Old saved themes may still carry a "how often"; it is ignored now (owner,
// 2026-11-27: every power-up comes up evenly).
export type ItemOften = 1 | 2 | 3;
export interface ItemSlotsSpec {
  width: number;
  height: number;
  abilities: AbilitySpec[];
  // The game's default power-ups, one per ability: Classic mode, the example
  // pack, the Theme Builder's power-up pieces and the template pages.
  classic: ThemeItem[];
}
export interface ThemeItem {
  id: string;
  name: string;
  ability: string;
  amount?: number;
  motion: ItemMotion;
  often?: ItemOften;
  image?: string;
  // See-through background on upload, like the pieces (PieceArt.clear).
  clear?: boolean;
  color?: string;
  // Classic art drawn in code (src/theme/classicItems.tsx), used until a
  // picture is added.
  art?: string;
}

// What a theme puts in a piece: a flat color (house themes) or artwork.
export interface PieceArt {
  color?: string;
  image?: string;
  alt?: string;
  // See-through background on upload (teacher, 2026-11-16): paper and plain
  // background are cut away; off keeps the picture solid. Unset follows the
  // piece's own default (backgrounds and covers solid, the rest see-through).
  clear?: boolean;
  // The piece's setting, marked on the picture, never burned into it
  // (src/theme/pieceSetting.ts).
  setting?: PieceSetting;
}

export interface GameTheme {
  id: string;
  gameId: string;
  name: string;
  source: 'house' | 'library' | 'custom';
  colors: ThemeColors;
  fonts: { display: FontName; body: FontName };
  backdrop: Backdrop;
  celebration: Celebration;
  pieces: Record<string, PieceArt>;
  // The game's default power-ups as this theme renamed and retextured them,
  // in Classic's order (read them with themeItems, never directly).
  items?: ThemeItem[];
  // Pieces players choose from before play (Four in a Row, teacher 2026-10-31).
  discs?: { id: string; name: string; image: string }[];
  // Question Tracker: more item pictures than the six slots, a room whose
  // floor starts at this % from the top (items sit on the floor, upright),
  // and crisp pixel art (teacher, 2026-10-31: a pet room).
  itemImages?: string[];
  room?: { floor: number };
  pixelArt?: boolean;
  cover?: string;
  designedBy?: string;
  // Optional first name or nickname of the student who designed it.
  studentDesigner?: string;
  sounds?: SoundPack;
  // Sharing beyond the teacher's own classes (teacher, 2026-10-25): sent to
  // the public gallery, where the owner reviews it before anyone sees it.
  // revise: sent back with the owner's notes (owner, 2026-11-27); the teacher fixes it and sends it again.
  gallery?: { status: 'pending' | 'approved' | 'declined' | 'revise'; at: string; reason?: GalleryReason; note?: string; by?: 'ai' | 'owner' };
  // Entered in the Theme Building Challenge, in one of its two tracks
  // (teacher, 2026-10-26): drawn by hand (needs a signed permission slip for
  // each student artist) or built in the Theme Builder studio.
  // Tags from the fixed list in tags.ts (owner, 2026-11-26): searched in the
  // gallery and used to pull each special day's challenge entries.
  tags?: string[];
  challenge?: boolean;
  // The one special day (its tag) this theme is entered for (owner, 2026-11-26).
  challengeDay?: string;
  challengeTrack?: 'hand' | 'studio';
  permissionOnFile?: boolean;
  // Themes saved before the question background became an upload (owner,
  // 2026-12-04): a color, or a simple pattern on it. New themes upload the
  // piece 'question-background' like every other piece.
  questionGround?: { color: string; pattern?: 'dots' | 'stripes' | 'waves' | 'checks' };
}

export const GALLERY_REASONS = ['hard-to-read', 'brand', 'unfinished', 'other'] as const;
export type GalleryReason = (typeof GALLERY_REASONS)[number];
