# Build queue

The owner's open requests, in the order they get built. Her words are quoted
exactly; nothing here is dropped without her OK. Tick an item only when it is
built, checked in a browser at every device size, and pushed. The live site is
not rebuilt to the new direction until she asks for the push (preview branch
only, never main without her approval).

Always active (owner, 2026-11-27: "find and carry over any exisiting queue list items from other gamify chats here. always show an active queue"): every Gamify chat reads this file first, carries over open items from other chats, and every final report shows the open items.

## Active now

- 40 (audit against the design references) and K (below). (2026-12-06: 40 is done, see 115.)

Source messages: 2026-11-24 (owner, two messages in the marketing-team session,
plus the hand-off from the "Game recreations" session).

## A. Game mockups on /brand (Game mockups tab)

1. [x] **Power-ups always on top.** "power ups should always be top layer, never
   cut off by frame borders." Every power-up card and icon, in every mockup and
   view, sits above frames and borders and is never clipped (e.g. the Swap
   Spinner arrows over the card edge).
2. [x] **Board side panel order.** "stack in this order: leaderboard players,
   power up, die. remove how many squares to go." Board Game: players first,
   then the held power-ups, then the die; no "12 to go" text on the rows.
3. [x] **Match Three strip.** "for match three, put meter on top, adding in the
   moves following my designs. xp as a number on the top of the rigth followed
   by power ups that are center aligned to the xp text." The meter (with the
   moves in it, per her earlier tracker designs) across the top; the score
   (XP) as a number at the top right; the held power-ups under it, centered on
   the score text.
4. [x] **Same standard for every solo board game.** "follow same standard of
   design that i just explained for match three for the bubble shooter game and
   all other solo game board games like this in the future." Bubble Pop first;
   becomes a Brand Kit rule for all future solo board games.
5. [x] **Bowling redesign.** "massive improvements needed for bowling layout and
   design. refer to baamboozle bowling more." Rebuild the layout from a
   description of how that style of classroom bowling game plays and reads
   (big lane, clear turn, simple team scores); reimplemented from scratch, no
   copied art, code, names or look (standing legal rule).
6. [x] **Territory: her assets, Classic look.** (owner 2026-11-26: "territory is good to go") "for terretory, i need you to
   take the assets i uploaded and just apply the classic theme to those, not
   redesign new." Use her uploaded cats, mice and room pieces as they are; only
   apply the Classic treatment (outline, palette, flat fill) to them. No newly
   drawn animals. Classic Art Director PASS before showing her.
7. [x] **Question Tracker revert.** "star question tracker still needs to be
   reverted back to my old one." Find her favorite earlier version (git
   history; her note "this version of the question tracker is my favorite")
   and restore it.

## B. More screens tab: approvals and changes

Approved as shown (mark approved in the Approval tab): Settings, Student choice
board, Eyes up here, Share Mirror, Loading, Page not found, Something went
wrong, Import spreadsheet, Teacher account, New Theme Builder, Pick a game,
Help Center ("LOVE the new help center"), Legal pages, Form, Theme guide,
Device check (in Help).

8. [x] **Class check-in:** approved "but updated with smile emoji faces
   instead". Swap the check-in faces for smile emoji faces.
9. [x] **Empty states:** "merge the empties concept into the teacher
   dashboard/home".
10. [x] **Owner desktop:** "add owner desktop to my developer view". The
    owner-desktop mockup goes into the real developer dashboard (/owner).

## C. Public pages tab

Approved: Home.

11. [x] **Features page:** remove the text headers and pills above the title.
    Universal rule: "NEVER do that ... its an AI tell ... remove from
    everywhere and never have any unecessary, redundent text and headers like
    that."
12. [x] **Pricing:** approved except the title must say what the page is:
    "Plans and pricing".
13. [x] **Wording:** never "questions teachers ask" (or similar). A link to
    Help is fine, but not with that wording.
14. [x] **Research page (not approved):** "needs serious updates to make it look
    more professional research focus, whilke simply highlighting why it
    works. collapsable text. list views."
15. [x] **Left-align page titles** and the subtext that follows (public and
    teacher pages).
16. [x] **Left-align menu dropdowns** like on the Themes page.
17. [x] **Themes as a page:** "themes can otherwsie be added as page".

## D. Universal rules (apply everywhere, now and later)

18. [x] **Link generously.** "add lots of buttons and links to other pages
    within the gamify site. like when help pages are noted and such."
19. [x] **Never break a word across lines.** "never break up text within a word
    to drop part of the word to the next line." No hyphenation or mid-word
    wrapping anywhere (CSS rule plus a check).

## E. Carried over from the hand-off

20. [x] **Browser tests green** after the card-choice change (setup tests must
    tap a card before Next); then a GitHub check run.
21. [x] **Card-choice steps start unpicked** (built 2026-11-24): verify in a
    browser on every device.
22. [x] **Slow-device check:** (owner 2026-11-26: okay) (simulated run passed 2026-11-25, docs/slow-device-check.md) a test round on a slow school Chromebook and a
    projector (suggested by the build session; needs her or a beta classroom).
23. [x] **Rebuild the live site** to the new direction: only when she asks for
    the push after approving /brand.

On hold until her explicit approval: Game Lab games, hidden games.
Dropped: OmniRoute (her call, 2026-11-24).

## F. Live-site rebuild to the approved /brand design (owner, 2026-11-24)

Her words: "make sure all the pages i approved push to main, replacing old
pages as relevaant. make sure the new design pushes to main with all new
components, unviersal pages, colors, etc." and "all of the new components in
the brand look amazing. lets push them to main". Each batch: build on the
preview branch, check every device size in a browser, run the tests, then push
to main (approved). The Game Lab and Territory stay off main.

24. [x] **Batch 1, colors and type:** the New direction palette (Grape and
    Lavender main purple, Sky and Blue crystal, the bright and pastel pairs,
    Nature tones, Ink #1d1a33, Paper, Cream) as the site tokens; Grow Year
    titles in capitals with the logo G; ink edges and press shades.
25. [x] **Batch 2, universal game components:** top strip and meter, tool
    buttons (Hint, Settings, Full screen, Close), scoreboard rows, power-up
    cards, results box with stickers, pause, hint card.
26. [x] **Batch 3, universal views:** welcome (with the portrait and phone
    order), how will you play, share a join code, question set picker,
    options, teams and players, power-up setup, how the class plays, question
    screen, settings panel, loading, page not found, something went wrong.
27. [x] **Batch 4, student screens:** join, name pick, lobby, choice board,
    eyes up here, share mirror, class check-in (smile faces).
28. [x] **Batch 5, approved public pages:** Home, Plans and Pricing, Help
    Center and articles, legal pages, forms, theme guide, device check,
    Themes; Features and Research once their fixes are approved.
29. [x] **Batch 6, teacher pages:** dashboard home with the first-day empty
    states, Pick a game, Import a spreadsheet, Account, Theme Builder.
30. [x] **Batch 7, game boards:** each live game's in-play screen matched to
    its approved mockup (Board Game, Match Three, Bubble Pop, Bowling, Game
    Show, Four in a Row, Question Tracker).
    - Bowling built (2026-11-24): cream confetti wall over a Lemon rail, Lavender
      floor, big Peach lane with clean white Pink-striped pins, flat brand balls,
      player list left with the turn player's frames (X, / or total), power-ups
      right, the frame meter alone on top; result pills in Grow Year (the neon
      alley signs retired from play). Checked at 1280x800, 1190x540, iPad both ways.

## G. From the competitor research (owner, 2026-11-24)

Her words: "based on the research in the table above, i dont want any power ups
with stealing. in any instance where there is a timer, i want the ability to
turn it off so its not a time based requirement. I love our preview of the new
teacher portals. in it, i want to make sure we have live view of the whole
class on one question. folders and editing question sets."

31. [x] **No stealing power-ups, anywhere:** remove every power-up that takes
    points, cards, pieces or places from another player or team (steal, swap,
    sneaky magnet style), in live games, the shared power-up set, mockups and
    theme kits.
32. [x] **Every timer can be turned off:** any game, question or round with a
    clock gets a setting to switch the clock off, so nothing depends on time.
33. [x] **Teacher portal mockups:** a live view of the whole class on one
    question (who answered what, right now); question set folders; editing
    question sets in the portal.

## H. The new look on every page (owner, 2026-11-25)

Her words: "apply the new mockups that are in the brand page to the main site"
and "the new theme should cover all pages like the mockups".

34. [x] **Classes, Class page, Student page** to Teacher portal mockups 3a, 3b, 7c.
35. [x] **Create an Activity and the teacher's live views** to mockups 4, 5, 5b (the whole class on one question).
36. [x] **Question sets (with folders) and the set editor** to mockups 6a, 6b.
37. [x] **Reports and the print report** to mockups 7a, 7b, 7d, 7e.
38. [x] **Achievements page** (mockup 8) and a sweep of every other page still in the old look.

## I. Design crew reference standards (owner, 2026-11-26)

Her words: "tell the design crew to follow this advice- For animations, copy
Apple. For onboarding, copy Duolingo. For UI design, copy Linear. For
typography, copy Pentagram. For minimalism, copy Muji. For search and filters,
copy Airbnb. For art direction, copy Aesop. For dashboards, copy Notion. For
landing page layouts, copy Stripe. For micro interactions, copy Framer."

39. [x] **Brief the design crew.** The list is in the Design Chair, Classic Art
    Director and accessibility agent files and in docs/design-system.md.
    "Copy" means study and match the quality and principles (pacing, layout,
    restraint, motion feel); we never copy their code, assets, art, wording or
    brand (legal rules in CLAUDE.md). Every review now names the reference used.
40. [x] **Audit against the references** (done 2026-11-27: five findings as mockups on /brand?tab=audit, waiting for her yes or no on each): onboarding and the new sign-up welcome
    screen against Duolingo (first win before account, one choice per screen);
    the Home, Features and Pricing layouts against Stripe; the owner and
    teacher dashboards against Notion; set and theme search/filters against
    Airbnb; motion against Apple and Framer. Findings go to the owner as a
    mockup on /brand before anything live changes.

## J. Owner requests, 2026-11-26 (evening)

41. [x] **Developer portal redesign.** "i need the design team to improve my
    developer portal. i need it spaced out simpler, card style dashboard. make
    the views more visual and make it simple, adhd friendly. do research and
    apply simple views. use figma where you can and other"
42. [x] **Make a join code does nothing.** "make a join code doesnt work on
    click" (Game Show, How Will You Play, Share a join code).
43. [x] **Picture cards: big title, subtext on tap.** "set as rule that when
    cards are like this that the title text shows larger and subtext only shows
    when the card is clicked. aslo, shorten category subtext." (Game Show
    Board step: Surprise cards, Category grid.) Universal rule.
44. [x] **Question set picker bar in one row.** "this bar needs to be even in
    one row. make a new button called filters that will include subjects,
    grades, tags, etc. and replace those on the current bar. it should just be
    the sets toggle, search, filters. search should be large and fill the space
    between the two"
45. [x] **Live link is not the approved menus.** Audited 2026-11-27 against
    /brand Universal views 1-7. Fixed on the preview branch: marbled ground,
    title row (title left, approved meter centered, Settings, Full screen,
    Report, Close right), "How do you share?" on a paper card with a checked
    Mint pick, Share a join code as its own step (code big on a paper card,
    after the questions), set picker in even rows of three with Made dates and
    a Mint tab, Options cards two side by side, Power-ups last before Play,
    step names Question set and Options, the site links on start menus. Open
    (to confirm): team names (silly name dice vs the mockup's Team Purple /
    Sky / Pink), the Game Show cover art. Live on main 2026-11-27 (owner:
    "push to main"). "what is currently live on the
    link is NOT the approved menus !!!!!!!!!!!!!!" Compare every live menu to
    its approved /brand mockup and fix each difference.
46. [x] **Tell Gamify flag at the far right** of the top bar.
47. [x] **Home hero cards larger and spaced out.**
48. [x] **Home How It Works:** no tape; Step chips in Grow Year.
49. [x] **Compare Every Feature** doc table updated to her plan rules.

## K. Owner requests, 2026-11-27

Her words: "1) improve this banner so its visual and more promotional. i dont
want it to be called founding subscriber. no subscriber, think more cute about
like first gamers sale or something. i want it to be larger, use more of
bright colors from our pallette. 2) remove "Nothing is ever deleted" label from
everywhere. 3) ... the goal is that we will apply psychology to get people to
upgrade and not state why people upgrade. this should be something visual
maybe a gallary carosel where we can show people/students making themes and
getting engagement from their students by participating in the game 4) ...
improve the layout of the question set section to be more like this. 5) ...
make the bowling game lanes like this. 6) ... these are the kind of photos i
want in the carosel and promotional otherwise."

50. [ ] **Player One Sale banner** (renamed from Founding Subscriber, code
    PLAYERONE10): big Lemon card, Grape 10% off sticker, Pink name chip,
    confetti, days-left chip, renewal line kept. Built; to check in a browser. (2026-12-06: built and on main; browser check and review pending; src/public/LaunchSaleBanner.tsx)
51. [x] **"Nothing is ever deleted" removed** from pricing chips, the compare
    chart, the upgrade box, the beta page and the /brand mockups.
