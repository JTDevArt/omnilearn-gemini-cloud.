# Account 02 | Step 02.1 functional inventory · 2026-12-12

- Branch `feat/omnilearn-learning-engine` created from verified `origin/feat/omnilearn-product-design` at `48392e8923dc6b575776c629f9e436f277fd025a`. Clean start. Last product change `31dc165`.
- Inventory complete. Only `docs/omnilearn/STATE-02.md` changed. Account 01 design, runtime, contracts and tests untouched. Owner reports 03.1–03.2 local only. No QA fixes assumed or repeated.
- Observed locally on Node 24, Express and headless Chromium. PASS applies only to the named check. Fixture means synthetic data or substituted provider responses. No live inference or cloud acceptance.

## Workflow matrix

| Workflow | Result | Evidence and limits |
|---|---|---|
| Home → Tutor | PASS | Type and send → POST `/api/chat`. Missing key preserved Home draft on reload. Cancel a delayed reply → prompt restored, zero saved turns. Fixture 503 → manual retry → one exchange. |
| Home attachments | PASS | Choose two TXT files → confirm “Unggah 2 file” → two 202 jobs → poll → both texts and original flags survive reload. First-line suggestion saved separately from filename. |
| Pending attachments | FAIL | F1. Send with selected files can omit their content. |
| Audio / YouTube | PASS | YouTube entry → manual transcript saved and reloaded. SRT/VTT parsing and timestamp tests. Account 01 reports synthetic mic coverage in HANDOFF-01-03. Physical recording NOT TESTED. |
| Automatic captions | BLOCKED | POST `/api/youtube/transcript` → 500 YOUTUBE_NOT_CONFIGURED. No authorized token. |
| Document Tutor and history | PASS | Home → Lanjut belajar → ask chapter carried source ID, text and chapter. Fixture answer and two history entries survived reload. General chat isolation passed. |
| Chapter Tutor after scope change | FAIL | F2. Explicit chapter action can send general chat and save to freeChat. |
| Chat → lesson | PASS | Fixture failure created no source. Retry, edit title/chapter, save, reopen and derive from document retained parent and original. Live generation BLOCKED. |
| Ingestion | PASS | Native PDF returned text without OCR. DOCX, PPTX, XLSX and TXT extracted. Empty TXT 400, malformed PDF 422, invalid PNG 415, 16 MiB TXT 413. Async duplicate, poll, isolation and cancel tests passed. |
| OCR / media routing | PASS | Fixture transport covered scanned/mixed page order, fallback, blank pages, PNG/JPEG, MP3/WAV/MP4/MOV signatures. M4A/WebM validation only. Real decoding accuracy NOT TESTED. |
| OCR / transcription | BLOCKED | Keyless scan PDF and PNG returned 500 at pdf-ocr/image-ocr. Mixed PDF preserved native text, flagged partialRead and marked page 2 unreadable. No live media inference. |
| Lesson / notes / progress | PASS | Edited chapter, autosaved note and completion survived reload. Two clicks recorded one 15-point event. Original version recovery and partial-source rejection passed. |
| Summary | FAIL | F3. Fixture summary renders but chapter selection does not separate requests or saved results. |
| Flashcards | PASS | Fixture deck creation/normalization, saved deck reopen, flip → Bagus → due date and one 3-point review after reload. Manual card editing NOT TESTED. |
| Quiz / exam | PASS | Fixture MCQ chose B instead of A → 0/1 and correction after reload. Non-MCQ grading unit tests. Exam bank creation, shortage handling, timer, answer/flag resume, score and history passed. Live essay grading BLOCKED. |
| Mindmap | PASS | Fixture branch rendered and reloaded. Graph edits and edge removal tested as units. Browser node editing NOT TESTED. |
| Podcast | PASS | Notes prefilled script. Draft persisted after failed speech and reload. Fixture WAV conversion passed. Live synthesis/playback BLOCKED. |
| Gemini generation | BLOCKED | Tutor, analysis, journeys, summaries, cards, quiz, maps and speech require server configuration. Fixture timeout, malformed output, quota, cancellation and bounded fallback tests passed. |
| Other tools | NOT TESTED | End-to-end plan, translation, research, explore, video playback and offline conflict recovery. |
| Profile startup | FAIL | F4. Local Profile requests unconfigured Firebase session. |
| Authentication / sync | BLOCKED | No configured Firebase or authorized accounts. Fixture identity, cookies, owner scoping and conflict tests passed. Live login, rules and two-device sync unverified. |
| Reported concurrent 429 | NOT TESTED | Account 01 console report lacks endpoint. Serial probes saw no 429. Concurrent staging replay belongs to 03. |

## Reproductions and causes

