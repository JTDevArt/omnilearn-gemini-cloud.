# OmniLearn Dashboard V4 — Clean-room research & PRD requirements

Date: 2026-12-12
Status: proposed research supplement, NOT an implementation authorization.
Baseline inspected: `93ff45e40b8487cc1919e540e50b79624ae9eb22` on `JTDevArt/omnilearn-gemini-cloud.` (GitHub main). LP-04 production deployment remains pending according to the last owner checkpoint; recheck before starting Dashboard work.
Proposed working branch after authorization: `feat/omnilearn-dashboard-v4`.

## 1. Purpose and scope

Use the supplied clean-room archive as evidence for the learning workflow behind Dashboard V4. It does not establish Pelajarin's current visual design, real API contracts, internal architecture or provider. Dashboard V4 should be an incremental improvement of OmniLearn's existing authenticated product, not a replacement engine, copied competitor UI or a second landing-page redesign.

Owner context: improve the Dashboard tab component by component; keep authenticated Home improvements focused; other tabs and Learning Workspace follow separately. Preserve HTML/CSS/vanilla JS, existing Express routes, source storage, review/XP rules and security controls. The Luminous Editorial / Cinematic Knowledge Atlas landing identity can inform brand continuity, but its cinematic marketing composition is not a dashboard layout template. Exact dashboard art direction remains to be chosen after rendered visual inspection.

## 2. Evidence inventory and limitations

Inspected all nine files of `pelajarin-cleanroom(1).zip` without copying them into the OmniLearn repository:

| Source in archive | What it supports |
| --- | --- |
| README.md | Original standalone Node starter, illustrative integration, explicitly not Pelajarin source. |
| replica/recon.md | 10 documented/marketed surfaces (S01–S10), six flows (F01–F06), proposed entity model. No authenticated walkthrough or verified click counts. |
| replica/features.csv | Feature priorities and starter coverage; do not treat coverage as production parity. |
| replica/backend.md | Prototype readiness, required host authentication, persistence, limits, security and live provider verification gaps. |
| src/learning-core.js | Standalone service using injected JSON generator and in-memory Map, with validators, owner checks, chapter completion, four-choice quiz, review scheduler and single-turn tutor. |
| src/express-routes.js | Eight proposed Express routes requiring supplied authentication middleware. These are not discovered Pelajarin routes. |
| test/core.test.js, test-results.txt | Ten deterministic tests and supplied result. |
| package.json | Node >=20, ESM, no external runtime packages, node --test. |

Actual feature CSV count: 14 rows = 8 must, 3 should, 2 could, 1 skip. By starter coverage: 5 yes, 3 partial, 6 no (including excluded private backend source). The file describes design intent, not completeness of deployed features.

Independent check on the supplied archive: Node v22.16.0, `node --test test/core.test.js` in a temporary directory after source inspection: 10/10 PASS, 0 skipped, exit 0. All model responses are fixtures. Route registration is tested using a fake router, not real Express HTTP or real authentication. No browser, live AI, remote service, persistence or production test was performed on the starter.

The archive lists public references: https://pelajarin.ai/, https://support.pelajarin.ai/create-your-first-note, https://support.pelajarin.ai/new-look, https://support.pelajarin.ai/record-with-rekam, https://support.pelajarin.ai/what-is-pelajarin-ai. Treat these as cited by the archive, not newly verified visual references. Capture authorized public/owner-supplied screenshots and workflow recordings in DV4-00; report 403/unavailable honestly. Never use private endpoints, copied assets or source bundles.

## 3. Core study loop extracted from the archive

F01: composer -> extracted material -> generation -> lesson -> chapter completion.
F02: lesson -> contextual tutor question -> answer.
F03: lesson -> flashcard -> review rating -> next due time.
F04: lesson -> quiz -> answer -> grading and XP.
F05: lesson list -> open or remove owned lesson.
F06: recording -> local recovery -> upload -> lesson (documented, not implemented in starter).

Dashboard should connect the learner to the next useful action in these existing loops, rather than display unrelated static metrics. Use explicit user choices for AI requests and persistence. A chart is secondary to the ability to resume the correct material.

## 4. Crosswalk: documented surface → current OmniLearn → proposed treatment

The OmniLearn column is based on directly inspected main files, file inventory, and prior repository PRD/checkpoints. The presence of a module is not a live feature pass. Verify actual caller, state and data behavior at DV4-00. Prior checkpoint `STATE-02.md` has historical branch-specific evidence; do not equate it with fresh main tests.

