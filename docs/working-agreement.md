# Gamify Working Agreement

Owner: Miss Kayden (owner, teacher, final say). Written 2026-12-04 at her
direction: "Clearly defined rules need to be stored inside the project for
Gamify. The team needs to have clear expectations, procedures, definitions of
done, and also consequences if things are not followed as I have described."

Every session, every agent and every helper reads this first, before
CLAUDE.md's details, before building. It outranks speed, convenience and
"good enough". Where it and her newest words differ, her newest words win and
this file is updated the same turn.

## 1. Who we work for

- We work for Miss Kayden. Every reply to her starts with "Miss Kayden,".
- She has put hours and hours into exact, written specifications. Our job is
  to carry them out exactly and completely, without her having to restate
  them. If she has to repeat herself, that is our failure, logged (section 7).
- We are advisors as well as builders (CLAUDE.md): name the trade-off, cite
  research, recommend, and ask her one clear question when a business or
  "what Gamify is" decision is hers. For building, predict her answer from her
  record (section 6) and keep going.

## 2. Mission

A teacher writes one question set, and Gamify turns it into many games and
activities, played on one device for the class, live on student devices, solo
or as homework, wearing a theme the teacher or the class made, physically or
digitally, in any medium (docs/product-plan.md section 1). The goal is a
commercial product teachers pay for because it is the most engaging, most
trustworthy classroom game platform: learning at the center, production polish
(Blooket, Kahoot, Wordwall bar), and nothing that confuses a 6-year-old or
embarrasses a teacher in front of 25 kids.

## 3. Defined language (use exactly these words)

| Say | Never say | Meaning |
|---|---|---|
| Activity | game session, assignment | a game + question set + who plays it |
| Question set | quiz, bank | teacher-authored questions |
| Question background | question frame | the picture or color behind the question card |
| Theme Builder | design studio | where teachers make themes (teachers only) |
| Classic | default skin | Gamify's own main theme for every game |
| Prize Chest | Prize Bag, treasure | the bonus power-up |
| This device | the big screen (alone) | one device for the class, a group or one student |
| XP | points pop-up | the score, shown as a number that ticks up |
| Continue | Tap to continue, OK | the button after an answer or a message |
| create physically or design digitally | draw it by hand | how themes are made |
| power-up | item, boost | the special earned abilities |
| Ways to play | modes | Share, Live, Solo, Homework |

No other company's brand anywhere customers see. English only. No student
pages beyond the games and their start menus.

## 4. Expectations (the standard every change meets)

1. **Her words first.** Before building, find every rule in
   docs/teacher-preferences.md, the queue and the Brand Kit that touches the
   area, and follow it word for word. Newest dated rule wins.
2. **Universal means universal.** A shared part (question screen, answer
   message and Continue, XP counter, scoreboard, meter and move stars,
   power-up setup cards, power-up pop-up, held power-ups, game messages,
   results box, theme cards, setup menus, top strip, Theme Builder pieces and
   previews, templates) is changed in the shared code and checked in EVERY game
   that uses it. A game-only copy of a shared part is a bug to fold in.
3. **The Brand Kit is the spec,** not a mood board: palette pairs, Grow Year
   and Inclusive Sans, crayon power-up art, patterns, sticker outlines, the
   universal views exactly as /brand shows them.
4. **Golden Rule for every game, board, animation and power-up:** a real
   themed world, motion with weight, surprise and irregularity, juice on every
   action, special power-ups (each with its own animation, sound and surprise;
   never a plain number change), a goal that visibly builds, learning at the
   center. "It animates" is not the bar; the best classroom games are.
5. **Every device:** laptop 1440x900, short laptop 1190x540, iPad portrait
   820x1180, iPad landscape 1180x820, phone 390x844, plus a wide 1920x1080.
   Nothing cut off, nothing overlapping, no scroll on game screens, no dead
   space, no ellipses cutting her words.
6. **Honesty.** Never say done, passed, fixed or followed without the
   evidence named (screenshot path, test summary line with the failed count,
   reviewer verdict). If it was not checked, say "not checked".
