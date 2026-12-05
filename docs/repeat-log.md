# Repeat log

Every time Miss Kayden has to restate a request, it goes here (her words,
what we missed, why), and the whole area is re-audited in every game
(docs/working-agreement.md section 7). Shown first in every report to her.

| Date | Her words (short) | What we missed | Why | Re-audit |
|---|---|---|---|---|
| 2026-12-04 | "I have specifically requested the resizing and reformatting of the power-ups so many times ... They should always be visible, make them smaller." | Power-up setup cards overflowed and scrolled | Sized to a cap in pixels only, never checked at every size and count | Fixed 804e4e07; audit 2026-12-04 found Bowling cut text (fix list 9) |
| 2026-12-04 | "When the question set popped up on the match 3 game, there's a timer before the questions now ... not there on any of the games" | Read-first countdown still on the solo question screen | Removed in one screen copy only, not the shared one | Fixed 804e4e07 |
| 2026-12-04 | "after the same animation that plays you got it ... then the continue button plays. Like the game show ... added universally" | Solo question screen auto-closed | Built in ShareQuestion only | Fixed 804e4e07; one question screen is fix list 4 |
| 2026-12-04 | "If it's a Gamify theme, I said not to have a tag there." | "A Gamify theme" tag on theme cards | Rule not applied to the theme picker | Fixed 804e4e07 |
| 2026-12-04 | "Just show the XP in like the ticking kind of increase number ... applied universally to all games" | "+N" pop-ups and static scores | Never built as a shared counter | Match Three done; fix list 1 for all games |
| 2026-12-04 | "still errors" (CI emails) | e2e failing on main for hours | Reported tests as passing from test names, not the failed count | Push gate added (scripts/ready-for-main.sh) |
| 2026-12-04 | (Quality Reviewer re-check, not her) "each shared fix stopped at the screen next to it" | The phone fix reached the setup header but not Pick A Theme, the Theme Builder previews or the e2e spec | Fixes were checked only on the screen they were built for; now every fix gets a phone sweep of every start menu and Theme Builder preview |
| 2026-12-05 | "I said to remove Lunch Rush and Farm Grow and Pinball. They were not removed. ... Why are you not doing what I'm asking you to do?" | Her edits made inside the power-up chart page were overwritten | I rebuilt the chart from my own copy and republished over her in-page edits (the publish warned); now every republish of an artifact she can edit starts from the live version, and her in-page changes are carried over first | Rows and columns removed as she asked |
| 2026-12-05 | "I already said that spin wheel needs to be called just wheel, and it is a power-up spinner, never amount of points." | The chart still said "Spin Wheel: a surprise spin" and showed points | Her earlier words were not in the preferences (likely typed into the chart page and lost when I republished over it); now written in teacher-preferences.md the same turn | Chart and preferences fixed |
| 2026-12-05 | Team icons | Showed star/heart badge options A and B instead of the circle team icons she uploaded and wants in every game | She asked "Where are the team icons that I uploaded? The ones that I have said that I want for all of the games" | Her instruction and her cut-out icons were not carried into this session; I guessed the Ball Collection, which was wrong. Now: her 10 crayon circles, re-cut into assets/player-icons/, rule recorded word for word |
