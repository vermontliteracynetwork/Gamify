# School networks: every block and its fix

Owner request (2026-12-04, word for word): "Every school network block should
have a reccomended fix based on the games we reference before we launch for
beta. this shoul dbe added to queue now." (queue item 170)

This is the owner and IT-email copy. The in-app page (`/it`, `ItPage` in
`src/public/InfoPages.tsx`, strings `it.*` in `src/i18n/en.ts`) says the same
things without naming any filter or device-management brand (product plan
6.2). Use this file when writing to a school's technology team, where naming
their product helps them act.

## 1. What Gamify loads at runtime (inventory, 2026-12-04)

| Host | What uses it | Protocol | Who needs it |
|---|---|---|---|
| `learngamify.com` (the app host; `APP_DOMAIN` in `src/config.ts`) | Every page, game, app file (`/assets`), font (`/fonts`, Inclusive Sans and Chicle bundled with Fontsource, Grow Year self-hosted), sound (`/sounds/*.mp3`), the reading voice (`/api/tts`), picture search (`/api/media`), teacher login (`/api/login`), quotes (`/api/quote`) | HTTPS 443 | Everyone |
| `<project>.supabase.co` (the host of `VITE_SUPABASE_URL`; the page fills it in live) | Accounts (`/auth/v1`), saved work and game codes (`/rest/v1`, the `game_by_code` RPC), live games, Versus and Share Mirror (`/realtime/v1/websocket`, Realtime broadcast in `src/live/channel.ts`) | HTTPS 443 and secure WebSocket (wss) 443 | Everyone, students included (codes and live games) |
| `media.giphy.com`, `media0.giphy.com` to `media4.giphy.com`, `i.giphy.com` | GIFs teachers add from the built-in search load straight from here on every device (the URL is saved in the set) | HTTPS 443 | Everyone, if a set has GIFs |
| `images.unsplash.com` | Photos teachers add from the built-in search, same | HTTPS 443 | Everyone, if a set has photos |
| Server side only (never from school devices): `api.giphy.com`, `api.unsplash.com`, `api.openai.com` | Called by the Vercel functions `api/media.ts` and `api/tts.ts`, so schools do not need them | HTTPS | None |

No ads, analytics, trackers, third-party cookies, CDNs for fonts or scripts,
video calls (no WebRTC) or service workers. Owner-only pages (`/owner`) also
call the app's own `/api/*` functions; payment and email services are
server side.

Browser features that managed devices can switch off:

| Feature | Where | If blocked |
|---|---|---|
| WebSocket (wss) | Live games, Versus, Share Mirror, Status page check | Students cannot join from their own devices; This device play still works |
| BroadcastChannel | Same-device tabs (`src/live/channel.ts`) | Two tabs on one device stop hearing each other |
| Web Audio (AudioContext) and `<audio>` | Game sounds (`src/engine/feedback.ts`), lab sounds, sticker share | Silent games; autoplay rules need a first tap |
| speechSynthesis | Read-aloud fallback voice | No read-aloud if the natural voice also fails |
| localStorage, sessionStorage, IndexedDB | Free-tier saved work, settings, student session, codes, Theme Builder drafts (`draftStore.ts`) | Settings and local work reset; "This browser blocks saving" on `/check` |
| getUserMedia and MediaRecorder | Teacher voice recording (`QuestionVoice.tsx`), sticker share video | Teachers cannot record their voice |
| File upload (`input type=file`) | Set editor, import, class list, Theme Builder, student design page | No picture or file uploads; pictures become data URLs, so once added they load from Gamify |
| Clipboard | Copy link and copy code buttons (teacher pages) | Copy does nothing (see queue 173: it still says copied) |
| Fullscreen | Settings fullscreen button | Button hidden; games still size to the window |
| Canvas | Every game stage, GIF still frames, image resizing | Required; never blocked in practice |

## 2. How the games we reference handle it

