# OmniLearn | Account 01 PRD - Product Design & Motion

Version: 3.0 (full-catalog routing expansion) proposed extension to Master PRD v1. Source baseline: GitHub checkpoint `e419b39` (2026-12-12).
Owner: Account 01. Branch: `feat/omnilearn-product-design`. State: `STATE-01.md`.
Status at baseline: 01.1-01.6 implemented; Chromium QA complete; independent cross-browser, owner acceptance and integration pending. **Do not rerun completed stages unless explicitly authorized.**

## 1. Product objective

Make OmniLearn a coherent Indonesian learning application that works from narrow phones to desktop. Translate observable Pelajarin.ai interaction patterns into original OmniLearn layouts; use restrained motion to communicate actions and progress. Keep the public product showcase separate from the working authenticated AI composer. A visually impressive interface that breaks learning, loses data, or promises unavailable AI is a failure.

Primary users: Indonesian learners who upload material, read structured lessons, practice recall, take assessments and track progress. Primary journey: landing -> entry/login -> Home -> material selection/submission -> saved lesson -> Learning Workspace -> practice -> Dashboard.

## 2. Ownership, contracts and constraints

- Read root `AGENTS.md`, sibling `PRD.md` (shared contract) and `STATE-01.md`. This document expands the master stages; it does not replace the master or grant permission to run all stages. Current authorization and actual Git state govern.
- Repository: `JTDevArt/omnilearn-gemini-cloud.`. Confirm configured remote. Work on the account branch. Product UI edits stay under `public/`; documentation under `docs/omnilearn/`. Preserve existing HTML/CSS/vanilla JS and Node/Express; no framework migration, new app build step, CDN or unnecessary production dependency.
- Own information architecture, visual tokens, shared UI, responsive behavior, motion, accessible interaction, landing and product film. Account 02 owns engines/provider/data contracts, Account 03 owns test infrastructure and integration QA, Account 04 owns security. Coordinate shared-file changes before touching them; do not silently alter API schemas, storage keys, auth or processing behavior.
- Preserve existing navigation, event bindings, routes, real persisted data, theme and draft persistence, escaping/sanitization and source metadata. Do not invent leaderboard values or live AI output. No subscription, paid tiers, Pro labels or copied proprietary assets.
- References: repository reference docs, owner screenshots, Pelajarin.ai, TasteSkill and the motion references in Master PRD. Prior Pelajarin access returned 403; do not keep retrying. Use local references if unavailable.

## 3. Stage specifications

### 01.1 - Design foundation and application shell
Status: implemented (`3bde959`).

- Establish one semantic token system for color, type, spacing, radius, borders, elevation, focus, motion and dark mode. Reuse local fonts/brand assets and existing theme behavior. Match text and component contrast in both themes.
- Shared compact desktop sidebar, mobile drawer, consistent header, profile control, accessible active states. Existing destinations: Beranda, Dashboard, Mata Pelajaran, Catatan, Ujian, Streaks, Leaderboard, Update List, Profil; preserve existing Disematkan, Bantuan, Pengaturan and Learning Workspace navigation. Avoid duplicate nav and inconsistent margins.
- Preserve real route/event wiring (including existing data-open/data-view contracts where used). Ensure keyboard/escape, focus return, backdrop behavior, theme persistence and safe handling of long labels.
- Acceptance: all existing destinations reachable; actual interaction not static mockup; layout at 360/390/768/1024/1440 px in both themes; no horizontal overflow; reduced motion; before/after evidence.
- Reported evidence: build, 210/210 tests, 98 layout checks, 13 destinations. Legacy test discrepancies handed to QA.

### 01.2 - Home and Dashboard
Status: implemented (`24fa998`).

- Home: centered greeting and primary expandable composer, Rekam/Unggah/YouTube/Kirim, real attachment queue with type/name/size/removal, recent and saved lesson shortcuts. Preserve actual submission, cancellation/retry where present, drafts, permissions, file limits and source selection. Provide empty/loading/processing/error states; never fake a successful provider response.
- Dashboard: greeting, real counts for subjects/notes/exercises/XP, level and streak, activity chart, recent activity, continue-learning and focus timer. Chart and totals use current data; timer supports start/pause/resume/reset without duplicate intervals.
- Motion: focus and attachment transitions, bounded entrance staggering, chart/progress reveals and actual-value counters. No animation delays in learning tasks; reduced-motion alternatives.
- Acceptance: submission and error paths retain draft; attachments can be added/removed; keyboard and touch controls; timer and metrics reflect actual data; responsive composer and charts remain usable. Distinguish synthetic microphone and mock transport from real integrations.
- Reported evidence: 210/210 tests, 98 visual checks, 9 focused Playwright checks. Live Gemini unverified. Two legacy tests remain QA-owned.

