# PRD addendum — Flagship design intelligence / OmniLearn V4
Date: 2026-12-12. Status: research proposal + isolated study only. Owner has authorized research and branch storage, not production implementation. Baseline branch planning head 6d52321280cc89a42a09c4ead7495a018d2d144b; production main observed 93ff45e40b8487cc1919e540e50b79624ae9eb22. Recheck current HEAD and deployment before use.

## 1. Outcome and boundary
The public website earns attention through original motion and truthful product storytelling; Home earns repeat use through a clear composer and reliable task transitions; Dashboard makes the next learning decision obvious. These surfaces share tokens and semantic visual identity, not identical visual density or animation duration. Indonesian learners should be able to understand what to do without knowing the design vocabulary. Success is comprehension, visual craft, quick interaction and correct data, not number of effects.
Preserve the already accepted Cinematic Knowledge Atlas landing and 25s film. LP-04 remains pending production deploy/live verification per prior checkpoint; no redeploy attempted by this research. LP-05 is optional only after actual LP-04 acceptance. Use 2–3 evidence-based high-impact landing improvements, not a second entire rebrand. Dashboard V4 follows its existing stage gates and clean-room research. No replacement engine, external CDN, new dependencies, framework migration, modified storage/security contracts, merge or deploy. Retain actual route/data behavior; branch push may trigger existing automated preview integration.

## 2. Research synthesis: the transferable ingredients
Ranked database: [33 projects and concepts](REFERENCE-DATABASE.md); machine-readable [CSV](references.csv). Core research clusters:
- Narrative (R01/R02/R08/R10): recurring object + clear steps + distinct visual composition. Source identity becomes the distinctive motion motif. One finite product story rather than universal fade-in cards.
- Real product (R03/R05/R07/R11): feature claims should be visible in actual product behavior. Source -> chapters -> Tutor -> recall; use authentic captures and a small optional interactive sample. Public demo must never make an actual inference request or display another user's data.
- Reading and tasks (R04/R13/R14/R15/R16/R17/R31): quiet shell, high-quality text, stable source context, clear next action, meaningful due review and progress. More readable density, fewer decorations.
- Visual polish (R12/R23–R29): confident editorial typography, close-ups, restrained palette and one large feature moment. Keep accessibility and performance. No copy of exact visual forms, proprietary code, palette or media.
- Interaction (R06/R09/R18–R22/R30): learner agency, actual state feedback, optional exploration, careful mobile controls. Motion that makes a concept understandable is better than a looping illustration.

Reference evidence is D/P/C, not a browser award or independent measured UX score. Public case write-ups and official pages support the ideas; direct competitor Chromium navigation was blocked. Actual fonts and runtime motion require later authorized recordings. The UI UX Pro Max skill guide was read; its search.py/data are absent, so no invented database match. Impeccable, Design Taste Frontend, Frontend Design, Brainstorming and Playwright guidance informed the study; no external script kit installed. Git-backed memory, not a claimed persistent external memory service.

## 3. Design directions — owner selection required
Three original concepts use education-specific paper, annotation, source identity and recall. The standalone lab compares distinct landing hero compositions; the authenticated application has a shared structural study with the palette selector, not three completed app designs.
### A — Editorial Folio
Warm paper, dark green ink, asymmetric open page with a meaningful reading object. Main gesture is a restrained page-to-chapter reveal, with confident editorial display text and precise UI sans. Best where clarity and reading take precedence. Risk: too print-like or quiet for a flagship launch.
### B — Kinetic Knowledge Atlas (recommended, continuation of prior approved direction)
Ink/forest/paper, electric jade only on active elements and meaningful highlights. One recognizable source sheet travels through chapter, Tutor, recall. A prominent finite horizontal slide scene plus the preserved centered film. Distinct composition and spatial narrative, no mandatory immersive entrance. Risk: repeating the same sheet and ring motif or making the landing too dark; avoid by alternating real reading views, close-ups and open text sections. Use A's type and whitespace discipline.
### C — Learning Studio
Bright or deep teal/forest, a large usable sample interaction rather than an abstract object. Strong functional learning affordance and quick state transitions; app-first. Risk: product demo becomes a generic card grid or visually underwhelming marketing site. Use for authenticated Home and Dashboard interaction principles rather than replacing the accepted landing.