| ID | Clean-room surface | OmniLearn evidence / comparison | Dashboard V4 treatment |
| --- | --- | --- | --- |
| S01 | Home composer: text, attachment, recording, YouTube | `dashboard-shell.js`, `home-draft.js`, `home-drop.js`, `upload-queue.js`, `transcripts.js`; starter accepts extracted text only. | Keep existing Home composer, draft, source choices and recovery. Only narrow UX fixes initially. |
| S02 | Generation and clarification | `chat-material.js` has editable title/chapter preview, cancellation/retry/save; starter generates whole lesson synchronously, no clarification. | Preserve explicit chat-to-lesson flow. Clarification dialogue is a proposed later improvement, not a Dashboard blocker. |
| S03 | Lesson list and reopen/delete | `local-library.js`, notes/library view and source resume in `dashboard-shell.js`; starter uses volatile owner-scoped Map. | Real resume shortcut; preserve existing library, pin/subject and safe deletion; never replace storage. |
| S04 | Chapter workspace / completion | `study-context.js`, `lesson-editor.js`, `study-shell.js`; starter stores chapters with completed boolean. | Resume exact source/chapter where supported; represent progress from existing data, not a new boolean model. |
| S05 | Contextual Tutor | Existing `chat-material.js`, `study-context.js`, `jarvis.js`, `lib/conversation-context.js`; starter passes lesson text and chapter list in one turn. | Keep existing chapter context/history and generation path. Reproduce reported Tutor-to-study-tools issue separately. |
| S06 | Flashcard review | `review-scheduler.js`, `reviewDecks` in `study-context.js`, `dashboardMetrics.reviewSourceId`; starter uses its own four numeric grades and intervals. | Surface due count and correct review destination using current scheduler. Do not change review rules. |
| S07 | Quiz and feedback | `validStudyOutput` in `study-context.js` supports multiple, truefalse, blanks, matching and ordering; exam modules present. Starter only supports four-choice and one answer per question. | Preserve existing quiz/exam types. Recent results and review entry from actual attempts. Fix reported index-vs-answer label only after reproduction. |
| S08 | Progress and XP | `dashboard-metrics.js`, `learning-activity.js`, `progress-metrics.js`, `focus-timer.js`; starter XP/progress per lesson only. | Real metrics, level, streak, focus and next step. Preserve existing event rules and storage semantics. |
| S09 | Source view | `chat-material.js` distinguishes document-derived and general AI drafts; existing source metadata and reference modules. Starter hides raw text and returns source type only. | Accurate source/title context and links. Preserve data boundaries and original-source references. |
| S10 | Mindmap/podcast | `map-workspace.js`, `mindmap-model.js`, study context includes map/podcast; starter implements neither. | Preserve existing available features. Separate later reliability/UX phase; no new podcast claim. |

## 5. Reuse principles, do not import the starter wholesale

Useful requirements from the starter tests:
- Validated AI structure; reject bad/empty responses without persisting invalid lessons.
- Resource ownership and auth from trusted session where cloud/account boundaries apply; never accept a body-supplied owner ID.
- Repeated chapter completion or repeated grading must not award duplicate XP.
- Server-side grading when the current assessment contract calls for it; do not leak unrevealed answer keys from protected assessment endpoints.
- Review schedule, context-specific Tutor, source preservation, safe deletion and no mutation via returned data.
- Model failures should be recoverable without losing input; raw source and generated text are untrusted content.

Starter limitations / incompatibilities directly found:
- `Map` store loses all data on restart and cannot synchronize Vercel instances. Do not add it to production or expose proposed `/api/learning` routes.
- Starter generates chapters + up to 60 flashcards + 40 quiz questions in one response. This would force extra work/cost even when a learner wants only notes. Prefer existing per-tool/on-demand generation.
- Single-turn tutor; no streaming/history/cancellation/job recovery; text extraction must be supplied by host. No real OCR/audio/YouTube processing.
- Quiz allows exactly four choices and one answer per question. It records `answered` but not the selected answer/grade as a durable attempt; not a replacement exam/history model.
- Starter awards +5 XP per chapter and +3 per correct quiz. Current `learning-activity.js` awards lesson 15, quiz correct 10/incorrect 2, review 3, note 2 and focus 0 XP; existing product semantics take precedence.
- Starter numeric rating 1–4 uses base intervals 1 min, 10 min, 1 day, 3 days, with a multiplier for higher ratings. Existing `review-scheduler.js` uses again/hard/good/easy, legacy boolean compatibility, ease, repetitions and due status. Preserve old schedules and review identities.
- Prompt separation and shape validation are useful, not proof of factual correctness, source grounding or complete injection protection.

