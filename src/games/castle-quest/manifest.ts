import type { GameManifest } from '../types';
import { questionBackgroundPiece } from '../../theme/questionBackground';
import { chartItems } from '../../engine/powerSpec';

// Kept apart from the game so the game list loads without loading every game.
// Board Game (teacher redesign, 2026-11-08): a flat classic board of square
// spaces, Start to Finish. Answer, roll, move; first to the end wins.
export const castleQuestManifest: GameManifest = {
  id: 'castle-quest',
  name: 'Board Game',
  description: 'Answer right, roll and race to the finish.',
  tagline: 'Answer, roll the die and race to the finish.',
  modes: ['share', 'versus'],
  questionKinds: ['mc'],
  // Everything is designable (teacher, 2026-11-08): each kind of square, all
  // six sides of the die on one page, the background and every power-up.
  themePieces: [
    // No board zone (owner, 2026-12-05: "with the new board game squares not having a defined space, remove the black game board space holder from the theme builder templates. now the whole background should be designed").
    { id: 'background', label: 'Background', width: 1280, height: 960, hint: 'Design the whole page: the squares can sit anywhere.' },
    // Four regular squares that take turns along the board, like Classic's
    // four colors (teacher, 2026-11-16).
    { id: 'space', label: 'Regular square 1', width: 256, height: 256, hint: 'Regular squares take turns 1, 2, 3, 4 along the board. Square, 1 to 1.' },
    { id: 'space-2', label: 'Regular square 2', width: 256, height: 256, hint: 'The second regular square. Left empty, it uses square 1. Square, 1 to 1.' },
    { id: 'space-3', label: 'Regular square 3', width: 256, height: 256, hint: 'The third regular square. Left empty, it uses square 1. Square, 1 to 1.' },
    { id: 'space-4', label: 'Regular square 4', width: 256, height: 256, hint: 'The fourth regular square. Left empty, it uses square 1. Square, 1 to 1.' },
    { id: 'space-lose', label: 'Lose a turn square', width: 256, height: 256, hint: 'Land here and skip your next turn. Square, 1 to 1.' },
    { id: 'space-again', label: 'Roll again square', width: 256, height: 256, hint: 'Land here and roll one more time. Square, 1 to 1.' },
    { id: 'start', label: 'Start square', width: 256, height: 256, hint: 'Where every piece begins. Square, 1 to 1.' },
    { id: 'finish', label: 'Finish square', width: 256, height: 256, hint: 'The last square. First one here wins. Square, 1 to 1.' },
    { id: 'dice', label: 'Die (all six sides)', width: 1536, height: 256, hint: 'One page with all six sides in a row, 1 to 6 from left to right. Make the dots your way, physically or digitally; each side keeps its number of dots.' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: `team-${i + 1}`, label: `Team ${i + 1} piece`, width: 256, height: 256, hint: `The round piece for player ${i + 1}. Up to 10 players.` })),
    // No cover piece (owner, 2026-12-04): covers are the standard cover retextured; the question background takes its page.
    questionBackgroundPiece,
  ],
  // The owner's power-up chart (2026-12-05) is the spec: one Classic picture
  // = one action, the same name in every game.
  items: chartItems(['double', 'spinner', 'gems', 'dice', 'freeze', 'tornado', 'shield', 'lightning', 'potion', 'chest'], {
    double: 'Your next roll counts double.',
    gems: 'A surprise bag of XP, split evenly between everyone playing. Never in Solo.',
    dice: 'Your next roll is two dice, added together.',
    freeze: 'You skip your next turn and can\'t move from your spot.',
    tornado: 'Every player moves to a new square, spread out along the board. A Shield keeps you in place.',
    shield: 'Kept all game: Lightning and Tornado can\'t touch you.',
  }),
  hasCpu: true,
  borrowedFrom: 'New (teacher design, 2026-10-31; classic board redesign 2026-11-08)',
};
