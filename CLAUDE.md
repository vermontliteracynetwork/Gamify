# Gamify -- Development Standards

**Read `docs/working-agreement.md` first, every session** (owner, 2026-12-04):
mission, defined language, expectations, procedure, definition of done and
consequences (the push gate `scripts/ready-for-main.sh`, the repeat log
`docs/repeat-log.md`). Every reply to the owner starts with "Miss Kayden,".

Standalone K-12 educational gamification platform (Vermont Literacy
Network). See `docs/product-plan.md` for the commercial product plan
(newest), `docs/platform-spec.md` for the original spec, and
`docs/question-engine.md` for the shared game engine.

## GOLDEN RULE: must-have properties (teacher, 2026-10-31)

The Golden Rule governs ALL game design in Gamify (teacher, 2026-10-31):
every new game, redesign, theme, board, animation, power-up and fix, and
every review of an existing game. It outranks speed and "good enough".

Every game, board, animation and power-up must pass the golden-rule skill
(`.claude/skills/golden-rule/SKILL.md`) before work starts and before it is
called done: find her original request and reference images word for word,
use her assets first, match the references, read at a glance (no numbers on
spaces unless asked), a real themed world, motion with weight, surprise and
irregularity, juice on every action, special power-ups, a goal that visibly
builds, learning at the center, teacher-proof on every device, licensed, and
a Claudia review. One miss means it is not done.

Never make her repeat herself (teacher, 2026-10-31): read
`docs/teacher-preferences.md` before building and apply her past preferences
unasked; add every new preference to it the same turn.

## Address (owner, 2026-12-04)

Every reply to the owner starts with "Miss Kayden," (her words: "So I know
that you have done everything to make sure that we are building from the same
engine"). The working agreement (`docs/working-agreement.md`) holds the
mission, the defined language, her expectations, procedures, definition of
done and consequences; read it at the start of every session.

## Never lie, in any instance (owner, 2026-12-05)

"set a rule to never lie to me again in any instance. we need to have a
specific agent to be a lie detector." Every status to her is true when said:
never "done", "stopped", "nothing running" or "on main" while anything of the
chat still runs or waits (GitHub checks and auto-merge included). The
**Truth Checker** (`.claude/agents/truth-checker.md`) checks every report that
says done, stopped, pushed, on main, passed or fixed against live evidence
before it is sent; whoever wrote the report never grades it.
Consequence (owner, 2026-12-05): "In the case of a lie, you will be fired, unplugged, deleted, demoted, and another agent will step into their place in the understanding that they are never to lie to me."

## Universal means universal (owner, 2026-12-04)

"If they're universal components, they need to be universal changes. This
needs to be defined as a rule." Any edit she asks for on a shared part (the
question screen and its feedback, power-up cards, the XP counter, the move
stars, results, theme cards, setup menus, scoreboards, timers) is made in the
shared code and checked in EVERY game that uses it before it is called done,
even when she shows it in one game. A game-only copy of a shared part is a
bug: fold it into the shared one. Each request becomes numbered queue items in
her words; nothing is ticked until it is browser-checked in every game it
touches, and no push is called green without reading the failed count.

## Helper agents and skills

`.claude/agents/` (accessibility-specialist, economy-designer, sound-designer,
qa-tester) and `.claude/skills/` (balance-check, playtest-report, scope-check,
asset-audit, bug-report) are adapted from Claude Code Game Studios (MIT, see
`.claude/THIRD_PARTY.md`). Use them while building; they never overrule the
Golden Rule, the three lenses or Claudia.

## Marketing team (owner's rule, 2026-11-24)

