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
https://claude.ai/artifact/4G7cYLYcBLvwhovCw1ECpa. Status: DRAFT until she answers the open calls
at the end.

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

## Open calls (her answers go here; nothing below is decided)

1. Where it arrives (Developer Portal card, a Claude Doc page per day, phone
   push, email; WhatsApp later via Kapso).
2. What time, and Monday to Saturday daily plus Sunday weekly, or weekdays only.
3. Which departments and rows stay; anything to add (astrology timing line?).
4. Length: one screen or a full page.