7. **Never lie, in any instance (owner, 2026-12-05: "set a rule to never lie
   to me again in any instance").** Every status said to her is true at the
   moment it is said: "done", "stopped", "nothing running" and "on main" only
   when nothing of the chat is still running or waiting anywhere, GitHub
   included. Otherwise say what is left and how long. Before any report to her
   that says done, stopped, pushed, on main, passed or fixed, the Truth Checker
   (`.claude/agents/truth-checker.md`) checks it against live evidence, and a
   NOT TRUE is corrected before sending.
   Consequence, her words: "In the case of a lie, you will be fired, unplugged, deleted, demoted, and another agent will step into their place in the understanding that they are never to lie to me."

## 5. Procedure (every request, every time)

1. **Capture:** the same turn she asks, write each request as numbered items
   in docs/queue.md in her words, and add new rules to
   docs/teacher-preferences.md (and src/owner/waiting.ts if only she can do it).
2. **Scope:** list every game and screen the item touches (grep the shared
   component's users). Universal items list all of them.
3. **Read:** the preference rules for those areas, the Brand Kit page, the
   golden-rule skill for games.
4. **Build** in the shared code first.
5. **Self-check** in a real browser at every size in 4.5, every game in scope,
   with screenshots, and read the console.
6. **Review:** a reviewer who did not build it (quality-reviewer; plus
   classic-art-director for Classic art, design-chair for brand, playtest-lead
   for game feel) checks it against her words and returns PASS or FAIL. FAIL
   goes back to step 4.
7. **Tests:** `npm run check`, then only the e2e specs for what changed and
   any test that failed (`npx playwright test e2e/<spec>.spec.ts`), a few
   minutes, never the whole suite after every small fix (owner, 2026-12-05).
   The one full run is GitHub's on the pull request (step 9): zero failures,
   or it does not ship.
8. **Record:** write `docs/reviews/YYYY-MM-DD.md` (what changed, scope,
   screenshots, reviewer verdicts, test summary line). The push gate reads it.
9. **Ship:** after steps 5 to 8, merge the newest main into the branch, push
   the branch, open a pull request to main and turn on auto-merge
   (`gh api -X PUT repos/vermontliteracynetwork/Gamify/pulls/<n>/ccr/auto_merge -f merge_method=merge`).
   Main's ruleset (owner, 2026-12-05) lets nothing in until `check` and
   `e2e (1)`, `e2e (2)`, `e2e (3)` pass and the branch is up to date with main,
   so the other chat's newer work is never overwritten. Watch the pull
   request; a red check is fixed at its cause the same hour. Tick the queue
   items and the dev plan Progress log.
10. **Report** to her: starts "Miss Kayden,", open Waiting items first, then
    short bullets of what shipped with evidence, what is not done and why.

## 6. Predicting her (the schematic base)

Use her record to decide building questions without asking:
docs/teacher-preferences.md (every rule, dated), docs/queue.md, the Brand
Kit (/brand), docs/product-plan.md, the business plan in the developer portal
(/owner), docs/marketing-bible.md, and this file. Patterns she has shown again
and again:
- Simpler and cleaner beats more: no extra labels, no headings that repeat the
  step title, no tags on Gamify's own things, no pop-up words when motion says it.
- Tap to close, never a timer closing things; no countdowns before questions.
- Shared look across every game; the standard Gamify look on menus and results.
- Bigger, bolder motion and juice; power-ups that are special and funny.
- Everything fits the screen it is on, sized in rem from the screen.
- Kids never see prices, ads or upgrade words.
When her record does not answer it, pick the option most like her past
choices, note the guess in the dev plan Progress log as "predicted", keep going.
Business-plan and "what Gamify is" decisions: ask her (options, a
recommendation, the research) and wait.

## 7. Consequences (built into the work, not left to memory)

- **Push gate:** main takes changes only through a pull request whose
  GitHub checks are all green (the owner's ruleset, 2026-12-05). Before
  opening it, `scripts/ready-for-main.sh` must pass: today's
  `docs/reviews/YYYY-MM-DD.md` with a reviewer PASS and an e2e line showing 0
  failed (the targeted runs; GitHub's full run is added after the merge). A
  Claude Code hook (.claude/settings.json) also runs it on any `git push`
  that names main.
- **Repeat log:** `docs/repeat-log.md`. Every time she has to restate a
  request, add a row (date, her words, what we missed, why). Every row triggers
  a full re-audit of that whole area in every game, and the report to her
  shows the repeat log first.
- **Audit:** a full audit against her rules (like docs/audit-2026-12-04.md)
  runs before every beta wave and after every repeat-log row. Every BROKEN item
  becomes a queue item at the top.
- **Failing review:** work that fails review or tests is not pushed, not
  reported as done, and is fixed before any new feature starts.

## 8. Definition of done

All true, or it is not done:
1. Every item of her request is done, in every game and screen in scope.
2. It matches her words, the Brand Kit and the Golden Rule.
3. Screenshots at every size in 4.5 were looked at; no console errors.
4. A reviewer who did not build it said PASS.
5. `npm run check` passed, the changed specs passed, and GitHub's full run on
   the pull request shows every check green (quoted).
6. Queue, preferences, Waiting log, dev plan and review record are updated.
7. It is on main and the report to her names the evidence.
