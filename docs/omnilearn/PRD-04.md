# OmniLearn | Account 04 PRD - Security Engineering

Version: 3.0 (full-catalog routing expansion) proposed extension to Master PRD v1. Source baseline: GitHub checkpoint `e419b39` (2026-12-12).
Owner: Account 04. Branch: `security/omnilearn-hardening`. State: `STATE-04.md`.
Status at source baseline: not started; no confirmed security finding is asserted. Proposed next stage 04.1. Actual authorization, branch and environment must be verified.

## 1. Objective and security model

Protect OmniLearn learner accounts, enrollment, personal learning data, uploaded materials, AI provider credentials, service availability and release integrity. Implement defense in depth using the existing architecture, not security theater. A feature is not secure merely because a unit test, dependency audit or scanner passes. Aim for tested access boundaries, safe input handling, least privilege, safe failure and practical incident response; no promise of absolute security.

Assets: account identity/sessions, enrollment permissions, lesson/note/exam/flashcard records, files/transcripts, local browser state and cloud sync, provider keys and quotas, source/build/deployment configuration. Trust boundaries: browser -> Express -> persistence/auth/provider services; uploaded/extracted/model-generated content -> render/store; external URL/transcript requests -> network; repository/CI/deploy -> secrets and runtime. Confirm actual services before assigning controls.

## 2. Scope, authorization and ownership

- Read `AGENTS.md`, Master `PRD.md`, `STATE-04.md` and only required Account 02/03 handoffs. Use owner-approved repo and local/isolated staging; identify authorized hosts, test accounts, routes and data. Review repository code/config and dependencies only in scope. Production passive review only with explicit authorization; no active exploit attempts, brute force, DDoS/stress testing, persistence, evasion, third-party scanning or destructive tests. Use harmless synthetic validation fixtures.
- Work on `security/omnilearn-hardening` from intended approved baseline. If it exists, reconcile rather than reset it. Own security controls and tests; coordinate shared provider/auth/storage/upload modules with Account 02 and regression/CI with Account 03. Preserve design/UX except necessary security state; no unrelated redesign. Existing Node/Express/HTML/CSS/vanilla JS remains. New dependency/service/migration requires approval and compatibility plan.
- Never print, copy into docs, commit, transmit or store actual secrets, session tokens, personal data or private materials in memory/evidence. Redact diagnostics; use safe synthetic fixtures. Never use a discovered credential to test access. Notify owner privately for verified exposure; rotate/revoke only with authorized owner process. Do not assume branch history cleanup revokes credentials. Never force-push or rewrite history without explicit approval.
- Deny by default and enforce authorization server-side for every protected operation; hiding a UI element is not access control. Respect provider limits, consent and data-transfer restrictions. Do not silently disable or bypass protections to make tests pass.

## 3. Stage 04.1 - Secret exposure and targeted threat review

Purpose: establish facts and containment priorities, not a broad attack campaign. Start with actual configuration entrypoints, package metadata, auth/data/provider routes, public assets and repository/CI/deployment configuration available to the authorized agent. Review relevant tracked files and history with approved secret scanner or targeted inspection. Do not dump environment variables, logs, secret values or private files. Distinguish test placeholders, false positives and verified leaks by provenance, not by attempting credential use.

Deliverables:
- Compact trust-boundary and data-flow map with actual code paths and external services verified in repo/config, distinguishing optional/unconfigured services. Inventory endpoints by public/authenticated/privileged category; no unsupported attack-surface claims.
- Redacted exposure register: finding ID, severity, asset, exact path/revision or config name (never value), exposure type, evidence, impact, safe remediation, owner and status. Check frontend bundles, sample configs, tracked environment files, source maps, logs/error responses, CI artifacts and media/test fixtures where present. Review access and retention for learning data. Document unavailable deployment settings instead of guessing.
- Confirm whether real SQL, NoSQL/Firebase, IndexedDB or other persistence is used. Client-only storage is not a server-side authorization boundary. Identify auth/enrollment/session model and which routes actually call it. Build only necessary graph or reuse existing index.

