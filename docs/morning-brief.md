# Morning Brief and Sunday Weekly Review (spec)

Owner request, 2026-12-04, her words: "Every morning I want a report on the
current standing of Gamify presented to me as if we were in a short meeting.
I should have a brief summary from every team member, or maybe not every team
member, but maybe every department ... sales and any updates around finances
... administrative ... what paperwork needs to be done, what kind of to-do
list ... if there's anything pressing for me ... from the design team, if
there's any themes that I need to review ... the social media team. How were
our posts doing? What were the trends like? What are we forecasting moving
forward? ... a forecast in the sales ... something professional ... on Sunday
mornings, I want a full comprehensive report of the prior week, Sunday to
Saturday." She wants it automated later; this file is the spec the automated
run follows. Brainstorm page with a sample brief:
https://claude.ai/artifact/4G7cYLYcBLvwhovCw1ECpa. Status: live from 2026-12-05.

The lesson from teams that run AI briefs: the first brief is mediocre and the
agent does not learn between runs; quality comes from this written spec,
updated after every piece of her feedback. Add her feedback here the same turn.

## Rules for every brief

- Bottom line up front (BLUF, US Army writing standard AR 25-50): the first
  two sentences are the state of Gamify and the one thing she should do.
- Never invent a number. A source that is not connected says "not connected
  yet" and names what would connect it (Stripe, the social accounts, Vercel
  Analytics). Every number names its source.
- On or off track, no long explanations (EOS scorecard). Same numbers in the
  same order every day (Amazon Weekly Business Review), so change jumps out.
- One line per department, written by its head in the first person, like a
  meeting round. A department with nothing new says "Nothing new" in one line.
- At most three "Needs you today" items, from the Chief of Staff's urgent list
  (src/owner/focus.ts, src/owner/waiting.ts urgent) and anything dated today.
- Ends with one question for her to decide (advisor standpoint, 2026-11-24).
- Plain words, no AI tells (humanizer skill), a 3 to 5 minute read.
- Read-only: the brief never ticks, approves, posts or spends anything.

## Daily brief (Monday to Saturday) — draft order

1. Bottom line (2 sentences).
2. Needs you today (max 3, each with the link that does it).
3. Scorecard (same rows daily): paying subscribers, revenue this month,
   beta classrooms (goal 2 to 4), posts waiting for her OK, posts live and
   their reach, open Waiting on you items by kind, days since last ship.
4. Department round:
   - Sales and finance (Affiliate Chair, Books): sales, money in and out,
     price or sale calls waiting.
   - Admin and legal (Chief of Staff, Vermont Business Advisor): paperwork,
     filings and due dates in the next 14 days, attorney packet.
   - Product and build (Claudia, QA, Playtest Lead): what shipped yesterday,
     what is next on the dev plan, anything broken.
   - Design and themes (Design Chair, Classic Art Director, Theme Reviewer):
     themes waiting for her review, Classic approvals, brand calls.
   - Social and marketing (Marketing Director, Performance Analyst, Trend
     Researcher): how posts did, today's posts, one trend, next 7 days.
   - Beta (Beta Lead): applications, testers, feedback.
5. Forecast: sales outlook (slow, expected, fast lines from
   src/owner/forecast.ts once there is a first paying account; until then the
   business plan target and what it takes to reach it).
6. One question for her.

## Sunday weekly review (prior Sunday to Saturday) — draft order

1. The week in three sentences.
2. Scorecard with this week, last week and the change.
3. Wins, misses, and what was promised last Sunday versus what happened.
4. Each department: one short paragraph.
5. Social: every post's results, best and worst, lessons logged in
   docs/marketing-lessons.md, trend watch.
6. Money: in, out, forecast versus actual.
7. Paperwork and deadlines for the next 4 weeks.
8. Next week's top three priorities (EOS "rocks" at week scale), each with an
   owner.
9. Decisions she made this week (log) and the ones still open.

## Data sources (where each line comes from)

| Line | Source today | Connects when |
|---|---|---|
| Urgent, Waiting on you | src/owner/waiting.ts, src/owner/focus.ts | now |
| Dev plan, shipped | Claude Doc "Gamify Development Plan", git log | now |
| Posts waiting, today's posts | src/owner/marketing/plan.ts | now |
| Post results | none | social accounts open and connected (Buffer or native) |
| Trends | docs/marketing-lessons.md Trend watch | now |
| Paperwork | src/owner/vermont.ts, docs/waiting-on-you.md | now |
| Revenue, subscribers | none | Stripe live |
| Site visits, sign-ups | none | Vercel Analytics on the live domain |
| Beta | /owner Beta test (Supabase) | read access for the run |
| Themes to review | community library queue | community library public |