### 01.3 - All remaining tabs and Learning Workspace
Status: implemented per `STATE-01.md`; do not redesign again without a new request.

| Surface | Required UX and behavioral contract |
| --- | --- |
| Catatan | Topic-first lesson cards, subject, summary, content type, chapter/progress count, last opened and pin when data exists; search/filter/sort and supported list/grid; safe rename/edit/pin/delete confirmation; preserve source metadata; filename is not a substitute for a verified topic. |
| Mata Pelajaran | Searchable subjects, real lesson counts, meaningful icons, create/edit/delete with confirmation; preserve or explicitly reassign associated materials on deletion. |
| Learning Workspace | Left chapter navigation, center structured content, right contextual tools; mobile tabs/drawers; active chapter and progress; editing/autosave; correct chapter/lesson context; readable markdown/formulas/tables. |
| Ujian | Existing config, questions, timer, progress, scoring, results/review; preserve supported item types and attempt state. |
| Streaks & Activity | Real streak, XP and calendar/history; readable chart and keyboard-scrollable lists. |
| Leaderboard | Render verified ranking data only; unavailable shared ranking must be labeled honestly. |
| Update List | Readable release chronology from existing records. |
| Profil / Settings | Saved identity/avatar and stats, preference/account controls, persistent theme/settings; accessible dialogs. |
| Tutor / Flashcards / Mindmap / Podcast | Contextual controls, safe empty/loading/error states and existing persistence; preserve functioning engines, supported actions and player controls. |

- Acceptance: two different lessons open their own chapters and context; edits persist across reload; deletion cannot remove unrelated materials; usable at all five widths; no hidden-focus or clipped controls; screen transitions do not break state. Existing test fixtures must be labeled as such.
- Reported evidence: 36 study-workspace check records, exam verification, 11 focused checks and 14 views x 5 widths x 2 themes; no live provider/account sync acceptance.

### 01.4 - Public landing page
Status: implemented per checkpoint.

- Floating navigation, clear original Indonesian headline/CTA, coherent brand accents, balanced whitespace, feature explanation, FAQ and footer. Existing CTA must lead to real entry/learning flow. Preserve authenticated Home.
- Replace only the public AI demonstration with a 16:9 showcase using a meaningful poster before media is loaded. Accessible player, direct fallback and truthful caption. No autoplay with sound, no blank media placeholder, no invented stats/testimonials or pricing.
- Acceptance: stable layout, keyboard and touch navigation, CTA and fallback work, responsive poster and zero forced overflow; no network dependence on blocked references.

### 01.5 - Product film
Status: implemented (`f707209`); no V2 render without owner request.

- Original 25-second, 1920x1080, 30 FPS product teaser. Intended narrative: opening hook -> Home/material attachment -> chapter-based workspace -> study tools -> progress/dashboard -> closing. Represent only demonstrated capabilities; synthetic learning data; do not imply live AI latency or fake successful generation. Use original/authorized music and assets.
- Target motion: controlled camera moves, kinetic type, clear transitions and readable crops, especially at mobile widths. Use actual redesigned UI as source. Keep renderer isolated from production dependencies and preserve editable source, asset licenses, deterministic timeline and render instructions.
- Delivery: optimized H.264/AAC MP4, poster, Indonesian captions, transcript, accessible playback controls, replay and direct fallback. Lazy media loading, fast start and graceful error recovery; no forced audio/autoplay. Verify full decode and exact file metadata; retain source ZIP outside ephemeral VM.
- Acceptance: storyboard covers real product journey, no unverified marketing claims, captions readable and playback/replay works; owner reviews actual film. Existing teaser web export reported 4,423,298 bytes, 750 frames. Source ZIP integrity reported verified; owner must retain the actual archive.
- Known improvements for a future authorized iteration: stronger mobile UI crops and clearer tutor/quiz coverage. Do not reopen current release for aesthetic preference alone.

