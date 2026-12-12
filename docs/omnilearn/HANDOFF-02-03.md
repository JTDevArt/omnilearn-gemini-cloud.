# Account 02 to QA · 2026-12-12

Integration ea561e5ee82bbaad8e043cd8dd62e40139172b1d includes Account 01 at 48392e8 and Account 02 at b1221a2. See STATE-02 for the provider routing evidence and earlier ingestion and isolation checkpoints.

- Account status adds a boolean sessionPresent hint. The authenticated /me endpoint remains authoritative. Missing keys produce configuration failures. Local AI admission returns AI_RATE_LIMIT and a retry window. Existing source versions, chapter keys, drafts, originals and review history retain their schema.
- npm test passed 224. Run node scripts/verify-ingestion.cjs, verify-tutor-context.cjs, verify-chat-material.cjs and verify-chapter-tools.cjs under scripts with CHROMIUM_PATH set. All passed. Real local PDF extraction, IndexedDB and Express grading ran. Scanned pages, structured lessons, tutor replies and audio use deterministic fixtures.
- Live acceptance needs GEMINI_API_KEY, FIREBASE_WEB_API_KEY and FIREBASE_PROJECT_ID on authorized staging. Verify generated references, speech playback, OCR and verified-user sync with two separate test accounts. Preserve the failing request ID, stage and retry metadata if 429 recurs. Keep credentials and learner content out of logs.
