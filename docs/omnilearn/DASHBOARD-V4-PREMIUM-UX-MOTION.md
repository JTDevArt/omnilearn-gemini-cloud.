# OmniLearn V4 — Premium UX and motion extension

Date: 2026-12-12
Status: PROPOSED; documentation only, not implementation authorization.
Baseline: main 93ff45e40b8487cc1919e540e50b79624ae9eb22.
Related: [Dashboard clean-room research](DASHBOARD-V4-CLEANROOM-RESEARCH.md), [Landing V4](PRD-LANDING-V4.md), [Dashboard state](STATE-DASHBOARD.md).

## 1. Intent and scope

The owner wants a more alive, premium, expensive-feeling product with genuinely excellent interaction design and more motion. Premium means precise typography, spatial continuity, low-friction workflows, polished state changes, and responsive feedback; not heavy decoration or expensive services.

Distinguish two surfaces explicitly:
- Public Home / landing: "/" at www.omnilearn.lol. This is the surface previously called Home by the owner and redesigned as Cinematic Knowledge Atlas. LP-04 is still pending deployment/live acceptance according to the latest owner checkpoint. Preserve approved landing and original film. Proposed future polish LP-05 starts only after release verification and separate authorization.
- Authenticated Beranda / AI Home: "/dashboard?view=home". This is the composer, Tutor, source selection, resume and library entry. Proposed scoped Home enhancement H01–H10 follows Dashboard planning and receives its own visual approval. Dashboard remains "/dashboard?view=dashboard". Never conflate the two routes.

No new frontend framework, dependency, CDN, data migration, provider, paid service, marketing claim, automatic AI request, or production change is authorized. Preserve existing Express contracts, local-library data, routes, themes and security.

## 2. Current baseline (inspected source, not a fresh browser pass)

At the baseline:
- public/home.css: composer focus border/shadow; textarea min-height transition and a 260ms translateY(8px) entry with 45/85/120ms staggers; reduced-motion rules.
- public/ui-motion.js: enterView uses a small opacity/4px movement for 350ms Home or 190ms other views; cancels prior animation and responds to preference change.
- public/dashboard-shell.js: Home persists draft in sessionStorage; suggestion handler sets scope and assigns draftInput.value = suggestion.dataset.studyPrompt. This assignment is concrete code evidence of an overwrite path; reproduce in browser before calling LIVE-02 fixed. Existing submit, attachment mounting, busy state, controls, success-only draft clearing, focus preservation, continuation and library shelf must survive.
- public/landing.js: approved film lifecycle, controls, synchronized progress, observer; workflow marker transition 650ms, product capture 510ms, flashcard 320ms, feedback 260ms and closing orbit 820ms. These are real source hooks, not proof of current deployed appearance.
- public/home-draft.js clears only the submitted matching draft; preserve its stale-response protection.

Do not replace the existing app shell or video just to add motion. Identify relevant callers, styles, active DOM and observable state transitions before coding. Reuse source evidence from Landing V4; record current render separately.

## 3. Art direction: Living Knowledge (proposed)

Extend the approved OmniLearn identity into a usable product system. Dark ink and selective electric jade, quiet light theme, real font choices from the landing system where appropriate, sharper alignment, deliberate reading measure, confident medium-weight text, one primary visual action per state. Keep the app more compact than the public marketing page. Study text remains readable. Distinctive annotation motif connects source → chapter → recall, rather than generic glowing AI particles.

Reference targets (design study, not newly verified current screenshots):
- Pelajarin.ai and its public help: educational action ordering and discoverable workflows, not proprietary visuals or private APIs.
- https://linear.app/ : fast navigation, predictable information density, coherent UI hierarchy.
- https://www.raycast.com/ : keyboard-friendly command interaction and controlled focal emphasis.
- https://www.craft.do/ : reading and editing quality, document structure.
- https://www.apple.com/ipad-pro/ : product framing and cinematic sequence, reserved for landing.
- https://animations.dev/ and https://emilkowal.ski/ui/train-your-judgement : deliberate motion, easing, comparison-based critique.
- https://prompt-motion.com/ : motion storyboard and contact-sheet method; reuse credited PM-A/B/C references from PRD-LANDING-V4 §7. Do not borrow footage, code, identity or claim unobserved reference behavior.

If external access remains blocked, reuse recorded observations and approved reference screenshots; do not repeatedly browse the same blocked sites. Verify actual new interactions locally.

## 4. Authenticated Home — interaction specification