- F1 · On fresh Home select two TXT files, press Kirim before upload confirmation. Chat body has empty material, no upload, staged selection gone on reload. `public/home-drop.js` keeps a local list until confirm. `dashboard-shell.js` submits only draft text via `product.js`. After upload, explicitly select the saved source for Tutor.
- F2 · Open lesson → Tanya tutor tentang bab ini → Beralih ke tanya umum → Materi dan bab → ask chapter again → send. Mock captured general scope, empty material, null chapter, two freeChat entries and zero source turns. `public/jarvis.js` sets activeChapter and prompt only. `product.js` chatRequestContext follows retained scope. Lanjut belajar calls selectSource and restores document scope.
- F3 · One Plants source, chapters Leaves and Roots. Generate fixture summary for Leaves, switch to Roots and reopen summary. Leaves remains visible. Regenerate → identical POST bodies. `public/app.js` getTabCacheKey/runTool omit chapter, `product.js` sourceRequest carries version and partial flags only. `server.js` study uses document/topic. Other chapter tools share this risk.
- F4 · GET `/api/account/status` → 200 configured false, both FIREBASE_PROJECT_ID and FIREBASE_WEB_API_KEY absent. `dashboard-shell.js` Profile unconditionally calls `/api/account/me`. `lib/account-routes.js` session calls FirebaseAccounts.requireConfig before cookies. `lib/cloud-account.js` throws CLOUD_NOT_CONFIGURED (503), server error middleware maps it to 500.
- GET `/api/health` → ready false. No GEMINI_API_KEY. `server.js` getAI fails before Google SDK transport (500 MISSING_SECRET). `lib/provider-errors.js` classifies authentication and `provider-manager.js` blocks retries for 60s (GEMINI_AUTH_ERROR). No evidence of upstream rejection. Defaults gemini-3.8-flash → gemini-3.1-flash-lite text / gemini-3-flash-preview multimodal. Speech uses `/api/speech`.
- Document generation stops in `product.js` ensureAnalysis → `/api/source/analyze` 500 before `/api/study`. No saved summary. Unaccepted partial text separately returns 422 PARTIAL_SOURCE. PDF renderer fallback still requires Gemini. Interrupted OCR can return 200 with partial text (`server.js` lines 742–794).
- 429 attribution needs URL, request ID, code/stage, Retry-After and concurrency. Distinguish Express API/AI/upload limits, daily admission (`lib/ai-limits.js`) and upstream quota. No load test or limit changes.

## Evidence and routing

- Ran `node --test` in two focused batches (28 files, both exit 0). First used `--test-reporter=dot`, `lib/learning-engine.test.js` and the following `tests/<name>.test.mjs` files.
- A · home-draft, cloud-account, provider-http, provider-manager, pdf-pipeline, study-recovery, exam-selection, lesson-editor, learning-activity, learning-v4, product-v2, review-scheduler, speech, conversation-context, readiness, material-input, lesson-label, integration-adapters.
- B · ai-limits, ai-response, ocr-preprocess, recovery-core, source-intelligence, provider-and-ui, source-references, provider-config, progress-metrics (47/47). Full integration suite deferred to 02.6.
- `PORT=3110 NODE_USE_ENV_PROXY=1 npm start`. Serial HTTP checks used `/api/upload?sync=1`, `tests/fixtures/pdf-fixtures.mjs` text/scan/mixed and Sharp PNG. Chromium probes used isolated storage, synthetic Plants lesson, two TXT files and intercepted chat/study responses for success paths.
- Ran `node scripts/verify-chat-material.cjs`, `node scripts/verify-study-workspace.cjs` (CHROMIUM_PATH=/usr/bin/chromium, workspace QA_SKIP_SCREENSHOTS=1, assertions only) and `node scripts/verify-exams-browser.mjs` (PLAYWRIGHT_MODULE set to installed playwright/index.mjs). All exited 0.
- Routing · cloud-environment-runtime for Git and local services. Local playwright-cli guidance with installed Playwright Node API for browser checks. No connected memory, graph or compression tools, Superpowers debugging, Replica or caveman. Used Git checkpoint, targeted caller searches, bounded logs, paired reproductions and concise report. No dependencies added.

## Ordered targets · await authorization

1. **02.2 P0** · Fix F2, guard F1 submission with 01. Verify explicit source choice, cancel/retry, no duplicate turns, wrong-source switching and two distinct derived lessons.
2. **02.3 P1** · Recover staged originals and titles, distinguish OCR outages from unreadable pages, test partial review → revision → chapters. Coordinate upload limits with 04.
3. **02.4 P1** · Resolve F3 across request, cache and saved tools. Verify two chapters × two sources, edits, scores, review, map, audio retry and XP deduplication.
4. **02.5 P0 release gate** · Owner supplies approved staging secrets and access. Separate missing config from provider auth, verify one authorized Gemini smoke and bounded fallback. Coordinate F4 and 429 evidence with 03/04 before overlapping work.
5. **02.6 P0 release gate** · Reconcile published QA changes first. Verify authenticated PDF → lesson → reload → Tutor → practice → dashboard, offline recovery, two-account isolation, full checks and QA handoff.

Next · 02.2 requires owner approval. No merge or deployment.
