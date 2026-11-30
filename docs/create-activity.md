# Create an Activity: the procedure (owner, 2026-11-30)

One question per screen. Each screen shows only the choices that can really
happen for what was already picked. A way the plan does not include shows a
lock and the plan name; a way the game, the class choice or the timing makes
impossible is never shown.

## The two ways in

| Way in | Steps |
| --- | --- |
| Create an Activity (side menu, Home) | When, Game, Theme, Questions, Who, How, Start |
| A game card's Start an activity (`?game=`) | When, Theme, Questions, Who, How, Start (the game is fixed; no choice board) |

## Each step and its settings

1. **When**: Right now, or Homework (Pro; a lock on other plans). Homework is
   hidden when the fixed game cannot be played alone (Share-only games).
2. **Game**: one game. On Pro with at least one class there is also
   **Choice board**: tick two or more games students pick from. Homework and
   choice boards list only games a student can play on their own device.
3. **Theme**: the theme cards for each game, drawn in the one cover format.
   One theme per game. Homework on Pro (with classes) can tick several
   themes so students pick their look. A choice board picks one theme for
   each of its games.
4. **Questions**: the set picker (My sets, Ready-made).
5. **Who**: Anyone with the code, or a class. "Anyone" is hidden when the
   activity needs the class list (a choice board, or homework with several
   themes).
6. **How** (Right now, one game): only the ways this game plays.
   - On the big screen (Share games): teams by the teacher, random, or by
     class list (only with a class).
   - Open a class lobby (Live games; Plus and Pro): compete or play together.
   - A code to play on their own (Solo games): play-for minutes, score goal.
   - A game for each student (needs a class; Plus and Pro): ends-in minutes,
     score goal, then per-student games on Start (games per student are Pro).
   - Homework and choice boards have no way to pick: Homework sets the due
     date, play-for minutes and score goal; a choice board sets ends-in
     minutes and score goal.
7. **Start**: a left-aligned list of every choice with its icon (when, game
   or games, theme, questions, who, how, teams or play mode, due date, time,
   goal), then the one start button or the code. Helpful tips sit under a
   closed caret.

## What was removed (owner, 2026-11-30)

- "Who" asked before "How" hid nothing; now class-only ways never show without a class.
- "Not in this game" cards: gone; a way the game cannot play is not shown.
- The homework "What students choose" row: replaced by the Theme step (several
  themes) and the Game step (choice board).
- The Start card's repeated how-to line and the separate Game options strip:
  replaced by the one preview list.
- Teams "by class list" without a class.

## Where the theme goes

The picked theme travels with the activity: `?theme=` for the big screen,
`themeId` on game codes and live lobbies, `themes` per game on a choice
board. The game opens in that theme instead of Classic
(`src/theme/useGameTheme.tsx`).