Editorial evaluation below is a proposed design assessment from brief, public evidence and the small local lab, not measured competitor quality or stakeholder testing. Scale 1–5 (higher better); performance means likely low-cost implementation, not benchmark.
| Direction | Visual | Originality | Usability | Motion | Accessibility | Performance | Feasibility | Total /35 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 4 | 4 | 5 | 3 | 5 | 5 | 5 | 31 |
| B | 5 | 5 | 4 | 5 | 4 | 4 | 4 | 31 |
| C | 4 | 4 | 5 | 4 | 5 | 5 | 5 | 32 |
A/C excel in lower-risk everyday use; B is preferred for public flagship impact because visual character and narrative motion are the owner's emphasized goals. Use C interaction principles and A reading discipline, not three unrelated style kits. No final art direction selected by owner yet.

## 4. Visual language and tokens (candidate)
Moodboard: [original visual board](MOODBOARD.svg), [local study](lab/index.html). Open HTML locally to compare all three variants and switch theme/surface.
| Role | Light | Dark |
|---|---|---|
| Canvas | #F5F5ED | #0E1915 |
| Paper / panel | #FFFEF8 | #182820 |
| Primary ink | #182A20 | #EDF4E8 |
| Secondary ink | #53665A | #AEC1B4 |
| Subtle border (not sole control outline) | #C5D1C4 | #3D5848 |
| Action | #16633E | #8DF9C1 |
| On action | #FFFFFF | #10251A |
| Focus | #16633E | #8DF9C1 |
| Error | #A52632 | #FFB1B5 |
| Success | #16633E | #8DF9C1 |
Use semantic colors rather than hardcode per component. Decorative border alone may not meet nontext contrast; interactive controls need explicit visible bounds/labels and focus. Check actual state contrast incl disabled/hover, icon-only and forced colors before release. Keep yellow/caution separate from normal jade; text labels and not just color.
Typography: inspect existing self-hosted font files and licenses first. Use existing approved display/editorial role and existing UI family if present; avoid new fonts by default. Study uses local system-ui/Georgia placeholders, not final branding. Desktop marketing display 64–96px responsive, mobile 36–44px; section 36–52/26–34px; application H1 28–36, panel titles 16–20; body 16/1.5–1.65, labels normally 13–14, numeric tabular. Readable 50–75ch line measure; Indonesian natural line wrapping, no gratuitous uppercase.
Spacing scale 4/8/12/16/24/32/48/64/96px. Marketing section spacing 64–112 desktop, 40–64 mobile; app gutters 24–32 desktop, 16 mobile. Borders 1px, radii 6–10 controls and 12–16 for panels where justified; use actual document shape and editorial rules where better than cards. One primary action per region. Touch targets 44px preferred. Use existing SVG icons, accessible names. No gratuitous pills, gradients, icon tiles, repeated rings, fake metric tiles, infinite decorative effects.
Motion tokens: micro 120ms, feedback 180ms, panel 240ms, spatial 440ms, narrative 520ms. UI out (.2,.8,.2,1), narrative out (.22,1,.36,1), in-out (.4,0,.2,1). Durations may change after recorded comparison; no mandatory delay. Motion library is [35 patterns](MOTION-LIBRARY.md), not an instruction to implement all.

## 5. Layout studies / three surfaces
These are proposals, not measurements of current deployed layouts. App labels must use existing product conventions. All concept names refer to a design study, not a new feature or route.
| Surface / direction | Desktop composition | Mobile composition |
|---|---|---|
| Landing A | Narrow logo/nav, asymmetric display type and real document; centered film next; alternating editorial chapters; closing CTA | Title above document, centered film, linear story, footer links readable |
| Landing B | Strong left-aligned title, substantial real source focal image; centered existing film; finite full-width three-step stage; product close-ups and simple close | Title/CTA visible first; portrait-safe product composition; centered film; stack or native swipe with buttons; no forced horizontal scroll |
| Landing C | Direct benefit title and actual sample task wide beneath; centered film; selected features demonstrated; closing | One accessible sample interaction, film and concise sequence, no dense desktop UI crop |
| Home A | Quiet sidebar, centered large readable composer, editorial resume and library, chapter/source aside | Native drawer, single column composer, reading context before secondary library |
| Home B | Fixed shell, source-aware composer with meaningful transform into conversation; same source marker enters lesson draft | Sticky-safe composer near keyboard; preserve text on resize, one active content plane |
| Home C | Product-first composer, visible useful entry actions, source choices and recent materials; no duplicate controls | Primary action then sources; responsive attachment chips; compact history |
| Dashboard A | Resume as editorial opening, metric strip, focus/review, activity in clear hierarchy | Resume then 2x2 metrics, focus/review stacked, chart and history |
| Dashboard B | Same hierarchy, quiet source-derived visual context, active indicator and genuine state transitions | Static/short local updates; avoid landing-sized ornaments |
| Dashboard C | Next action first, practical focus/review cards, compact metrics and activity; stable sidebar | Useful primary resume and review reachable without long decorative scroll |
Actual lab screenshots: ten captures (three landing directions + shared Home and Dashboard, each at 1440 and 390). The lab is a spike, not final full-page landing, no real centered film rendered; film location explicitly marked. App art selector changes tokens, not three different complete layouts. No live provider, storage, file processing or navigation contract imported.

