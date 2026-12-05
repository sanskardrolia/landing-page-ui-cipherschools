# Landing page audit: taste-skill (design-taste-frontend 2.5.1)

Page: `src/home/Landing.jsx` + `src/home/Landing.css` (home page `/`).
Kind: **software** (an online learning platform). Main action: **Start learning free**.
Checked with the skill's own `consistency.mjs` at 1440 and 390 on the dev server.
First run: **174 findings** (many belong to the shared navbar, footer, goal pill and pricing block).

## What the skill dealt

| Part | Dealt | Used on the landing page |
|---|---|---|
| Type pairing | Outfit + DM Mono | Yes: Outfit for all text, DM Mono for product window bars |
| Palette | cool-white-slate (teal) | No: CipherSchools' own orange is kept (client colours win) |
| Buttons | solid | Yes: one filled primary, one outline secondary |
| Rhythm | space (one ground) | Yes: white ground, flat warm panels, faint frame lines kept |
| Close | close-type | Yes: heading, one line, the button pair |
| Nav, footer, mark | nav-centre, footer-dark, stack | No: shared site header and footer, left as they are |

## Findings on the landing page, and the fix

| # | Rule broken | Where | Fix |
|---|---|---|---|
| 1 | Text contrast under 4.5:1 | White text on orange buttons (2.4:1), orange text links, orange heading halves, grey labels (#8A857E, 3.7:1) | Dark ink on the orange button (7.9:1); dark orange #A84F08 for text (5.5:1); body text #4A453F (9.5:1); grey #6B665F (5.7:1) for labels only |
| 2 | Inter is banned; no 600/700 weights | Whole page | Outfit, headings at 500 with tight tracking, text 400/500 |
| 3 | Colour inside headings | "One platform", "to final round", "students ask most" in orange | Orange removed; headings are plain ink |
| 4 | Run-on headings; "X. Y." headings used 4 times (budget 1) | Hero h1, stories, start, FAQ, final CTA | One plain line each; the grey second sentence kept once, on the closing heading |
| 5 | H1 must name the category and buyer, one hard fact on screen one | Hero | "Placement prep for college students" plus "plans from ₹3,500 a year" |
| 6 | Five button styles on the page | Hero, stories, cards | One solid primary and one outline secondary, one height |
| 7 | Banned button words | "Explore DSA practice", "Read more stories" | "Open DSA practice", "See all stories" |
| 8 | Same action twice in the hero | "Get Plus" beside the sticky "Upgrade to Plus" | Secondary becomes "See plans and prices" (jumps to pricing) |
| 9 | Headings must name a thing; one two-fragment heading at most | "Built for students", "Show up daily. Get rewarded.", "Build features. Fix bugs." | Plain noun headings |
| 10 | Heading scale: h3 as large as an h2 | Feature titles at 32px | h1 64/38, h2 48/30, feature h3 24/22 |
| 11 | Splits: text left, visual right, never alternating | Feature rows flip sides | Every row text left, visual right |
| 12 | Heavy shadows and textured panels | Product windows, final card, noisy orange panels | 1px line, no drop shadow; flat warm panel |
| 13 | Centred blocks | Hero and FAQ heads | Left-aligned on the content line |
| 14 | FAQ accordion | FAQ | Every answer open, question and answer side by side |
| 15 | Loops over 5 s need a pause control | Logo strip | A Pause/Play button beside the label |
| 16 | Hover and press layer, focus ring | Buttons, links | Buttons step 1px on hover, press on click; links draw an underline; 2px focus ring |
| 17 | Tap targets 44px | Debugging / System design switch, story toggle | 44px controls |

## Rules deliberately not applied (need a decision)

- **One section per screen** (every section exactly 100vh or 200vh, hero alone on screen one). Decided: keep the current layout. The skill's gate was closed with `--done "Keep current layout"`.
- **No hairlines between sections.** You asked to keep the lines, made faint; kept.
- **No invented proof.** The student stories (`src/data/studentFeedback.js`) and the "where our students work" logos and numbers must be real and cleared for use. Replace or confirm them before launch.
- **Shared header, footer, goal pill, sticky upgrade bar and pricing cards** fail several checks (Login button style, footer links to pages that do not exist, contrast in the pricing table). They are used across the site, so they were left alone.

## Where it stands

- Skill finish gate: **GATE: FAIL, 186 findings** (round 1 of 3). Almost all are the deliberate
  exceptions above (one section per screen, the framed column's edges) or the shared site parts.
- After the gate run the four "X. Y." headings were cut to one (fix 4); the gate has not been
  re-run since, so that change is not yet confirmed by the checker.
- `.taste-skill/` (the skill's run history and its Chrome profile) is in `.gitignore`.