### 01.6 - Final design QA and handoff
Status: Chromium implementation QA complete (`31dc165`), checkpoint `e419b39`.

- Use comparable screenshots and meaningful interaction tests on modified screens, both themes, 360/390/768/1024/1440 px; keyboard, focus, contrast, reduced motion, media/captions and reload behavior. Fix confirmed UI defects only.
- Preserve earlier responsive proof for unchanged code; re-run affected flows after fixes. Do not call automated axe checks full WCAG conformance. Run independent Firefox/WebKit and physical-device/screen-reader checks when available; blocked engines are not passes.
- Acceptance: no unresolved release-blocking UI defects, build and applicable regression suite pass, QA handoff includes exact revision, reproducible commands, evidence and risks.
- Reported final evidence: build, 210/210 unit tests, 33/33 Chromium checks, 104 axe/layout checks, video playback/captions/replay. Fixed accessible names, keyboard scrolling, dark contrast, hidden flashcard focus. Firefox/WebKit downloads 403; local API 500/429 documented; owner acceptance and staging integration pending.

## 4. File map (starting points only; verify HEAD)

| Concern | Existing paths from checkpoints |
| --- | --- |
| Shell/tokens | `public/dashboard-shell.js`, `public/redesign-shell.css`, `public/design-system.css`, `public/theme.js`, `public/product.js` |
| Home/Dashboard | `public/home.css`, `public/dashboard.css`, `public/home-drop.js`, `public/upload-queue.js` |
| Study views | `public/index.html`, `public/learning-pages.css`, `public/jarvis.js`, `public/study-shell.js`, `public/workbench.js`, `public/workbench.css`, `public/map-workspace.js`, `public/exam-workspace.js` |
| Landing/media | `public/landing.html`, `public/landing.css`, `public/landing.js`, `public/assets/omnilearn-film.mp4`, `.webp`, `.vtt` |

Do not assume this is exhaustive. Read direct callers and actual selectors before any authorized edit.

## 5. Skill routing and evidence

Use [full skill routing](SKILL-ROUTING.md) and the existing completed-stage evidence. Do not rerun 01.1-01.6 without authorization. Choose by phase:

| Stage | Discovery / design | Implementation / review | Verification |
| --- | --- | --- | --- |
| 01.1 | impeccable, design-system | UI/UX Pro Max relevant module; antislop + antislop-ui if useful | playwright-cli, verify-and-stop |
| 01.2 | UI/UX Pro Max, impeccable | frontend-design; ponytail for focused changes | replica-test, Playwright |
| 01.3 | replica-design; narrow replica-recon only for missing reference | replica-build where applicable; antislop + antislop-layoutmobile | replica-diff, Playwright, accessibility specialty |
| 01.4 | design-taste-frontend, frontend-design | unslop or antislop + antislop-copywriting, as appropriate | Playwright, visual comparison |
| 01.5 | available motion-specific skill, original film source | existing renderer; impeccable for composition | browser media checks, verify-and-stop |
| 01.6 | replica-test, replica-diff | Superpowers debugging and ponytail for confirmed defects only | Playwright, Superpowers verification or verify-and-stop |

These are choices, not simultaneous loads. Use shared memory, context optimization, code graph and reporting according to SKILL-ROUTING.md. No repeat redesign; preserve the actual 01.6 checkpoint and original source backup.

## 6. Handoff and stop condition

Read `HANDOFF-01-03.md` at the verified checkpoint for exact QA scripts and outstanding work. Account 03 owns legacy disclosure/timer test assumptions, contrast parser shorthand hex, system Chromium override, independent browser verification and documented API error triage. Account 02 owns live AI and unavailable service integration. Account 04 owns security. Only update STATE-01.md for authorized new design work. Never merge/deploy without authorization. No further Account 01 implementation is scheduled at this baseline.

Source: https://github.com/JTDevArt/omnilearn-gemini-cloud./tree/e419b39/docs/omnilearn (PRD.md, STATE-01.md, HANDOFF-01-03.md). Historical results are agent-reported in Git; not independently rerun by the author of this PRD extension.