The first view is calm and ready to use. A meaningful transition happens when the learner starts a real task. The same composer and attached material must maintain their identity across states. Keep every feature reachable; preserve drafts and context on cancellation/navigation. The timings below are proposed starting values; compare actual renders and tune, do not add mandatory delays.

| ID | Trigger | Required motion and UX | Evidence / edge cases |
| --- | --- | --- | --- |
| H01 | Enter Home | One coordinated 300–500ms entry of greeting, composer and contextual shortcuts. Compact composition; composer focal point; resume/library secondary. | Cold open and back navigation; no repeated entrance on state update; usable before animation finishes. |
| H02 | Focus/type in composer | Precise local focus treatment, responsive text growth; actions stay aligned. 120–220ms transitions. No outline around whole page. | Mouse, keyboard, IME, long text, mobile keyboard, 320px. Preserve accessible focus. |
| H03 | Suggestions | Tactile 100–160ms feedback. Empty draft can accept selected prompt; nonempty draft inserts at cursor or explicit user-confirmed replacement. Retain attachments and scope unless user chooses otherwise. | Reproduce LIVE-02; selected text/caret, attachments, draft reload, cancel and screen reader feedback. |
| H04 | Attachment/drop/paste | One 180–300ms spatial reveal of the actual attachment chip, visible extraction/upload state, size/type/error/retry/remove feedback. Drop target appears only during appropriate drag. | Multiple files, rejected/partial extraction, keyboard picker, cancellation, navigation and recovery. Actual progress only if measurable. |
| H05 | Send first message | Signature shared-layout transition 350–600ms: idle greeting recedes; existing composer moves toward conversation dock, first user message settles in reading column. Maintain the same draft/attachment state and focus. | Actual before/after geometry and recording; no jump, flicker, remount-loss, duplicate submit, forced scroll or click interception; resize and reduced motion. |
| H06 | Tutor pending / answer | Immediate acknowledgement, truthful request state and cancel control. Stream content only if supported by current transport; otherwise reveal actual completed answer once. Stable readable layout with append/scroll behavior respecting the reader. | Slow/error/429/cancel/retry/late response; no fake tokens, artificial wait, false percentage or per-character animation that delays reading. |
| H07 | Follow-up / history | Compact composer remains reachable; conversation title/context and existing history controls remain meaningful. Short state transitions, stable scroll anchor, restore drafts/history correctly. | Switch conversation/source during request, back/forward, reload, focus and mobile safe-area. |
| H08 | Jadikan Materi | Signature 350–600ms source-to-lesson transition: selected conversation becomes editable titled draft with chapter preview. Save only on explicit action, then transition to actual saved lesson. | Use existing chat-material pipeline; validate provenance, cancel/retry, duplicate prevention, failed save and correct destination. Do not hide LIVE-01. |
| H09 | Resume and shelf | Highlight real most-relevant lesson; restrained card/row feedback and transition to actual resource. Useful empty state and compact tools. | Real data, long titles, deleted source, reload, zero progress and route correctness. |
| H10 | Navigation / dialogs / theme | Quick 100–220ms controls, coherent sidebar active marker, mobile drawer and source picker/dialog entry/exit. | Keyboard/focus return, Escape, theme change, interrupted animations, no double menus or stuck overlays. |

Implementation direction: native CSS transitions, WAAPI and shared-layout FLIP (measure first and last layout, animate transform, cancel on interruption) only where useful. Preserve real DOM form, draft, request and attachment handlers; if a new layout is required, move existing state intentionally rather than recreate it. Avoid global transition:all, blur-heavy surfaces, automatic scroll takeover, fake activity, decorative continuous animation, and identical fade-in on every element. No animation should block input or focus. Cancel active animations on route removal, preference change and rapid reversal. Reduced-motion uses immediate state change or brief opacity; avoid autoplay motion there. Provide meaningful error, empty, loading, populated, selected and disabled states.

## 5. Dashboard V4 — component motion extension

Use the clean-room research D01–D07 as the data/functional contract. Do not import the prototype engine. Implement motion one component at a time after approval:
- Next-action/resume: an actual progress change uses a short transition, not replayed count-up on every visit.
- Summary metrics: retain semantic values, distinguish zero and unknown. No animated fake statistics or stale numbers.
- Focus: ring and timer update from the existing timestamp state, not an animation-derived timer. Pause/resume/reset should remain immediately accurate; no double event.
- Review queue: item completion smoothly resolves and next due state appears using existing scheduler/actual deck destination.
- Weekly chart: meaningful period change uses restrained bar/path transition with accessible data equivalent. Do not animate all chart elements repeatedly.
- Recent activity: new actual event inserts without moving the user's reading position.
- Navigation: stable shell, active indicator and consistent route transition; keep mobile and keyboard usable.

