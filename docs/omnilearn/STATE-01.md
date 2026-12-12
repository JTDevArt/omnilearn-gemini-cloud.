# Account 01 | Product Design & Motion

- Branch: `feat/omnilearn-product-design`
- Last verified product commit: `01dae4b1558e64134d3a3d3404762b3614816361`
- Previous checkpoint: `6223e97a6675189899ec625b8f19d49e0707b90b` (01.3 product `1114a4f`, matched origin at resume).
- Context contract, master PRD and four initial checkpoints: `6f791fe`. Use `docs/omnilearn/PRD.md`.
- Status: 01.4 implemented and locally verified on 2026-12-12 UTC. No merge or deployment. Owner visual acceptance remains open.

## Completed
- 01.1: design tokens, responsive shell/sidebar/header, themes and accessibility. Reported 210/210 tests, build, 98 layout checks, 13 destinations. Commit 3bde959.
- 01.2: centered Home composer, stacked attachments, recording controls, learning shortcuts, persisted dashboard metrics, activity chart, timer, motion and responsive UI. Reported build, 210/210 tests, 98 visual checks, 9 focused Playwright tests. Commit 24fa998.
- 01.3: topic library with chapter progress, pin filtering and note creation, safe subject management, responsive chapter and tool navigation, practice shortcut and mobile Markdown preview. Reorganized exams, activity, private progress, updates, profile, settings, tutor, flashcards, mindmaps and podcast. Shared ranking remains unavailable. No new service or dependency.
- 01.4: public landing only. Floating navigation, Indonesian headline and CTA, illustrated landscape, sample biology flashcard and themed 16:9 Dashboard posters. Authenticated Home unchanged.

## 01.4 decisions and observed verification
- Routing policy `ed67eaf` in `AGENTS.md` and `docs/omnilearn/PRD.md`. Used Git context. No new index required.
- Skills by phase — policy and memory used `ponytail`, `agentmemory`. Composition used `design-taste-frontend`, `frontend-design` and `antislop` during implementation (session choice). Copy and mobile used `antislop`, `antislop-copywriting`, `antislop-layoutmobile`. Verification used `playwright-cli`. Report used `caveman`.
- Changed `public/landing.{html,css,js}`, `public/assets/learning-valley.svg` and `public/assets/landing-dashboard-{light,dark}.webp`. Current app captures use synthetic local data. Keep the previous release MP4 separately labeled. No autoplay, live AI demo or new film.
- `npm run build`, `npm test` (210/210) and `git diff --check` passed. `playwright test landing.spec.cjs --workers=1` passed 10/10 in local Chromium. Checked 360/390/768/1024/1440 px in both themes, overflow, 16:9 image, navigation, keyboard, reduced motion, flashcard, enlarged poster and Home composer.
- `node -r /tmp/qa14/chrome.cjs scripts/verify-remaining-pages.cjs` passed with system Chromium, including all 12 landing width/theme combinations. Account 03 should support a Chromium executable override.
- Account 03 follow-up — `scripts/verify-design-browser.mjs` fails on unchanged light surface `#fff`. Its hex parser expects six digits. Temporary copy expanding shorthand before luminance calculation passed all original checks. Repository tests and tokens unchanged.
- ZIP-tested `/workspace/omnilearn-step-01.4-evidence.zip` contains 21 screenshots, focused checks, results and local test adapters. Download for retention.

## 01.3 observed verification
- Changed under `public/`: `index.html`, `learning-pages.css`, `dashboard-shell.js`, `product.js`, `jarvis.js`, `study-shell.js`, `workbench.js`, `map-workspace.js`, `exam-workspace.js`.
- `npm run build` passed. `npm test` passed 210/210. `git diff --check` passed.
- `node scripts/verify-study-workspace.cjs` passed 36 check records, including keyboard, history, source context and saved decks. Uses synthetic sources and mocked provider transport.
- `node scripts/verify-exams-browser.mjs` passed against local Express with external Playwright. Covers exam creation, persistence, scoring and subject reassignment/deletion.
- Local Chromium, reduced motion, demo data. `node layout.cjs after` checked 14 views × 360/390/768/1024/1440 px × light/dark. No detected viewport or control overflow. Reviewed representative screenshots.
- `playwright test steps.spec.cjs --workers=1` passed 11/11. Verified note creation/edit/pin/delete, autosave, preservation on subject deletion, keyboard review, map zoom, podcast draft, settings and error states.
- Observed and ZIP-tested `/workspace/omnilearn-step-01.3-evidence.zip` (173 screenshots and local verification scripts). Download for retention outside this cloud workspace. No live provider, account sync or audio-generation acceptance.

## File pointers (not exhaustive; verify at HEAD)
- Shared shell: `public/dashboard-shell.js`, `public/redesign-shell.css`, `public/design-system.css`, `public/theme.js`, `public/product.js`.
- Home/dashboard: `public/home.css`, `public/dashboard.css`, `public/home-drop.js`, `public/upload-queue.js`.
- Evidence: agent reported `/workspace/omnilearn-step-01.1-screenshots.zip` and `/workspace/omnilearn-step-01.2-screenshots.zip` (40 and 50 screenshots). These cloud paths are not durable; retrieve actual archives or regenerate only necessary evidence. Screenshots not reviewed here.

## Blockers / handoff
- Pelajarin HTTP 403 and attached screenshots unavailable to agent; existing repository references used. Avoid repeat requests; attach screenshots if accessible.
- Earlier `cfa0e1a` not available in that workspace. Reused `40a216d` as reported; do not overwrite newer work trying to recover it.
- Two legacy browser scripts reported obsolete disclosure selectors / asynchronous timer assumptions. Independent interaction flows passed; legacy scripts unchanged. Account 03 owns reproduction and test updates.
- Live Gemini unverified (no authorized server-side key in test environment). Account 02 owns provider acceptance. Submission, error handling, draft recovery and synthetic microphone tests reported passing; no live-provider claim.

## Next
01.5 only after authorization. Follow the PRD product film scope. Reuse the landing poster fallback at `#productDemo` and preserve the Home route.
