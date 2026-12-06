// How to Play help articles, one per game (teacher, 2026-10-31: "a help blog
// with screenshots and text description of all game play features,
// elements, and rules"). Plain words, positive, no other brand names, no em
// dashes. Screenshots live in public/help/<game>-<shot>.png and are made by
// e2e/help-shots.spec.ts from the real game, so they stay current.
//
// Reviewed against every game as it plays now (owner, 2026-12-04: "review
// all so their how to play guides ... are all up to date"). Each article
// follows one help-guide shape: the goal, the ways to play, a turn step by
// step, what is on the screen, the power-ups, rules, teacher settings and
// teacher tips. Games are always re-themed, so descriptions name what a
// piece does, never a theme's picture of it ("an item", not "a star").
// The power-up list is built from the game's own manifest, so it never
// drifts from the game.

import type { GameManifest } from '../games/types';
import { allowedItem } from '../engine/powerUps';

// The ways a guide can describe: the three a game card shows (Versus is
// part of Share and Solo there) and homework, for games a student plays alone.
export type GuideWay = 'share' | 'solo' | 'live' | 'homework';

export interface HowToPlay {
  gameId: string;
  goal: string;
  ways: { way: GuideWay; what: string }[];
  steps: string[];
  pieces: { name: string; what: string }[];
  // How power-ups are earned and used in this game (games with power-ups).
  powerNote?: string;
  rules: string[];
  settings: string[];
  tips: string[];
  // The screenshots this game has (Match Three has no question shot: its
  // questions only come when the moves run out). All four when left out.
  shots?: readonly (typeof SHOTS)[number][];
}

export const SHOTS = ['welcome', 'setup', 'question', 'play'] as const;

// Rules every game shares, shown in each article.
export const SHARED_RULES = [
  'Every question can be read aloud: tap Listen, or turn on read-aloud in the gear.',
  'A wrong answer never ends the game. Depending on the game, a new question comes or play passes on; the rules above say which.',
  'Missed questions come back in Review at the end, where the teacher can walk the class through each one.',
  'The gear opens sound, motion, calm mode, text size and more. Full screen fills a smart board.',
];

// The power-ups a guide lists: each default power-up by name with what it
// does (no custom power-ups, owner 2026-12-05). Only the
// ones that really come up in play (owner, 2026-12-04): the same shared
// allowedItem filter as the setup cards, play and the Theme Builder.
export function guidePowerUps(game: GameManifest): { name: string; what: string }[] {
  const items = game.items;
  if (!items) return [];
  const hint = (ability: string) => items.abilities.find((a) => a.id === ability)?.hint ?? '';
  return items.classic.filter(allowedItem).map((c) => ({ name: c.name, what: hint(c.ability) }));
}

const HOMEWORK = 'Send a link with a start and end date. Each student plays on their own device, and the report shows every answer.';

