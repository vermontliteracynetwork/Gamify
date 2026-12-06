# The adaptive marketing engine (queue 327)

Owner, 2026-12-06: "We'll run it for one week and then based on that data, the
marketing team will need to create an adaptive engine to continuously pull,
reference, analyze, interpret, and understand the data on demographics, time,
etc. (EVERY METRIC POSSIBLE) ... the goal is always sales, subscriptions, and
marketing ... use both organic post data and paid ads from all platforms ...
interpret and compare based on platform and so many other factors ... it is
very important to me that the adaptive marketing team works without me to
interpret the data and present it to me in the daily and weekly reports."

## What she sees

`/owner?s=marketing`, Reports: a **Daily report** (yesterday) and a **Weekly
report** (the last 7 days), each opening with the plain-words findings the
team wrote, then the totals, then a chart by platform. The charts are there to
look through; she never has to read them to know what to do. Code:
`src/owner/marketing/reports.ts` (tested in `reports.test.ts`).

## The loop (runs without her)

1. **Pull** (every morning, a scheduled server job once the accounts are
   connected; tokens are server secrets, never in the browser or the chat):
   - Organic: Instagram Graph API insights, Facebook Page insights, TikTok
     Business/Display API video insights, Pinterest API v5 pin analytics.
   - Paid: Meta Marketing API (ad insights with age, gender, region,
     placement, device and hour breakdowns), Google Ads API.
   - Site: tracking-link clicks (utm_content = post id), sign-ups, trials and
     paid subscriptions (Stripe), so every sale traces back to a post or ad.
2. **Store** each post's numbers in its `results` (plan.ts `Results`) and a
   daily snapshot table, so trends and fatigue show.
3. **Compare** by platform, format, hook, pillar, funnel stage, buyer, time
   slot (before school, school day, after school, evening), day of week,
   campaign, region, age band and device, organic against paid.
4. **Rank** with sales first: paid subscriptions, then sign-ups, then
   click-through, then saves and shares. Likes never outrank a sale.
5. **Interpret**: the Performance Analyst writes the findings (what worked,
   what flopped, why, with the research principle named) into the report and
   every lesson into `docs/marketing-lessons.md`.
6. **Adapt**: the Social Planner moves next week's slots and formats toward
   the winners (the posting rhythm, `rhythm.ts`), the Brand Copywriter
   rewrites hooks that were seen but not clicked, the Ads Strategist proposes
   budget shifts. Every post change still waits for her OK; every dollar
   change waits for her OK in Ads Manager.

## Guard rails

- Tests need enough data before a call: at least 2 posts per variant and a
  week of results (the analyst says "too early to call" before then).
- No personal data about anyone: platform demographics come aggregated, never
  per person. No trackers on student pages, ever.
- Waiting on you: the social accounts (mkt-accounts) and their connections
  (mkt-autopost) before any numbers can be pulled.
