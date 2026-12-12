# OmniLearn | Account 03 PRD - Reliability, QA & Maintenance

Version: 3.0 (full-catalog routing expansion) proposed extension to Master PRD v1. Source baseline: GitHub checkpoint `e419b39` (2026-12-12).
Owner: Account 03. Branch: `fix/omnilearn-reliability`. State: `STATE-03.md`.
Status at source baseline: not started. Proposed immediate authorization: 03.1 only. Confirm actual HEAD and any newer checkpoint before proceeding.

## 1. Objective and quality policy

Protect the user journey from landing/login through upload, learning, recall, exam and progress. Reproduce failures, fix their root causes and prevent recurrence with focused tests. Build a reliable release gate across accounts, not a second redesign team. A passing test suite is necessary but not sufficient: distinguish actual user behavior, fixture coverage, live services, environment errors and browser coverage.

Priorities: data integrity and access safety first; core learning/navigation regressions second; media/accessibility/performance third. Do not defer a confirmed critical security concern until final QA. Report it privately to owner and Account 04.

## 2. Ownership and boundaries

- Read root `AGENTS.md`, `PRD.md`, `STATE-03.md` and `HANDOFF-01-03.md`. Read later Account 02/04 handoffs only when dependency requires them. Work from verified design checkpoint `e419b39` (product commit `31dc165`) or a later approved baseline. If reliability branch exists, reconcile it; do not recreate/reset it or overwrite newer work. Check branch, HEAD, clean/dirty status and actual dependency versions.
- Own test infrastructure, reproducibility, regression fixes, accessibility defects, performance investigations, CI reliability, release acceptance and maintenance triage. Fix actual bugs rather than introduce new features. Account 01 owns design decisions; Account 02 owns learning/provider logic; Account 04 owns security; coordinate overlapping modules.
- Use local/authorized staging and synthetic accounts/materials; no destructive tests or load against production. Do not leak personal data, credentials, raw sensitive logs, screenshots or source documents. No weakened assertions, skipped regressions disguised as passes, fake responses, hidden failures or blanket error suppression.
- Preserve existing stack, public behavior, persistence and route/API contracts. No new production dependencies or framework migration. Test-only tooling may be used if existing/available; obtain approval for dependency or CI changes outside agreed scope. Do not merge/deploy without authorization.

## 3. Stage 03.1 - Baseline and legacy test repair

Purpose: establish trusted tests before feature integration. Execute this stage first; do not enter 03.2 automatically.

### 3.1.1 Baseline and evidence

- Verify `e419b39`, `31dc165`, relevant Git history, and the owner-approved starting ref. Check package scripts and existing browser verification scripts rather than indexing the whole repository. `npm run build`, `npm test`, `git diff --check` are known commands; run as available and capture exact exit status, counts and revision. Use existing lockfile and supported browser. Start local app using actual package commands; the handoff used `PORT=3016 npm start` with Chromium.
- Reuse Account 01's 210/210 unit tests, 33/33 Chromium flows, 104 axe/layout checks as historical evidence only. Re-run baseline/affected checks on actual current code. Prior evidence includes temporary ZIP-only tests: if the archive is unavailable, request it or reconstruct only necessary regression cases from the handoff. Never imply the `/workspace/` paths are durable or accessible in another session.

### 3.1.2 Legacy failures to reproduce

| Finding from Account 01 | Required action | Acceptance |
| --- | --- | --- |
| Obsolete subject disclosure selectors | Inspect actual semantic control and expected disclosure behavior. Reproduce old test and exercise real interaction independently. | If behavior is correct, update test selectors to stable accessible roles/names or existing test IDs. If behavior fails, file/fix confirmed regression. Assert the same intent. |
| Asynchronous focus timer assumptions | Reproduce timer start/pause/resume/reset and actual progress; inspect interval lifecycle and async state. | Replace stale fixed-time assumption with deterministic clock or appropriate condition-based waits; retain elapsed-time and no-duplicate-interval assertions. Do not merely increase sleep. |
| Contrast checker expects six-digit hex | Inspect `scripts/verify-design-browser.mjs`; unchanged `#fff` previously failed parser. | Correct supported color normalization, test shorthand/full equivalents and known contrast cases; do not change valid theme colors just to satisfy parser. |
| Browser executable hardcoded/download inaccessible | Inspect existing scripts such as `scripts/verify-remaining-pages.cjs` and local launch settings. | Use existing bundled browser or explicit supported executable override; validate path/config. Preserve normal CI behavior. Missing browsers are blocked, not passing. |