## Her decisions (owner, 2026-12-04, second message)

Her words: "I want the brief to be an artifact, and I want it to be
interactive in navigation. I want it to be highly visual. I want charts. I
want it to be easy to visually scan ... lots of like bulleted lists. If it's
some things that I need to do, I want it to have like red headers and ...
star icons, don't use emojis ... If it's something urgent, I want like an
urgent icon or exclamation mark ... I want it to be in the developer portal
... emailed to me every morning ... 7 a.m. Eastern ... the Sunday review ...
think about like the New York Times ... the big newspaper, and there's also
news from the prior day ... the departments to be the main goal ... like
you're presenting at a board meeting. Not everybody needs to present. The
daily brief should be quick. The Sunday review, I want to have more details
... I can expand things, or I can click things more ... but I don't need to."

- The brief is one artifact: https://claude.ai/artifact/4G7cYLYcBLvwhovCw1ECpa
  (slug 1a67a5d5-9700-48c8-a288-c28dce671e5b). Files: `index.html` (the
  viewer, source in `scripts/brief/viewer/`), `editions/index.json` (list,
  newest first) and one `editions/YYYY-MM-DD.json` per day. Edition picker,
  older/newer buttons and section chips; `#eYYYY-MM-DD` opens one edition.
- Her to-dos: red header, red star icons (SVG, never emoji); urgent ones add
  a red exclamation mark and an "Urgent" badge.
- Charts: work shipped (14 days), asks by kind, posts in the next 7 days,
  where the posts stand, the sales forecast.
- The board: departments present like a board meeting; only departments with
  news present, the rest are one "Not presenting" line. Each has a "More"
  expander.
- Daily (Monday to Saturday) is quick. Sunday is the Sunday Edition: a
  newspaper masthead, the week Sunday to Saturday, and Saturday's news as
  "Yesterday's news" on the front page; detail sits in expanders.
- Delivery: emailed (and a phone notification) every day around 7 am
  Eastern by a scheduled task; the Developer Portal has a Morning Brief page
  (`/owner?s=brief`, src/owner/BriefCard.tsx) with live to-dos and the link.
  Texting by WhatsApp waits on Kapso (Waiting on you).

## Edition file (what `scripts/brief/check.mjs` enforces)

`date`, `kind` (daily or sunday; Sundays are sunday), `covers`,
`bottomLine` (1 to 3), `todos` (max 3, Sunday 5: text, why, dept, minutes,
urgent, link), `scorecard` (label, value, goal, status on|off|na, source;
unconnected sources show 0, $0 or a dash), `charts` (shipped, waiting,
posts, postStatus from facts.mjs), `board` (dept, who, status, headline,
points, more), `quiet`, `forecast` (headline, prices from src/config.ts
PRICES_USD_PER_YEAR plus and pro), `question` (ends with ?). Sunday adds
`saturday` (headline, points) and `week` (summary, wins, misses, promises,
priorities with owner, decisions with date, deadlines with date). No emojis.

## Run steps (the scheduled task follows these every morning)

1. Get the repo: attach vermontliteracynetwork/Gamify with add_repo, clone
   it, and use the newest of `main` and `claude/sweet-euler-5pcgup` that has
   `scripts/brief/facts.mjs`.
2. Today's date in Eastern time decides the edition (Sunday = sunday).
3. `node scripts/brief/facts.mjs --date <today>` for the facts. Read this
   file, the last 30 lines of docs/teacher-preferences.md, and the dev plan
   doc (Claude Docs) when the connector is there.
4. Read the artifact's `editions/index.json` and the last edition (artifact
   read_file), so yesterday's to-dos and question can be checked: done
   (gone from Waiting on you) or still open. On Sunday, last Sunday's
   priorities become this week's `promises`.
5. Write `editions/<today>.json` as each department head would present it:
   short, plain words, bullets, every number from the facts or marked not
   connected. Run `node scripts/brief/check.mjs` until it says ready.
6. Publish with publish_files to the slug above, patch mode: the new edition
   and the updated `editions/index.json` (base_version from get_artifact).
   Never change other files, never push commits, never approve, post or spend.
7. The final message is the email. Plain text, no emojis:
   "Gamify Morning Brief, <weekday, date>" (or "The Gamify Sunday Edition"),
   the bottom line, "TO DO" lines (urgent ones start "URGENT !"), one line
   per presenting department, the question, then the brief link and the
   portal link https://gamify-nine-inky.vercel.app/owner?s=brief.
