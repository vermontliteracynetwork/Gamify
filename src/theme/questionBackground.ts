import type { ThemePieceSpec } from './types';

// The question background (owner, 2026-12-04): what shows behind the question
// card, in every game. It is an upload like every other piece ("shown like
// every other upload, with a preview of a question box over it"), on every
// template and guide, and always called "question background", never "question
// frame". It replaces the cover piece (no cover image piece in any game: covers
// are the standard cover retextured with the theme).
// The game draws it to fill the whole screen behind the card (object-fit:
// cover), so the safe box is the part every screen shows, worked out from
// 16:9 at 1440x900, 1190x540, 820x1180, 1180x820, 1366x768 and 1920x1080
// (iPad portrait crops the sides, the short laptop the top and bottom).
// The question card covers the middle, so the hint asks for a simple design.
export const QUESTION_BACKGROUND_ID = 'question-background';
export const questionBackgroundPiece: ThemePieceSpec = {
  id: QUESTION_BACKGROUND_ID,
  label: 'Question background',
  width: 1920,
  height: 1080,
  hint: 'Behind the question card in every question',
  safe: { x: 0.305, y: 0.097, w: 0.39, h: 0.806 },
};
