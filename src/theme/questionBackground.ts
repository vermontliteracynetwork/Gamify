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
  // where the question card would be on the question background"). The card
  // is 1088 of 1280 design units wide on laptops and iPads in landscape
  // (src/index.css .q-card), and the picture fills the screen, so on a 16:10
  // or 3:2 screen the card covers about the middle 76% by 72%.
  covered: [{ x: 0.12, y: 0.14, w: 0.76, h: 0.72, card: true }],
};