Prioritize D02 resume, D05 due review and D06 timer before decorative chart polish. If data contracts are ambiguous, document derivation first. Preserve existing XP, review rules and data retention semantics.

## 6. Public landing LP-05 — optional targeted post-release polish

Do not start LP-05 or modify current release while LP-04 is pending. When the exact approved landing is live, capture a real desktop/mobile tour and choose specific visual weaknesses from observed evidence. Preserve Cinematic Knowledge Atlas as owner-accepted overall direction; no fourth redesign competition, no replacement film unless requested.

Proposed polish candidates:
- P01: refine first-view title spacing, visual focal point and product prominence without reverting to generic centered neon template.
- P02: richer cinematic transition into the already-centered product film: coordinate annotation/frame movement and surrounding layout, but preserve film readability and user playback control.
- P03: extend the connected source-to-chapter-to-recall narrative using one continuous shared graphic and interruptible interactions; not a stack of independent fade-ins.
- P04: refine authentic product feature transitions and compare content readability at actual mobile sizes; use a static accessible alternative.
- P05: tighten section-to-section visual rhythm and closing/footer composition; retain useful links and content. Purposeful reveal may occur within a section, no scroll-jacking.
- P06: inspect actual film playback, captions, loop and progress; make only evidence-based polish. Preserve original master, existing optimized film, autoplay/pause/reduced-motion and previous seven approved refinements.

Proposal only: choose at most 2–3 high-impact findings after live QA. Before/after browser recording and owner acceptance are required. No decoration added merely to increase animation count. Do not rerender already-approved film if presentation changes suffice.

## 7. Quality gates: motion must be observable

For each approved surface:
- Provide current and proposed browser-rendered screenshots and an actual continuous interaction recording at desktop 1440 and mobile 390; both themes and empty/populated/error states.
- Verify 320/390/768/1024/1440/1920 widths, readable text, no horizontal overflow, no unintended body jumps and no clipped focus. Test mobile keyboard/input, touch, keyboard navigation and reduced motion.
- Log each motion ID as PASS/FAIL/BLOCKED/NOT TESTED with evidence path, trigger, end state and actual measured duration where practical. A CSS keyframe or test pass alone is not proof of premium interaction.
- Test rapid repeated triggers, interruption, navigating away, stale completion, manual pause, offscreen behavior and no duplicate timers/listeners. Keep accessibility and scroll anchor.
- Use existing fixture tests and relevant local browser harness. Compare before/after interaction latency/layout shifts under representative conditions; report lab vs field. Do not invent performance scores or force artificial loading.
- Separate observed live provider results from fixture tests. Independent reviewer gives screenshot/recording-based criticism. Owner judges visual quality and approves exact candidate before integration/merge.

## 8. Execution order and cost discipline

Keep research and workstreams separate:
1. LP-04 remains release hold until successful production deployment and live QA. Do not retry before allowed time or modify main for this proposal.
2. DV4-00 (only after explicit owner authorization): audit current Dashboard and Home, identify actual data contracts and visual/motion issues, capture baseline and prioritize components.
3. DV4-01: two working Dashboard design directions with motion, desktop/mobile and real synthetic fixtures; owner selection.
4. DV4-02: integrate approved Dashboard components one at a time, with verification; no blanket authenticated UI rewrite.
5. DV4-03: scoped Home Living Knowledge exploration and targeted learning-flow fixes. Create one working Home prototype covering idle → compose → conversation → lesson; review before porting production code. Track LIVE-01–04 separately; fix only authorized dependencies.
6. DV4-04: independent QA, exact candidate and owner release approval. LP-05 (if wanted) is separate after LP-04.

Use UI UX Pro Max + Impeccable for exploration, Ponytail for focused implementation, Playwright CLI + Verify and Stop for actual evidence, AgentMemory or Git capsule/state for recall. Reuse existing approved assets and unchanged evidence; no repeat research, unnecessary dependency installs or repeated full-repo scans. Update memory on settled decisions and state at stage gates. Do not infer token savings from cache guesses.

## 9. Next instruction

Documentation has been added on a planning branch only. No implementation is authorized by this file. When the owner explicitly starts DV4-00, read DASHBOARD-MEMORY.md and STATE-DASHBOARD.md first, then the relevant research/motion sections; inspect exact current baseline. Return actual evidence and prioritized proposal, not more code or automatic deployment.
