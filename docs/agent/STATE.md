# OmniLearn recovery state

## 28 November 2026

Started from `main` at `1411bfca4c0a12dfd4814fd84b45b90ec2c7a66c`, with a clean isolated checkout. The rollback ref is `backup/omnilearn-recovery-1411bfca`. Candidate 3 (`omnilearn-recovery-candidate-3`) follows candidate 2 with transcript confirmation and classification, chapter resume and self-check, and quiz progress and mistake practice.

- Landing places the existing product capture beside the main CTA and labels it as an earlier version. Home separates the tutor, saved material and study tools. Dashboard presents the last opened material and searchable library before progress.
- A public smoke on the deployed V18 build gave HTTP 200 for a general Gemini answer. A later browser test of grounded chat failed at source analysis with HTTP 422 `INVALID_BLUEPRINT` (`source-analysis-7364-awtu90`). The candidate prompts Gemini to leave the formula field empty for prose-only relations and discards unmatched optional formulas before using the analysis. Missing evidence and fabricated references still fail validation.
- Home now opens study tools from the active material without a tutor prompt. Saved pasted text can go straight to the chapter view. Source cards expose chapter access after upload or transcript import. Transcript navigation preserves the tutor controls and draft on return. Dashboard typography uses local and system fonts.
- Chat preserves an 8,000-character limit across both forms and the HTTP route. An oversized question produces HTTP 413 before inference. Flashcard generation in the UI offers 5 or 10 cards. Existing stored decks remain readable.
- The Home composer ignores duplicate submissions while its first request is pending. The browser fixture holds the response, sends two submissions and checks one POST and a disabled Send button.
- Local lint, build and 198 Node tests passed. Browser fixtures passed chat-to-material, saved chapters, five quiz types using local grading, flashcard navigation, map editing, notes, upload, recovery and IndexedDB isolation. The study and startup tests now wait for their real asynchronous transitions. A separate Chrome and axe sweep found no overflow or automated AA violations in 24 page, width and theme combinations.
- Live candidate gates remain pending. `omnilearnid.ai.studio` reported `omnilearn-v18-candidate-1` with no staging commit and no Google Sign-In flag. The candidate implements isolated Google Sign-In staging with a browser fixture for feature visibility, cancellation, and keyboard start. See [staging setup](../STAGING.md). Cloud account deletion remains unimplemented. Versioned consent and legal publication require approved policy and retention details. Both Pelajarin recordings are unverified.

## Historical V19 state

Updated 21 November 2026. Work branch `codex/omnilearn-v19` starts from verified remote `main` at `e11fdca7862371cd2a07db94b7662804e1c31360`. Verified product commit `7883a79`, candidate marker `omnilearn-v19-candidate-1`. Check `git status --short --branch` and `git rev-parse HEAD` before resuming.

## Verified locally

- [PRD](../../PRD.md) covers target users, production routes, AI, storage, Google auth, privacy, visual checks and release criteria. The [reference map](../design/PELAJARIN_REFERENCE_MAP.md) uses UNKNOWN for V19 timecodes and separates earlier recorded findings.
- General tutor answers can mention ordinary page notation. Document output still checks references against the actual source. Flashcards, mindmaps, chapters and quiz use the normalized output from the validated parse. Content-free summaries get bounded recovery. Provider safety and truncation have distinct errors.
- Startup reflects initialization and first route rendering. The app has a recovery timeout. Tutor, document and study generation show real work stages and support cancellation where available. Technical provider results remain in diagnostics.
- Firebase-issued identity is verified before setting session cookies, including renewal. HTTP fixtures cover valid restoration and denial without cookies. Guest ZIP backup uses the existing archive flow. The Privasi & data page discloses current processing and uses actual backup and device erase controls.
- The storage browser regression deletes a selected source and original bytes, then reloads and checks that the data and tutor draft stay erased. ZIP, revision, rollback, owner isolation and earlier storage checks still pass. The privacy route passed eight theme/width cases with four screenshots in `/tmp/omnilearn-v19-privacy`.
- Local lint, build and 197 tests passed. Provider and OCR checks use fixtures. Report actual production results separately. [V19 task ledger](TASKS.md)
- Chromium passed startup, cancel-before-send, timeout and explicit retry, model diagnostics, upload, workspace and tutor-to-material. The Home visual verifier passed 98 checks. The HTML safety browser gate passed.

## Open gates

- VIDEO-1 (04:22), VIDEO-2 (08:59) and current defect screenshots are absent from the available attachments and workspace Library. Video layout comparison and the related screen redesign remain open.
- Firebase and Gemini credentials are absent from the runtime. Google sign-in, real provider benchmarks, live OCR, cross-device account revocation and account deletion remain unverified or unimplemented. Device erase does not delete cloud copies.
- First-login consent, Terms, retention commitments, contact and age or guardian handling require approved policy inputs and verification. The device privacy disclosures describe current behavior.
- V18 is on remote main. Its last live health attempt returned HTTP 403. The V19 branch was pushed. Draft PR creation returned GitHub GraphQL Forbidden. GitHub CI and live V19 remain unverified. Merge and production releases require owner authorization. [Open draft PR](https://github.com/JTDevArt/omnilearn-gemini-cloud./pull/new/codex/omnilearn-v19)

Next eligible batch. Attach the reference recordings for one timestamp pass. Confirm the approved identity and privacy settings before wiring or accepting Google onboarding. Independently verify public build identity and a synthetic workflow after a V19 deployment.
