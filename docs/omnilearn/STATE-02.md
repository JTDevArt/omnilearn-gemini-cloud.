# Account 02 | Step 02.2 · Contextual Tutor and chat-to-lesson

- Branch `feat/omnilearn-learning-engine`. Resumed clean at remote `86458bb` (02.1 inventory on design `48392e8`). Product commit `b8fd882`. Date 2026-12-12.
- 02.2 implementation and fixture acceptance complete. Live Gemini BLOCKED. No merge, deployment, dependency, styling, server route or database schema changes.
- Account 03 steps 03.1–03.2 reported local only. No unpublished code assumed. Existing QA scripts and timer untouched. Historical matrix and F1–F4 reproductions remain in `86458bb:docs/omnilearn/STATE-02.md`.

## Decisions and changed paths

- F1 · `public/home-drop.js`, `dashboard-shell.js`, `upload-queue.js`, `local-library.js`. Keep explicit upload confirmation and one active Tutor source. Kirim and Ctrl/⌘+Enter stop on staged files. Upload or remove them first. After upload choose material or explicitly choose general chat. No automatic submission or concatenation.
- Unconfirmed files use a tab-specific key in the existing account-scoped IndexedDB files store. No cloud snapshot or library export of staged drafts. Remove on release or successful staging into the original-file queue. Drafts older than 24 hours are purged on subsequent attachment access. Storage failure warns that reload recovery is unavailable.
- F2 · `public/jarvis.js`, `product.js`, `app.js`. Both chapter Tutor entries select document scope. Use the same chapter resolver as the workspace. Restore general scope independently of the selected document on reload. Send only the relevant profile fields. Keep separate general and source histories, existing session ID and 24-message window.
- Existing `/api/chat` → Express → Google GenAI path retained. Guard overlapping sends, source changes and late cancellation cleanup. Match retry to source version and chapter. Queue retries reselect the original chapter, reject missing/revised sources and retain failed work until success. A successful Home retry clears the matching draft without moving the answer under the pointer.
- `public/chat-material.js`, `app.js`, `product.js`. Selected turn and chapter title feed existing `/api/study` journey request. Reject invalid drafts and duplicate chapter IDs. Keep editable preview, cancellation and single save. Retain parent source ID/version and optional parentChapterId on derivatives. Older turns without chapterId continue to work without inferred chapter attribution.
- Regression additions · `tests/chat-material.test.mjs`, `scripts/verify-tutor-context.cjs`. Only checkpoint edited is `docs/omnilearn/STATE-02.md`.

## Observed evidence · Node 24 and headless Chromium

| Check | Result |
|---|---|
| `XDG_CACHE_HOME=/tmp/omnilearn-cache npm test` | PASS 212/212, zero skipped. Includes conversation bounds, lesson validation, provider HTTP fixtures, timeout, throttling and failure handling. |
| `npm run build`, `git diff --cached --check` | PASS syntax, migration invariants and whitespace. |
| `CHROMIUM_PATH=/usr/bin/chromium node scripts/verify-tutor-context.cjs` | PASS real local TXT upload and IndexedDB, intercepted chat/study responses. Synthetic plants.txt and triangle.txt. |
| Home regression | PASS staged reload, explicit source selection, duplicate submission, blocked source switch during held request, cancellation, 429, empty answer, deliberate retry and draft clearing. |
| Tutor regression | PASS general → Materi dan bab → Leaves retained document ID, chapter and prior turns. Timeout → switch chapter and source → reload → deferred retry restored Leaves. No cross-source turns. |
| Lesson regression | PASS malformed preview saved nothing. Two distinct lessons survived reload, each with its own parent. Double submit created no extra record. |
| `CHROMIUM_PATH=/usr/bin/chromium node scripts/verify-chat-material.cjs` | PASS mobile fixture 503, retry, edit, save, reload and source derivative. |
| `CHROMIUM_PATH=/usr/bin/chromium QA_SKIP_SCREENSHOTS=1 OMNILEARN_QA_OUTPUT=<temp-dir> node scripts/verify-study-workspace.cjs` | PASS workspace assertions, seven widths, two themes, saved cards and isolated general chat. Visual review NOT TESTED. |
| `PORT=3109 node server.js` then `CHROMIUM_PATH=/usr/bin/chromium PLAYWRIGHT_MODULE=<installed playwright/index.mjs> node scripts/verify-home-browser.mjs` | FAIL line 97 after Home draft, upload and picker checks passed. Immediate break clock read 25:00, expected 05:00. Separate Chromium check waiting for async update reached 05:00. Existing timing issue reported in HANDOFF-01-03, owned by 03. Later script steps NOT TESTED. |
| Live generation | BLOCKED missing authorized GEMINI_API_KEY. No live calls, quota or model verification. Firebase and YouTube integrations remain unverified. |

## Routing and handoff

- Cloud runtime for workspace and Git verification. Reused local playwright-cli guidance with installed Playwright Node API. Git checkpoint, bounded caller searches, paired reproductions and focused browser tests substituted for unavailable memory, graph, compression, Superpowers, Replica and caveman skills. No installs.
- Next · 02.3 only after owner authorization. Prioritize extraction/OCR failure recovery, partial review, original bytes, reviewed titles and source references. Reuse F1 staging and selection.
- 02.4 · F3 still open. Study requests and cache keys lack chapter identity. Verify tools across two chapters and sources.
- 02.5 · Verify authorized live provider, config vs auth failures and bounded fallback. Coordinate Firebase F4 and unattributed historical 429 with 03/04.
- 02.6 · Reconcile published QA work before integration. Verify authenticated learning flow, offline recovery, two-account isolation, full regression and QA handoff.