export const HOW_TO_PLAY: HowToPlay[] = [
  {
    gameId: 'game-show',
    goal: 'Teams take turns on one device. A right answer turns over a card for points or a power-up. The team with the most points when every card is gone wins.',
    ways: [
      { way: 'share', what: 'This device: up to 10 teams take turns, the whole class plays the computer, or the class plays you.' },
      { way: 'solo', what: 'Versus: two players head to head on one device, or one student against the computer.' },
    ],
    steps: [
      'The teacher picks the way to play, a board, a question set and the teams.',
      'Each turn opens with the team\'s icon, big and glowing. The team taps it to begin, and their row glows in the scores.',
      'Surprise cards: the question comes first. A right answer lets the team pick a card. It turns over in place to show the prize: points, or a power-up. Bigger prizes get a bigger show.',
      'Category grid: the team picks a square first, then answers its question for those points.',
      'A miss brings a new question when the teacher allows more tries. Then play passes to the next team.',
      'Play goes on until every card is turned.',
    ],
    pieces: [
      { name: 'Cards', what: 'A grid of closed cards, from 4 x 3 up to 6 x 6, inside a frame of lights. Each hides points or a power-up. A won card shows the team\'s color and icon, so the board shows who won what.' },
      { name: 'Bonuses', what: 'Fill a whole row or column with your own cards for +10.' },
      { name: 'Category grid', what: 'A second board: up to five question sets as columns, with 100 to 500 point squares.' },
      { name: 'Scores', what: 'Every team with its icon and points. Whose turn it is glows.' },
    ],
    powerNote: 'About one card in five hides a power-up. It plays the moment its card turns over: a Wheel spins for another power-up, a Prize Chest lets you choose one of three, a Tornado whirls the closed cards to new spots, Freeze skips your next turn and Lightning takes a little of your own XP. No power-up ever takes points from another team.',
    rules: ['Up to 10 teams, or two players in Versus.', 'One question per turn to earn a card (the teacher can allow 3 tries or unlimited).', 'Most points wins; ties share the win.'],
    settings: ['Way to play: teams on this device, or Versus.', 'Board: surprise cards or category grid.', 'Question set (up to five for the category grid).', 'Tries for each turn: one (the default), three or unlimited.', 'Card grid size.', 'Each power-up on or off.', 'Teams: you make them, random teams, the whole class against the computer or against you.'],
    tips: ['Use the category grid for a unit review across several sets.', 'Teaching on a video call? Turn on Number the spots in the gear so students can call out a card.'],
  },
  {
    gameId: 'pinball',
    goal: 'Answer right, pick one of five lanes and the ball shoots at once. It bounces off pegs, can grab power-ups and drops into a pocket of points. Most points after the last round wins.',
    ways: [
      { way: 'share', what: 'This device: teams take turns shooting, or two players go head to head.' },
      { way: 'solo', what: 'One student plays alone, or against the computer.' },
      { way: 'homework', what: HOMEWORK },
    ],
    steps: [
      'Questions come first: the teacher sets how many right answers (1 to 5) earn a shot.',
      'Pick a lane: tap a numbered lane, 1 to 5, across the middle of the table. The ball shoots right away, always at the same power, so the lane is the choice that matters.',
      'The ball flies up, bouncing off the walls and the pegs, so no two shots are the same. Every peg it hits is worth 10 points and plays the next note of a tune.',
      'Power-ups float on the table. A ball that passes through one grabs it for that player\'s next turn.',
      'The ball drops into the pocket it reaches and its points go to the team (or to you in Solo). Sometimes a falling ball gets a lucky flip back up.',
    ],
    pieces: [
      { name: 'Pegs', what: 'Round pegs in new spots every turn: two at the start, up to six as the game goes on. Each hit is worth 10 points. Peg points count even if the ball goes down the drain.' },
      { name: 'Launcher', what: 'The ball always starts at the bottom center, between the flippers.' },
      { name: 'Lanes 1 to 5', what: 'Five numbered lanes across the middle of the table. The aim arrow points through the lane you pick.' },
      { name: 'Bonus lights', what: 'Six lights under the pockets. Every peg or wall hit lights one for the player shooting. All six lit: the next pocket that player lands is worth 50 more.' },
      { name: 'Pockets', what: 'Three in round 1 and one more each round, up to ten. They move and change value every round: 10 to 100 points.' },
    ],
    powerNote: 'One to three power-ups float on the table each turn. Grab one with the ball, and it waits in your tray until you tap it on your next turn. No power-up takes points from another player.',
    rules: ['Each round, every team takes one shot after its questions.', 'A wrong answer gets a new question, up to three tries.', 'Solo: rounds are your number of shots.', 'Most points wins.'],
    settings: ['Teams, two players head to head (Versus), or solo.', 'Rounds.', 'Questions each shot (1 to 5).', 'Each power-up on or off.'],
    tips: ['Ask the class which lane, and why: a quick talk about angles, bounces and aiming for a power-up.'],
  },
  {
    gameId: 'castle-quest',
    goal: 'Answer right, roll the die and move that many squares along a board game path. First to the Finish square wins.',
    ways: [
      { way: 'share', what: 'This device: up to 10 teams take turns, the whole class plays the computer, or the class plays you.' },
      { way: 'solo', what: 'Versus: two players head to head on one device, or one student against the computer.' },
    ],
    steps: [
      'A question comes first. A right answer earns 100 XP and a roll of the die; a miss passes the turn.',
      'Tap Roll the die. The die tumbles over the board and your piece hops one square at a time.',
      'Power-ups hide under the squares, lots of them, in new places each game. Land on one to find it.',
      'The first piece to reach the Finish square wins. Everyone\'s XP shows beside the board and in the results.',
    ],
    pieces: [
      { name: 'The board', what: 'A path of square spaces that winds back and forth from Start to Finish, with four kinds of regular square taking turns along it. Squares never show numbers.' },
      { name: 'The die', what: 'A classic six-sided die. A theme can draw all six sides on one page.' },
      { name: 'Players', what: 'Each team or player is a round piece in its own color and icon, the same as in every Gamify game. Whose turn it is glows.' },
      { name: 'The score rows', what: 'Each player\'s piece, name and XP, with a small Shield or Freeze beside a player who has one. Whose turn it is is shaded yellow.' },
    ],
    powerNote: 'Double Star (your next roll counts double) and Two Dice (your next roll is two dice added together) wait in your tray: tap one before you roll. The rest happen right away: Bag O\' Gems shares a bag of XP evenly with everyone, Lightning takes some XP, Freeze skips your next turn and keeps you in your spot, Tornado moves every player to a new square spread out along the board, the Shield keeps you safe from Lightning and Tornado all game, the Wheel spins for a power-up, the Prize Chest lets you choose one of three, and the super rare Potion gives two good power-ups at once.',
    rules: ['Teams take turns on one device, or two players go head to head (or one against the computer).', 'One question each turn: a wrong answer passes the turn.', 'Exact roll to win (when it is on): roll too many and your piece bounces back from the Finish.', 'First to the Finish square wins.'],
    settings: ['Way to play: teams on this device, or Versus.', 'Question set.', 'Board length: Short, Medium, Long or Extra long (about 10, 15, 20 or 25 turns for each player).', 'Exact roll to win, on or off.', 'Each power-up on or off.', 'Teams or players, and the computer\'s level.'],
    tips: ['Count the hops out loud together: a quick counting practice for younger players.', 'Short board for a 10-minute review; Extra long for a full class period.'],
  },
  {
    gameId: 'cast-catch',
    goal: 'Cast your line, answer while the bobber floats, then reel in a fish. Better casts catch rarer fish worth more XP.',
    ways: [
      { way: 'live', what: 'Every student plays on their own device while the teacher watches the class.' },
      { way: 'solo', what: 'One student fishes alone.' },
      { way: 'homework', what: HOMEWORK },
    ],
    steps: [
      'Tap Cast, then tap Stop when the line meter is in the green.',
      'Answer the question while the bobber floats. A fish shadow swims up to the bobber.',
      'When the bobber dips, tap Reel it in! The line pulls tight and the fish comes up with a fun fact.',
      'Cast again until the clock runs out.',
    ],
    pieces: [
      { name: 'Fish', what: 'Common fish are worth 10, uncommon 25, rare 50 and super rare 100 XP.' },
      { name: 'Clock', what: 'The game lasts the minutes the teacher sets.' },
      { name: 'Fish book', what: 'Twelve kinds of fish to find. The first time a kind is caught on this device it says New!, and the book is kept from game to game.' },
    ],
    powerNote: 'Sometimes the line brings up a special catch instead of a fish, and it works right away: a Double Star (your next fish counts double), a Wheel (spin for a catch), a Shield (for 60 seconds nothing can take your XP), a Rainbow Fish, an Old Boot or a Message in a Bottle.',
    rules: ['A better cast means rarer fish.', 'Most XP when time is up.'],
    settings: ['Minutes.', 'Each special catch on or off.', 'Live: how the class plays and when it ends.'],
    tips: ['Read the fish facts aloud as a class for a quick science moment.'],
  },
  {
    gameId: 'match-three',
    shots: ['welcome', 'setup', 'play'],
    goal: 'Swap pieces to make rows of three or more. Out of moves? Answer questions to keep playing, and fill the goal bar to earn up to three stars.',
    ways: [
      { way: 'solo', what: 'Each student plays on their own, from a code, a link or right on this device.' },
      { way: 'homework', what: HOMEWORK },
    ],
    steps: [
      'Tap a piece, then a piece beside it, to swap them.',
      'Three or more of the same piece in a row pop and score. New pieces fall in, and new matches keep popping in a chain (Nice! Great! Amazing!).',
      'Make 4 in a row or column, 5 in an L or T, or 5 in a straight line to get a special piece. Tap it, or make a match next to it, to set it off.',
      'When the moves run out, a question break refills them.',
      'Play the rounds the teacher sets.',
    ],
    pieces: [
      { name: 'Board', what: 'A grid of pieces to swap: 6 by 6, 7 by 7 or 8 by 8. Each kind of piece has its own shape and color.' },
      { name: 'Goal bar', what: 'Across the top: the moves left and a bar that fills with points. Pass each line to earn a star, up to 3. The stars show in the results.' },
      { name: 'Special Piece: 4 in a row/column', what: 'A green gem. Tap it, or match next to it, to clear the whole row or column it was made in.' },
      { name: 'Special Piece: 5 in an L or T', what: 'A gold star. Tap it, or match next to it, to pop the 8 pieces around it, then again where it lands.' },
      { name: 'Special Piece: 5 in a straight line', what: 'Purple crystals. Tap it, or match next to it, to pop every piece of the most common kind. Swap it with a piece to pick the kind.' },
    ],
    powerNote: 'Sometimes a right answer puts a power-up on the board, on a corner where four pieces meet. Make a match with one of those four pieces to set it off. Unused, it is gone after the round. Double Star: your next match scores double. Tornado: every piece on the board gets mixed up.',
    rules: ['Only swaps that make a match count.', 'Bigger matches and chains score more.', 'No moves left on the board? It shuffles by itself.'],
    settings: ['Question set.', 'Number of rounds (1 to 10).', 'Moves each round (2 to 6).', 'Questions each round (1 to 5).', 'Board size: small, medium or big.', 'Each power-up on or off.'],
    tips: ['Great for quiet independent practice after a lesson.', 'Younger players: a small board and more moves each round.'],
  },
  {
    gameId: 'four-in-a-row',
    goal: 'Two players take turns. Answer your question, then drop your piece. Four in a row (across, up and down, or slanted) wins.',
    ways: [
      { way: 'share', what: 'Two students on this device, or on two devices with a join code.' },
      { way: 'solo', what: 'One student against the computer.' },
    ],
    steps: [
      'The player whose turn it is glows in the scores.',
      'Answer your questions (the teacher sets 1 to 3). Right answers let you drop a piece.',
      'Tap a numbered column to drop your piece. It falls behind the front of the board, bounces and clacks into the lowest open spot.',
      'Line up four of your pieces to win. The winning four glow and a light sweeps across them.',
    ],
    pieces: [
      { name: 'Board', what: 'Seven columns, six rows.' },
      { name: 'Pieces', what: 'Each player picks their own piece before play, in its own color and icon.' },
    ],
    rules: ['Two players: on one device, on two devices, or a student against the computer.', 'A full board with no four in a row is a draw.'],
    settings: ['Way to play: Share (same device or a join code) or Solo against the computer, and its level.', 'Players and their pieces.', 'Question set.', 'Questions each turn (1 to 3).'],
    tips: ['Pair students at a similar level, or play the computer on Easy for confidence.', 'Ask players to say why they picked a column before they drop.'],
  },
  {
    gameId: 'googler',
    goal: 'Drop falling blocks to fill rows. Clear a row with a googly eye in it and the eye flies to your counter.',
    ways: [
      { way: 'solo', what: 'Each student plays on their own, from a code, a link or right on this device.' },
      { way: 'live', what: 'Every student plays on their own device. Cooperative adds every student\'s eyes into one class goal; Competitive ranks students by eyes collected.' },
      { way: 'homework', what: HOMEWORK },
    ],
    steps: [
      'Three different blocks show where each would land, numbered 1 to 3. Their spots never overlap.',
      'Swipe left or right (or press the arrow keys, or A and D) to pick one, or type its number.',
      'Swipe down (or press the down arrow, S or Space) to drop it. Tap a spot to pick it; tap it again to drop.',
      'Fill a whole row to clear it. Googly eyes in that row fly into the counter.',
      'After every drop a new row pushes up from the bottom, so keep clearing!',
      'After a few drops, answer questions to earn power-ups.',
    ],
    pieces: [
      { name: 'Blocks', what: 'Seven four-square shapes: a long line, a square, a tee, a zig, a zag, an L and a J. Each has its own color.' },
      { name: 'Board', what: 'A square board, 12 columns wide. The game starts with one row at the bottom.' },
      { name: 'Googly eyes', what: 'Some squares are a googly eye that watches your finger or mouse. Clear the row to collect it.' },
      { name: 'Eye bar', what: 'Empty circles across the top fill as eyes land in them, with your XP at the right.' },
      { name: 'XP', what: 'Clearing rows earns XP (more for two or more at once), and every googly eye earns more.' },
    ],
    powerNote: 'Power-ups come two ways. Right answers bring some, and they wait in your tray until you tap them. Others hide in the rows like the eyes: clear the row and they go off right away. Double Star: your next rows cleared earn double XP. Wheel: spin for a power-up. Tornado: every piece on the board gets mixed up. Shield: the next new row can\'t push up. Prize Chest: choose 1 of 3 power-ups.',
    rules: ['You can only drop on one of the offered spots.', 'Too full? The top gets squished away and play goes on. No points are lost.'],
    settings: ['Way to play: Solo or Live.', 'Question set.', 'When the game ends: googly eyes collected, time or XP, and how many.', 'Drops before questions (2 to 10).', 'Questions each time (1 to 5).', 'Each power-up on or off.', 'Live: Cooperative or Competitive.'],
    tips: ['Ask students to say which spot clears a row before they drop: it turns the puzzle into a talk-through of their thinking.'],
  },
  {
    gameId: 'bubble-pop',
    goal: 'Answer questions to load your bubbles, then aim and shoot to match three of the same and pop them.',
    ways: [
      { way: 'solo', what: 'Each student plays on their own, from a code, a link or right on this device.' },
      { way: 'homework', what: HOMEWORK },
    ],
    steps: [
      'Each round, answer a question to load bubbles.',
      'Aim with your finger or the arrow keys; a dotted line shows the path.',
      'Let go (or press Space) to shoot.',
      'Three or more of the same touching bubbles pop and score. Bubbles cut off from the top fall and score too.',
      'Play the rounds the teacher sets.',
    ],
    pieces: [
      { name: 'Bubble wall', what: 'Rows of bubbles at the top; a new row slides in after a few shots with no pop. Clear the whole wall for 100 bonus points.' },
      { name: 'Shooter', what: 'Shows the bubble you are holding and the next one.' },
      { name: 'Rainbow bubble', what: 'Striped with every color. It turns into whichever color pops the most where it lands.' },
      { name: 'Burst bubble', what: 'A dark bubble with a glowing ring. It pops every bubble near where it lands.' },
      { name: 'Combos', what: 'Pop on shot after shot for bonus points: Combo x2, x3 and more.' },
      { name: 'Close call', what: 'If the wall reaches the bottom, the lowest rows puff away and play goes on.' },
    ],
    powerNote: 'Sometimes a right answer brings the Tornado. It waits in your tray until you tap it while aiming, then mixes up every bubble on the board.',
    rules: ['Bubbles bounce off the walls.', 'Highest score after the last round.'],
    settings: ['Question set.', 'Rounds (3 to 20).', 'Bubbles each round (1 to 5).', 'Questions each round (1 to 5).', 'The Tornado on or off.'],
    tips: ['Show how a bank shot off the wall works before students play.'],
  },
  {
    gameId: 'bowling',
    goal: 'Answer right to roll the ball down the lane and knock over the pins. Most points after the last frame wins.',
    ways: [
      { way: 'share', what: 'This device: up to 10 teams take turns, the whole class plays the computer, or the class plays you. Or two players head to head (Versus).' },
      { way: 'solo', what: 'One student bowls alone, or against the computer in Versus.' },
      { way: 'homework', what: HOMEWORK },
    ],
    steps: [
      'Each player or team picks a bowling ball when the teams are made. That ball is their icon and the ball they roll.',
      'A question comes first. A right answer earns a roll.',
      'Tap to aim: an arrow sweeps across the lane; tap when it points where you want.',
      'Tap to spin: a meter swings left and right; tap to put a curve on the ball and throw.',
      'Watch the pins scatter. Pins bump each other, and a pin that wobbles may or may not fall. One roll each frame.',
      'The scores add up frame by frame.',
    ],
    pieces: [
      { name: 'Lane and pins', what: 'A long lane with gutters on both sides and ten pins at the far end. Every roll plays out with real pin action, so no two are the same.' },
      { name: 'Aim and spin meter', what: 'Under the lane. Calm motion swaps it for two sliders and a Throw button.' },
      { name: 'Frames', what: 'Each frame is one roll.' },
      { name: 'Balls', what: 'Ten bowling balls to pick from, one for each player or team. A theme can draw all ten.' },
    ],
    powerNote: 'Sometimes a right answer brings a power-up. It waits in your tray until you tap it while aiming. No power-up takes points from another player.',
    rules: ['Share: teams take turns, three questions to earn each roll.', 'Solo: answer, then roll.', 'Most points wins.'],
    settings: ['Way to play: teams on this device, Versus, or Solo.', 'Question set.', 'Frames for each team (1 to 30, 10 to start).', 'Each power-up on or off.', 'Teams or players, and the computer\'s level.'],
    tips: ['Count the fallen pins together with younger classes.', 'Talk about aim and curve: where should you aim if the ball curves left?'],
  },
  {
    gameId: 'question-tracker',
    goal: 'Every right answer adds an item to the screen. Fill the screen to finish.',
    ways: [
      { way: 'live', what: 'Every student plays on their own device. Fill one screen together, or race in each student\'s own color.' },
      { way: 'solo', what: 'Each student fills their own screen, from a code, a link or right on this device.' },
      { way: 'homework', what: HOMEWORK },
    ],
    steps: [
      'Read the question (or tap Listen).',
      'Tap an answer. A right answer sends a new item flying to its spot on the screen.',
      'Right on the first try, again and again: the new items light up with bigger and bigger effects.',
      'Keep going until the screen is full.',
    ],
    pieces: [
      { name: 'The scene', what: 'Fills with items as answers come in, in a new pattern every game.' },
      { name: 'Streak items', what: 'First-try answers in a row earn special items: 3 glow, 5 grow big, 10 spin, 15 fly, 20 pulse and 25 shine in rainbow colors. A miss starts the count over, and a right answer after a miss earns a cheer.' },
      { name: 'Class screen', what: 'Live with the class: fill one screen together, or race in each student\'s own color.' },
    ],
    rules: ['A miss brings a new question.', 'Together or compete: the teacher chooses.'],
    settings: ['Way to play: Live or Solo.', 'Question set.', 'Solo: number of questions (5 to 30).', 'Live: together or compete, and when it ends (a number right or a time).'],
    tips: ['Use it as a calm warm-up on one shared device.', 'Live together: stop at the halfway point and ask the class to predict how many more right answers fill the screen.'],
  },
  {
    gameId: 'territory',
    goal: 'Runners grow in at the entrance and sneak onto the floor. Right answers send chasers to catch them, or, in Competitive, win the room for your team.',
    ways: [
      { way: 'live', what: 'The class screen shows the game on this device while every student answers on their own device.' },
    ],
    steps: [
      'The teacher opens the lobby; students join with the code on their own devices.',
      'Read the question on your device and tap an answer.',
      'Cooperative: every right answer sends a chaser after a runner. A caught runner disappears in a puff.',
      'Competitive: chasers against runners. A right answer adds one of your team and sends one of theirs away.',
    ],
    pieces: [
      { name: 'Background', what: 'The whole scene, with the entrance created right on it, physically or digitally. The top third is the scene; the pieces play on the bottom two thirds. In the Theme Builder, tap the red paintbrush and draw a line across the entrance with the Setting pen: the runners come in there.' },
      { name: 'Chasers', what: 'Up to three looks (cats in Classic).' },
      { name: 'Runners', what: 'Up to three looks (mice in Classic). They start small at the entrance and grow to full size, then scurry in.' },
      { name: 'Poof', what: 'A soft puff when a runner is caught. Nobody is ever hurt; a scared chaser runs out of the room.' },
    ],
    rules: ['A miss brings a new question and never costs anything.', 'Cooperative ends at the class goal or when the teacher stops it. Competitive ends when the teacher stops it, at a number right, or at a time; the team with more in the room wins it.'],
    settings: ['Cooperative or Competitive, and when it ends.', 'How often a runner comes out: slow, normal or fast.', 'Competitive: what a right answer does (adds yours and sends theirs away, only adds, or only sends away).', 'Question set.', 'Teams split evenly as students join; tap a student to move them.'],
    tips: ['Start on slow so younger students can watch each chase.', 'Count the pieces in the room together before you end a Competitive round.'],
  },
];