Acceptance: exposure review complete within scope, findings supported and redacted, critical exposure promptly escalated, containment/rotation required if confirmed, no secrets in output. If owner authorizes immediate small defensive fix, patch and add focused test; never expose a credential or claim rotation without proof. Update STATE-04.md, stop after 04.1. Do not start all later stages automatically.

## 4. Stage 04.2 - Authentication, enrollment, sessions and authorization

User outcomes: authorized learner can sign in/enroll as supported; unauthorized or unenrolled identity cannot access private resources or privileged actions; sessions expire and logout works; learners cannot read/edit other learners' notes, exams or files. Verify the actual enrollment semantics and roles. Do not invent a role/admin system or a new identity provider without approval.

Requirements:
- Server-side authentication validates identity/token via existing trusted auth mechanism, including signature/issuer/audience/expiry where applicable. Missing/invalid/expired token fails safely. Never accept client-submitted user ID, role, enrollment or ownership as sole authority. Revalidate permission at access time. Sensitive endpoints must use the proper authorization middleware/guards.
- Enrollment/role changes: validate identity and intended eligible enrollment, prevent client-side privilege escalation, enforce server-side role checks for any existing privileged operation. Use idempotent state transitions or equivalent protection against duplicate/replayed changes. Validate resource/tenant ownership. Preserve legitimate enrollment and account recovery; avoid revealing unnecessary account existence details.
- Sessions/cookies (where applicable): use appropriate Secure/HttpOnly/SameSite attributes, expiry and rotation at auth/privilege changes, logout/invalidation according to actual provider. Do not put long-lived secrets in client-side code, URLs or logs. Protect sensitive cookie-based state-changing actions against CSRF. If token-based, validate token handling and cross-origin behavior according to actual architecture. Do not store session secrets in evidence.
- Authorize all CRUD, file/download, chat/provider and progress/account operations using authenticated identity and server-validated resource ownership. Review indirect references and nested resources (chapter/lesson, note/subject, deck/lesson, exam/attempt, attachment/source). Scope cloud reads/writes and Firebase rules if used. Prevent accidental sync across accounts; clarify browser-local data on logout and shared devices using existing data policy. Avoid destructive storage clearing without explicit approved UX/data policy.

Acceptance tests on synthetic users A/B and an unauthenticated client in local/staging: valid/expired/invalid/missing identity, legitimate enrollment and rejected unauthorized enrollment, own allowed read/write, cross-user/resource access denied, wrong role denied, invalid/absent resource handled without sensitive leakage, logout/session expiry, concurrent/repeated requests, account isolation on reload and cloud sync if configured. Test every relevant route class, not just UI. Record actual expected status codes according to API contract. Coordinate Account 02 and QA. Preserve legitimate functionality.

## 5. Stage 04.3 - Injection, content and outbound-request safety

Implement controls based on actual data flow, not assumed technologies. Identify all direct callers of changed validators/renderers/queries; keep protection centralized where appropriate. Use harmless negative fixtures and expected rejection/escaping, never attack a live service.

