# Account 02 | Release verification hold · 2026-12-12

- Candidate 3e7291c46f060172a752b1893e4ff6472eb2d5d1 is unchanged. git ls-remote confirmed main 82552c274cab00c0ce17c3a8c4d68dfb9a43b433. gh api confirmed candidate CI 48965624368 and five Vercel statuses passed. Both release handoffs still hold. Only documentation changed after ea561e5.
- curl to the staging dashboard and deployment API failed at CONNECT 403 including approved retries. Shared browser initialization failed. GitHub denied configuration metadata. No staging credentials or authorized test accounts available locally. Playwright CLI guidance used. Ponytail, verify-and-stop and caveman unavailable. No live test, clearance, regression finding or main action.
- Next, supply a reachable immutable staging URL with tester access, read-only gateway and configuration access, and two verified staging accounts through secure channels. Verify provider calls, account separation, deployed limits and proxy topology before 03/04 sign-off. Only this account log changed.

# Account 02 | 02.5 provider reliability · 2026-12-12

Resumed f56e3743c524d68ba6e5bcc5126b064ff108110a on feat/omnilearn-learning-engine. Implementation 0036a86941f5004ec36fe2b35c73eeefd4e75851. Live acceptance blocked.

- F4 fixed for local startup. Profile checks no-store account status before requesting a session. Cookie presence is a hint only. Identity verification stays server-side. Chromium in local mode saw two successful status reads, no /me call or page error.
- Missing Gemini configuration is a setup error. Local AI admission uses AI_RATE_LIMIT. On a disposable local server 80 empty chat requests returned 400, then request 81 returned 429 with Retry-After 900. No upstream call. The earlier 01.6 report has no endpoint or request ID, so its origin remains unknown. Correlate route, stage, code and retry window before attributing future incidents.
- node --test tests/{readiness,provider-*,ai-*,cloud-account,google-oauth}.test.mjs passed 78 tests. Intercepted SDK calls covered single-attempt credential, permission and quota failures, bounded fallback on transient failures, cancellation and timeout. Text, multimodal and speech use configured Gemini routes. No live quota consumed.
- GEMINI_API_KEY, FIREBASE_PROJECT_ID and FIREBASE_WEB_API_KEY unavailable. Verify live OCR, generation, speech, verified accounts A/B and sync on approved staging before release. See integration handoff for QA and security.


# Account 02 | Step 02.4 · Chapter-specific learning tools

- Branch `feat/omnilearn-learning-engine`. 2026-12-12. Resumed clean at local and remote `c8cadc89cf02e70b20db027dad28e8b27520ad9f`. Implementation `26a9cc6ea9716c451ecc52b56aac7f136d38961b`.
- F3 reproduced and fixed. Four-context local acceptance passed. Live generation BLOCKED. One legacy workspace assertion conflicts with isolation, documented below.
- Prior checkpoints · `86458bb` audit, `d30e66f` Tutor, `c8cadc8` ingestion. Account 03 work previously reported unpublished. No assumption of integration, shared QA script edits, timer changes, dependencies, migrations, merge or deployment.

## Observed before editing · Chromium on c8cadc8

- Synthetic source S = `f14942a2-7e21-44f8-a779-a8109ea177fb`. Leaves (one) and Roots (two) both posted task summary, materialId S, sourceVersion 2, material “Leaves convert sunlight. Roots absorb minerals.” and topic “dasar-dasar ilmu pengetahuan umum”. Both omitted chapterId. The second request set forceRegenerate.
- Both tab keys were `ai4-v2|summary|mat:S:r2:47|auto|ringkasan_lengkap` with S as above. IndexedDB source.generated used the same key minus the first segment. Roots opened “Fixture Leaves”. Regenerating overwrote the sole saved entry. After reload Leaves opened “Fixture Roots”. Distinct chapter assertion failed.
- Caller trace · Journey and study navigation → getTabCacheKey / runTool → ensureAnalysis and Express /api/study → source analysis, excerpt and task prompt → tabViewCache / source.generated. Selection never reached the request or key. Deck, schedules and drafts also used source-wide fields. Notes and podcasts could read global output.

## Implementation and changed paths

