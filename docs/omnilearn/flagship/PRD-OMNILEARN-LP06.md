# OmniLearn — LP-06 | Agent 02 creative reset

**Commission:** redesign the entire public homepage at `/` (header to footer). Owner rejected the visual direction of Prism. LP-06 is a proposed new work label, not release approval. Supersede LP-05.3R's art direction; preserve its functional contract. Treat prior prototypes as anti-references, not design templates.

## 1. The brief

Push the boundaries of browser-based storytelling. Introduce OmniLearn with the impact of an extraordinary product-launch film that the visitor can actually operate. Make the viewer curious, delighted, and eager to learn. Surprise the owner.

Work as a creative director, motion designer and creative technologist, not a developer decorating sections. Complete creative freedom over composition, art, typography, camera, lighting, rhythm and visual language. No prescribed visual metaphor, no new brand name. **The subject is the learning experience, not an abstract hero object.**

Product truth: turn a student's own supported material into structured learning, contextual explanation and practice. Indonesian copy; a clear, immediate proposition and working primary CTA to the existing app. No false metrics, fake AI responses, invented testimonials or unsupported capabilities.

## 2. Reset, not refinement

Prism recording (28.84 s): 0–7 s repeats left headline/right luminous glass fan; ~7–8 s has a promising push-in; 8–13 s returns to split PDF panel; 13–18 s has useful lesson/tutor/quiz proof but slide-like staging; 18–22 s film is a separate block; 22–29 s conventional FAQ/CTA reuses the glass motif. This is a visual critique, not runtime verification.

Reject another leaf, dew drop, botanical world, translucent card fan, glowing reactor, portal, generic AI orb or gratuitous futuristic scenery. Do not substitute a new sculpture into the same split hero. Avoid the same sans/italic headline treatment on every screen, cloned bento sections, generic gradients and floating dashboard cards.

Internally sketch three materially different first-viewport compositions in one compact sheet: a product-led cinematic composition, a graphic/editorial motion composition, and one genuinely unexpected product-specific approach. These are study methods, not required motifs. Choose the strongest based on static craft, product relevance, distinctive brand and feasible interactive motion. Do not build three full sites or stop for another concept-selection round.

## 3. Art direction and film grammar

- Establish a single visual point of view. Art-direct the 1440x900 opening frame like a campaign poster: one decisive focal point, intentional crop, readable typography, deliberate negative space, a compelling real visual subject and CTA. Break the incumbent 50/50 hero topology. Do not make users wait through a loader or intro.
- Make the next frames change composition, not merely zoom the same object. Use full-bleed media where justified, asymmetry, depth staging, foreground occlusion, close-ups, striking typographic scale and credible material/light. Use original assets or authorized existing content; inspect actual renders for AI-art defects. No decorative stock imagery.
- Build a coherent progression: striking arrival, a spatial transition into the source-to-learning mechanism, a distinct interactive product-proof scene, a human-scale quiet interval for reading, then a memorable closing composition. This is an emotional arc, not a prescribed five-section template.
- Show recognizable OmniLearn UI within the first two viewports, then demonstrate real supported source -> chapter -> tutor -> practice. The same source detail may carry across a transition; let a selected excerpt, diagram or actual UI region become the next focal point. Avoid making all examples about photosynthesis. Use one coherent learning sample and at least one contrasting verified subject/example where useful.
- Art-direct light and dark independently while retaining OmniLearn brand recognition. Select a deliberate palette and type system using licensed/local assets. Strong display type may be condensed, editorial or another justified choice; no automatic serif-italic gimmick. Keep body/UI text readable. Copy is concise and specific. Header/footer receive the same craft as the hero; FAQ stays easy to scan.

## 4. Choreography: the page responds to the visitor

Author one exceptional interactive signature sequence plus a distinct payoff. Opening composition must be compelling at rest and respond visibly before scrolling. Build keyframes and a motion thesis first: cause, pose, focal point, transition, rest.