Decision: reject a second learning backend or new storage migration. Incorporate reusable test ideas into existing contracts only when an actual gap is reproduced and authorized.

## 6. Dashboard V4 — proposed product structure

### Goal
A calm, premium learning command center. Immediately answer: what should I study next, how far have I progressed, and what needs review? Use landing brand continuity (restrained electric jade, typography precision, purposeful motion), with higher information density and no cinematic background or huge promotional typography in the app.

### D01: navigation and shell
Preserve real route/view identities, pinned resources, help/settings, theme and profile. No duplicate navigation. Refine sidebar active/focus state and mobile drawer without breaking current DOM/data contracts. Dashboard route remains `/dashboard?view=dashboard`; authenticated Home remains `/dashboard?view=home`.

### D02: priority action and resume
One prominent next-action area: resume most relevant existing lesson with meaningful title, subject, chapter and progress when available. Show due review action using verified source/deck destination. Empty library: honest entry to Home/notes, no fictional statistics. Do not guess an unfinished chapter from unrelated activity. All actions point to actual saved data.

### D03: summary metrics
Use real subjects/materials/notes/exams/XP. Inspect `dashboardMetrics` and `progressMetrics` contracts first. Clarify counts: current `dashboardMetrics.notes` counts sources with nonempty `notes` text, not necessarily every library lesson or chapter note. Do not label that number as all saved lessons. Current exams count records with `submittedAt`. Preserve existing XP policy. If UI needs a different metric, specify label, derivation and compatibility before changing logic. Zero/unknown/loading states distinct.

### D04: progress and activity
Retain real XP/level/streak; show next threshold and readable progress. Weekly activity chart uses event data, meaningful labels and period choices already supported (7/14/30 days). Show five actual recent events or useful empty state. `learning-activity.js` uses Asia/Jakarta day boundaries and caps stored activity at the latest 1000 events; do not claim unlimited lifetime precision without checking existing aggregate semantics. Preserve event identity and prevent duplicate awards. Do not invent leaderboard scores or weak-topic insights.

### D05: spaced repetition queue
Use existing `reviewStats` and `reviewDecks`; show due/new/overdue appropriately. `dashboardMetrics.reviewSourceId` picks the first source with a due deck; verify that the current action opens the intended deck/chapter and handles multiple decks, not merely the first source. Test zero due, multiple decks, same chapter IDs across sources, edited/archived results, reload, and changes after rating. No scheduler rewrite.

### D06: focus timer
Keep current 25-minute focus and 5-minute break defaults and `focus-timer.js` state machine unless owner requests different durations. Preserve start/pause/resume/reset, elapsed time and existing completion/activity behavior. Ensure switching views and reload do not double-award or reset unexpectedly. Do not create a second interval loop on rerender.

### D07: visual and responsive system
Propose a compact hierarchy: title/greeting -> next study action -> metrics/level -> focus + review -> activity chart/history. Exact grid, typography, order and density are design proposals, to be reviewed from actual screenshots. Avoid repeating cards purely for ornament, giant empty panels, hardcoded demo text, excessive pills or neon everywhere. Motion should be 100–300ms for ordinary UI feedback, with a meaningful progress/review transition when appropriate, no scroll-jacking, and reduced-motion behavior. Verify light/dark, 320/390/768/1024/1440/1920 widths, keyboard, touch, overflow, long titles and realistic content. Owner visual approval is not inferred from CI.

## 7. Separate learning-engine bug backlog (not confirmed fixed)

Previous owner-relayed live QA reports, not newly reproduced during this review:

| ID | Reported issue | Required acceptance after authorization |
| --- | --- | --- |
| LIVE-01 | Tutor-created lesson rejected by Flashcard, Quiz and Mindmap | Trace actual provenance, source/chapter identity, payload, grounding and validation. Test both document-derived and general-AI lessons. Keep source checks, do not fabricate PDF/OCR references. |
| LIVE-02 | Clicking a Home suggestion overwrites draft | Preserve user text/attachments, deliberate insertion or explicit replacement, reload/retry; no silent loss. |
| LIVE-03 | Exam review shows `Jawaban: 0` rather than selected text `Gas` | Map stored index to actual option label while preserving score and legacy attempts; test first option index 0, all options and other question types. |
| LIVE-04 | `Seluruh materi` selector wraps into five lines | Reproduce at relevant widths/themes; repair constraints and overflow without hiding label or changing selected scope. |