## 6. Landing storyboard — optional LP-05 after LP-04
| Beat | Composition / content | Motion / requirements |
|---|---|---|
| F00 Nav | Existing brand, concise sections, genuine app entry | Stable navbar, active indicator only where meaningful; drawer Escape and focus return |
| F01 Hero | Specific learning promise, real product/source focal object, primary CTA usable at first paint | N01 line reveal 450–650ms, one object settle; no loading gate |
| F02 Centered film | Approved 25-second media and readable poster, captions/transcript | Preserve N17 lifecycle; frame reveal once; no competing autoplay |
| F03 Source-to-chapter | Actual source, meaningful chapter list, matching annotation | N04/N06 shared source; N13 short trace; preserve source identity |
| F04 Horizontal story | Three selectable steps Sumber/Pahami/Ingat; true example UI and brief copy | Choose N02 or N11, 360–550ms; finite, reversible; no auto-advance or wheel hijack. Desktop may use short natural sticky section only if justified |
| F05 Tutor and recall | Genuine sample question, answer, practice check | Optional small interactive example; full phrase intact; prompt labels and actual feedback |
| F06 Close + footer | One clear learning action, real useful links, responsive type | Quiet 180–300ms reveal if appropriate, no repeated motion or obstructed navigation |
Film variants and shot plans: [CINEMATIC-PROMPTS.md](CINEMATIC-PROMPTS.md), 25s/15s/12s portrait/8s loop/30s trailer plus browser interaction brief. Preserve original and approved film. Owner may choose only one new variant after seeing deployed current version.

## 7. Authenticated Home — preserve actual behavior
Use existing H01–H10 in DASHBOARD-V4-PREMIUM-UX-MOTION.md; additional priority N05/I10/I11. 
- H01 first entry: settle once, immediate interaction, no repeated route fade; H02 composer focus: visible outline and stable text growth; H03 suggestions: preserve existing draft (LIVE-02 separately reproduce/fix), no silent overwrite.
- H04 attachment: actual upload/extraction state, selected source identity, retry/remove/failure. Preserve draft across failed request. H05 first message: move same composer to chat dock using scoped FLIP only after correct state; preserve DOM, text, source, attachment, focus, scroll and IME. No separate fake composer.
- H06 response: actual pending/cancel/error/complete; no invented typing, never simulate tokens if transport returns whole response. H07 source/history change: keep focus, no stale response attached to wrong source.
- H08 chat-to-lesson: explicit Jadikan Materi -> editable draft -> explicit save -> real persisted lesson. Use chat-material.js and existing source contracts, don't fabricate PDF/OCR provenance (LIVE-01 tracked separately). H09 resume: correct active source/chapter. H10 navigation/dialog/theme: existing shell and accessible controls, no double drawer.
Test only real owner-approved product implementation later. Synthetic lab demonstrates geometry/state changes without any requests and its own sample-only data.

## 8. Dashboard — component-by-component
D01 shell/heading: preserve current routes and active nav; read actual page data; no useless greeting block. D02 resume: real last source/chapter and known progress; empty or deleted source resolves gracefully. D03 summary: derive actual counts through existing dashboard-metrics/progress helpers; zero != unknown. D04 level/XP/streak: existing dedup, dates and scoring, no fake XP count-up. D05 review: use review-scheduler and correct source deck/due times; update only after real review, meaningful error state. D06 focus: use existing focus-timer timestamp state, start/pause/resume/reset, avoid duplicated intervals/completion. D07 activity: existing activity events and correct local days; 7/14-day period only if backed by helper; accessible data summary and real chart transitions.
Relevant implementation pointers: public/dashboard-shell.js, dashboard-metrics.js, progress-metrics.js, focus-timer.js, review-scheduler.js, learning-activity.js, study-context.js, home-draft.js, home.css, ui-motion.js, chat-material.js, landing.js. Resolve real path prefixes and callers at exact new HEAD; this is not authorization to rewrite them. Preserve old account and storage/security contracts. Existing reported LIVE-01 Tutor-created lesson tools, LIVE-02 overwritten draft, LIVE-03 exam answer label, LIVE-04 selector wrapping stay targeted backlog and are not cleared by visual lab.