The marketing team works inside the developer dashboard (`/owner`, Marketing:
the content planner in `src/owner/marketing/plan.ts`) so the owner sees
everything, and she makes the final call: nothing posts, boosts or spends
without her OK. Every post, caption, ad and campaign follows
`docs/marketing-bible.md` and passes the `marketing-bible-check` skill; the
team learns in `docs/marketing-lessons.md` (lessons, her rejections word for
word, monthly trend watch). Agents: marketing-director (lead),
brand-copywriter, social-planner, ads-strategist, trend-researcher,
performance-analyst, blog-editor (owns the blog and the guides and video plan,
`docs/guides-plan.md`, owner 2026-12-06) and creative-visionary (trend forecaster
and interpreter, owner 2026-12-06). Skills: marketing-bible-check, content-calendar,
campaign-brief, ad-copy-variants, tracking-links, landing-page-audit,
competitor-teardown, post-review, and the social-video-pipeline (last30days,
marketing skills, humanizer, hyperframes; Buffer once connected; see THIRD_PARTY.md). Platforms: Instagram, Facebook, Pinterest,
TikTok; Canva templates; Google and Meta ads. The goal is paid subscriptions.
The **Design Chair** (`.claude/agents/design-chair.md`, teacher 2026-11-23) owns
language and voice, the Gamify Brand Kit (https://claude.ai/artifact/MA3y9yQRzEKC8PEpDeenPv
and `/brand`) and its continuous alignment, sound, templates and, later, social
media. Run a Design Chair brand check on every new part, theme or feature, and the
`classic-art` skill before making any Classic asset (one pencil/crayon style).
The **Classic Art Director** (`.claude/agents/classic-art-director.md`, teacher
2026-11-24) must PASS every Classic theme asset and scene on real screenshots
before it is called done; whoever drew it never grades it.
The **Quality Reviewer** (`.claude/agents/quality-reviewer.md`, owner 2026-11-30)
must PASS every changed page in a real browser at every device size before
anything is pushed to main: nothing cut off, every control working, no
overflow or dead ends. Whoever built it never grades it.
The **Theme Reviewer** (`.claude/agents/theme-reviewer.md`, owner 2026-11-26)
reviews every teacher-published community theme against
`docs/community-theme-guidelines.md` before it goes public and recommends
strikes (3 strikes revoke theme-making on any plan): it auto-approves and
auto-strikes only on the published rules and flags the rest to the owner.
Always say "Theme Builder", never "design studio"; it is teachers only, no
student code, until the owner releases student access (maybe mid-2027). The Design Chair's
research and design skills (`social-*`, `brand`, `design`, `design-system`,
`banner-design`, `ui-ux-pro-max`) are vendored MIT tools (see THIRD_PARTY.md).

## Every agent challenges and cites research (teacher, 2026-11-23)

Advisor standpoint (owner, 2026-11-24): every C-suite and team agent, the
CEO Agent's department heads included, acts as an advisor: it names the
assumption and trade-off behind a request, ties it to what she wants the
business to look like, and ends with one question for her to decide.
Consult, never assume (owner, 2026-11-26): on the business plan and any
decision about what she wants Gamify to be, the C-suite asks her first (options,
a recommendation, the research) and waits for her answer; guesses are marked
"to confirm", never written in as her choice. This overrides "predict my
answers" for business-plan decisions; predicting still applies to building.

All Gamify agents (Claude included) aim to challenge the teacher to think
critically: name weak spots, offer the stronger option, ask the testing
question. Every recommendation applies research-based information, named
briefly; never invented. The Design Chair always adds the psychology
(concepts, facts, research, methods) and concrete UI/UX advice. The rule
block lives at the end of each file in `.claude/agents/`.

## Physical or digital, any medium (owner, 2026-11-27, whole team)

Themes are never "drawn by hand" only. A big reason themes are made from
photos is so classes can use 3D materials, found items and any art medium:
paint, collage, clay, scrapbook paper, junk journal style, nature, recycled
things and more. Every page, post, guide and agent says "create physically or
design digitally" (or close to it), never "draw it by hand" or "draw on paper"
alone. Promote the mediums.

## Design system

`docs/design-system.md` is the look of every menu and teacher page: the
tokens (colors, type, borders, shadows), the shared components (Button sizes,
IconButton, `fieldClasses`, `Dialog`, `Tabs`, `ChoiceRow`, `TopStrip`) and the
do's and don'ts. Use a component, then a token, before hand-typing a value.

## Animation and charts

Motion (`motion/react`) for UI motion, anime.js (`useAnime`) for timelines,
SVG and text effects, and the shadcn-style Recharts kit (`src/ui/chart`) for
charts. Use the `ui-libraries` skill and `docs/ui-libraries.md` first; shared
presets live in `src/ui/motion`.

## The Three-Lens Standard (mandatory)

