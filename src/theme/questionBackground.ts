import type { ThemePieceSpec } from './types';

// The question background (owner, 2026-12-04): what shows behind the question
// card, in every game. It is an upload like every other piece ("shown like
// every other upload, with a preview of a question box over it"), on every
// template and guide, and always called "question background", never "question
// frame". It replaces the cover piece (no cover image piece in any game: covers
// are the standard cover retextured with the theme).
// The game draws it to fill the whole screen behind the card (object-fit:
// cover). No checks or cut-off marks on its page (owner, 2026-12-04: "no
// checkers or anything so the space is actually usable"); the question card
// covers the middle, so the hint asks for a simple design.
export const QUESTION_BACKGROUND_ID = 'question-background';
export const questionBackgroundPiece: ThemePieceSpec = {
  id: QUESTION_BACKGROUND_ID,
  label: 'Question background',
  width: 1280,
  height: 720,
  hint: 'Behind the question card in every question',
  // Where the question card sits, blocked out on every template (owner,
  // 2026-12-05: "on every theme template, show a block out rectangle for
  // where the question card would be on the question background"). Measured
  // 2026-12-05 (owner: "ensure that all are accurate") by playing with this
  // block as the question background, the card open and after an answer:
  // the picture fills the screen (object-fit: cover) and the card with its
  // shadow covers x 0.117 to 0.883 and y 0.124 to 0.881 of it on laptops
  // (1440x900, 1366x768, 1280x800, 1920x1080); iPad landscape and short
  // laptops sit inside that. iPad portrait shows the middle 39% of the
  // picture's width, and the tall card covers it top to bottom.
  covered: [{ x: 0.115, y: 0.12, w: 0.77, h: 0.765, card: true }],
};