| Game | What they publish for IT | Source |
|---|---|---|
| Wayground (formerly Quizizz) | Safelist the main domains and **all subdomains**; allow WebSockets to `socket.wayground.com` on port 443; allow cookies and local storage; on Chromebooks, tick the setting for the target organizational unit directly and do not rely on inheritance to sub-units; safelist the bot-check and geolocation services if flagged. No word on SSL inspection or categories. | Opened: https://wayground.com/home/domain-safelisting |
| Kahoot | Allow the WebSocket endpoints `wss://play.kahoot.it/cometd` and `wss://kahoot.it/cometd`; a test site checks that a WebSocket opens and stays open a minute, to show IT what is blocked. | Search result only (to confirm): https://support.kahoot.com/hc/en-us/articles/115003198708 |
| Gimkit | Unblock `*.gimkit.com` (site, images, audio), `*.gimkitconnect.com` (game servers, WebSocket) and `*.unsplash.com` (cover photos); a `/check` page. | Search result only (to confirm): https://help.gimkit.com/en/article/list-of-domains-to-unblock-1dyp755 |
| Blooket | "Access Blocked" message: request access and notify the Workspace administrator; every school's network is different. | Search result only (to confirm): https://help.blooket.com/hc/en-us/articles/17685555193751 |

What Gamify copies from them (patterns, not text): exact hosts plus
"all paths", a named WebSocket host and port, cookies and local storage
called out, the student organizational unit called out, and a self-test page
(we have `/status`; `/check` grows into a full network check in queue 174).

## 3. Every block and its fix (named table for IT emails)

| What the teacher or student sees | Likely cause | Fix, by product | Gamify's backup |
|---|---|---|---|
| A "blocked" page or the site will not open | Category block: Games, Entertainment, Uncategorized or Newly Registered Domains (a brand-new domain is the usual trigger) | **GoGuardian Admin**: Filtering, Policies, Website URLs, add `learngamify.com` as Allow (an allow rule overrides a category block); teachers can also unblock for one class with Teacher Override. **Securly, Lightspeed Filter, iboss, ContentKeeper**: add `learngamify.com` to the allow list of the student policy. **Cisco Umbrella**: add to a destination allow list in the policy. **Fortinet FortiGuard, Palo Alto**: create a custom URL category with the host, set to allow, ordered above the category rules; on Palo Alto the Newly Registered Domains category can be set to continue instead of block. **All**: submit a recategorization request as Education (queue 177). | None |
| Site opens but looks broken (plain fonts, no sounds, blank buttons) | Only `/` allowed, or SSL inspection altering files | Allow the whole host, all paths; add `learngamify.com` to the SSL decryption exclusion (Umbrella: Selective Decryption List; Lightspeed: custom SSL exclusion list; FortiGate: SSL/SSH inspection exemption; Palo Alto: decryption exclusion) | Plays with device fonts and no sound |
| Every game code "does not work"; teacher work will not save to the account | `<project>.supabase.co` blocked or its certificate replaced by SSL inspection | Allow the cloud host over HTTPS and exclude it from SSL decryption; `/status` "Accounts and saved work" turns green | Saved on the device; This device play (queue 171 fixes the misleading message) |
| Students cannot join a live game; lobby empty or freezing | WebSocket to `<project>.supabase.co/realtime/v1/websocket` blocked, or the inspecting proxy breaks the WebSocket upgrade | Allow wss on 443 to the cloud host and exclude it from SSL decryption. Umbrella notes some non-standard HTTPS needs a full proxy bypass, not only a decryption exclusion. `/status` "Live games across devices" turns green in seconds | This device play; queue 172 adds a detected-and-explained fallback |
| Question pictures or GIFs missing | Picture hosts blocked (often Social Media, Entertainment or Image Search categories) | Allow `media.giphy.com`, `media0-4.giphy.com`, `i.giphy.com`, `images.unsplash.com` (or `*.giphy.com`) | Words still show; teachers can upload their own pictures (queue 176 checks the placeholder) |
| No sound or no read-aloud | Autoplay policy (Chrome `AutoplayAllowed` / `AutoplayAllowlist`), muted device, no installed voice | Google Admin: add `learngamify.com` to the autoplay allow list for the student unit; install an English voice; allow `/api/tts` | Device voice fallback; sound after the first tap (queue 175 adds a hint) |
| Settings or progress lost; `/check` says saving is blocked | Guest or incognito mode, or a policy clearing site data | Allow cookies and site data for `learngamify.com` (Google Admin: cookies allowed for the URL); no guest mode; no third-party cookies needed | Games play; settings reset |
| Works for teachers, not students; works at home, not school | Allow rule only on the teacher or parent unit | Add the rules to the student organizational unit or policy itself; check `chrome://policy` on a student Chromebook (Reload policies; URLAllowlist status OK) | None |
| iPad: "blocked by content filter" or a blank page | Built-in Limit Adult Content or MDM web content filter (Jamf School, Jamf Pro, Mosyle) does not know the hosts | Add `learngamify.com` and the cloud host to the content filter profile's allowed URLs and re-push. In Jamf School the allow list only lets adult-flagged sites through; all filters stack. | None |
| Teachers cannot upload, import or record | Upload blocking in the filter; microphone policy | Allow uploads to the host; allow the microphone for the host on teacher devices (Google Admin: audio capture allowed URLs) | Type questions, paste class lists |
| Copy link does nothing | Clipboard policy | Allow clipboard for the host in the browser policy | Type the code on screen (queue 173) |
| Fullscreen missing | Fullscreen policy | Allow fullscreen for the host | Games size to the window |