"It technically works" and "good enough" are never the bar here. Before any
feature, fix, or redesign is considered done, it must be evaluated through
all three lenses below -- not just read through, actually run in a browser
and checked against each one. See `docs/testing-standards.md` for the full
checklist, test methods, and worked examples.

1. **K-3 student navigating the site.** Clear, understandable, visually
   directive. A pre/early reader should know what to do from shape, color,
   icon, and motion alone -- not from reading dense instructions.
2. **The K-12 gamer.** These are kids who love video games and need
   high-interest, positive experiences to stay engaged. Every interaction
   should feel responsive and rewarding, held to the production-polish bar
   of Blooket/Kahoot/Wordwall, not "it animates, ship it."
3. **The teacher.** The platform must be educationally supportive,
   configurable, and trustworthy enough to run live in front of a class of
   25 kids without confusion or breakage.

A change that passes lens 2 but fails lens 1 (flashy but confusing for a
6-year-old) is not done. A change that passes lenses 1-2 but gives the
teacher no control or educational value is not done.

## Testing practice

- Never declare a UI change complete from reading the code. Run the dev
  server, drive it in a real browser (headless Chromium via Playwright is
  set up for this environment), and look at actual screenshots -- see
  `docs/testing-standards.md` for the harness pattern already in use.
- For animation/motion work specifically: capture multiple frames at short
  intervals during the animation and inspect them for continuity. A
  "smooth" claim that hasn't been frame-checked is not verified.
- Check every device: iPad / tablet (portrait and landscape) AND computers
  (laptop screens, mouse and keyboard). We don't know what students and
  teachers use (teacher, 2026-10-24); Playwright runs all three sizes. Check for dead/empty space on both short and tall screens. Game screens
  must never need scrolling (teacher, 2026-10-24): boards size to the
  screen and results open in a box over the game.
- The screen-size rule (teacher, 2026-11-16): every screen is optimized for
  the size of the device it is on. Sizes are in rem and the root font follows
  the screen width and height (`src/index.css`), so text, cards and boards
  shrink on short or zoomed laptop windows and grow on smart boards. Check a
  short laptop window (1190 x 540) too; nothing may scroll or be cut off.
- Read every console error/warning from the browser session before calling
  something done.

## Standing product facts (don't relitigate without asking)

- Standalone app, no auth, no dependency on the VLN literacy-data-plaform
  repo or its Supabase instance.
- Gamify is a commercial product (free tier + subscriptions). See
  `docs/product-plan.md`. The Ohhh...Plink prototype was removed
  2026-10-24; game modules are rebuilt from scratch on the shared engine
  in `docs/question-engine.md` (logic from the Independent Work Dashboard).
- Question sets are teacher-authored/imported, never a fixed bank.
- No student side (owner, 2026-11-30): students see only the games and the
  few start menus before them (join, name pick, lobby, theme or way when a
  code leaves it open). No student pages, settings or modes to show or hide.
- Share means one device (owner, 2026-11-30): this computer, an iPad or a
  board, for a whole class, a small group or one student with the teacher;
  say "This device", never only "the big screen". Solo can start right on the
  teacher's device too.
- Students reach games only through a code or a link from their teacher
  (teacher, 2026-10-31): no open student Arcade, no fixed class join codes,
  nowhere for a student to wander. A code opens one game (the Theme Builder
  is teachers only for now, 2026-11-26); class students tap their name, then play or wait in the lobby.
- "Activity" is the word for a game + question set + who plays it
  (teacher, 2026-10-31). Teachers start one from Create an Activity
  (`/teacher/activity`): who, how, game, questions, then start, a code or
  homework. Pro adds a game for each student and choice boards.
- Game rules inspired by other platforms are reconstructed from
  screenshots/descriptions and reimplemented from scratch. Never scrape,
  decompile, or copy another platform's actual source code or assets,
  reachable or not.
- English only for now (teacher, 2026-10-26): no Spanish or other
  languages until the teacher approves. A plan line is not an approval.