Do not assert root causes from the archive. Treat these as targeted reliability/UX tasks, not a reason to replace the engine. Fix a dependency in a clearly authorized separate patch only if it blocks an approved Dashboard flow.

## 8. Staged execution and acceptance gates

DV4-00 — inventory and evidence only. Confirm exact branch/HEAD, landing deployment state, existing Dashboard/Home visuals and real data contracts. Inspect only relevant files and callers. Capture actual screenshots in populated, empty, loading/error where applicable, both themes/mobile. Locate owner-supplied Pelajarin screenshots; distinguish public workflow docs from visual evidence. Map S01–S10 to actual supported routes and PASS/FAIL/BLOCKED/NOT TESTED. Reproduce four reported live issues if authorized and accessible; no production changes.

DV4-01 — Dashboard visual exploration. Propose two coherent Dashboard-only compositions, with real synthetic fixtures, distinct hierarchy and deliberate interaction motion. Browser-working desktop/mobile previews; owner chooses. No engine rewrite, no landing modifications.

DV4-02 — one-component-at-a-time Dashboard integration. Implement owner-approved D01–D07 in small changes, keeping metrics/timer/review helpers. Test each component against baseline. Produce screenshot and actual motion comparison. No unrelated tab redesign. Pause at each meaningful visual decision if requested.

DV4-03 — targeted Home and learning-flow reliability. Separate authorization; resolve reproduced LIVE-01–04 in priority order; preserve drafts, source/lesson/chapter identity, assessment history, scheduler and storage. The rest of the authenticated UI (notes, subjects, exams, streaks, leaderboard, updates, profile, workspace) remains future scoped stages, not implicit authority to redesign all.

DV4-04 — independent QA and release. Verify exact candidate, no landing regression, correct metrics on fixture data, existing local-library behavior, app routes, both themes, timer and due-review lifecycle, no duplicate events; use focused tests + existing suite/build and relevant security checks. Separate fixture vs live-provider tests. Use an authorized real browser for final owner visual acceptance. No main merge or deployment without separate approval.

## 9. Durable memory and agent rules

Proposed canonical future spec: `docs/omnilearn/PRD-DASHBOARD-V4.md` with this research as `DASHBOARD-V4-CLEANROOM-RESEARCH.md`. Create a short `DASHBOARD-MEMORY.md` and `STATE-DASHBOARD.md` on the authorized branch only. Record source archive identity, inspected baseline, approved/rejected directions, existing engine decisions, exact evidence and next authorized stage. Do not add the ZIP or code to the public repo automatically. Preserve existing AGENTS.md landing and account contracts.

Start a new session with memory, state and HEAD/working tree; read the full approved PRD once on first use or revision change; then relevant section/diff/callers only. Use existing graph/memory if available; otherwise Git is durable fallback. Never claim token savings without measurements or skip correctness checks. Skills by phase: UI UX Pro Max + Impeccable for design, Ponytail for focused engineering, Playwright CLI + Verify and Stop for evidence, AgentMemory for decisions and handoff. Use only relevant available skills.

## 10. Source pointers (actual repository inspection)

All links pinned to inspected main SHA. The codebase is not a newly run test environment in this review.

- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/dashboard-shell.js — Home/Resume around lines 560–566; Dashboard metrics/next step around 594–630; activity/chart/timer around 650–734.
- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/dashboard-metrics.js — derived metrics and review source selection.
- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/learning-activity.js — event dedup, XP rules, timezone, retention and summary.
- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/review-scheduler.js — scheduling and due statistics.
- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/study-context.js — scoped tool context, revision invalidation, active decks and output validators.
- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/chat-material.js — editable chat-to-lesson preview, provenance, validation and cancel/retry.
- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/focus-timer.js — timer durations, transition, settle/mount functions.
- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/docs/omnilearn/PRD-02.md — existing feature-engineering contract.
- https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/docs/omnilearn/STATE-02.md — historical chapter isolation engineering evidence, not a fresh live pass.

No repository or production changes performed. This research is input for the next PRD, not visual approval, a complete design specification or authorization to implement DV4-00 yet.