Product names and menu paths in the table come from the sources in section
4. Where the source is marked "to confirm", check the vendor's current docs
before quoting a menu path to a school.

## 4. Sources

Opened in this session:

- Wayground, Network Access Guide for Quizizz and Wayground:
  https://wayground.com/home/domain-safelisting

Search results only, pages not opened (this session's network could not
reach the vendors' help sites). Treat as leads, to confirm before quoting:

- Kahoot, How to avoid connectivity issues:
  https://support.kahoot.com/hc/en-us/articles/115003198708
- Gimkit, List of domains to unblock:
  https://help.gimkit.com/en/article/list-of-domains-to-unblock-1dyp755
- Blooket, Access Blocked, what do I do:
  https://help.blooket.com/hc/en-us/articles/17685555193751
- GoGuardian Admin, Block and allow websites; Block uncategorized websites;
  Teacher override: https://docs.goguardian.com/products/admin/block-and-allow-websites,
  https://docs.goguardian.com/products/admin/block-uncategorized-websites,
  https://docs.goguardian.com/products/teacher/teacher-override
- Supabase, Realtime: isolating server-side vs client-side issues (look for a
  101 Switching Protocols on `/realtime/v1/websocket`; TLS errors point to an
  inspecting proxy):
  https://supabase.com/docs/guides/troubleshooting/realtime-isolating-server-side-vs-client-side-issues-with-inspector-and-devtools
- Cisco Umbrella, Manage Selective Decryption; non-standard HTTPS needing a
  full proxy bypass:
  https://docs.umbrella.com/umbrella-user-guide/docs/manage-selective-decryption,
  https://www.cisco.com/c/en/us/support/docs/security/umbrella/225344-understand-how-swg-proxy-handles-non.html
- Lightspeed Systems, SSL Decryption for Schools (custom SSL exclusion list):
  https://www.lightspeedsystems.com/solutions/security-compliance/ssl-decryption/
- Google, Allow or block access to websites (chrome://policy check):
  https://support.google.com/chrome/a/answer/7532419
- Jamf School, What does the built-in web content filter do:
  https://support.jamf.com/en/articles/11025702-what-does-the-built-in-web-content-filter-in-jamf-school-do
- Palo Alto Networks community, newly registered domains and custom URL
  categories: https://live.paloaltonetworks.com/t5/general-topics/block-recently-registered-domains/td-p/198705
- Forcepoint, WebSocket auto tunneling (WebSockets breaking under
  inspection): https://help.forcepoint.com/fpone/cloud-web/onlinehelp/guid-562cc5b2-3c6b-4cce-8e7d-518ed3031557.html

Not found in any search: Securly, iboss, ContentKeeper and Fortinet
FortiGuard documentation on WebSockets, SSL exclusions or recategorization;
Mosyle's web filter docs; Chrome's `DefaultThirdPartyStoragePartitioning`
(Gamify needs no third-party storage anyway). The table's generic fixes for
them are standard practice, to confirm with each vendor.