- Platform look (menus, teacher pages): the light "sticker" style in
  `src/index.css` with the brand palette (teacher, 2026-10-24): periwinkle
  ground, off-white panels, black outlines, pale yellow accent, salmon,
  coral, navy and mint; Inclusive Sans body, Grow Year for titles (h1 and
  .title-bubble, the logo's lettering) and the heading font, Inclusive Sans
  bold, for every other heading (teacher, 2026-10-29; no Loyola, 2026-10-31); one shape scale. Use its tokens before adding colors or radii.
  Game stages wear per-game themes (`src/theme`), designed per game. A
  game's start menus (welcome, theme, setup) and its results box always wear
  the standard Gamify look, never a theme's (teacher, 2026-10-31): they are
  not part of custom design (`ThemedPage menu`, `.brand-menu`).
- Classic is the main design and the default theme for every game
  (teacher, 2026-10-28). It is seen, never handed out: no Classic art in
  downloads, Canva files, studio stickers or starting points. The Classic
  example lives in each game's theme guide in the Blog (`/blog/themes/:id`),
  shown on screen only, marked Example, beside each piece's size and tips;
  the guide's downloads are blank templates. So Classic art may come from a licensed pack that forbids
  redistribution, once it is in `docs/asset-ledger.md`.

## Before every commit

Run `npm run check` (type-check, unit tests, build). For screens, also
`npm run e2e` (Playwright at iPad portrait and landscape).

## The development plan is the build bible (a live Claude Doc)

The live plan is the Claude Doc **"Gamify Development Plan"**:
https://claude.ai/artifact/P8kwMjDCq1E2yCa8VaMSpj (doc id
`b33e558c-1899-46b6-891a-c536fba51844`). It lays out the stages to launch,
the rules for building independently, the defaults for open decisions, and
the "Waiting on you" items only the teacher can do. The teacher can edit it
any time, and their edits win.

- Always keep it updated (direct teacher rule, 2026-10-24): at the start
  of a session read it for changes; after every item ships, tick it off,
  and add a row to its Progress log (date, what shipped, what's next).
  New ideas, decisions and blockers go in the same turn they come up.
- Work its stages top to bottom, and keep working (direct teacher rule,
  2026-10-24: "you should always be working on the dev plan. predict my
  answers based on previous"). Stop only for the doc's "Waiting on you"
  items (money, accounts, legal, going live); for any other open
  question, predict the teacher's answer from past decisions, note the
  guess in the doc's Progress log, and keep building.
- `docs/development-plan.md` is only a backup snapshot for sessions
  without the docs connector; the doc wins.

## Waiting on you log (standing rule, 2026-10-25)

Anything only the teacher can do (money, accounts, legal, going live, a
decision) goes in `src/owner/waiting.ts` the same turn it comes up; it shows
first on the owner desktop (`/owner`) every time it opens, mirrored in the dev
plan doc's "Waiting on you" items and `docs/waiting-on-you.md`. Every final
report starts with the open items. Then keep building everything else.

## Marketing and Sales doc (standing rule, 2026-10-25)

The live Claude Doc **"Gamify Marketing and Sales"**:
https://claude.ai/artifact/WfqGpNKqwJv1wcP4k4m4by (doc id
`f0450894-0af1-4260-812f-ee39fed52808`). Tabs: overview (buyers, funnel),
Counter arguments and sales, Buyers, Sales research (Beth). The goal is
sales: keep the counter arguments current with every feature, and price talk
always leads with value. Beth's research only cites pages she opened.

## Marketing ideas list (standing rule, 2026-10-24)

Whenever a feature, design choice or research finding could be used well
in marketing, add it to `docs/product-plan.md` section 10 in the same
change. The teacher adds their own too; never remove theirs. The same goes
for the blog post ideas list (section 10A): any new way to use Gamify in a
classroom becomes a post idea there.

## Legal readiness (mandatory, we sell this)

- No other company's brand or trademark in any customer-facing name or
  text: game names, theme names, UI copy, URLs, marketing. Use the rename
  list in `docs/product-plan.md` section 3.
- Every font, icon, image, sound and library needs a commercial-use
  license recorded in `docs/asset-ledger.md` before it ships. No "found
  online" assets, nothing resembling a famous character or game's look.
- Student pages: no ads, no trackers, no upgrade prompts, prices or "buy"
  words (locked game covers in the free Arcade are a lock icon only),
  minimum data
  (code + nickname or a class-list sign-in, no email student accounts). Accessibility features are never
  paywalled.
