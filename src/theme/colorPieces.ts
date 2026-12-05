import type { ThemePieceSpec } from './types';

// Color pieces (owner, 2026-12-05): "for universal components like the back of
// the scoreboard and the game show background that change in size based on the
// game board number selection and number of players ... Allow the user to not
// upload an image, not design with the paintbrush editor, but just choose a
// color." These parts grow and shrink with the board and the players, so a
// picture would stretch: a theme picks one color for them, nothing else.
// Classic wears the dark purple (Grape deep) on both: "the whole back of the
// game board and the back of the score board (not the individual names/lists
// of players)".
export const CLASSIC_BOARD_BACK = '#4b2fc9';

export const scoreboardBackPiece: ThemePieceSpec = {
  id: 'scoreboard-back',
  label: 'Scoreboard back',
  width: 400,
  height: 600,
  hint: 'A color behind the list of players. It grows with the number of players, so it is a color, not a picture',
  color: CLASSIC_BOARD_BACK,
  colorOnly: true,
};

export const boardBackPiece: ThemePieceSpec = {
  id: 'board-back',
  label: 'Game board back',
  width: 1280,
  height: 720,
  hint: 'A color behind the cards. The board changes size with the number of cards, so it is a color, not a picture',
  color: CLASSIC_BOARD_BACK,
  colorOnly: true,
};

export const COLOR_PIECE_IDS = new Set([scoreboardBackPiece.id, boardBackPiece.id]);
// Pieces a teacher draws, prints or uploads: everything but the color pieces.
export const drawnPieces = <T extends { colorOnly?: boolean }>(pieces: T[]) => pieces.filter((p) => !p.colorOnly);