| Input | Acceptance behavior |
|---|---|
| Mouse enters/moves/leaves hero | Actual local visual response to position AND direction/velocity. Depth, displacement, focus, material or lighting must change perceptibly with momentum, damping and clean return to rest. Not only cursor glow or whole-page tilt. Preserve stable readable copy and hit targets. |
| Scroll and reverse | A finite seekable sequence with at least three substantially different authored poses. Motivated camera movement, match cuts, masking or shared geometry preserve spatial continuity. No scroll hijack, blank pose, reset jump or unrelated fade-in everywhere. Fast/reverse scroll remains correct. |
| Touch / drag | Mobile-specific composition with bounded direct manipulation where useful. Native vertical scroll, tap/keyboard alternatives; no compulsory hover or tilt permissions. End/cancel clears capture and drag state; a quick swipe followed by tap still works. |
| Product interaction | Real local demo state changes, selected source/chapter persists, tutor example and quiz feedback stay readable. Match geometry where it helps comprehension. No fake progress or inert control. |
| Header, links, CTA, theme, FAQ, video | Immediate hover/focus/press feedback, interruptible state transitions, visible state, restored focus; purposeful signature details without moving targets. |

Motion vocabulary: anticipation, acceleration, directional continuity, impact, hold, recovery. Deliberately vary tempo; not constant slow easing, incessant wobble or repetitive fades. Suggested starting timings (not mandatory): press 90–140ms; hover 140–240ms; ordinary UI 180–300ms; view transition 350–600ms; authored entrance 500–900ms. For scroll scenes use progress, not a forced playback delay. Local pointer effects decay after release. Stable reading areas are intentional. Any prolonged decorative motion can pause.

## 5. Engineering and scope

Existing Node/Express + vanilla HTML/CSS/JS. No framework migration or new runtime dependency, CDN, build step or external tracking without approval. Prototype separately; DOM owns layout/content/accessibility. Choose CSS/WAAPI, SVG, Canvas/WebGL or pre-rendered media by actual visual quality and cost, not prestige of technique. One active expensive renderer; compose authored, scroll and pointer states without competing transforms; timestamp-based RAF, cached geometry, bounded resolution/DPR, visibility gating, resource disposal, useful static fallback. Reduced motion retains all content/controls.

Preserve both approved films byte-for-byte and existing media controls/captions/posters/pause policy. Retain verified navigation, routes, source-to-study demo, FAQ, CTA, footer and functional contracts. No changes to authenticated Home/Dashboard, learning engine, security, LP-04 or production. No merge/deploy.

## 6. Agent 02 execution and gates

Resume only from verified accessible files. Agent 01 reported local Prism checkpoint `697a67a`; do not assume that SHA or its workspace exists remotely. Existing public preview branch is older evidence, not proof of Prism source. Obtain authorized handoff if available; otherwise use the supplied recording as the visual anti-reference and the last verified app/approved assets for a clean new local prototype. Record missing assets rather than silently claiming restoration. Read `LP06-REVIEW-RESEARCH.md` only for needed evidence; reuse prior research.

Use Impeccable (new-work/animate/critique), Design Taste and Unslop selectively; ECC for compact engineering checks; Playwright for actual evidence. Skills do not prescribe the visual world. Do not load all bundles or troubleshoot installations.

**G0 — stills:** choose one strong direction, inspect hero / transition / product / finale at desktop and mobile. Reject generic or merely recolored baseline before spending on full build.
**G1 — motion:** build and capture signature interaction early; show mouse-only, scroll forward/reverse and touch. Assess real frames, not descriptions. Fix material shortcomings before full-page completion.
**G2 — independent review:** fresh reviewer if available compares same-size baseline and candidate stills and actual recordings; judge original identity, first-screen impact, composition, material craft, temporal rhythm, tactile causality, product clarity and mobile. Specific frame findings + one batched corrective pass. No self-awarded score or automatic approval; technical green is not visual acceptance.
**G3 — verify:** 320/360/390/768/1024/1440, both themes, keyboard, reduced motion, rapid swipe->tap, anchors/CTA, demo, films and renderer failure. Test available browsers; distinguish emulation from physical devices. Measure frame times and network weight; aim 60 Hz on capable hardware with adaptive fallback. Field CWV targets LCP <=2.5s, INP <=200ms, CLS <=0.1 at p75; do not claim field results from lab tests.
**G4 — owner review:** preflight a usable export path with a small file before expensive delivery. Deliver runnable local HTML/assets, comparison PNG, real desktop/mobile MP4s, motion-state map, source ZIP and checkpoint. Verify accessible artifacts via native export or an explicitly authorized repository; never call internal /workspace paths downloadable, never publish unpublished media publicly without permission. No rebuild just to export. Stop for owner visual approval. No production integration.

Success: the owner sees a genuinely new, sophisticated full-page experience rather than a renamed leaf/Prism demo. If static composition or captured motion is ordinary, say so and revise before requesting approval.