52. [ ] **"Made by your class" carousel** on the Features page (owner: "remove
    plus and pro tag and put this on the features page, not pricing"); the
    "Themes are why teachers upgrade" line is gone from Pricing: draw it, snap it in, play it, pick the next one.
    Drawn stand-ins until released beta photos arrive. Built; to check. (2026-12-06: built and on main; browser check and review pending; src/public/FeaturesPage.tsx)
53. [ ] **Question sets as a card wall** (her screenshots): My sets and the
    library as masonry picture cards, a headed search panel at the left of the
    library, and the ready-made set preview as a left panel with big buttons
    plus every question as a picture card. Built; to check. (2026-12-06: built and on main; browser check and review pending; src/teacher/QuestionSetsPage.tsx)
54. [ ] **Bowling lane like her reference**: honey wood lane, thick Orange
    gutter rails, an Orange pin-deck arch, a Grape squiggle carpet, five
    colored aim zones near the foul line (no numbers on them, Golden Rule:
    to confirm). Built; to check on every device and with the Classic Art
    Director. (2026-12-06: built and on main, src/games/bowling/alley.tsx; browser check, review and the Classic Art Director pending)
55. [ ] **Beta photos**: shot list and release rules in docs/photo-brief.md;
    the release form is drafted in docs/photo-release.md (owner: "draft me a
    photo release"); the attorney reviews it, then it becomes a beta step. (waiting on you: the attorney reviews the photo release, docs/photo-release.md)
56. [ ] **Compare Every Feature edits** (owner, 2026-11-27, marked-up
    screenshots): crossed-out rows removed (new games early, on the big
    screen, in pairs, sign-in pictures, theme guide templates, a code to play
    on their own, every guide); circled rows combined (live class lobby;
    groups and a set for each student; choice boards with themes; question
    and student reports); "All games"; Free reworded to show value (quick
    play, no setup, no list to keep, roll a fun name); Plus 30 students per
    class, Pro 60, Pro 5 sets per student; Lock message default (Plus) or
    your own (Pro); report history 24 hours; new Privacy and data section
    (fresh lobby code every plan, Account data, No ads, ever); no pricing rows.
    Built; to check. (2026-12-06: built and on main; browser check and review pending)
57. [ ] **Pricing and Features scan at a glance** (owner: "easy to visually
    scan so dont be too heavy on text and use expand/collapse carrots, lots of
    professional spacing, and easy visuals"): compare chart topics fold with
    carets and an Open all button, row meanings moved into (i) tips, the
    always-free list folds, fair-play reasons fold, More boxes get carets,
    wider section spacing, shorter intro lines. Built; to check. (2026-12-06: built and on main; browser check and review pending)
58. [ ] **No subtext under teacher page titles** (owner: remove "All 8 games.
    Pick one to start an activity, or see how it plays" "and all other subtext
    in that format from the teacher section. including the username on the
    account page"). Built: PageHeader no longer takes a subtitle. (2026-12-06: built and on main; browser check and review pending)
59. [ ] **No upgrade banners on upgraded plans** ("for plans that are already
    upgraded, dont show upgrade banenrs"). Built: Upgrade buttons show on Free
    only; limit notes on paid plans are a plain line; nothing shows while the
    plan loads. (2026-12-06: built and on main; browser check and review pending)
60. [ ] **Fair play becomes "Every Game Comes Loaded"** ("combine with other
    great features and have something more visual ... in a better format"):
    a bento of the Classic power-ups, a classroom photo slot (drawn stand-in
    until a released beta photo), the shared game pieces, and the six
    fair-play promises as icon badges. Built; to check. (2026-12-06: built and on main; browser check and review pending; src/public/FeatureBento.tsx)
61. [x] **Pricing promise chips removed** (No card needed, Cancel any time,
    Accessibility free): "remove."
62. [ ] **Compare chart tidy** (owner, 2026-11-27): title "Compare Features";
    no Open all button, no "Open a topic" line, no "X features" on the bars;
    a plain caret (no circle or white background); "Students" with Free "No
    class list"; Free sign-in "Type a name or use a random one". Built; to check. (2026-12-06: built and on main; browser check and review pending)
63. [ ] **Features page top trimmed** (owner: "remove the highlighted text and
    most default subtext in that manner. remove the tabs like 'the games' and
    shift the next section menu higher"): title and the two buttons only, no
    jump tabs, no intro lines under the section titles, the games start
    higher. Built; to check. (2026-12-06: built and on main; browser check and review pending)
64. [ ] **Features page scannable** (owner: "I don't want unnecessary subtext
    underneath the title ... Lists are always great. Shorten the words ...
    more details, small text with an open caret"; "remove plays this way
    entirely"; "swap the sides of the visual for the second section"):
    plain section titles, short list items with the detail under a caret,
    Ways to Play cards as three-item lists with a Best for chip and More,
    the Class Themes demo moved to the left. Built; to check. (2026-12-06: built and on main; browser check and review pending)
65. [ ] **Home Trending Themes one at a time** ("if you are showing trending
    themes, make the layout show one at a time ... make it something people
    want to look at"): one big preview on a color stage, name large, band and
    game chips, picture buttons and arrows, turns on its own; no subtext. (2026-12-06: built and on main; browser check and review pending; src/public/PublicHome.tsx)
66. [ ] **Beta test off Research, onto Home** ("remove the beta test from the
    research. on the home page, add a section about joining our beta test"):
    Research keeps Why it works and Sources; Home has a Grape beta card with a
    3 months free sticker, You get / You do lists, the spots chip and Join. (2026-12-06: built and on main; browser check and review pending)
67. [ ] **Themes page challenge spotlight** ("remove the subtext. make the
    display for the challenge larger and more visually nice ... intreguing to
    click on"): subtext gone; a big Grape card with sparkles, an empty gold
    frame with a bobbing trophy, the Win lifetime Pro chip and See the
    challenge. Built; to check. (Her "change this setting" is read as this
    section; to confirm.) (2026-12-06: built and on main; browser check and review pending; waiting on you: confirm "change this setting" meant this section)
68. [x] **Physical or digital, everywhere** (owner to the whole team: "We are
    not saying that it needs to be drawn by hand ... the language everywhere
    says like something like create physically or design digitally"): every
    "drawn by hand" / "draw on paper" line rewritten with the mediums (paint,
    collage, clay, scrapbook paper, junk journal, found objects, nature);
    rule stored in CLAUDE.md, the marketing bible, the Design Chair and
    teacher preferences. Built. (checked 2026-12-06: no "drawn by hand" or "draw on paper" line left in src; the rule is in CLAUDE.md; on main)
69. [ ] **Challenge months** ("should not have the tag shown ... a cover image
    above the cards ... auto cycles ... When you click on each card, it
    should show on another page all of the submissions for that month ...
    easy to vote"): month cards with cycling covers open /challenge/:tag; the
    vote page drops the tags, has big numbered heart Vote buttons and a send
    bar that sticks to the bottom. Built; to check. (2026-12-06: built and on main; browser check and review pending; src/public/ChallengeVote.tsx)
70. [ ] **Beta test tab in the teacher portal** ("a list form checklist where
    it'll auto check off each step"): /teacher/beta, in the side menu for beta
    testers only; groups Before you start (art permission slips, photo
    releases, the first lesson on the Report button and feedback form), Make
    (5 question sets, themes for 5 games, one physical theme, enter the
    challenge), Play (one game a week, every game, after-game forms, ratings),
    Tell us (surveys, IT blocks). Auto steps tick themselves. Built; to check. (2026-12-06: built and on main; browser check and review pending; src/teacher/BetaChecklist.tsx)
71. [ ] **Beta language: physical mediums and the challenge** ("recommend
    different themes and art mediums, especially recommend the Theme Builder
    Challenge ... recognition on our site ... gather as many physical art
    mediums as possible"): the beta tab's art card and the beta page ask. (2026-12-06: built and on main; browser check and review pending)
72. [ ] **Developer portal executive functioning** ("someone who is
    specifically responsible for making sure that everything that is pushed to
    me with urgency is completed ... pop-ups and visual indications"): the
    Chief of Staff agent; an urgent pop-up once a day; a Do first view and a
    pink urgent bar on Home; urgent flags in waiting.ts (3 at most). (2026-12-06: built and on main; browser check and review pending; src/owner/FocusCards.tsx)
73. [ ] **Saved checklists** (final check per game, approve each Classic
    theme, 1 to 3 more themes per game, student training, help pages): the
    Checklists view; ticks are saved. (2026-12-06: built and on main; browser check and review pending)
74. [x] **Photo release in the developer portal** ("save photo release draft in
    my developer portal"): Drafts view with download and copy. (replaced by 320: Forms and paperwork)
75. [ ] **Features: The Games in arches** (covers tilted in two bowed arches,
    wiggling with a light, freeze on hover, glow when picked, no labels; only
    the board and info on white). Built; to check. (2026-12-06: built and on main; browser check and review pending)
76. [ ] **Crayon power-ups on an orange tile** in Every Game ("show my power up
    icons ... the classic crayon style should be applied everywhere"). Done on
    Features. Game Lab swept (2026-11-30, src/lab/crayon.tsx): a Lab power-up
    that does a kit job (Magnet, Shield, Extra Time, Slow-mo, Hint, One More,
    Freeze, Lightning, Prize Chest, Second Chance, Double Dice, Key, Double
    Points) wears the crayon kit picture on its card, the setup switches and
    the held list; game-only and silly ones keep their own art. Built; to
    check in a browser. (2026-12-06: built and on main; browser check and review pending)
77. [ ] **Features Plus and Pro as short icon tiles** (different words from
    Pricing). Built. (2026-12-06: built and on main; browser check and review pending)
78. [x] **Pro: "All games, and early access"** in the chart: built
    (EARLY_ACCESS_GAMES in src/config.ts opens a listed game to Pro first);
    the first game is a Waiting on you decision.
79. [ ] **Themes page challenge as an award frame** ("seriously improve"):
    Lemon card with turning rays, real looks cycling in a gold frame, "Your
    class here?" ribbon and a medal. Built; to check. (2026-12-06: built and on main; browser check and review pending)
80. [ ] **Themes cards**: smaller search text; no age or interest line; no
    "Starter theme"; the maker's name only when it is not Gamify. (2026-12-06: built and on main; browser check and review pending)
81. [ ] **Owner sign-in sized by eye**: wider card, big code box and button,
    sitting a little above center. (2026-12-06: built and on main; browser check and review pending)
82. [ ] **Theme review screen**: tap a pending theme's picture or name for a
    full preview with every piece, notes, Approve for public, Send for
    revisions (teacher sees the notes and can send again), or Decline. (2026-12-06: built and on main; browser check and review pending; src/owner/OwnerPage.tsx)
83. [ ] **Astrology on the portal Home**: a card with arrows for Today, This
    week, This month, This year (Moon of the day through her chart, timing
    windows), each with a work and money step. (2026-12-06: built and on main; browser check and review pending; src/owner/AstroHomeCard.tsx)
84. [ ] **Owner Theme Builder is the teacher's** ("needs to be the exact same
    as what users are seeing"): same menu, tabs, requests, Try it and Share;
    only the save goes to the Gamify library. (2026-12-06: built and on main; browser check and review pending)
85. [ ] **Portal colors**: brand brights on chart colors, a colored top edge per
    card and matching KPI numbers on the clean white look. A Figma-referenced
    pass on every portal page is next (owner: "use referncing sites, things
    like figma, to get visual and simple views for all pages"). (2026-12-06: the colors are on main; the Figma-guided pass on every portal page is not started)
86. [ ] **Every to-do links to where it is done** ("link in the text or with the
    button on click to where i need to go ... when its sql, give me a github
    link"): Waiting on you, Do first, the pop-up and the checklists show Go
    buttons (SQL and files open on GitHub, services open their dashboards,
    portal views open inside). The pop-up shows on every portal visit until
    each urgent item is done or removed from it. (2026-12-06: built and on main; browser check and review pending)
87. [ ] **Astrology as an advisor** ("more narrative/interpretive ... line art
    visuals of constelations"): short advisor sentences for the day, the
    week's Moon path, the month and year as advice, with a line-art
    constellation of the sign in focus. (2026-12-06: built and on main; browser check and review pending)
88. [ ] **Home cards** ("question sets created by users (not me) (filter ...
    day, week, month, year to date, all time)" and "a visual progression ...
    for the themes"): the answers card is now teacher-made question sets
    with a Day/Week/Month/YTD/All switch (needs supabase/migrations/0019);
    the themes card shows a bar: AI approved, You approved, Held for review,
    Auto struck. The AI reviewer that fills "AI approved" and "Auto struck"
    is still to build (the Theme Reviewer agent rules). (2026-12-06: on main; the automatic theme check it waited on is built (330); waiting on you: database update 0019 (Waiting on you))
89. [ ] **Floating developer menu** (magenta, double-click to open, X to
    collapse; owner only): see every page as Free, Plus, Pro or Homeschool;
    send 1 to 40 pretend students into a live code at a chosen accuracy; quick
    links. Built; to check with a real live game. (2026-12-06: built and on main; browser check and review pending)
90. [x] **Team cards like her reference**: the team picture alone (glow and a
    little bob on hover), the name centered under it on a dark ink plate with
    slight shading; the picker box shows only the player's name at the left. (replaced by 201 and 247: bare team pictures with a glow, white name input)
91. [x] **No person/computer switch**: Solo plays the computer, Share players
    are people.
92. [ ] **Question set cards spaced like her card-wall reference**: up to five
    columns, compact cards (picture or a thin color band, centered title,
    small details, counts and icon buttons in one row). (2026-12-06: built and on main; browser check and review pending)
93. [ ] **Share teams** ("improve the layout ... dramatically ... show list
    (individual card) for each player added. remove student add button on
    right"): the new team layout on top, each student on a team as their own
    card under it, and the class tools inline (class, Random, Balanced, tap a
    student then a team); the Students on teams button and its page are gone. (2026-12-06: built and on main; browser check and review pending)
94. [ ] **Pricing cards show stacked savings** ("show a minus symbol to deduct
    the Player One Sale ... cross out total ... discounts can be stacked"):
    the monthly price struck, "− 20% for a year" and "− 10% Player One Sale" in
    bright magenta, the total in Grow Year, a "You save 28% stacked" chip.
    The per-day line is gone. Did it differently: one short renewal line stays
    (first term price, then the renewal price) because a price must say what
    it renews at (ROSCA and state automatic-renewal rules). (2026-12-06: built and on main; browser check and review pending; src/public/StackedPrice.tsx)
95. [x] **Homework choices** (owner note: "for homework, teachers can set a
    choice board for a few different themes per game, OR they can set one
    theme for one game OR they can have unlimited game and theme selection
    for the students to choose from"): build the three homework modes in
    Create an Activity; marketing point: student autonomy. (replaced by 97 and 298)
96. [x] **Four in a Row on two devices test fails** (found 2026-11-27; it also
    fails on the commit before today's work, so it is older): Share a join
    code starts a local game instead of the Waiting for Your Friend screen.
    To fix next.
97. [x] **Homework student choices** (95): Create an Activity, Homework, "What
    students choose": One game, one look / One game, a few themes (students
    pick from the themes you choose) / Any game, any theme (a choice board of
    every game they can play alone, due like homework).
98. [x] **Pro early access** (78): EARLY_ACCESS_GAMES in src/config.ts opens a
    game to Pro first; the first game is a Waiting on you decision.
99. [x] **Automatic theme reviewer** (88): sharing a theme runs the three
    lanes from the community guidelines: approve (clean name, own art),
    hold for you (brands, characters, politics, costumes, photos, little
    art), strike (clear slurs or sexual words only). Unit tests added.
100. [ ] **Themes page** (owner): every game's Classic first, her library and
    approved themes, the house and starter themes, topped up with templates to
    at least 25, in pages of 25; the starter note is gone. The Quirky
    Capybaras theme is still pending in her account: approve it in Gallery
    review (it then shows here). (waiting on you: approve the Quirky Capybaras theme in review)
101. [x] **Pricing lines and total** ("3 months 5% off", "Player One Sale 10%
    off", the pill shows the sum): the sale now comes off the standard monthly
    price so the sum is true (Waiting on you: confirm the prices).
102. [ ] **Still open:** the Figma-guided portal pass (85), the design
    reference audit (40), the Four in a Row two-device bug (96). (2026-12-06: 40 is done (115) and 96 is ticked; only the Figma-guided portal pass (85) is left, not started)
103. [ ] **Affiliate program** (owner: "add a page for the affiliate program
    where itll have all the details. research ... a minimum of 10 companies
    ... we need to have a chair in charge"): the Affiliate Program Chair
    (was the Advisor) compared 20 programs in docs/affiliate-research.md
    (every figure from search summaries; outside pages were blocked, so each
    number is to confirm on the live page). /affiliates now has The details
    (commission on what the customer pays, window, hold, payouts through a
    tool, follower 10%, free Pro), the stricter rules, and Refer a friend.
    Her answers: decide pay after research; teachers with a following, every
    teacher by refer-a-friend, and "something else" (to ask); 10% for
    followers; a payout tool. Five decisions in Waiting on you. (built and on main (/affiliates); waiting on you: the affiliate decisions in Waiting on you)
104. [x] **Affiliate rules** (owner 2026-11-27: "25% for creators", "must have a
    multi month plan", "they both get 2 months free"): commission only on 3, 6
    and 12-month plans; paid on the 15th monthly after the 30-day hold; the
    page and examples follow; refer-a-friend card with the teacher's link in
    Account (both get 2 months free). Waiting on you: the payout tool and the
    Stripe coupons.
105. [x] **Developer button stays with the menu** ("button icon to stay on the
    bottom right of the menu ... click to close and use it to move. also allow
    me to move the card"): the button stays put and becomes the close button;
    the menu hangs above it; drag the button or the menu's top bar to move both.
106. [x] **Sticky note solid light yellow.**
107. [x] **Create an Activity: game second** (owner): who, game, how, questions,
    start; ways the picked game can't play show "Not in this game"; the
    choice board picks its games on the How step, starting with the game.
108. [x] **Theme Builder at big sizes** ("the shift from laptop to big screen
    sizing ... easier to navigate. specifically the previews"): the builder
    uses the full width on big screens (up to 112rem), the preview gets more
    room on very wide screens, and the tiny dots under the preview are now
    named buttons (Game, Team icons, Power-ups, board sizes) that jump to that
    screen. Checked at 1190x540, 1280x800, 1920x1080 and 2560x1440.
109. [x] **Payouts through Stripe** (owner 2026-11-27: "i will use stripe"):
    creators are tracked by their Stripe promotion code and paid to their bank
    through Stripe Connect, which also collects W-9s and sends 1099s. The
    affiliate page, the Chair's card and Waiting on you now say so. Waiting on
    you: turn on Stripe Connect and the coupons once Stripe is live.
110. [x] **Bank-only payouts are fine** (owner 2026-11-27): no PayPal tool needed.
111. [x] **Fair power-ups** (owner 2026-11-27: "always evenly distributed
    between players and of the actual power ups themselves (never have a power
    up show three times in a row), never stacked against another player. also
    remove the frequency in the theme builder entirely"): one dealer for every
    question-break game keeps each player within one power-up of the others
    (a player who is behind gets the next one for sure) and deals the items
    from a shuffled bag, never the same one twice in a row; Game Show cards
    and Castle Quest squares hold each power-up evenly and never the same one
    side by side; Cast and Catch items are equally likely; Tornado and Shield
    (Castle Quest) are gone because Tornado moved other players. "How often"
    is gone from the Theme Builder; teachers switch power-ups on or off in
    the game menus.
112. [x] **Portal pass, first round** (85): every portal page checked on
    screen. Pages now fit their content (no tall empty white box), and empty
    or waiting pages (Subscriptions, Growth chart, Access codes, CEO Agent,
    Tell Gamify reports, Gallery review) show an icon and one bold line in a
    short card. The "1 to 3 more themes" checklist no longer says "age bands"
    (themes are never for one grade). Next round: Marketing and Agent team are
    dense lists to turn into cards.
113. [x] **Portal pass, second round**: Agent team "Needs your answer" is one
    card per agent (its color on top, each ask with Open), laid out in
    columns; Marketing "Needs your OK" is a grid of short post cards (platform,
    date, hook, two lines of caption) that open the full post to decide. The
    affiliate asks now say 25% and refer-a-friend are set; 3 decisions left.
114. [x] **Visual and functional review** (owner 2026-11-27): 16 pages at
    laptop, short laptop, iPad and phone: no sideways scroll, no console
    errors. Fixed: Four in a Row power-ups (the fair dealer counted the
    computer, so a player stopped getting them), "Up to 0 students" on Free,
    a dead-end Beta test page (now links to apply), titles that left one
    word alone, a chart heading read as one run-on word. Updated 9 old
    browser tests to the current pages.
115. [x] **Reference audit on /brand** (queue 40): sign-up and welcome
    (Duolingo), Home, Features and Pricing (Stripe), dashboards (Notion),
    search (Airbnb), motion (Apple, Framer), each with now, the change, why
    and a before/after sketch. Fixed on the way: the welcome screen said
    "Free: one list of 0" and "the last 1 days", and Plus "unlocks every
    game" (Free plays every game); now Live mode leads Plus and early access
    leads Pro.
116. [x] **Help pages refresh** (owner checklist): how-to guides match today:
    Get Started is on Home, trying a game starts from Create an Activity,
    students on Free type a name and class lists tap name and picture (no
    PIN), homework is As homework on the How step, Tell Gamify is the flag
    button, results say New game (no Arcade), uploads are photos of any
    medium, and canceling turns extra items read-only (no "nothing is
    deleted").
117. [x] **Student training** (owner checklist): the Beta Classroom Kit
    (/beta-kit) now starts with "Your First Gamify Game", a 10-minute lesson
    (code, name, a practice question and power-ups, the gear supports, the
    flag), and a "How to Play" picture poster for pre-readers. Fixed: the kit
    said to tap a speech bubble, but Tell Gamify is the flag button.
118. [x] **Audit 5 only** (owner 2026-11-28: "from audit only push 5"): one
    shared menu entrance (src/ui/motion menuEnter: 0.25 s fade and rise, 40 ms
    stagger, nothing on Still) on Pricing, Features, Research, Beta, Welcome,
    Home, Challenge, Themes, the sale banner and every teacher page title.
    Findings 1 to 4 are dropped.
119. [x] **Hero collage**: larger covers, wider papers, a wider hero on big
    screens.
120. [x] **Cover boards match Match Three** (Game Show, Board Game, Four in a
    Row, Bubble Pop).
121. [x] **Sprinkles behind Log in and Sign up** (the pattern was hidden under
    the page color and blob ground).
122. [x] **Solid / see-through toggle** in the Theme Builder: whole circle.
123. [x] **Googler to main, and everything pushed to main** (owner 2026-11-28).
124. [x] **Theme Builder rework** (owner 2026-11-28): three tabs (Download,
    Edit, Share); Edit holds every piece and the game's own power-ups in one
    page-turn list (power-ups on their own pages); a power-up card is its
    picture with the paint button, a small Upload under it, the name, then
    Action with its description as hover text; no add, delete, motion, color,
    template label or Classic example. No Colors or Style tabs: colors, title
    font and sounds always come from Classic. Other themes never show in the
    editor; a My themes tab on the Themes page lists them. Download texts
    shortened, its intro line removed.
125. [x] **Create an Activity order**: game, questions, who, how, start; a
    game card's Start an activity opens on the questions.
126. [x] **Googler cover** in the shared board box (rule for every future
    board game, also in the classic-art skill).
127. [x] **Side menu**: no class card on any portal; more room above the
    Developer Portal button.
128. [x] **Refer a friend**: the colleague signs up for 6+ months.
129. [x] **Account plan**: Pro shows a crown and one line; other plans get
    short taped sticker cards for the plans above them.
130. [x] **Home Why it works**: UDL removed; Retrieval Practice, Just-Right
    Challenge, Low-Stakes Quizzing, Teams or Solo, each one short line.
131. [x] **Home beta section** in the scrapbook look: gingham page, taped
    paper ticket, taped perk notes with crayon stickers, sticker spots.
132. [x] **Features game card**: theme name in Grow Year between the arrows,
    the game, its ways, one line, How to play and See all themes (no theme
    guide); the Try a Theme / Class Themes section is removed; caret lists
    start with the first one open.

133. [ ] **Googler Cooperative eye pit** (owner 2026-11-30: "show googly eyes
    earned similar to this website layout [bouncyballs.org], bouncing not
    effected by sound but bouncing animation/movement when new google eyes are
    dropped in from the top ... not obstructing the counter on the bottom.
    change the counter to just the total count in grow year font '11/100'"):
    src/live/GooglyPit.tsx, her Kenney eyes rolling and bouncing on a canvas
    above the counter; each drop makes the pile hop; Still settles at once.
    Built; to check in a browser. (2026-12-06: built and on main; browser check and review pending; src/live/GooglyPit.tsx)
134. [ ] **Googler Competitive eye columns** ("student names should show on
    the bottom of the screen (top 10) and the googly eyes theyve earned should
    appear almost like bar graph columns above their names. two eyeballs to a
    row"): src/live/GooglyColumns.tsx, eyes drop and spring into place,
    columns slide when the ranking changes. Built; to check. (2026-12-06: built and on main; browser check and review pending; src/live/GooglyColumns.tsx)
135. [ ] **Googler live screen ground** ("same color as the background color
    of the googler game (not the eyes, but the main color)"): #f6f0e4, a
    teacher's stage color still wins. Built; to check. (2026-12-06: built and on main; browser check and review pending)
136. [ ] **Developer menu live progress** ("actually shows the progress of a
    live mode. let me set a setting for time and match the percentage
    accuracy"): pace and play-time sliders, every bot held at the set
    accuracy, Googler bots earn googly eyes (they sent none before, so the
    goal stayed at 0), live totals in the menu, the code fills itself in on a
    host screen. Built; to check. (2026-12-06: built and on main; browser check and review pending)
137. [x] **UI click much quieter** ("decrease the volume of the main ui click
    dramatically"): the tap sound plays at a fifth of its old volume. Built;
    to check by ear. (replaced by 167: no UI sounds at all)
138. [ ] **Create an Activity is the main setup** (owner 2026-11-30): a game's
    button says Play; a game opened from an activity, code or link skips the
    steps already decided (questions, way to play, theme) and just starts when
    nothing is left; Games and Play open a game with its quick start steps
    (Quick play on each Games card). Built; to check. (2026-12-06: built and on main; browser check and review pending)
139. [ ] **This device**: Share is "This device" everywhere (any computer, iPad
    or board, a group or one student with you); Live's shared view is "the
    class screen"; Create an Activity has Who: This device and How: Solo on
    this device. Built; to check. (2026-12-06: built and on main; browser check and review pending)
140. [x] **No click or going-back sound** on the public site, teacher portal
    and developer portal. Built; to check. (replaced by 167: no UI sounds at all)
141. [x] **(Owner 2026-12-05: the tab is Homework, see 296; per-student sets removed, see 297; choice boards for game type and themes stay)** **Class page**: Students and Assignments only (no Groups, Report,
    Progress report, Assigned sets, assigned themes, Ways to play); support
    chips one per tool with a +N chip, nothing cut off; Reports lose Small
    groups. Assignments lists everything made for the class in Create an
    Activity (homework, assigned games, a game for each student, choice boards)
    with game, questions, theme, dates, code and Copy link. Built; to check. (replaced by 296 to 298, on main 2026-12-06, PR #6)
142. [x] **Quality Reviewer** agent on staff (.claude/agents/quality-reviewer.md):
    PASS at every size before main.
143. [ ] **Question set preview** (owner 2026-11-30): smaller left panel, no
    cover, no grade anywhere, round buttons, clickable tags only, question cards
    without numbers, image only when there is one, double-click flips to the
    answer. In progress. (2026-12-06: the double-click flip is in src/teacher/SetPreview.tsx on main; the rest not checked; browser check and review pending)
144. [ ] **Reports** (owner 2026-11-30): tabs Overview and Activities only.
    Activities lists every activity played; each opens a detail view: who
    (whole class, one or any students), raw score, percent right, first try,
    average time, average tries, the hardest question with its most common
    wrong answer, every question as a list sortable least to most accurate,
    slowest, set order; each student's row; Print or save as PDF. Built; to
    check. Next: assigned but not yet played activities and homework in the
    list; research notes in docs/report-research.md. (2026-12-06: built and on main; browser check and review pending)
145. [x] **Home dashboard** (built 2026-11-30, checked at 1440x900 Plus, 1190x540 Pro, 820x1180 Free: Themes to try row of six, an idea from the blog cycling beside the portal places, With Pro locked features with Upgrade to Pro on Free and Plus): four shortcut cards in brand colors (built); a
    blog card that cycles articles; one row of game covers in different themes
    (recently played, you may like); a Pro feature or two shown locked on Free
    and Plus with Upgrade to Pro.
146. [ ] **Games page buttons**: Play (quick start, Gamify yellow) and Create an
    activity (built); less dark purple as the only accent, everywhere. (2026-12-06: built and on main; browser check and review pending)
147. [ ] **Developer menu**: no My plan; the owner always starts on the Pro view
    (built). (2026-12-06: built and on main; browser check and review pending)
148. [ ] **After her final design and sound edits on each game**: update every
    game's How to play guide with the new pictures (owner to-do; also in
    src/owner/waiting.ts). (waiting on you: your final design and sound edits on each game)
149. [x] **Googler setup glitch** (fixed 2026-11-30: the two-column test read the body, which two columns narrow; it now reads the card. Checked steady at 1920x1000, 1880x830, 1600x760, 1280x720 and 1190x540) (screen recording 2026-11-30): the Options
    page flips between layouts and the step meter jumps; the Power-ups page
    is cut off at the top and bottom. Fix the measuring loop and fit the cards.
150. [x] **Googler play** (built 2026-11-30, checked at 1440x820: one starting row, outlines in each shape's deep shade, number keys place a shape, eyes only in rows, eyes pop before the row clears, every suggested spot is one of the two best for clearing rows): type the number of the shape to place; shape
    outlines are the darker shade of their color, never black; start with one
    row at the bottom; googly eyes only come up in rows, never inside a
    dropped shape; collecting eyes plays a pop, then the row clears; placement
    suggestions always aim at clearing rows.
151. [x] **Question screen** (built 2026-11-30: dialogs open with focus on the box, so no ring on the flag; letters in Grow Year, black; the question sits on the game's own ground, never its board; checked on Googler. Games that paint their ground in a child element mark it data-game-ground, Googler done, others to sweep): no double circle on icon buttons (the flag); the
    question background is only the game's background, never the game board
    (themes with a board drawn in use a part of the picture the board does not
    cover); answer letters in Grow Year, black.
152. [ ] **Classes optional**: never make a teacher feel they need a class (one
    student, a few or anyone with a code is normal).
153. [x] **In-game top bar** (built 2026-11-30, checked on Googler and Game Show): during play no white site bar; the Gamify logo
    sits in the top-left corner of every game background and opens the
    teacher Home dashboard (students: no link out).
154. [~] **Territory and other games without a board** (layout done 2026-11-30: live play fills the window with no site bar, the room edge to edge with no purple or right-hand cards, the goal strip on top with "1/20" left of the meter and no badge icons; checked at 1440x900. Still to do: the deeper design, animation and motion pass) (Question Tracker too):
    the game fills the whole screen (no purple border), no menus on the far
    right; the caught tracker sits on top of the background; no mouse in a
    circle icon; "12/20" on the left of the meter instead of "12 of 20
    caught"; serious design, motion and layout work.
155. [ ] **Game lengths**: every game's default settings aim at an 8 to 12
    minute game ("normal" options picked; XP and other goals set to reach in
    8 to 12 minutes); short 5 to 8, long 12 to 16. (not started as of 2026-12-06)
156. [x] **Public pages, signed in** (built: Home game cards, the Features game card and every How to play guide open the game's quick start): picking a game on a public page opens its
    quick start setup and play.
157. [x] **Teacher portal edits** (owner 2026-12-04, built and pushed the same day on
    claude/teacher-portal-ui-edits-fg6ijx): "Write/import a question set";
    Recommended themes as a slider, 5 at a time, arrows inside the card;
    info eyes work on tap; "Accuracy" and "Accuracy on first try" for Right;
    no Remembered a week later, Played at least 3 days, Time on task or live
    game locks; "Frequently missed questions"; By skill full width; the
    sticker spotlight on Achievements; no "You" title; no teacher PIN anywhere.
    Account item 3 was cut off: ask her for it.

Public pages (owner 2026-12-04):

158. [x] **Home hero paragraph** (under "every question becomes a game"): "much
    shorter. I want it to be something like Gamify turns every worksheet into an
    engaging, interactive activity." Then a punchy, almost-a-list last line:
    multiplayer on one screen, live from student devices, homework.
159. [x] **Home: no line under Start free.** "Remove the line underneath the
    start free button that says free forever for one class of 30, no card
    needed. Just remove that entirely."
160. [x] **Home game card descriptions**: keep the size, make each "just kind of
    like a one-liner of what the thing is". Never theme-specific (games are
    always rethemed): Question Tracker says "every right answer adds an item to
    the screen", never "adds a star". Sweep every game description for this.
161. [x] **Features: no sheen on the game cards.** "Remove the sheen from the
    games that are the cards. Keep everything else about them. Just remove the
    kind of like opaque glow that's on the cover of them."
162. [x] **Features: a full hero section above the games**, researched from
    strong hero sections (Figma and other product sites).
163. [x] **Features, Your question sets: a short plain comparison** before the
    collapsible lists, so "what's a question set?" has an easy answer: a
    question set is like a worksheet or any assignment, turned into a list of
    questions.
164. [x] **Features, Every game: Power-ups kids cheer for** on one line; the
    white backgrounds are true squares with the icon centered both ways to the
    pixel; drop one power-up if there are too many to fit.
165. [x] **Pricing: an info icon beside "Question sets"** in the open plan
    list, with a short hover text on what question sets are.
166. [x] **Pricing bottom: a bigger Start free button** in a bright color (built 2026-12-04: Home hero, game one-liners, no sheen, Features hero with fanned covers, question set line, six square power-ups, Pricing info icon and big pink Start free)
    different from the theme; "No card needed" stays right under it; even
    spacing between the Good to know menu and the Player One sale, with more
    room above the sale.
167. [x] **No UI sounds anywhere** (owner 2026-12-04, built the same day): "universally
    remove the UI sound effect on, click, and like back from everything ...
    Don't touch any of the game sound effects yet." The global tap/back/close/
    swipe/blip sounds and the pop-up open sound are gone from every page and
    game menu (hint, close-game and turn-card buttons too); in-game sounds stay.
168. [x] **Board zones on every background template** (teacher 2026-12-04, built the
    same day): "ensure the templates for every game are the correct sizing,
    shapes, etc. and that the backgrounds have a defined black
    square/rectangle/area for the areas that would be covered by the game
    board space". Each game's background piece carries the measured `covered`
    and `safe` areas (headless Chromium, every this-device way, at 1440x900,
    1190x540, 820x1180 and 1180x820); the printed page, digital PDF, guide,
    drawing studio and upload card draw them; the photo reader paints the
    black area over from the art around it.

## L. Owner requests 2026-12-04 (second batch)

169. [ ] **Welcome to Gamify animation and guided tour** (owner: "a welcome to
    Gamify animation similar to the achievement stickers ... on first launch of
    an account (even free) and show a guided tutorial of the platform and the
    features they have access to. always end it with 'Upgrade to - to gain
    access to -' and show in the guided tutorial (required to go through) some
    features for the upgraded plan than have a simple motion of the upgrade
    button and make it really easy to upgrade right then"). Sticker-style
    celebration, then a required step-by-step tour of what their plan has, a
    few locked features from the next plan, ending on "Upgrade to {plan} to
    gain access to {features}" with a gently moving Upgrade button that opens
    checkout in one tap. Replaces the welcome screen guesses. (not started as of 2026-12-06: only the Get Started checklist exists)
170. [x] **School network fixes before the beta** (owner: "Every school network
    block should have a recommended fix based on the games we reference before
    we launch for beta"): for every host, font, sound and API each game loads,
    list what school filters (Securly, GoGuardian, Lightspeed, Cisco Umbrella,
    Fortinet, iboss) commonly block and the exact allowlist entry or fallback,
    on the IT page.
171. [x] REVERSED by the owner 2026-12-04 ("cover only where the game is with a black area. otherwise, no checkers or anything so the space is actually usable"): checks, outline and notes removed everywhere; only the black board area stays. Was: **Cut-off areas as a gray checkered pattern with a solid black
    outline** on every background template (owner: "include gray checkered
    area on all areas that will be cut off with solid black outline"):
    measure each game's real crop on 16:9, 4:3 and iPad portrait, and replace
    the dashed safe line with the checkered cut-off area. Built 2026-12-04:
    crops measured in the running game at 1440x900, 1366x768, 1190x540,
    1920x1080, 820x1180 and 1180x820 in every this-device way; checks with a
    solid black outline on the printed page, the digital PDF, the guide, the
    upload card and the drawing studio ("May be cut off" tag, never on the
    black; on paper the note sits outside the art). With the owner's same-day
    follow-up ("the game board ... is the only thing that should be blocked
    out"), each background's black area is now one zone, the board's own
    shape where it sits on every screen (no scoreboards, trackers, dice or
    progress bars), and backgrounds are about 1280 px on the long side (Game
    Show 1280x720, 4:3 games 1280x960, 16:10 1280x800, Lunch Rush 1260x840;
    Bowling and Road Hop stay 1000x1300). The photo reader takes the checks
    and outline back out (gray squares lightened under crayon, plain checks
    back to paper); blank checked bands stay paper, since filling them from
    the art left streaks on a colored test page. Game Show's board zone was
    measured with the top progress bar still in; re-measure once it is gone.
172. [x] **(Replaced by 210 and the Classic redesign 202-218, owner 2026-12-05)** **Board rebuilds follow the new brand package** (owner: "do what is
    synonymous to the new brand package. game show is fine with pink"): the six
    mockup-vs-old-rule spots resolve to the Brand Kit; Game Show keeps pink.
173. [ ] **Welcome tour, beta: every feature** (owner: "the beta test is all
    features and all features must be interacted with within the first month");
    the beta checklist tracks first use of every feature in month 1. (not started as of 2026-12-06)
174. [x] **How to Play guides and piece sizes up to date** (owner 2026-12-04, built the
    same day): "review all so their how to play guides, the sizing of the theme
    templates, etc. are all up to date -- take this for inspo" (a help-center
    game overview; structure only, nothing copied). Every guide now follows one
    shape: goal, Ways to Play (Share/This device, Solo, Live, Homework, checked
    against each game's modes by a unit test), How a Turn Works, What Is on the
    Screen, Power-ups (built from each game's manifest, with how they are earned
    and used), Rules, Teacher Settings, Teacher Tips. Text re-checked against
    each game as it plays now (Game Show's six power-ups and no lucky card,
    Board Game's five power-ups and tap-to-use tray and exact roll, Googler's
    three numbered shapes, Match Three moves and board size, Bubble Pop rounds,
    Four in a Row join code and Pop Out, Question Tracker's streak items); no
    theme piece names in descriptions ("an item", "chasers and runners").
    Help screenshots retaken. Piece sizes measured in the real game with a
    marker theme at three devices: Game Show grid square 300 x 220 (was
    300 x 180), Match Up tiles 450 x 150 (was 400 x 160), Cast and Catch rod
    270 x 300 (was 300 x 300); every other token, card, tile and item matched.
175. [x] **Join screen: "can't reach Gamify" instead of "wrong code"** (from 170).
    When the cloud address is blocked, `game_by_code` fails and every student
    sees "That code does not work" (`code.problem.unknown`). Tell a network
    failure apart from a missing code and show a picture-first "Ask your
    teacher: the school network is blocking Gamify" with the IT page link for
    the teacher.
176. [ ] **Live games: a fallback when the WebSocket is blocked** (from 170).
    `src/live/channel.ts` has no fallback when the Realtime socket never
    reaches SUBSCRIBED (SSL inspection, WebSocket blocks). Detect it within
    about 8 seconds (as `StatusPage` does), tell the host in plain words
    ("Live connection blocked on this network: play on This device, or send
    the IT page"), and research an HTTPS polling fallback (short polling of a
    table or a Vercel function) so lobbies still fill on strict networks. (not started as of 2026-12-06: src/live/channel.ts has no blocked-socket check)
177. [x] **Copy link says "copied" even when the clipboard is blocked** (from
    170). `src/teacher/HostDialog.tsx` calls `onCopied()` whether or not
    `navigator.clipboard.writeText` worked (and when clipboard is undefined).
    On failure show the link selected in a box to copy by hand. Sweep the
    other copy buttons (ClassPage, SetEditorPage, AccountPage) the same way.
178. [ ] **Device check tests the school network like the referenced games'
    check pages** (from 170). `/check` only fetches `/favicon.png` from the
    same site. Add checks for the cloud over HTTPS, the live WebSocket held
    open for a minute, one picture host and `/api/tts`, then a plain "send
    this to IT" summary naming each blocked host (the referenced games ship
    a check page that IT can read). (not started as of 2026-12-06: /check has no network checks)
179. [x] **"Tap for sound" hint when sound is blocked** (from 170). When the
    AudioContext stays suspended or `play()` fails with NotAllowedError
    (autoplay policy), show a small speaker icon to tap instead of silence.
    Must stay icon-first for K-3 and respect the no-UI-sounds rule (167).
180. [ ] **Tidy placeholder when a question picture is blocked** (from 170). (built 2026-12-06 on the branch, review pending: the shared Gif picture shows a dashed picture box with the description as its name, in the question card, results, flashcards, set picker, mirror, Bingo and Balloon Pop; e2e pictures.spec.ts at all three sizes)
    If a GIF or photo host is blocked the image fails; confirm `Gif` and
    question images show a neat themed placeholder (not a broken-image
    icon) and keep the question words readable. Check, then fix if needed.
181. [ ] **Recategorize learngamify.com as Education before beta** (from 170).
    Once the domain is live, submit it to the main school filter makers'
    recategorization forms (see `docs/school-networks.md`) so new-domain and
    Games-category blocks do not hit beta schools on day one. Recheck the
    category a week later. (waiting on you: the domain going live)

## M. Audit 2026-12-04 fix list (docs/audit-2026-12-04.md), top priority

- [x] 182 XP ticks up with the shared TickNumber in every game; remove every "+N" pop-up (audit A1)
- [x] 183 Power-up pop-up closes on a tap anywhere, no X, no OK, one shared card (A2)
- [x] 184 One shared game message pop-up in every game (A3)
- [x] 185 One question screen for solo and share, the same header with the player's piece (A4)
- [x] 186 Question Tracker question background: no night sky, no hint bulb over it (A5)
- [x] 187 One shared scoreboard shell (Four in a Row, Bowling) (A6)
- [x] 188 Bubble Pop (and Googler, to confirm) on the solo standard: XP in the meter, move stars, centered board (A7)
- [x] 189 Territory uses the shared meter (A8)
- [x] 190 Power-up setup card text never cut off (Bowling at 1190x540) (A9)
- [x] 191 Theme Builder says "question background"; it shows as an upload card with a question box preview, every game (A10, A11)
- [x] 192 No cover image piece in any game; covers are the standard cover retextured (A12)
- [x] 193 Theme Builder previews match the real games at real relative size (A13)
- [x] 194 How to Play power-up lists match what plays (A14)
- [x] 195 Options card rows line up (A15)
- [x] 196 Retire the read-first copy in the blog and reports (A16)
- [x] 197 Board Game: circle Classic pieces, no mat behind the squares, flat background; Game Show: no grid square piece, card back "Pattern only"; spinner arrows, timer and finish line fixed black outline (single-game list in the audit)
  - Done 2026-12-04 (branch fix-themes). Still open: the Bubble Pop and Googler previews and Bubble Pop's pink dashed danger line (finish line rule) wait for the work that owns those games. The Board Game Finish square stays themable (owner decision, 2026-12-04: the fixed black outline is for finish lines, spinner arrows and the timer, not the Finish square piece).
  - 182-184, 188 done 2026-12-04 (branch fix-juice): Bubble Pop's danger line is now a fixed black dashed outline in every theme. Still open: the Bubble Pop and Googler Theme Builder previews.
- [x] 198 "FIX THIS SIZING AND FORMATING FOR THE BACKGROUND IMMEDIATELY", "SAME WITH QUESTION BACKROUND": Background and Question background template pages print sideways and fill the sheet (no small strip with empty space)
- [x] 199 "LOOK AT HOW THE FORMAT IS ALL WRONG IN THE PRINT PREVIEW": every printed template page fills its whole sheet, never shrunk or shifted
- [x] 200 "THE BLANK PAGES BUTTON NEEDS TO TURN INTO DOWNLOAD PDF": Download PDF (one Letter PDF of the printable pages, ready at 100%) on the Theme Builder Download tab and the pages screen
  - Done 2026-12-04 (branch claude/beautiful-goldberg-lgecjb). Open question for her: keep a link to view the pages on screen from the builder (now reached through Theme guide), or PDF only.

## N. Owner requests 2026-12-04 (evening)

- [x] 201 "remove circles around icons. just have a little glow boarder on select. no circle placeholder otherwise." Universal (shared TeamBadge and TeamSetup): no ring around themed team pictures anywhere; the picture pickers show bare pictures with a small glow on the picked one.

## O. Owner answers 2026-12-05

- [x] 202 4:3 backgrounds print sideways ("yes"): Board Game, Four in a Row, Match Three, Bubble Pop, Googler.
- [x] 203 "offer download and also view how to guide for the game which will have the classic theme": Download PDF plus a How-to guide link on the Download tab and the template pages.
- [x] 204 Classic team badges: "show me a mock up" (mockups/team-badge-mockup.png sent; waiting on A or B).
- [x] 205 Board Game pathway: "keep the board game tiles square but i want the pattern of the board (pathway i guess) to be curvier, more squiggle variety to the lines. make sure each pattern for each game board length is different. show me mockups (2 options for each size) before pushing so i can decide"
- [x] 206 "REMOVE CUSTOM POWER UP FROM ALL GAMES. the only custom will be the retexture/retheme of the designs for the power ups we have set as default for the game." (no custom power-up slot in any game, template, guide or builder)
- [x] 207 "in the theme builder itself, the user should NOT be able to change the action of the power up. they should only be able to rename and retexture and i want the input on the theme builder to look more like image 3" (the standard piece card: dashed upload box, paintbrush, color dot, label) plus a name field.
- [x] 208 "note that all default power ups are required to be on the theme builder"
- [x] 209 "community public themes MUST have all items rethemed (renaming is not required) to qualify for public"
- [x] 210 Reviewer FAIL on 202: sideways 4:3 drawings must actually be bigger (taller drawing area on sideways pages); downloadHint says How-to guide; space under the preview chips on phones.
- [x] 211 Board Game: "with the new board game squares not having a defined space, remove the black game board space holder from the theme builder templates. now the whole background should be designed"
- [x] 212 "YOU MAY NEVER HAVE MORE THAN ONE OF THE SAME KIND OF POWER UP (SEE TREASURE CHESTS) AND NEVER HAVE CLASSIC POWER UPS THAT ARENT ALIGNED WITH MY THEME BRAND KIT FOR THE TEXTURE AND COLOR" (Game Show's Treasure Jar removed; one power-up per kind in every game; Classic power-up art in the brand kit palette and crayon texture)
- [x] 213 "Make only one main guide for each game": How to Play and the theme guide are one How-to Guide per game (/blog/how-to-play/:game, design part at #design); old theme guide addresses open it.
- [x] 214 Pricing chart "Live class lobby" row: "this is confusing" (Free cell said "Students join on their own devices" beside Plus/Pro checks). Free now reads "Codes: each student plays at their own pace"; the tip says the whole class plays at the same time.
- [x] 215 "theme guides should only be availabel to paid plans except for the game show one which is availble for free" (the design part of each How-to Guide is locked on Free and signed out, except Game Show)
- [x] 216 "I need all of the digital themes remove the dotted borders around the outside and keep the text box where it is." (digital design PDF: no dashed outline around square/wide pages; name text box stays)
- [x] 217 Territory: "don't say room, say background."
- [x] 218 Territory: "for the entrance, have the person in the digital one and on the physical one create the entrance on the background itself" (no separate Entrance piece; templates say draw the entrance on the background).
- [x] 219 Theme Builder requirement: after the background is uploaded, a red asterisk shows and "the paintbrush icon should turn red"; clicking it opens the paintbrush editor already on a toolbar "Setting" tool with a red drawing pen; she draws across the entrance ("closing the gap") and the game reads that line as where invaders enter. The theme cannot be finished until it is drawn.
- [x] 220 Territory invaders always enter by "shrink growing in": they spawn at the entrance small and grow to full size.
- [x] 221 Territory layout: "the top third of the view should be like the background. And then the bottom 2/3 is where the defenders and the invaders will be."
  - 217-221 built 2026-12-05 (branch work-territory), browser-checked at 820x1180, 1180x820, 1440x900 and 1190x540; waiting on the Quality Reviewer before ticking. Shared parts: the required setting lives in src/theme/pieceSetting.ts (any game's piece can declare one); the paintbrush editor has a "Setting" red pen; a theme picked in Territory's setup now reaches the class screen (it opened in Classic before).
- [x] 222 Board Game paths: Long A and Extra long A picked; "I always want the finish to be on the bottom right side, not the left"; Short: start left, "one loop towards the right, loop back to the left, and then it should end on the right"; Medium: "a curvy squiggle line from left to right on the top, and then maybe go back to the left bottom corner on a diagonal, and then back up to the right on a diagonal, and then straight down, ending on the bottom right corner." (mockup first)
- [x] 223 "on every theme template, show a block out rectangle for where the question card would be on the question background"
- [x] 224 "the background block out placement for four in a row is NOT accurate. ensure that all are accurate. review and then make corrections as needed before updating"
- [x] 225 "remove game board black bozes entirely as you are just continuously getting them wrong" — every game's background template, sheet, PDF, guide, upload card and studio has no black board block; the whole background is designed. The question background keeps its "Question card goes here" block (her 223 ask, not a game board).
- [x] 226 "push the rest to main" (2026-12-05)
- [ ] 227 "I want each one of the images to have one kind of general action within all of the games" (one symbol = one action everywhere; dictionary to approve first) (partly built: the chart games take one action per Classic picture from src/engine/powerSpec.ts, on main PR #2; Pinball, Lunch Rush and Farm Grow keep their own power-ups, and Pinball's Mystery Bottle and Cast and Catch's Message in a Bottle use the mystery action under other names)
- [x] 228 Match Three: "the match 3 base theme will be gems ... a specific gem that will correspond with the action" (waiting on her answer to the advice: special gems carry the universal symbol mark) (replaced by 312: her gems and specials as she drew them, on main)
- [x] 229 "Let's look at Blookit and Bamboozle. What kind of power up actions do they have? We can also have like power ups that have like negative action on, the player's XP score ... as long as there's no stealing points, I think we're okay with others." (research given 2026-12-05; new actions wait on her picks) (replaced by 231 to 245: her picks)
- [x] 230 Power-up picture actions: "Remove old boot from general. One more entirely. Two dice ... they're rolling 2 dice ... the sum is added ... Let's make lightning a negative power up. A lucky key to have a different action. What is the true difference between freeze and pocket watch? Potion, I don't like any of the actions ... I need a bulleted list of just actions I can think about." (list given; build waits on her picks) (replaced by 231 to 245: her picks)
- [x] 231 "remove Pocket Watch entirely. I don't want any time-based power-ups ... none of the power-ups can actually change the question sets, nor can they give hints ... nor can they eliminate answers. So anything that's like that needs to be removed." (chart done; games follow the chart: Cast and Catch's Pocket Watch, Match Three's Pocket Watch) (games done, on main PR #2: no game has a Pocket Watch. Still left: the /brand Match Three mockup shows one, src/brand/GameMockups.tsx) (2026-12-06: the last Pocket Watch, in the /brand Match Three mockup, is now a Double Star; no game has it)
- [ ] 232 "move prize chest to the far right ... remove Lunch Rush and Farm Grow and Pinball ... remove Rainbow Fish, remove Old Boot, remove one more ... I don't want to see them in my chart" (chart done 2026-12-05; the chart is the spec for all games) (the chart is a Claude page, not code; not re-checked in this clean-up)
- [x] 233 "Change gems for all to Bag O' Gems ... a surprise amount ... always ... positive ... divided by the number of players ... the number ticks up for each of the players for the divided amount" (chart done; build in the shared power-up code + XP counter) (on main, PR #2: gemsBag and gemsShare in src/engine/powerSpec.ts, in Game Show and Board Game)
- [x] 234 Double Star: "the total number of XP is shown in text ... duplicate that number, showing side by side, left and right ... slam together in the middle ... the number flashes to the total sum ... that number gets ticked up within their XP" (shared animation, every game; motion mockup first) (on main, PR #2: DoubleSlam in src/engine/PowerShows.tsx)
- [x] 235 "bowling should only be 1 turn ... the default number of frames should be 10 ... 1 to 30" (built on the branch; Bowling, powerups-games and how-to-play e2e 15 passed; waiting on the full run and reviewer) (on main: one roll a frame, 10 frames by default, slider 1 to 30, src/games/bowling/Bowling.tsx)
- [x] 236 Bag O' Gems: "round down to divide evenly. No [Bag O' Gems] in solo ... can be added to board game, and bowling" + chart ways-to-play toggles and small icons (on main, PR #2: shares round down, never in Solo; Bowling left out by her later spec in 240: "The bag of gems should be for game show, board game only")
- [x] 237 Universal language: "It's confusing when you have language like the team when it's also solo. So can we say something like score doubles or XP doubles?" (Game Show power-ups, setup cards, Crayon kit, chart; checked in every game) (on main: the shared hint reads "Your XP doubles.", src/engine/powerSpec.ts)
- [x] 238 "spin wheel needs to be called just wheel ... a power-up spinner, never amount of points ... 3 to 5 power-ups on it, not XP amounts." "Wheel can be for all games." (chart done; build in the shared power-up code) (on main: the Wheel spins 3 to 5 power-ups, wheelChoices in src/engine/powerSpec.ts)
- [ ] 239 "Mystery box should only ever be XP ... can be for all games ... classic power-ups cannot have different names ... remove all of the names from every one of the green and blue boxes" (chart done; games: rename every Classic power-up to its one name) (chart games done, on main PR #2: one name per Classic power-up from src/engine/powerSpec.ts. Still left: Pinball's Mystery Bottle and Cast and Catch's Message in a Bottle carry the mystery action under other names)
- [x] 240 Power-up spec per game (Double Star, Mystery Box, Wheel, Bag O' Gems, Two Dice, Freeze, Tornado, Magnet removed, Shield), her words in teacher-preferences.md 2026-12-05 (chart done; games follow the chart) (on main, PR #2: Game Show, Board Game, Bowling, Googler, Match Three, Bubble Pop and Cast and Catch take their power-ups from chartItems in src/engine/powerSpec.ts)
- [x] 241 Lightning: takes XP right away (5-100 steps, never below 0 or 25% of the player just ahead; hidden if even 5 would), Game Show, Board Game, Bowling only (her words in teacher-preferences.md 2026-12-05) (on main: lightningAmount in src/engine/powerSpec.ts; Game Show, Board Game and Bowling only)
- [x] 242 Remove the Lucky Key and Potion actions as they are now (Googler five spots, Board Game double rolls); new actions once she picks (teacher-preferences.md 2026-12-05) (on main: no game has the Lucky Key or the old Potion actions)
- [x] 243 Prize Chest: choose 1 of 3 power-ups, in Game Show, Board Game and Googler (teacher-preferences.md 2026-12-05) (on main: chestChoices in src/engine/powerSpec.ts; Game Show, Board Game and Googler)
- [x] 244 Potion: super rare, 2 random positive power-ups at once, in Game Show, Board Game and Bowling (teacher-preferences.md 2026-12-05) (on main: potionPair in src/engine/powerSpec.ts; Game Show, Board Game and Bowling)
- [x] 245 Remove the Lucky Key entirely (teacher-preferences.md 2026-12-05) (on main: no game has it; the Brand Kit drawing stays in src/brand/CrayonKit.tsx)
- [x] 246 Match Three: power-ups sit on the board between squares (never in a cell, never a match piece); a match in a square touching one engages it (teacher-preferences.md 2026-12-05) (on main: power-ups on the board corners, src/games/match-three/MatchThree.tsx, with unit tests)
- [x] 247 Player icons = team avatars: her 10 crayon circles (assets/player-icons) in every game, bare with a glow on the picked one; the team setup name is a white input (teacher-preferences.md 2026-12-05; mockup waiting on her OK) (on main: her crayon icons in every game, commit 2a3f8fe)
- [x] 248 Name input: bare randomizer die, no placeholder text; no turn banner anywhere (teacher-preferences.md 2026-12-05) (on main: commits 2a3f8fe and 0615172)
- [x] 249 Chart: "the little note of whether or not I've uploaded a sound for each of the power-ups, and then a background song for each of the game" (song in the left column, sound note at the bottom of the yellow row)
- [x] 250 Tornado sound: her "kid blowing into the microphone" ("use this for tornado")
- [x] 251 "never allow me to upload the same sound effect to multiple power ups, or background songs to the same games" (music.test.ts guards it; Territory no longer borrows Game Show's song)
- [x] 252 Lightning sound: her elemental magic spell ("use for lightning"), in Game Show, Board Game and Bowling
- [x] 253 Potion sound: her heal-restore ("use this for potion"), in the shared Potion show
- [x] 254 Freeze sound: a sad trombone ("play this for freeze"); her second pick, Benboncan "Sad Trombone" (CC BY 4.0), is in
- [x] 255 Lightning sound: replaced ("replace the licgning sound"); her pick jalastram "Comedy_Music_Samples_053" (CC0) is in ("use for lightning")
- [x] 256 Wheel sound: her LittleRobotSoundFactory "Jingle_Achievement_00" ("use for wheel"), plays when the Wheel lands in every game
- [x] 257 Double Star sound: her violin riff, "at the same volume as all others" (all power-up sounds evened to about -18 LUFS)
- [x] 258 Bag O' Gems sound: her magic wand sparkle ("this for bag o gems")
- [x] 259 Tornado sound replaced: her DZeDeNZ "result-8" ("replace this for tornado")
- [x] 260 Turn card: "play this sound on click of the player turn icon thing here" (her Whoop, every game, shared TurnCard)
- [x] 261 Songs: "Splash Song is for Bubble Pop. Funny Song is for Googler." (play during the game, music volume setting)
- [x] 262 Songs: "Happy is for board game, cheerful is for 4 in a row."
- [x] 263 Bowling sounds: "Add the ball rolling and the D6 file, which is the pins crushing, to the bowling game for sound effects. This won't be the background."
- [x] 264 Song: Tropical Cruise "for cast and catch"
- [x] 265 Song: Funny music (orchestra) "add to bowling"
- [x] 266 Song: HipHopPiano "match thee"
- [x] 267 "shrink the team cards so all 10 fit" (shared TeamSetup; checked at four sizes, no scroll, every Remove reachable)
- [x] 268 "add all the music and sound effects to real games" (every power-up clip in every game, songs during play; then main)
- [x] 269 Power-up cards: bigger pictures and names, short hints, no "never in Solo" tag, Bag O' Gems left out of Solo, universal
- [x] 270 Sound levels: Music and Sound effects out of 3 (Low, Medium, High), start on Medium; Music High = old Game Show 1/5; music dips under every sound effect
- [x] 271 Game Show: no team icon in the corner of won cards (both boards)
- [x] 272 Game Show: no "3 right in a row" message
- [x] 273 "everything that's currently ready to be pushed to main", plus a list of what is being worked on and not done (both chats)
- [x] 274 "for prize chest pop up on all games, make the white backround larger. have a prize chest icon in top center of space. then the text "Prize Chest" enter to new line "Select a power up" improve the spacing of the pictures by pixel and sight." (built in the shared ChestPick; browser-checked in Game Show and Googler at 820x1180, 1180x820, 1440x900, 1190x540; reviewer pending)

### Homework and Create an Activity (owner, 2026-12-05: "Do not do this, just add it to the queue"; her screenshot of How Will They Play? with "Due")
- [x] 275 **Homework dates.** Homework has a start date and an end date, never "Due" ("Homework should be able to have a start and end date, so don't say due"). Create an Activity, How step: Start and End fields; the "until the due date" line reworded.
- [x] 276 **No "look at your teacher".** Homework never shows a "look at your teacher" screen or heads-up ("there is absolutely no ability for them to look up and see the teacher").
- [x] 277 **Homework done screen: background.** When homework ends: a full screen on the regular purple Gamify background of the public pages.
- [x] 278 **Homework done screen: title.** Center middle: "You've completed your homework!" in Grow Year, black, all capitals, with an animation like the "You got it" text on the question screen.
- [x] 279 **Homework done screen: next step.** Under it, small Inclusive Sans text like "Have another assignment?" and a Join button that returns to the join page.
- [x] 280 **How homework ends: teacher picks.** Create an Activity, homework: a drop-down "How the game ends" with four choices: (a) finish the question set or a number of questions, (b) reach an accuracy percentage, (c) at a certain time, (d) reach a game XP. Choosing one shows the field to set it (number of questions, percent, time, XP). Replaces "Every game ends in" and "End at a score".
- [x] 281 **Homework link made once.** Bug: pressing "Make the homework link" twice makes 2 different codes. One activity = one code; a second press shows the same link.
- [x] 282 **Homework link: loading.** A small loading animation while the homework link is being made.
- [x] 283 **Homework join: straight to loading.** "serious note": opening a homework link joins automatically. No join code shown filled in: a loading screen, then Who's Playing.
- [x] 284 **Who's Playing: centered.** Student names are centered on the screen, never left aligned.
- [x] 285 **Game choice: even rows.** After a student taps their name, the games sit in even rows (4 games = 2 and 2, never 3 and 1).
- [x] 286 **Homework: tap a game, then Play.** After choosing the game, the student only presses Play. Pick a Theme shows only if the teacher gave theme choices.
- [x] 287 **Homework: no Share or Solo.** Students never see Share or Solo on homework. It is always Solo: one player, or the student against the computer for 2-player games.
- [x] 288 **All game settings in Create an Activity.** Every setup choice a game has (board length, exact roll to win, rounds, frames and the rest, as each game needs) is set by the teacher in Create an Activity for every game, because students never set them.
- [x] 289 **Homework player screen.** The student sees their name filled in as Player 1 and picks their own picture; a picture that is left goes to the computer player, which has a silly random name already filled in.
- [x] 290 **Computer level set by the teacher.** The computer player's level is chosen by the teacher in Create an Activity; students never see it.
- [x] 291 **No power-up picking for students.** Students never pick power-ups; the teacher sets them in Create an Activity.
- [x] 292 **Create an Activity: Additional settings.** Don't overwhelm the teacher: Create an Activity shows defaults, and power-ups and the other game settings sit behind an "Additional settings" button she can open before making the homework or any activity.
- [ ] 293 "increase frequency of power ups in board game" (built 2026-12-06 on the branch, review pending: about one square in three, was one in four; guess, to confirm: one in three)
- [x] 294 "no computer is thinking tag ever. reduce the thinking time for computer players by 1.5 seconds and dont have wait think time before dice roll in board game"; "keep thinking tag only on question screen. not game play" (built in the shared pace, every game; reviewer pending)
- [x] 295 "For a board game, dice should be shown further down on the screen, like bottom aligned almost. And it should be a little bit larger." (built; reviewer pending)
- [x] 296 Class page: "Homework should take over assignments in the tab" (the Assignments tab becomes Homework; her screenshot of George School, 3 "Assigned set" cards)
- [x] 297 "remove the sets assigned per student's logic entirely ... There's never going to be sets assigned per student that aren't in a homework assignment ... scrape the whole website for it, make sure that it's removed and that we never use it in the future" (every page, code path, string, test, doc, blog post and help line; homework links are the only "later" way to play)
- [x] 298 Owner answers 2026-12-05: "choice boards for game type and themes should still stay. homework must have class; that cant be anyone with link." Homework is made only for a class (Who's Playing lists that class); choice boards (a choice of games and of themes) stay. "A game for each student" lives only inside choice boards (owner 2026-12-05: "game for each student is only within choice boards"); it stays there and nowhere else. Older items 137-181 approved ("confirm remaining"); 172 closed as replaced by 210.
- [ ] 299 "dont do it, just add to the queue to confirm the grow year license" (she sent the font's More_Info.txt and Read_Me.pdf on 2026-12-05; read both, confirm commercial use for web, app and marketing, and record it in docs/asset-ledger.md) (built 2026-12-06 on the branch, review pending: her answer "It's commercial use, all good." recorded in docs/asset-ledger.md, commit 7db11d8)
- [x] 300 "yes sound effects high is fine. on default all games sound effects and background music should be medium." (Settings start Music and Sound effects on Medium, level 2 of 3, in every game; already the default in src/settings/settings.ts; to check in each game that no game overrides it) (done 2026-12-06: defaults are Medium; a unit test fails if any game file sets music or effects levels or a volume)
- [ ] 301 Fix the real cause of the GitHub failure emails (owner, 2026-12-05: "i want to fix the problem not just silence the emails"): (a) steady the timing-sensitive tests that fail on GitHub's slower machines: engine.spec.ts:7 Star Quiz, engine.spec.ts:103 Question Tracker stars, googler.spec.ts:8, game-show.spec.ts:13 and :135 Share Mirror, match-three.spec.ts:111, keyboard.spec.ts:24; each must pass 10 runs in a row on a slowed CPU; (b) one road to main: every chat merges the newest main and passes the full run before pushing, and (owner's GitHub setting, to confirm) main requires the green check before it accepts a push; (c) watch main's check after every push and fix a red one the same hour. (built: the slow-machine tests were steadied in PR #6 and main's check was green on 2426f04 (run 47621753896). Not proven: 10 runs in a row on a slowed CPU for each test. Waiting on you for (b): the GitHub setting that makes main require the green check)
- [x] 302 Email marketing designer in the Developer Portal (owner, 2026-12-05: "add it to the queue after homework"; build after 275-292): drag-and-drop emails in the Brand Kit look with saved templates (newsletter, launch, welcome, beta invite), phone and computer preview, send a test to her, lists of adult sign-ups tagged free/Plus/Pro/beta from sign-ups and Stripe, her Approve before anything sends, marketing bible check, opens/clicks/unsubscribes into marketing lessons, welcome and trial-ending series; sent through Resend from a side address with unsubscribe and the business address (CAN-SPAM). Her inbox is Google Workspace (she buys it).
- [x] 303 (owner, 2026-12-05, answering the Classic Art Director's color and outline question) "reccomend distinct different power ups in design guide theme thing": each game's theme guide recommends power-ups that look clearly different from each other (different main color and shape). It is advice in the guide only, never a block on publishing.
- [x] 304 (owner, 2026-12-05) "all the art from custom themes should get a boarder that comes with our templates. image it similar to the boarder around the space for the printable templates, but things like game spaces and player icons will have an automatic border." Game spaces, player icons and other custom-theme art get the template's border added by the game automatically. Power-ups: "power ups have the ability to have a transparent background but if they arent, they should be circle and have an auto black boarder like the others." A power-up with a transparent background shows as drawn; any other power-up is cut to a circle with the automatic black border. Fixed on the branch 2026-12-06: shared FramedArt (src/theme/FramedArt.tsx) in every power-up (ItemArt), every player/team icon (TeamBadge) and Four in a Row theme pieces; Board Game spaces, cards and sign-in pictures already wear the template outline. Checked in the Theme Builder preview with a solid and a see-through upload.
- [ ] 305 (owner, 2026-12-05: "IMPORTANT ... DONT START") "change power up size on templates to circle like player icons if they arent already circle. power up templates shoul dhave a note that they can have a transparent background in the actual game." Power-up spaces on every printable and digital template become circles the size of the player icon circles, with a note on each power-up template that the power-up can have a transparent background in the game. (built 2026-12-06 on the branch, review pending: circles the size of the player icons with the see-through note, commit 7db11d8, src/theme/builder/TemplatePage.tsx)

## P. Owner requests 2026-12-05 (Classic redesign for launch; numbered on its own branch, so 202-207 here are P202-P207)

- [ ] 202 "develop all of the assets for the classic themes for the currently published games that are in alignment with the texture, colors, and general design feel of the power-ups and everything else listed in the brand page." Start with Game Show: every Theme Builder piece as its own asset (Background, Card back, Team 1-10 icons, Question background, six power-ups). Mockups: docs/mockups/2026-12-05-classic-game-show/ (waiting on her approval). (Game Show, Board Game and Match Three art from her zips is in play, on main PR #6 (310 to 312); the other published games not started)
- [ ] 203 "the board game cover needs to be redesigned to match the new standard." (built 2026-12-06 on the branch, review pending: commit 7db11d8, src/games/covers.tsx; the Game Show and Match Three covers were also redone in her art)
- [x] 204 Ten universal round icons for every Classic theme with round icons: beach ball, donut (pink frosted), chicken head, basketball, pepperoni pizza, lemon slice, bunny face, chocolate chip cookie, squishy dumpling (gold), yellow smiley face. "the whole circle is the image ... the outline of the circle, but otherwise it's just the image and it's fit into the circle." Mockup drawn, waiting on her approval. (replaced by 207: her own 10 icons, tire for bunny, on main)
- [ ] 205 "show me mock ups here for me to approve before every putting anything to a preview or main link." (standing rule, in docs/teacher-preferences.md 2026-12-05; it applies to every change and never closes)
- [x] 206 Found while mocking up: Classic Game Show's Treasure Jar shows the Prize Chest art, Spin Wheel shows the Mystery Box art, and Roll Again and Gems for All still use the old non-kit art (src/theme/ItemArt.tsx kitFor). Fix with the mockup's new Treasure Jar and Gems for All kit pieces once approved. (replaced by 212 and the power-up chart, on main PR #2: the Treasure Jar is gone; the Wheel and Bag O' Gems wear their own kit pictures)
- [x] 207 "lets use these for the classic round icons. show me them here cut out and all the same size. (make sure you dont cut out the middle of the donut)" Her 10 (dumpling, chicken, donut, basketball, beach ball, pizza, lemon, tire, cookie, smiley; tire replaces bunny) cut out to 512px transparent PNGs, same size, donut middle kept: docs/mockups/2026-12-05-classic-round-icons/. Waiting on her approval and the art's source and license for docs/asset-ledger.md.
- [x] 208 "lets work on the game show redesign. this is the background and card back. the radial is the question background" Her three pictures (stage curtains, yellow squiggle card back, radial burst) as Classic Game Show. Mockups at docs/mockups/2026-12-05-game-show-v2/ (laptop and iPad portrait), waiting on her approval. (replaced by 310: her curtains and radial burst are in play, on main PR #6)
- [ ] 209 "for universal components like the back of the scoreboard and the game show background that change in size ... Allow the user to not upload an image, not design with the paintbrush editor, but just choose a color." Built: color-only pieces (src/theme/colorPieces.ts) for Scoreboard back (every game with the shared scoreboard) and Game board back (Game Show); the Theme Builder shows swatches plus Any color. Browser-checked at 1440x900, 1180x820, 820x1180. Waiting on a Quality Reviewer pass and her look. (on main, src/theme/colorPieces.ts; review and your look pending)
- [ ] 210 "For the classic theme, I want the whole back of the game board and the back of the score board (not the individual names/lists of players) to be the dark purple color." Built: Classic board back and scoreboard back are Grape deep #4b2fc9 in play and in the Theme Builder preview. Waiting on review and her look. (on main; review and your look pending)
- [ ] 211 "The lights around the score board (flickering in pattern around the board as the game goes on (calm mode turns to solid) are automatic and cannot be changed at all with any theme." Built in Game Show: Lemon and Paper bulbs on all four sides of the scoreboard (BulbRing), chasing in full motion, solid in calm or still motion; no theme setting. Waiting on review and her look. (on main; review and your look pending)
- [ ] 212 "for game show, the numbers on the backs of the cards should not have a white pill background but rather they should have a slight lift so the number is prominent but thats all." Built on the category grid (the only cards with numbers; surprise cards show none). Waiting on her look. (on main; waiting on you: your look)
- [x] 213 "replace the card backs with this." Her pale yellow diagonal crayon-stripe card back. The picture did not come through as a file, so it can't be used yet; asked her to attach it again. (replaced by 215: the file came through)
- [ ] 214 "Rather than specific choices being presented, it should always just be a random color selector, and we can have a little eyedropper to the preview menu so it's easy for them to pick a color from their actual game." Built: each color piece is one color picker (any color); "Pick a color" in the preview menu, then tap the game preview, and the color goes to the piece (asked which when a game has two). Works on iPads too (reads the preview itself, no browser eyedropper needed). Reviewer fixes the same turn: the scoreboard lights take no room (scoreboard back to its old size on every screen), and every game's Theme Builder preview shows the Scoreboard back color (shared ScoreBack in src/theme/builder/previews/scores.tsx). Waiting on the reviewer's re-check and her look. (on main; review and your look pending)
- [ ] 215 Card back file received (2026-12-05): Classic Game Show card back is her pale yellow crayon stripes (public/classic/game-show/card-back.webp), in play and in the v2 mockup (docs/mockups/2026-12-05-game-show-v2, now with lifted numbers, dark purple board and scoreboard back, scoreboard lights). Waiting on her look. (on main; waiting on you: your look)
- [ ] 216 "If the game mode is turned to portrait mode, let's just keep the original sizing and just have it so like the most prominent color can fill the solid area on the bottom. So like we'll always recommend widescreen view. Make this an expectation universally, audit for all, and review to make sure that this is the case. We don't want our backgrounds to be weird and broken off." Built: photoGround and .photo-fit (src/theme/photoFill.ts, src/index.css) for every background picture (theme backdrop, Game Show stage picture, Board Game and Question Tracker background pieces, question background); portrait shows the whole picture at the top over its most prominent bottom-edge color. Theme guide tip recommends widescreen. Audit and Quality Reviewer pass pending. (on main; audit and Quality Reviewer pass pending)
- [x] 217 "we are going to work on the board game main template now here is the background and the regular squares I want to remove the roll again and lose a turn squares entirely from the board game. Let's rely heavier on the power-ups to make it interesting." Built: no lose-a-turn or roll-again squares anywhere (game, Theme Builder pieces, cover, how to play); hidden power-ups now about one square in four (was one in six). Classic regular squares are her four crayon squares (pink, yellow, teal, orange). Her meadow background did not come through as a file: asked again. (on main; checked in play with 311, PR #6, reviewer PASS)
- [x] 218 "use the arrow as start and the flag as finish" Flag is the Classic Finish; her arrow (third zip) is the Start, her meadow the Classic background (built; browser check pending). (on main; checked in play with 311, PR #6, reviewer PASS)
- [ ] 219 (built, browser check pending) "add to queue: just show the yellow as the word "Play"" (question set card, teacher Question sets page: the yellow "Play or share" button reads just "Play"). (on main, commit 83a1a72; browser check and review pending; the FAQ and a blog post still say "Play or share") (2026-12-06: the FAQ and the blog post now say "tap Play" too)
- [x] 220 (built, browser-checked at 1440x900, 1180x820, 820x1180, 390x844; reviewer pending) "Question tracker should not have a specific question screen background because the objects that have been earned should always frame the question ... the background would be there and can be moved with orientation of different devices and the objects should always appear around the question" No question background piece in Question Tracker; the sky shows round the card; earned items are placed around the question card and never under the top buttons; the sky covers the screen and shifts with the turn. (on main; reviewer PASS 2026-12-05, docs/reviews/2026-12-05.md)
- [x] 221 "bottom edge of the picture. default. default. show" Fill from the bottom edge (as built); eyedropper and setup picture stay as they are; Game Show portrait screenshots sent (Classic curtains are drawn to the screen, so they fill a portrait screen whole).
- [x] 222 (built, browser-checked at 1440x900, 820x1180, 1180x820, 1190x540; specials not yet seen in play; reviewer pending) "use these for match three. image 1 should be the 6 regular pieces, and then we should have 3 special pieces. (ignore the shooting star icon entierly)" 4 in a row or column: green gem, clears its row or column; 5 in an L or T: gold star, bursts the 3x3 twice; 5 in a straight line: purple crystals, swap with any piece to clear that kind. Specials have no color and go off when swapped (guess, to confirm). "DO NOT REDESIGN OR ADD ANY STRIPES": her art as drawn. (on main; reviewer PASS 2026-12-05; every special seen going off in play in 312, PR #6)
- [x] 223 "rename the special peices in the theme builder to \"Special Piece: 4 in a row/column\"" One row/column piece; "Special Piece: 5 in an L or T", "Special Piece: 5 in a straight line".
- [x] 224 (built, browser-checked at 1440x900, 820x1180, 1180x820, 1190x540; reviewer pending) "change the background of the match three game to Windowpane in the purple and blue colors of the game board" Lavender ground with Blue Crystal hand-drawn dashed windowpane lines (calm: the wider check); plain backgrounds: flat lavender. (replaced by 225 for the colors, on main)
- [x] 225 (built, browser-checked; reviewer pending) "make the blue the main color and the purple the accent for background" Match Three Windowpane: Blue Crystal ground, Lavender lines; plain backgrounds flat blue. (on main; reviewer PASS 2026-12-05, docs/reviews/2026-12-05.md)
- [x] 226 (built; browser-checked: a green gem made in play, tapped, cleared its column; reviewer pending) "Special pieces should look exactly like I uploaded them. And they can be interacted with in the same way power-ups are, and they're launched when a surrounding item has been matched." Her pictures as uploaded; tap a special to set it off (no move spent, like a power-up); a match next to one sets it off; swapping still works. How to Play and Theme Builder hints updated. (on main; reviewer PASS 2026-12-05; seen in play in 312, PR #6)
- [x] 227 (fixed on the branch: the board width is min(its height-based width, the space), checked at 820x1180, 390x844, 1180x820, 1190x540 with no scroll; reviewer pending) (reviewer finding, 2026-12-05, before the icons merge too) Pinball board at iPad portrait 820x1180 runs about 41px past the right edge and 5px past the bottom; size the board box from the space left after the top scoreboard row.
- [x] 228 (fixed on the branch: shared scoreboard rows denser for 7+ teams; Road Hop leaves room for a 2-line score row; Lunch Rush 5px over fixed; Pinball, Game Show, Bowling, Lunch Rush, Road Hop at 1190x540, 1440x900, 820x1180 with 10 and 2 teams: no scroll; reviewer pending) (reviewer finding, 2026-12-05) Pinball with 10 teams at 1190x540: the side scoreboard is 663px tall and the page scrolls; make the 10-row scoreboard fit the height.
- [x] 229 (reviewer FAIL on the results box, fixed in the icons merge, re-check running) Results box with 5+ teams tied: icons wrap into rows and size by count (150/96/76/60px). (on main: ad8c004, reviewer re-check PASS, docs/reviews/2026-12-05.md)
- [x] 230 (built in the shared power-up cards, browser-checked in Game Show, Match Three and Board Game at 1440x900, 1190x540, 820x1180, 390x844: nothing cut off, no scroll; reviewer pending) "change the motion here so the wiggle for the icons is not all in sync with eachother increase the size of the cards slightly and increase the title of the power ups" Each icon bobs on its own beat and offset; cards up about 1.5rem at the top size; names up to 1.5rem. (on main: f3115e3, reviewer PASS 2026-12-05, docs/reviews/2026-12-05.md)
- [x] 231 "for game show, the background music thats on suprise should be on category mode too" Categories now plays music-cards.mp3 (the Surprise track); the intro stays.
- [x] 232 (reviewer FAIL 2026-12-05, fixed; re-check PASS) Pinball on upright screens: the score row sits below the logo and buttons, the board leaves room for 1 to 3 score rows (2, 4, 10 teams at 820x1180, 390x844, 1180x820: no overlap, no scroll).
- [x] 233 (reviewer FAIL, fixed; re-check PASS) Game Show on upright screens: the board starts below the top buttons and leaves room for the measured scoreboard plus a margin (Categories and Surprise cards, 2, 4, 10 teams).
- [x] 234 (reviewer FAIL, fixed) Match Three piece names now match her gems: Blue diamond, Pink crystal, Green crystal, Yellow triangle, Purple gem, Orange square.
- [x] 235 (reviewer, not blocking) Question Tracker: the "A star for your sky!" message covers a star for 2 seconds; keep its spot clear. (on main 2026-12-06, PR #6; reviewer PASS, docs/reviews/2026-12-06.md)
- [x] 236 (reviewer, not blocking) Match Three Theme Builder preview still shows the pastel desk, not Windowpane; game cards on Play still show the old Match Three and Board Game pictures. (on main 2026-12-06, PR #6; reviewer PASS, docs/reviews/2026-12-06.md)
- [x] 237 (reviewer, not blocking) Board Game: the team pieces cover her arrow Start square at the start. (on main 2026-12-06, PR #6; reviewer PASS, docs/reviews/2026-12-06.md)
- [ ] 238 (reviewer, not blocking) Power-up cards could be bigger on upright iPads (about 300px empty above and below). (checked 2026-12-06 at 820x1180: the card is already about three quarters of the screen width; no change made. Waiting on you: tell us if you meant a different card)
- [x] 239 Tied teams in the results box split into even rows (2+2, 5+5), like the power-up cards (predicted from "3 and 3, never 5 and 1"). (done 2026-12-06: tied winners sit in even rows, 2+2, 3+3, 5+5; browser-checked at 820x1180 and 1440x900 for 4, 6 and 10 ties; fixed the 6-tie case that fell to 2 columns on big screens)
- [x] 240 Game Show Categories on a phone: board below the top buttons, names inside their cards, 2-column scores (reviewer PASS at 6b852ca, on main a6652ba).
- [x] 241 (owner, 2026-12-05: "ipad and computer only, no phones") Game Show is iPad and computer only: mark it in its manifest so the device check tells teachers, and drop phone width from its reviews. (done 2026-12-06: Game Show manifest says tablet and computer; the device check names it on a phone; e2e/device-check.spec.ts passes)
- [x] 242 (owner, 2026-12-05: "bottom") Upright iPad with 7 to 10 teams: the scoreboard goes in a strip at the bottom of the board (Game Show first; check every team game that uses the shared scoreboard). Also fixes the empty 5th column at 820x1180. (done 2026-12-06: shared ScoreRows puts 7-10 teams in two even rows (4+3, 5+5) with XP under each name so "Team 10" stays on one line; Game Show shows it under the board; Road Hop, Lunch Rush and Pinball keep their strip above the board, where it already sat, because their move buttons are at the bottom; browser-checked 7 and 10 teams at 820x1180 and 1440x900, no scrolling)
- [x] 243 (reviewer, not blocking) Board Game Theme Builder preview shows the old straight path; the game uses the winding path. (checked 2026-12-06 with 311: the preview already uses the same winding path as play; no change needed; on main PR #6)

## Q. Owner requests 2026-12-05 (late: Classic zips, developer portal, marketing, design tab, AI theme review)

Her message: "This is a long post so make sure to evaluate everything clearly and keep a detailed queue and task list. MAKE NO MISTAKES." Order: homework (275-298) first, then 302 onward, then this section unless she reorders.

### Fixed at once (regressions and small game rules)
- [x] 306 "WHAT HAPPENED TO THIS? REVERT BACK TO THE OLD SIZING THAT WAS LARGER" (her screenshot: How Will You Play? in Four in a Row, Share and Solo cards about 150px). Cause: a centering parent (justify-items-center) shrank the way-card box, so the cards' percent widths collapsed. Fixed in the shared WayToPlay (every game with Share/Solo/Live): cards back to min(18rem, 40vh): 270px at 1440x900, 216px at 1190x540 and 820x1180. Browser-checked in Four in a Row; to check in every game with the way step; reviewer pending. (on main 2026-12-06, PR #6; reviewer PASS, docs/reviews/2026-12-06.md)
- [x] 307 "remove who goes first from all games (this is from four in a row) default should always be player 1 and then down the line of players in order." Only Four in a Row had it: the "Who goes first?" row is gone, Player 1 always starts (two devices too); its help line removed. (on main 2026-12-06, PR #6; reviewer PASS, docs/reviews/2026-12-06.md)
- [x] 308 "ensure that all games the default questions per turn is 1." Defaults now 1 in Match Three, Farm Grow and Pinball (were 2); Four in a Row, Googler, Bubble Pop, Game Show tries already 1. Teachers can still raise it. (on main 2026-12-06, PR #6; reviewer PASS, docs/reviews/2026-12-06.md)
- [x] 309 "in four in a row, computer player should make move within 3 seconds" The computer's wander, settle and drop now takes 1.6 to 3 seconds (never over 3). (on main 2026-12-06, PR #6; reviewer PASS, docs/reviews/2026-12-06.md)

### Classic theme art from her zips ("Use the zip files for the classic theme game updates.")
- [x] 310 Game Show zip (4 pictures: yellow crayon squiggle, radial burst, pale yellow stripes, pink stage curtains). Stripes = card back (in play, 215); curtains = Classic background and radial = question background (208, mockups waiting on her look; now to build into play since she sent them for the update). The yellow squiggle is ignored (owner, 2026-12-05: "yellow squiggle can be ignored as prior card back make sure we use this yellow one instead"): the pale yellow stripes stay the card back. (done 2026-12-06: her curtains picture is the Classic background, edge to edge at every size as in her mockups; her radial burst is the Classic question background; a teacher-picked stage color or plain backgrounds still get the drawn studio; browser-checked at 1440x900, 1180x820 and 820x1180; Classic Art Director review still to run)
- [x] 311 Board Game zip (pink, yellow, teal, orange squares, arrow Start, flag Finish, meadow): the same pictures already in play (217-218). Recheck in play: P237 pieces covering the arrow Start, P243 Theme Builder preview path. (done 2026-12-06: pieces at Start wait beside the Start square so the arrow always shows (P237), in play and in the Theme Builder preview; the preview already used the same path as play (P243 checked, no change needed); browser-checked 1440x900 and 820x1180)
- [x] 312 Match Three zip and rules (re-sent): "6 regular pieces, and then we should have 3 special pieces. (ignore the shooting star icon entierly)". Regular: match 3 in a row or column to clear them. Special Piece 1 (green gem) = 4 in a row or column: clears an entire row or column. Special Piece 2 (gold star) = 5 in an L or T: explodes in a 3x3 area (the 8 around it) and detonates twice. Special Piece 3 (purple crystals) = 5 in a straight line: swap it with any piece to clear every piece of that color. Theme Builder names "Special Piece: 4 in a row/column", "Special Piece: 5 in an L or T", "Special Piece: 5 in a straight line". "DO NOT REDESIGN OR ADD ANY STRIPES" (saved in teacher-preferences). Same art and rules as 222-226, already in the game; still to see each special go off in play and pass review. (done 2026-12-06: new e2e/match-three-specials.spec.ts plays real boards until the green gem, gold star and purple crystals are each made, taps each and keeps frames: the green gem cleared its column, the star cleared its 3 by 3 twice, the crystals cleared every orange square)

### Developer portal (/owner)
- [x] 313 "Change morning brief - remove tab and instead create a header section on the dashboard that shows my morning brief like a simple dashboard, morning newspaper view. Rename it Daily Brief"
- [x] 314 "Remove eco agent tab"
- [x] 315 "Rename agent directory to "Agents" and add a section at the top where I can message all agents, without needing to enter a Claude chat. Agents relevant will respond as needed. Think of it like me talking to an operator/secretary"
- [x] 316 "Move affiliates tab to under money and growth"
- [x] 317 "Remove plan preview tab"
- [x] 318 "Remove individual astrology tab without removing the real information behind it"
- [x] 319 "Remove the theme builder link"
- [x] 320 "Change drafts tab to "Forms and paperwork" store like a folder in list view"
- [x] 321 "Move the Access codes and beta plans to where they need to be in beta test or coupons, etc."
- [x] 322 "Add a tab that has the public facing question sets and themes. We will need to set a system to review question sets, similar to reviewing themes. This tab should be called "Review" and should have sections for what has auto strikes for review, etc. Tell gamify reports should also move to the review tab"
- [x] 323 "Combine subscriptions, income forecast, and books to one general Finances and Subscriptions section with sub tabs as relevant"

### Marketing tab
- [x] 324 "Content Calendar - I want to be able to see the full ratio of the posts (videos, images, etc.) on the calendar. Double click to see it in its own view, full edit everything to save and push to calendar again"
- [x] 325 "I want mockups in the Frame they will be on the platform (in the instagram format with caption and everything, Facebook format, if its stories show where it blocks off because of the menus and text, etc.) I need the design to be much simpler. There's too many requests at once, make the spacing larger, the design more minimalist, and almost create the marketing portal like the ai team I am working with is the marketing agency I've hired, sharing posts with me for approval, getting everything organized, creating campaigns, pulling and reflecting on the data" (her example: Dribbble "Tesela Social Media Dashboard with an AI Editor"; learn the pattern only, never copy)
- [x] 326 "I want to be able to set default post frequencies and then I can customize or the marketing team will customize based on needs. Default should be what is recommended for times (dates/times) and frequency (number of posts) for instagram, facebook, TikTok ( I want to be posting a minimum of one video a day), Pinterest, etc. that content creators and stats are saying. Let's do the recommendations for one week long campaign that will start on launch of Gamify and the beta test and early launch sale."
- [x] 327 Adaptive marketing engine: "We'll run it for one week and then based on that data, the marketing team will need to create an adaptive engine to continuously pull, reference, analyze, interpret, and understand the data on demographics, time, etc. (EVERY METRIC POSSIBLE) to get an understanding of what we need to do to improve conversions, and the goal is always sales, subscriptions, and marketing. So we need to really narrow down what this adaptive engine will be like to make sure we can use both organic post data and paid ads from all platforms. We should be able to interpret and compare based on platform and so many other factors. However, although I want to be able to look through all the charts, graphs, and figures, it is very important to me that the adaptive marketing team works without me to interpret the data and present it to me in the daily and weekly reports." (Design doc first; live data needs the platform accounts in Waiting on you.) Fixed on the branch 2026-12-06: Reports tab (daily and weekly, sales first), docs/marketing-adaptive-engine.md. 326 defaults are marked "to confirm": the Trend Researcher could only read search summaries (the study pages were blocked by the network); question for her: is launch-week success beta sign-ups or paid sales?
- [x] 328 "Marketing team also needs to be responsible for email marketing campaigns. We will do the same as with social media and do what is recommended for the one week campaign and change after" (joins 302, the email designer)

### Design tab
- [x] 329 "Add a design tab to the developer portal that will show all the mockups for every Frame, view, etc. for every game and universal component. I want the new /brand brand kit patterns, colors, sounds, default power ups, default players pictures, team icons, etc. everything to be show in the design tab for my review in one quick easy place"

### AI-approved themes
- [x] 330 "Within criteria for ai pass/fail themes automatically we will need to have standards like quality of design, inappropriate imagery or language, contrast and color selections (making sure filling in full space and not leaving white space)." (src/theme/autoReview.ts and docs/community-theme-guidelines.md)

### Added later the same night
- [x] 331 Compare chart, Live class lobby row (her screenshot): "fix the wording on this. its confusing. what does this even mean?" The Free cell "Codes: each student plays at their own pace" is replaced with plain words.
- [x] 297 (restated 2026-12-05: "remove sets assigned per student as i had stated. this feature needs to be removed universally. scrape everywhere to make sure its not there.") See 297 above; repeat-log row added.


Items 275-292 and 296-298: built 2026-12-06 on claude/eager-fermat-6xr1b1 (commit e220104 and the review fixes after it), Quality Reviewer re-check and the pull request to main still to come; not on main until GitHub's checks pass. (Update 2026-12-06: on main as 2426f04, PR #6; main's check green.) Predicted answers (her rule "predict my answers"): from Play or share, Homework opens Create an Activity at the first step not made, with her choices ticked; Match Three homework goes straight to the board (one player, no player card), as in its own solo play.

Items 313-323 built 2026-12-06 on the branch (not on main; update 2026-12-06: on main as 2426f04, PR #6): Daily Brief header on the dashboard with her stars and the full reading; the CEO Agent tab removed ("eco agent" read as the CEO Agent, a guess) and its chat is the "Message every agent" box at the top of Agents; Affiliates under Money and growth; Plan preview, Astrology and the Theme Builder link gone; Forms and paperwork as a file list (photo release, challenge rules, theme guidelines, Vermont reminders); Access codes and beta plans inside Beta test; Review with Themes to review, Automatic checks, Question sets (new automatic check, src/data/setReview.ts) and Tell Gamify reports; Finances and Subscriptions with Subscriptions, Income forecast, Books and Stripe. Old links open the new homes.

## R. Owner requests 2026-12-06

- [ ] 332 "Make sure question tracker is never stored as star quiz." (built 2026-12-06 on the branch, review pending: commit 7db11d8, src/data/legacyIds.ts with its unit test)
- [ ] 333 "Make sure you redo the classic art for the games that have the new art for the cover photos." (built 2026-12-06 on the branch, review pending: Game Show, Board Game and Match Three covers in her Classic art; Question Tracker already was)
- [ ] 334 "Board game places tiles should always have an auto boarder around them." (built 2026-12-06 on the branch, review pending: every square in play and the preview already had the black border; the cover now has it too; e2e checks it)
- [ ] 335 "Cover image for board game should be 4x3 cards" (built 2026-12-06 on the branch, review pending: 4 squares across, 3 rows, Start to Finish)
- [ ] 336 "Board game tiles should always be 1:1 and should never be resized" Her answer, 2026-12-06: the art is never stretched, squashed or cropped. Every square keeps its 1:1 shape. (built 2026-12-06 on the branch, review pending)
