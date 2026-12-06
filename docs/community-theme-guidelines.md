# Community theme guidelines (DRAFT, not public)

Naming (owner, 2026-11-26): always say "Theme Builder", never "design studio". Only teachers use it for now; students may get access in mid-2027 if teachers ask.

Status: draft written by the C-suite and the Design Chair, 2026-11-26, for the
owner to approve. Nothing here is public until she says publish, and the
attorney reads the removal and strike terms before they go in the Terms of Use.
Lines marked **(to confirm)** are proposals, not her decisions.

Her decisions (2026-11-26): only teachers publish (students have no accounts and
never use the Theme Builder on their own); no remixing inside Gamify; credit is
optional and is only the teacher's username; every theme is reviewed before it
goes public; a 3-strike system can delete themes and revoke theme-making, on
paid accounts too; free accounts can use every community theme; community
themes are never sold.

## License (owner, 2026-11-26: "Themes can only be inside Gamify")
Community themes use Gamify's own Community Theme License, not Creative
Commons: the teacher keeps ownership and gives Gamify and every Gamify user a
free right to use the theme unchanged, inside Gamify only. Nobody may sell it
or use it outside Gamify, and Gamify may remove it (for example after a
strike). The attorney writes the exact wording.

## What gets approved
1. **Yours to share.** Art you, your class (with permission) or Gamify made, or
   art licensed for sharing in a public library. You confirm this when you publish.
2. **Right for the youngest player.** A kindergartner could see it in class.
3. **Reads at a glance.** Pieces, board and buttons are easy to tell apart, and
   text keeps good contrast (WCAG 2.1 AA).
4. **Honest name and description.** It says what the theme is.
5. **Every piece rethemed (owner, 2026-12-05: "community public themes MUST
   have all items rethemed (renaming is not required) to qualify for
   public").** Every piece the game's Theme Builder lists, every default
   power-up included, has its own picture. Names can stay the defaults. The
   Theme Builder will not send a theme to the public gallery until every piece
   has one, and lists the pieces still to do; Just my classes never needs it.
   Power-ups are only renamed and retextured: what each one does is always
   the game's own (owner, 2026-12-05).

## The automatic check (owner, 2026-12-06: "standards like quality of design, inappropriate imagery or language, contrast and color selections (making sure filling in full space and not leaving white space)")

Every theme sent to the public library gets these checks before a person
looks (`src/theme/autoReview.ts`, `src/theme/artReview.ts`). A theme that
passes all of them is published at once; anything else is held for the owner.
Only a clearly broken word rule strikes.

| Standard | What the check does | If it misses |
| --- | --- | --- |
| Language | Reads every word a player could see: the name, tags, power-up and piece names, picture descriptions and the designer credit; a student credit must be a first name or nickname | Slurs or sexual words strike; brands, characters, politics, weapons, scary, drugs, gambling and costume words hold |
| Contrast and colors | Text on the background, on panels and on buttons keeps WCAG 2.1 AA (4.5 to 1) | Held: "Text is hard to read on its color" |
| Fills the space | Pieces that fill their shape (backgrounds, boards, spaces, cards, the cover) may be no more than a third blank, white or see-through; power-ups and game pieces may keep a see-through background | Held: "Leaves white space" with the pieces named |
| Quality of design | Every picture has real light and dark (not washed out) and is drawn at least 40% of the size it shows at (not blurry); every piece and power-up has its own picture | Held, with the pieces named |
| Imagery | Photos are always held so a person checks that no child, name or school shows; an image AI check for violence, sexual content, hate symbols, brands and characters runs on the server once it is set up (Waiting on you: theme-image-ai) | Held, or a strike for a clear match once the image check runs |

## What gets a theme removed
- A student's full name, face, photo, voice, school ID, or any contact details.
- Characters, logos, brands, or the look of another game, show or company.
- Violence or gore, weapons aimed at people, scary content for young children.
- Sexual content, hate, slurs, bullying, or content that mocks any group.
- Drugs, alcohol, tobacco or vaping, gambling.
- Ads, links, prices, or anything that sells something.
- Anything tied to a political party or campaign (owner, 2026-11-26: careful with Presidents' Day).
- Sensitive cultural costumes or caricatures, such as pilgrim hats (owner, 2026-11-26: flag for review).
- Copies or near-copies of a theme already in the library (spam).

## Strikes (owner, 2026-12-04)
Every reason under "What gets a theme removed" is a strike reason. The system
strikes at once, removes the theme, and puts the strike in front of the owner
with the theme, the rule and the teacher; the strike stands pending Gamify's
investigation, and the owner can lift it.

| Strike | What happens |
| --- | --- |
| 1 | Theme removed; an email says which rule and how to fix it |
| 2 | Theme removed; publishing paused for 30 days. Depending on how serious the uploads are, Gamify may close the account at once, without a refund |
| 3 | Theme-making is taken away (builder and publishing), on every plan. A paid teacher keeps the paid plan (owner, 2026-12-04: "loose theme making") |

- **Strikes expire** after 12 months with no new strike **(to confirm)**.
- **One appeal** per strike, answered by the owner within 5 school days **(to confirm)**.
- Themes are still pictures (uploads and drawings, no motion), so there is no flashing rule (owner, 2026-12-04).

## Three lanes (owner, 2026-11-26: "theme reviewer should have standard for auto strikes, the rest should be pushed to me for review if flagged. also we will have rules for good to push automatically")

The lanes are hers; the lists in each lane are proposals **(to confirm)**.

| Lane | What happens | Proposed rules |
| --- | --- | --- |
| Auto-approve | Published at once, no owner review | Every piece passes the contrast check; built only from Gamify's approved art, or the teacher ticked the rights and permission box; no words other than the theme name and description, or the words pass the word filter; not a near-copy of a library theme; teacher has no strike in the last 12 months |
| Auto-strike | Removed with a strike at once, email sent, then shown to the owner (pending investigation) | A clear match: a photo of a real child's face; a full name or contact details; a word on the blocked-words list; a near-copy of another theme; a known brand logo or character the image check recognizes |
| Flag for the owner | Held; the owner decides | Anything else the Reviewer is unsure of: possible copyrighted art, scary or violent content, borderline words, a first strike for a theme with many student contributors, every appeal |

A teacher can appeal an auto-strike once; the appeal goes to the owner.