## 9. Acceptance and measurement
Visual: independent review of desktop/mobile (320/390/768/1024/1440/1920), light/dark, realistic/empty/long-text/error/loading states. Compare exact before/after captures and continuous motion recordings. Verify product clarity, originality, readable UI and no decorative clutter. Use meaningful motion labels; test interaction completion, not just existence of CSS.
Interaction: keyboard, visible focus, touch, reduced motion, rapid direction change, repeated triggers, resizing, cancellation, hidden/background tabs, offscreen, playback control, ordinary scrolling and mobile keyboard. No primary action inaccessible during animation. Verify no layout overflow, no unexpected scrolling, no duplicate event/timer, no data loss. Use actual app fixtures and existing tests, plus live authorized provider tests separately. Browser fallback and physical phone check required where possible.
Performance: good field CWV thresholds LCP <=2.5s, INP <=200ms, CLS <=0.1 at p75 per web.dev/articles/vitals; not local measurements. Proposed new native motion code <=15KB compressed, one major narrative animation region at a time, no uncontrolled RAF or costly blur. Reuse optimized accepted film; do not worsen text readability for bytes. Compare actual network/CPU/frame costs under documented conditions. Audit pause/reduced-motion, no blocking film, reserved media size, no added third-party requests. No performance score claim from small lab.
Evidence: local Chromium 144.0.7559.96 lab had 108 programmatic layout/visibility cases (6 widths x 3 art x 2 theme x 3 view) with no horizontal overflow; five focused browser interaction groups passed, 10 captures, no page errors or external HTTP(S) requests. This is not 108 distinct production tests, mobile hardware or Firefox/WebKit QA; no actual Gemini or account. Earlier exhaustive locator run timed out, replaced by targeted checks without hiding failures. See lab/VERIFICATION.md and reproduce.py.

## 10. Priority and roadmap (explicit gates, no work authorized automatically)
G0: verify LP-04 on omnilearn.lol after allowed redeploy; retain existing production SHA evidence. Do not spend rate-limit quota on new releases during hold.
G1: DV4-00 audit actual app and prior screenshots; locate real data contracts, establish full baseline evidence, reproduce scoped LIVE reports. Owner supplies examples or authorizes separate fixtures.
G2: DV4-01 design comparisons. Use A/B/C studies to choose two Dashboard compositions and a motion study; use actual source data fixture, realistic text and controls. Owner approves composition, type, tokens and motion. No broad tab redesign.
G3: DV4-02 implement only one approved Dashboard component at a time, D02 resume then D05 review and D06 focus before decoration, with contract/visual tests at each step. Pause for visual approval.
G4: DV4-03 scoped Home motion and learning-flow bug resolution in separate authorized patches; priority H03/H05/H08 and actual data reliability; no cosmetic masking.
G5: DV4-04 independent review, compare exact candidate, release permission, CI/rollback and live QA. Do not merge automatically.
Optional LP-05 after G0: select 2–3 evidence-based F-beats (recommend F03/F04, plus F01 polish only if current evidence supports); compare original vs kinetic, confirm selected prompt/storyboard before rendering new film. No unapproved replacement.
Keep landing, app and feature-engineering scopes separate. Agent starts with state/memory, reads only relevant sections and affected source; preserve stable decisions in Git. No repeated blocked install, full repository reads or invented cache savings.

## 11. Owner material checklist
Priority 1: 5–10 selected public website URLs with 15–30s screen recording of the exact motion you like; mark timestamps and what you like (slide, spatial transition, typography, camera, color); include one phone capture for the favorite. Use material you can legitimately view/share, not private login or competitor proprietary bundles.
Priority 2: after LP-04 live, actual current landing desktop/mobile recording, Home and Dashboard screenshots with synthetic or redacted data; show empty/populated states and first message-to-chat flow. Provide viewport/device, route, theme and build SHA if available.
Priority 3: existing approved original film master/editable scene source and current optimized video/poster/caption inventory; local font names/licenses and approved assets. Use exact ownership and release version. Do not expose account details, API keys, private student data or raw source documents.
Optional: licensed public CodePen/Codrops demos or open-source repos with exact URL/license for implementation ideas; no need to collect competitor HTML, bundles, source maps, private APIs or backend code.
