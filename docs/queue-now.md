# The queue, in order (2026-12-05, late)

Full wording for every item is in `docs/queue.md` (numbers match).
[x] = fixed on the branch, still needs review and a merge to main before it counts as done.

## 0. Fixed at once (your messages tonight)
- [x] 306 How Will You Play? cards back to the larger size (every game with Share/Solo)
- [x] 307 No "Who goes first?": Player 1 starts, then the other players in order
- [x] 308 Every game defaults to 1 question per turn (Match Three, Farm Grow, Pinball changed from 2)
- [x] 309 Four in a Row: the computer moves within 3 seconds

## 1. Homework and Create an Activity (working now, in this order)
- [x] 275 Start date and end date, never "Due"
- [x] 276 No "look at your teacher" screen on homework
- [x] 277-279 Homework done screen: purple background, "YOU'VE COMPLETED YOUR HOMEWORK" (Grow Year, black capitals, animated), "Have another assignment?" and Join
- [x] 280 Teacher picks how homework ends: question set or number of questions, accuracy %, a time, or game XP
- [x] 281 The homework link is made once (no second code)
- [x] 282 Loading animation while the link is made
- [x] 283 A homework link joins by itself: loading, then Who's Playing
- [x] 284 Names centered on Who's Playing
- [x] 285 Games in even rows (2 and 2)
- [x] 286 Tap a game, then Play; Pick a Theme only when the teacher gave choices
- [x] 287 No Share or Solo on homework
- [x] 288 Every game setting lives in Create an Activity
- [x] 289 Student is Player 1 and picks a picture; the computer gets a leftover picture and a silly name
- [x] 290 Teacher sets the computer level
- [x] 291 Students never pick power-ups
- [x] 292 "Additional settings" button, defaults first
- [x] 296 Class page: Assignments tab becomes Homework
- [x] 297 Remove sets assigned per student everywhere, for good
- [x] 298 Homework must have a class; choice boards stay; a game for each student only inside choice boards

## 2. Then
- [x] 302 + 328 Email marketing designer and email campaigns in the Developer Portal
- [x] 303 Theme guides recommend power-ups that look clearly different (advice only)
- [x] 304 Automatic template border on custom-theme art; power-ups transparent or a black-bordered circle
- [ ] 305 Power-up template spaces become circles, with the transparent-background note
- [ ] 299 Confirm the Grow Year font license
- [x] 300 Every game starts Music and Sound effects on Medium (done 2026-12-06: defaults are Medium; a unit test fails if any game file sets music or effects levels or a volume)
- [ ] 301 Steady the slow-machine tests on GitHub
- [x] 241 Game Show: iPad and computer only (done 2026-12-06: Game Show manifest says tablet and computer; the device check names it on a phone; e2e/device-check.spec.ts passes)
- [x] 242 Upright iPad with 7-10 teams: scoreboard strip at the bottom (done 2026-12-06: shared ScoreRows puts 7-10 teams in two even rows (4+3, 5+5) with XP under each name so "Team 10" stays on one line; Game Show shows it under the board; Road Hop, Lunch Rush and Pinball keep their strip above the board, where it already sat, because their move buttons are at the bottom; browser-checked 7 and 10 teams at 820x1180 and 1440x900, no scrolling)
- [x] 239 Tied teams in the results box in even rows (done 2026-12-06: tied winners sit in even rows, 2+2, 3+3, 5+5; browser-checked at 820x1180 and 1440x900 for 4, 6 and 10 ties; fixed the 6-tie case that fell to 2 columns on big screens)

## 3. Classic art from your zips
- [x] 310 Game Show: curtains background and radial question background into play (stripes card back already in). The yellow squiggle is ignored; the pale yellow stripes stay the card back (your answer) (done 2026-12-06: her curtains picture is the Classic background, edge to edge at every size as in her mockups; her radial burst is the Classic question background; a teacher-picked stage color or plain backgrounds still get the drawn studio; browser-checked at 1440x900, 1180x820 and 820x1180; Classic Art Director review still to run)
- [x] 311 Board Game: same squares, arrow, flag and meadow already in play; fix pieces covering the arrow (P237) and the old path in the Theme Builder preview (P243) (done 2026-12-06: pieces at Start wait beside the Start square so the arrow always shows (P237), in play and in the Theme Builder preview; the preview already used the same path as play (P243 checked, no change needed); browser-checked 1440x900 and 820x1180)
- [x] 312 Match Three: same 6 gems and 3 specials already in play with your rules; still to see every special go off and pass review. No stripes, ever. (done 2026-12-06: new e2e/match-three-specials.spec.ts plays real boards until the green gem, gold star and purple crystals are each made, taps each and keeps frames: the green gem cleared its column, the star cleared its 3 by 3 twice, the crystals cleared every orange square)

## 4. Developer Portal
- [x] 313 Daily Brief: a newspaper-style header on the dashboard (no tab)
- [x] 314 Remove the eco agent tab
- [x] 315 "Agents" (renamed), with one message box to every agent, like an operator
- [x] 316 Affiliates moves under Money and growth
- [x] 317 Remove the plan preview tab
- [x] 318 Remove the astrology tab (its information is kept)
- [x] 319 Remove the Theme Builder link
- [x] 320 Drafts becomes "Forms and paperwork", a folder list
- [x] 321 Access codes and beta plans move to Beta test or Coupons
- [x] 322 New "Review" tab: public question sets and themes, auto-strike sections, Tell Gamify reports
- [x] 323 One "Finances and Subscriptions" section (subscriptions, income forecast, books as sub-tabs)
- [x] 329 New "Design" tab: every mockup for every game and shared part, plus the whole Brand Kit

## 5. Marketing tab
- [x] 324 Calendar shows each post's real shape; double-click opens it to edit fully, save and send back
- [x] 325 Mockups in each platform's real frame; a much simpler, roomier look, run like a hired agency
- [x] 326 Default post times and frequency (TikTok at least one video a day) for the one-week launch, beta and early-sale campaign
- [x] 327 The adaptive marketing engine: organic and paid data from every platform, read by the team, reported daily and weekly

## 6. AI theme review
- [x] 330 Automatic pass/fail: design quality, inappropriate imagery or language, contrast and colors, art fills the space with no white space

## 7. Reviewer notes and Classic redesign still open
- [x] P235 Question Tracker message covers a star (done 2026-12-06: the sky keeps the cheer pill's spot clear, so no star sits under it)
- [x] P236 Match Three Theme Builder preview and Play cards show old pictures (done 2026-12-06: the preview already showed her gems; the game card with no theme now shows her gems too)
- P238 Bigger power-up cards on upright iPads (checked 2026-12-06 at 820x1180: the power-up card is already about three quarters of the screen width; no change made, tell us if it is a different card)
- P202 All Classic assets for published games in the brand-kit style
- P203 New Board Game cover
- P205 Mockups to you before any preview or main link
- P206 Leftover non-kit power-up art: recheck

## Waiting on you
- Community theme guidelines; beta criteria; legal entity (LLC); affiliate decisions
- Domain, then Google Workspace, Stripe and the other accounts (the marketing engine and email need these to read live data)
