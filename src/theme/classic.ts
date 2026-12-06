import { getGame } from '../games/registry';
import type { GameTheme } from './types';

// The free house look: deliberately simple (development plan Part 2). Flat
// brand colors, no artwork, so library themes and class-made themes stand
// out. Each game gets its own copy because themes are per game.
export function classicTheme(gameId: string): GameTheme {
  // Question Tracker's Classic look is a night sky (teacher, 2026-10-24).
  const night = gameId === 'question-tracker';
  // Bowling's Classic alley (teacher, 2026-11-24 redesign): a Lavender floor
  // under the cream confetti wall the game draws (was the 80s carpet).
  const alley = gameId === 'bowling';
  // Game Show's Classic stage was red (teacher, 2026-11-01); the approved studio
  // mockup (2026-11-24) puts it on Grape behind pink curtains (src/games/game-show/studio.tsx).
  const show = gameId === 'game-show';
  // Pinball's Classic page is the table's own navy (teacher, 2026-11-13).
  const pin = gameId === 'pinball';
  // Bubble Pop's Classic stage is the cream doodle scatter of the approved
  // mockup (owner, 2026-11-24: /brand Game mockups, Bubble Pop).
  const doodle = gameId === 'bubble-pop';
  // Four in a Row's Classic stage is cream with pastel squiggles (approved mockup, 2026-11-24).
  const four = gameId === 'four-in-a-row';
  // The Big screen (join code on the projector, Live lobby) sits on the Lavender
  // ground of the new direction (teacher, 2026-11-25: "the new theme should cover
  // all pages"); the old periwinkle is retired (2026-11-24).
  const big = gameId === 'big-screen';
  return {
    id: `${gameId}:classic`,
    gameId,
    name: 'Classic',
    source: 'house',
    colors: {
      // The palette pairs (owner, 2026-11-26: "new colors for the classic
      // themes"): Lavender ground (the retired periwinkle #b4c4fb is gone),
      // Ink text, Paper panels, Kelly right; the yellow go button stays.
      background: night ? '#22336e' : alley || big ? '#ddd6ff' : show ? '#6a45f0' : pin ? '#25365f' : doodle || four ? '#f6f0e4' : '#ddd6ff',
      backgroundText: night || show || pin ? '#ffffff' : '#1d1a33',
      surface: '#fffaf0',
      text: '#1d1a33',
      accent: '#fdfd94',
      accentText: '#1d1a33',
      success: '#22b04a',
      miss: '#f055a5',
    },
    fonts: { display: 'Grow Year', body: 'Inclusive Sans' },
    // The Brand Kit's own patterns, as the /brand Game mockups show them
    // (owner, 2026-11-26: "the patterns ... not on the main site yet").
    backdrop: doodle ? { kind: 'kit', pattern: 'doodle' } : four ? { kind: 'kit', pattern: 'gingham-painted-mint' } /* owner, 2026-12-06: "Hand-painted gingham, Mint" */ : { kind: 'color' },
    celebration: 'confetti',
    // Question Tracker's Classic art is the teacher's own (2026-10-31): a
    // painted night sky and six hand-drawn stars. Seen in the game and the
    // theme guide only, never handed out.
    pieces: night ? {
      background: { image: '/classic/question-tracker/background.webp' },
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`item-${n}`, { image: `/classic/question-tracker/item-${n}.webp` }])),
    } : gameId === 'castle-quest' ? {
      // The owner's crayon squares (2026-12-05): four regular squares in turn
      // (pink, yellow, teal, orange), the arrow Start, the flag Finish and the
      // meadow. Seen in play only.
      space: { image: '/classic/castle-quest/squares/square-1.webp' },
      'space-2': { image: '/classic/castle-quest/squares/square-2.webp' },
      'space-3': { image: '/classic/castle-quest/squares/square-3.webp' },
      'space-4': { image: '/classic/castle-quest/squares/square-4.webp' },
      finish: { image: '/classic/castle-quest/squares/finish.webp' },
      // Her arrow Start and crayon meadow background (owner, 2026-12-05).
      start: { image: '/classic/castle-quest/squares/start.webp' },
      background: { image: '/classic/castle-quest/meadow.webp' },
    } : gameId === 'googler' ? {
      // Her five patterned 1:1 squares (owner, 2026-12-06: "use these as the five
      // classic pieces for googler"): blue faces, yellow stars, orange hatching,
      // green loops and pink hearts. The game builds every shape from them.
      ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`square-${n}`, { image: `/classic/googler/square-${n}.webp` }])),
    } : gameId === 'match-three' ? {
      // The owner's crayon gems (2026-12-05): six regular pieces and three
      // special pieces (her green gem, used as drawn, for 4, gold star for an L or T,
      // purple crystals for 5). Seen in play only.
      ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((k) => [`tile-${k}`, { image: `/classic/match-three/gem-${k}.webp` }])),
      ...Object.fromEntries(['row', 'burst', 'rainbow'].map((k) => [`special-${k}`, { image: `/classic/match-three/special-${k}.webp` }])),
    } : show ? {
      // Classic Game Show's card back is the owner's pale yellow crayon stripes
      // (owner, 2026-12-05: "replace the card backs with this"). Seen in play only.
      'card-back': { image: '/classic/game-show/card-back.webp' },
      // Her crayon stage curtains behind the board and her radial burst behind
      // every question (owner's Game Show zip, 2026-12-05, queue 310).
      background: { image: '/classic/game-show/stage.webp' },
      'question-background': { image: '/classic/game-show/question-background.webp' },
    } : {},
    // Every power-up the game can do, in its Classic look (teacher, 2026-10-26).
    ...(getGame(gameId)?.items && { items: getGame(gameId)!.items!.classic.map((it) => ({ ...it })) }),
  };
}