- `public/study-context.js`, `app.js`, `study-shell.js`, `jarvis.js` · Capture selected chapter text with its literal references and revision. No sibling content, user drafts or unrelated composer text in chapter study material. Document mode “Seluruh materi” keeps original document keys. Chapter suffix includes encoded ID and revision. Retain tool, source ID/version, language and tool-specific settings.
- `server.js`, `lib/source-intelligence.js` · Reject incomplete chapter requests before session fallback. Use chapter material for both analysis and prompt. Partition evidence reuse and in-flight inference by identity. Preserve the original source blueprint. Tutor retains its document history and active chapter context.
- `public/product.js`, `lesson-editor.js`, `map-workspace.js` · Track editable notes and podcast scripts per chapter. Validate WAV before exposing playback. Guard late requests, retries, map edits and quiz grading. Retire edited chapter results in archivedArtifacts. Keep original generation, source text, references, drafts, activity and unrelated results. Reviewed scores and schedules belong to their generated quiz or deck.
- `public/dashboard-metrics.js`, `dashboard-shell.js`, `progress-metrics.js`, `exam-workspace.js` · Aggregate active decks and return due reviews to the right settings. Import the matching saved quiz into exam authoring. Existing scoring, exam timing and XP rules retained.
- Evidence · `scripts/verify-chapter-tools.cjs`, `tests/study-context.test.mjs`, `tests/pdf-pipeline.test.mjs`, `tests/fixtures/provider-preload.mjs`. Only checkpoint edited is `docs/omnilearn/STATE-02.md`.

## Acceptance observed · Node 24 and headless Chromium

| Command or check | Result |
|---|---|
| `XDG_CACHE_HOME=/tmp/omnilearn-cache npm test` | PASS 223/223, zero skipped. Includes real Express with deterministic SDK transport. Identical analysis reused. Different source, version, chapter, revision, text and document mode missed the cache. Invalid chapter metadata rejected. |
| `npm run build`, `git diff --cached --check` | PASS 74 JS modules, inline syntax, migration assertions and whitespace. |
| `CHROMIUM_PATH=/usr/bin/chromium node scripts/verify-chapter-tools.cjs` | PASS Plants v2 Leaves → Roots, Geometry v3 Circle → Triangle with repeated chapter IDs. 16 generations. Reopened all four twice including reload without added calls. Verified original references, chapter edit isolation and document results. |
| Same browser script | PASS settings, lecture notes, Markdown autosave, podcast drafts, malformed audio then playable silent WAV, MCQ scores, real /api/quiz/check true/false grading, XP deduplication, flashcard schedules and legacy document deck separation. |
| Failure paths | PASS held response and source switch, cancel, timeout, queued retry after changing source, malformed structured results, inline retry and wrong-chapter response. Fixed mismatched response entering retry queue. |
| `CHROMIUM_PATH=/usr/bin/chromium node scripts/verify-tutor-context.cjs`, `node scripts/verify-chat-material.cjs`, `node scripts/verify-ingestion.cjs` with same Chromium | PASS 02.2 and 02.3 regressions. |
| `node scripts/verify-exams-browser.mjs` with installed PLAYWRIGHT_MODULE and DASHBOARD_TEST_URL on fresh PORT=0 server | PASS bank setup, timer, resume, scoring and history. |
| `CHROMIUM_PATH=/usr/bin/chromium QA_SKIP_SCREENSHOTS=1 OMNILEARN_QA_OUTPUT=<temp-dir> node scripts/verify-study-workspace.cjs` | FAIL original line 215 expects the legacy document deck after choosing chapter 2. In-memory rerun selecting “Seluruh materi” before that assertion passed across seven widths and two themes. Script unchanged for QA owner. Visual review NOT TESTED. |

## Boundaries and next

- Synthetic guest data in local IndexedDB. Intercepted generation and fixture audio exercise wiring and playback. No authorized Gemini or speech credentials. Live quality, Firebase sync and authenticated isolation unverified.
- Cloud runtime for Git and environment. Reused installed playwright-cli guidance with Playwright Node API. Git checkpoints, targeted caller searches, before/after reproduction and acceptance gates substituted for unavailable memory, graph, Replica, ponytail, antislop, verify-and-stop and caveman skills. No installs.
- Stop at 02.4. Await explicit 02.5 authorization. Leave provider routing, Firebase coordination and integration to their assigned steps. QA owner can reconcile the legacy document-deck expectation.