| Risk | Required defensive control | Verification |
| --- | --- | --- |
| SQL injection (only if SQL exists) | Parameterized queries/bound values or safe ORM operations; no concatenating untrusted input into query text; allowlist dynamic identifiers/sort fields; least-privilege DB user. | Inspect every affected query and test normal/invalid input as data. If no SQL paths, mark not applicable with evidence; do not add a SQL layer. |
| NoSQL/Firebase injection or access | Typed schemas and allowlisted query shape, reject unexpected objects/operators; server-scoped queries and database security rules for actual auth; do not trust client filters. | Schema rejection, authorized/unauthorized synthetic records and rule tests where available. |
| XSS / HTML/Markdown injection | Use safe text rendering/escaping in correct output context; sanitize allowed rich Markdown/HTML, validate URL schemes, preserve existing helpers; avoid unsafe sinks for untrusted documents/model output. CSP where appropriate as defense in depth. | Render safe negative fixtures in local browser; confirm they remain inert and formatting still works. Test filenames, titles, tutor content, notes, chapter/quiz/flashcard and user profile fields. |
| CSRF / CORS | Restrict origins, credential modes and methods as needed; server-side CSRF protections for cookie-authenticated state changes; do not use wildcard credentials. | Allowed/denied origin and state-change fixtures, auth flows preserved. |
| SSRF / unsafe URL handling | Allow only approved schemes/services; validate and bound outbound destinations, redirects, DNS/IP policies, timeouts and response size for YouTube/transcript/provider features; deny private/internal destinations unless explicitly required and approved. | Local controlled mock endpoints and validation fixtures; no probing external/internal infrastructure. |
| Command/path/template injection | Treat input as data; avoid shell execution on untrusted strings; safe argument APIs, normalized path confinement, generated filenames, prevent unauthorized template evaluation. | Unit/contract fixtures for invalid input and legitimate paths, no real command execution from user text. |
| AI prompt/content injection | Treat retrieved/uploaded text and model output as untrusted; enforce actual app permissions independently of model output; constrain allowed tool actions/schema; no secret prompt exposure or external action based solely on retrieved instructions. | Synthetic document with conflicting instructions remains data; malformed output is safely rejected; no unauthorized external action/data transfer. |

Acceptance: relevant input boundaries and render/query paths have validation and negative regression tests; normal learning data still works; no loss of escaping or auth controls; unsupported/not-applicable categories documented with code evidence. Coordinate with Account 02 on parsing and schema contracts, Account 03 on regression tests. No claim of comprehensive vulnerability elimination.

## 6. Stage 04.4 - Uploads, API abuse resistance, dependencies and configuration

### 6.1 Upload/processing safeguards

Inspect actual upload routes, browser checks and parsers. Server-side size/type/count validation, allowlist supported types and verify actual content where feasible. Do not trust extension or client MIME alone. Safe generated storage names, path confinement, private storage/access checks, bounded parsing/OCR/decompression/CPU/time/memory, safe cleanup on failure; reject malformed/corrupt/unsupported inputs with redacted errors. Don't serve user files as executable HTML; use suitable download headers where needed. Consider malware scanning only if available/approved and needed; no third-party upload of private learner material without approval. Preserve draft/recovery, source metadata and legitimate files.

### 6.2 Rate limits and API gateway protection

- Inventory actual public/authenticated endpoints and expensive operations (login/enrollment, upload/OCR, AI generation, account sync). Apply suitable per-identity/IP/route budgets, request body limits, concurrency caps, bounded timeouts and safe 429/Retry-After behavior. Trust proxy headers only with verified deployment config. Avoid retry amplification and duplicate generation; coordinate fallback with Account 02. Preserve normal learner use and useful retry guidance.
- Use approved existing gateway/CDN/WAF or hosting controls where configured; recommend missing infrastructure separately, do not claim DDoS mitigation from app-level rate limiting alone. Network-layer protection needs host support. Verify legitimate traffic and threshold behavior with isolated small deterministic local tests; no load or stress against public production or unapproved infrastructure.

### 6.3 Dependencies, headers, secrets and logging

- Audit installed/lockfile dependencies and relevant existing CI checks. Classify vulnerability findings by reachability, impact and mitigation; prefer minimal compatible patch updates, test changes, don't blindly run force-upgrade. If advisory lookup blocked, label unknown. No unnecessary package.
- Check applicable secure HTTP headers, TLS/redirect/host config on authorized environments, CORS/CSP, cache policy for authenticated data, disabled debug endpoints/source leakage, safe error responses, environment separation and least-privilege deployment credentials. Do not assume hosting settings accessible. CSP changes must preserve actual app/media behavior.
- Redact logs: no auth tokens/API keys/raw learner content or private file data; provide request correlation and safe error class when needed. Log appropriate security-relevant events without personal data leakage; bound retention/access. Document configuration variables by name only. Coordinate observed 500 CLOUD_NOT_CONFIGURED and 429 from Account 01 without hiding real failures.