For each: record exact failing command, expected/actual, cause classification (product regression / stale test / environment / unknown), smallest safe change and regression proof. Do not repair assertions until intended behavior is confirmed. Retain prior test coverage. If root cause belongs to another account, hand off with reproducible evidence; don't override owner boundaries.

### 3.1.3 API errors and cross-browser gaps

- Local `/api/account/me` returned 500 `CLOUD_NOT_CONFIGURED` during 01.6; chat error path also saw 500; concurrent scans saw a 429 with endpoint unconfirmed. Reproduce serially with permitted test configuration. Identify exact route, status, expected contract and redacted error classification. Verify recovery, UI feedback and draft preservation. A missing configured service is a blocker rather than proof of broken production. Never bypass limits, expose config or send unauthorized live inference. Route provider/config causes to Account 02 and security causes to Account 04.
- Firefox 153 and WebKit 26.5 downloads reportedly returned 403. Try an available approved browser/executable once; don't loop failed downloads. Record versions and coverage. Chromium remains acceptable for focused baseline but not full cross-browser acceptance. If physical phones or screen reader unavailable, document exact manual checks needed in 03.3. WebKit is not proof of actual Safari on iOS/macOS.

### 3.1.4 Stage gate

Deliver reproducible baseline, legacy-failure classification, corrected tests where justified, minimal fix commits, test command/results and blocker list. A meaningful failing product test must remain failing until repaired or explicitly tracked. Update STATE-03.md with SHA and next stage 03.2; push branch or verified backup. Stop. No requirement to fix unrelated provider/security code or rerun every design test.

## 4. Stage 03.2 - Defect resolution, accessibility, performance and regression coverage

Create a short prioritized backlog using: ID, severity, affected journey, exact reproduction, expected/actual, environment/revision, root cause, owner, proposed fix, test, status. Severity policy (proposed): S0 critical security/data loss/unusable app; S1 blocked core workflow or widespread severe regression; S2 meaningful but recoverable defect; S3 minor usability/polish. S0 immediate escalation and release stop; S1 release stop until fixed or formally accepted by owner with mitigation; S2/S3 prioritize by impact. Do not misclassify missing environment access as a confirmed S0/S1 product vulnerability.

### 4.1 Critical flow matrix

| Journey | Required checks |
| --- | --- |
| Landing | CTA, theme, no overflow; poster; manual video playback, full 25 seconds, replay, captions/transcript, byte range, fallback/error retry, keyboard and reduced motion. |
| Authentication and profile | Authorized test login/logout, account-scoped data, persistence, error state, sync only where configured; coordinate Account 04. |
| Home | Prompt submit, empty input, attachment add/remove, allowed/invalid files, synthetic microphone and actual permission denial, YouTube supported flow, cancel/retry, offline draft. |
| Library/subjects | Search/filter/sort, pin/edit/delete, associated material preservation, reload, two independent lessons. |
| Workspace | Chapter nav, context-specific tutor and tools, autosave, Markdown/scroll/focus, mobile drawer/tab, correct lesson ID across requests. |
| Flashcards/quiz/exams | Context, hidden-face focus, keyboard review, correct scoring, timer, resume/reload, malformed or unavailable generation, duplicate completion prevention. |
| Dashboard/Streaks | Actual values, weekly chart, timer lifecycle, scrollable activity, XP/streak correctness, no fabricated ranking. |
| Settings/nav | All existing destinations, theme and profile persistence, focus restoration, dialogs/drawers, back/forward where supported. |

Use deterministic fixtures for repeatable integration and negative cases; run actual provider/account tests separately in authorized configured staging. Add a focused regression test for every nontrivial bug fix. Preserve prior behavior and avoid broad CSS/code cleanup. Recheck affected caller flows after final fix.

### 4.2 Accessibility and responsive checks

Test relevant views at 360, 390, 768, 1024, 1440 px in both themes. Check keyboard order, accessible name/role/state, Escape and focus restoration, contrast, visible focus, reduced motion, long strings and touch targets, no horizontal overflow. Use available axe checks and manual keyboard/screen-reader passes. Automated results do not prove full conformance. Preserve the Account 01 fixes to film link/chart/card names, dark flashcard/editor contrast, hidden face inertness and Streaks scrolling.

### 4.3 Performance and reliability

