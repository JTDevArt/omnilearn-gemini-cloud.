# Account 02 | Step 02.3 · Document ingestion and editable lessons

- Branch `feat/omnilearn-learning-engine`. Clean local and remote base `d30e66f` (02.2). Product commit `7e5a66246e6f12f9d173ef4910358dfda1fee33b`. Date 2026-12-12.
- Implementation and local acceptance complete. Live Gemini BLOCKED. No merge, deploy, new dependency, migration, CSS or API route changes. Retained Account 01 design and Step 02.2 attachment recovery.
- Prior evidence remains in `86458bb:docs/omnilearn/STATE-02.md` (audit) and `d30e66f:docs/omnilearn/STATE-02.md` (Tutor and chat lessons). Account 03 steps 03.1–03.2 reported local only. Timer, existing browser scripts and Account 03 work untouched.

## Findings and changed paths

- `server.js`, `public/app.js` · Reproduced repeated native lines being removed and mixed PDFs reporting OCR use without a response. Preserve native text, short text contradicted by blank OCR, page order and explicit missing-page markers. Distinguish unavailable OCR from actual reads. Flag affected pages and truncation. A scan without usable text still fails.
- `public/local-library.js`, `public/product.js`, `public/upload-queue.js` · Original bytes and source record share one IndexedDB transaction. Reuse the staged record on retry. Keep source ID, original filename, MIME, size, modification time, server ID and extraction metadata. Guard completed versions against late writes. Maintain manual title input through progress updates.
- `public/lesson-label.js` · Prefer reviewed titles and clean lesson titles. Fall back to literal headings or brief opening text within the first 4096 characters. Skip filenames, OCR placeholders and page/sheet markers. Leave ambiguous sources untitled for manual correction. Heuristic titles need review.
- `public/source-tools.js`, `public/product.js` · Show available text and require permission for partial analysis. Revision archives original text, file pointer and metadata. Clear permission and derived artifacts on revision. Keep warnings for truncation or remaining unreadable markers.
- `public/jarvis.js`, `public/lesson-editor.js`, `lib/learning-v4.js` · Reject stale results, malformed chapters, unordered or duplicate IDs and unsupported markers. Preserve exact page and timestamp references including subtitle seconds. Autosave chapter drafts per source and chapter. Save edits separately from original generation and roll back rejected writes.
- Tests · `tests/fixtures/pdf-fixtures.mjs`, `tests/{readiness,pdf-pipeline,lesson-label,lesson-editor}.test.mjs`, `scripts/verify-ingestion.cjs`. Checkpoint only in `docs/omnilearn/STATE-02.md`.

## Observed acceptance · Node 24 and Chromium

| Check | Result |
|---|---|
| `XDG_CACHE_HOME=/tmp/omnilearn-cache npm test` | PASS 219/219, zero skipped. Initial focused failures for title fallback, repeated TXT and keyless mixed PDF reproduced before fixes. |
| Actual local extraction | PASS synthetic PDF native text with no OCR, TXT, DOCX, PPTX, XLSX and subtitles. Repeated lines retained. Over 50000 characters warns and bounds text. Empty TXT, corrupt PDF, spoofed PNG and oversized file rejected. |
| Real keyless HTTP | PASS mixed PDF retained page 1, marked page 2 unreadable, actualModel null, ocrUsed false. Pure scan returned an error with no text. |
| OCR fixtures | PASS scanned and mixed PDF routing, native reader failure, blank-page handling, sparse native conflict, PNG/JPEG preprocessing and SDK transport fallback. Known phrase “A radius joins the centre to the boundary” present in deterministic responses. Fixture omits the scan heading and adds test prose. No live recognition accuracy inferred. |
| `CHROMIUM_PATH=/usr/bin/chromium node scripts/verify-ingestion.cjs` | PASS three real local uploads in one queue, byte comparison including failed scan, partial gate, version archive, failed-scan correction and retained uncertainty. Aborted IndexedDB transaction left no file or record. |
| Same browser run, intercepted analysis and lesson responses | PASS invalid draft rejected, manual title retained, filename fallback corrected, two independent two-chapter lessons, pin and subject retained. Chapter draft restored, invalid reference rejected, failed save rolled back, retry and practice drafts survived reload. |
| `CHROMIUM_PATH=/usr/bin/chromium node scripts/verify-tutor-context.cjs` | PASS Step 02.2 regression including staged attachment recovery and two chat lessons with fixture AI. |
| `CHROMIUM_PATH=/usr/bin/chromium QA_SKIP_SCREENSHOTS=1 OMNILEARN_QA_OUTPUT=<temp-dir> node scripts/verify-study-workspace.cjs` | PASS assertions across seven widths and two themes. Visual review NOT TESTED. |
| `npm run build`, `git diff --cached --check` | PASS syntax, migration invariants and whitespace. |

## Boundaries and routing

- Unchanged limits of 5 active files, 15 MiB local or 4 MiB serverless per file, 50000 characters. Unsupported examples include legacy DOC/PPT/XLS, WebP and TIFF. Existing media signature fixtures cover adapter routing only. Audio quality and YouTube permissions NOT TESTED. Account 04 review of upload security and limits pending.
- Guest, synthetic sources and local IndexedDB only. No authorized Gemini credentials. Live OCR, lesson quality and model behavior BLOCKED. Authenticated Firebase and multi-account sync unverified. Originals stay local.
- Setup and Git used cloud runtime guidance. Reused installed playwright-cli guidance with Playwright Node API. Prior Git checkpoint, bounded caller searches, failing tests then focused reruns substituted for unavailable memory, graph, compression, debugging, Replica and caveman skills. No installs.
- Next · Stop after 02.3. With authorization, 02.4 addresses F3 chapter-specific study requests and cache isolation. 02.5 covers live provider/configuration, 429 evidence and Firebase F4 coordination. 02.6 reconciles published QA work and verifies integration.