Acceptance: legitimate uploads and requests still work; invalid size/type/count and unsafe inputs denied; rate limits verified locally without harming production; error and log redaction tested; dependency findings triaged, configuration gaps documented; full affected tests and compatibility check pass or blocked explicitly. Record actual protection and infrastructure limits. Stop after stage.

## 7. Stage 04.5 - Security regression tests and release gate

Requires intended integrated release revision approved by owner, actual config/access and relevant QA/provider handoffs. Review exact SHAs and any changed auth/provider/storage paths since prior audit. Re-run impacted tests, not unrelated scans; include full build/unit/regression as needed. Use synthetic test accounts, safe validation fixtures and authorized staging only. Confirm remediation evidence for earlier findings; distinguish confirmed/fixed/open/mitigated/unverified/not applicable. Never close a finding based solely on a patch description.

Proposed release policy: critical/high confirmed issues (secret exposure, unauthorized access, serious data loss, reachable unsafe execution, unsafe sensitive data transfer) block release until remediated and verified; lower findings need clear owner, mitigation and tracked residual risk. Unverified critical controls or missing live configuration remain release blockers/explicit owner decisions; do not silently mark pass. No absolute '100% secure' certification. Owner and Account 03 decide go/no-go; Account 04 does not deploy.

Deliver `HANDOFF-04-RELEASE.md`: exact tested revision/environment, redacted threat model and findings, per-control proof/commands/results, unresolved risk, config variable names and deployment prerequisites, incident/rotation steps and rollback considerations, recommendation with blockers. Do not commit exploit details or actual credentials. Update STATE-04.md with concise summary and safe evidence locations. Commit/push account branch or verified backup; stop. Notify owner privately of sensitive findings.

## 8. Skill routing, effort and memory

Use [full skill routing](SKILL-ROUTING.md) for defensive work only. Choose by phase:

| Stage | Review / design | Defensive implementation | Proof |
| --- | --- | --- | --- |
| 04.1 | existing codebasememorymcp or graphify; targeted review, Superpowers systematic debugging for confirmed issues | ponytail for authorized containment changes only | redacted finding evidence and escalation |
| 04.2 | replica-architect for authorization contracts; relevant code graph | replica-backend, Superpowers TDD | local/staging access-boundary and isolation tests |
| 04.3 | data-flow/caller review, systematic debugging | replica-backend, TDD, ponytail | authorized negative tests and verify-and-stop |
| 04.4 | configuration and upload/API boundary review | replica-backend, focused TDD; antislop + antislop-human for security UI if needed | local/staging abuse-resistance and dependency checks |
| 04.5 | Superpowers review and risk classification | minimal authorized fixes only | verify-and-stop, Superpowers verification, replica-test and Playwright for affected user flows |

Use scoped Git/memory/context rules, never export sensitive evidence to a compression or memory service. No blind scanner, third-party asset testing, destructive production checks, or automatic credential rotation. High effort for access boundaries and complex input safety; Medium for routine validation. No guarantee of absolute security.

Keep stable PRD, per-stage Git checkpoint, minimal redacted context; don't store secrets or findings with sensitive details in external memory. Use current source for decisions. Report <=100 words: DONE / TESTED / BLOCKERS / COMMIT / NEXT. Preserve release blockers even if inconvenient.

Source: https://github.com/JTDevArt/omnilearn-gemini-cloud./tree/e419b39/docs/omnilearn (PRD.md, STATE-04.md and Account 01 handoff). This is a proposed defensive security specification; no vulnerability, provider configuration, database type or production protection is claimed to exist or pass unless separately verified.