Measure before/after on same environment/revision with meaningful sample; report metrics actually collected rather than invented target compliance. Investigate reproducible excessive requests, duplicate listeners/timers, memory growth, blocked input, large eager media loads, slow startup or repeated API errors. Preserve poster/lazy media behavior. Keep new test runtimes bounded and CI deterministic. Do not suppress errors or replace real UI behavior with fixture-only shortcuts. No stress testing public endpoints.

Acceptance: high-priority reproduced defects addressed or assigned with evidence; new tests demonstrate fail-before/pass-after when practical; affected UX and data integrity preserved; measured performance has no unexplained regression. Update checkpoint, push and stop after 03.2.

## 5. Stage 03.3 - Integrated staging and release acceptance

Requires owner-approved integration revision containing intended Design, Feature and Security changes; do not silently merge account branches. Record exact included SHAs, schema/config assumptions, migration/rollback requirements and which risks remain. Use Account 02 handoff for live provider and storage tests, Account 04 for security gate and remaining issues.

- Run full build/unit/regression and key browser suites on integrated revision. Distinguish unavailable tests and real-vs-mocked cases. Verify clean expected runtime behavior with configured test services, no unexpected 500/429, correct rate-limit handling and no data loss. Run separate authorized live-provider smoke and account sync checks only with approved configuration and budget.
- Browser matrix: desktop Chromium, Firefox, WebKit as available; actual Safari/iOS and Android phone checks with owner or authorized tester; caption/readability, rotation, touch and keyboard, screen reader. Blocked browser coverage explicitly listed; obtain owner decision for release exception. Do not claim physical test from viewport emulation.
- Regression release gate: no unmitigated S0/S1 defects, required critical journeys pass, security gate reviewed, migration/rollback and staging configuration verified, deployment/release approval pending. Confirm media/landing assets, production build output and release evidence are aligned. Do not perform a production deployment.
- Produce `HANDOFF-03-RELEASE.md` with exact integration revision, commands/results, environment versions, coverage, defects, provider mode, security status, unresolved risks, recommended go/no-go and rollback outline. Update STATE-03.md. Push and stop.

## 6. Optional ongoing maintenance via ChatGPT Dot

Dot is optional, not currently confirmed configured. If the account has authorized Dot and GitHub/browser capabilities, owner may configure a narrowly scoped maintenance workflow: inspect CI/PR status and reported bugs, correlate known regressions, maintain redacted backlog, notify owner of critical findings, propose minimal branch fixes only when authorized. Read-only monitoring and summaries by default. No automatic merges, deployment, secret access, destructive production probes or broad repository scans. Verify actual available scheduling/connector permissions; if unavailable, use normal manual checkpoints and approved CI. Never claim background monitoring is active unless it was actually configured. This optional workflow is not required to pass 03.1-03.3.

## 7. Skill routing, context and deliverables

Use [full skill routing](SKILL-ROUTING.md) and actual handoff evidence. Choose by phase:

| Stage | Reproduction / analysis | Fix / review | Acceptance |
| --- | --- | --- | --- |
| 03.1 | replica-test, playwright-cli, Superpowers systematic debugging; existing graph for complex caller questions | Superpowers TDD, ponytail; do not weaken legacy assertions | verify-and-stop, focused and baseline test evidence |
| 03.2 | replica-test, replica-diff where visual baseline exists, Superpowers debugging | TDD; antislop + antislop-human for accessibility, relevant unslop review only when warranted | Playwright, regression and performance evidence |
| 03.3 | intended integrated SHA, dependency-aware review | authorized minimal fixes only; Superpowers review | cross-engine Playwright, replica-test, Superpowers verification or verify-and-stop |

Agentmemory or ai-memory if operational for handoff; context-mode or headroom only if supported and validated; caveman reporting. Dot triage remains optional and capability/authorization-dependent. No claims of autonomous execution. High effort for root-cause diagnosis; Medium for routine verification. Do not substitute simulated device checks for physical-device acceptance.

State file includes tested product SHA, changed paths, commands/results, proof location, blocked browsers/services, defect IDs, remaining owner dependencies, next authorized stage suggestion. No secrets. Use Git as durable state; save test ZIP outside temporary VM where necessary. Report <=100 words; detailed evidence stays in repo/handoff. No merge/deploy.

Source: https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/e419b39/docs/omnilearn/HANDOFF-01-03.md and same-ref PRD.md / STATE-01.md / STATE-03.md. Known issues and historical results come from the handoff; new criteria and severity policy are proposed, not observed test results.
