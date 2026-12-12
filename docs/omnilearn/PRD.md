# OmniLearn AI | Master PRD v1

Stable project contract. Change this document only when the owner changes requirements; store progress in STATE-01.md through STATE-04.md. The owner authorizes one stage at a time. Do not interpret this roadmap as permission to execute every stage or deploy.

## Product and references

Build a responsive, reliable, secure Indonesian AI learning application. Repository: `JTDevArt/omnilearn-gemini-cloud.` (verify configured remote). Production reference: https://omnilearnid.ai.studio/. UX inspiration: https://pelajarin.ai/ and owner-provided screenshots. Motion inspiration: https://github.com/Leonxlnx/taste-skill and Prompt Motion references https://prompt-motion.com/sudo-kiran-6609ed and https://prompt-motion.com/ratheejaisal-1f4538. Use repository reference docs if a reference is inaccessible; do not repeatedly retry blocked sites. Adapt observed patterns with original OmniLearn branding; never copy proprietary assets or source. No paid tiers, pricing, paywalls or Pro badges.

## Global constraints

- Preserve HTML/CSS/vanilla JS, Node/Express, existing routes, data contracts, authentication, persistence and escaping. No framework migration, new build step, CDN script or unnecessary dependency.
- Account 01 production UI edits stay in `public/`. Shared documentation is allowed under `docs/omnilearn/`. Accounts 02–04 may edit relevant backend/tests only within their authorized tasks. Preserve all existing user data and learning engines.
- No fabricated metrics, AI responses, tests, security findings or product claims. Distinguish fixture/mock tests from real integrations. No live user data in screenshots, video, memory or test fixtures.
- Each account owns its branch and its state file. Inspect `git status` before changes. Never reset, force-push, overwrite another agent's work, merge to main or deploy without owner authorization. Coordinate shared file changes and handoffs before editing. Review integration in staging before release.

## Workstreams and acceptance

| ID | Ownership / branch | Stage and acceptance |
|---|---|---|
| 01.1 | Design / `feat/omnilearn-product-design` | Shared tokens, compact sidebar, header, responsive drawer, theme, keyboard access. |
| 01.2 | Design | Home composer, attachments and actual controls; distinct dashboard with persisted metrics, chart, XP/streak and timer. |
| 01.3 | Design | Catatan (topic titles, search/filter/sort, grid/list, pin/edit/delete), Mata Pelajaran (counts and safe deletion), Learning Workspace (chapter list, content, learning tools; mobile drawers/tabs), Ujian, Streaks, Leaderboard, Update List, Profil, Settings, AI Tutor, Flashcards, Mindmaps and Podcasts. Preserve source context, autosave, data and existing controls. Substantial structural improvements; no cosmetic-only pass. |
| 01.4 | Design | Original Pelajarin-inspired landing: floating navigation, headline, CTA, responsive 16:9 product-video section replacing the public AI demo only. Keep authenticated Home composer. Use real poster fallback until video exists. |
| 01.5 | Design | 25s 1080p/30fps product film based on verified UI; opening, Home/document, workspace, learning tools, analytics and closing. Use safe demo data, accurate claims, optimized web video/poster and accessible playback. Keep editable source and verified ZIP backup, separate rendering dependencies; do not block landing on autoplay. |
| 01.6 | Design | Responsive, light/dark, keyboard, reduced motion, media and regression evidence; handoff to QA. |
| 02.1 | Features / `feat/omnilearn-learning-engine` | Targeted functional inventory; prioritize real provider acceptance and known learning defects. |
| 02.2 | Features | Real AI tutor, contextual chat-to-lesson, cancel/retry and persistence. |
| 02.3 | Features | Reliable upload/extraction/OCR, content-based lesson titles, source references, recovery from failures. |
| 02.4 | Features | Correct flashcard, quiz, exam, mindmap and podcast flows; reuse engines. |
| 02.5 | Features | Verified AI-provider routing, bounded retries/fallback, safe configuration; no client-side credentials. |
| 02.6 | Features | Persistence, integration tests and QA handoff; real provider smoke tests only with authorized credentials. |
| 03.1 | QA / `fix/omnilearn-reliability` | Baseline and reproduce legacy browser-script issues; update obsolete selectors/timing only after confirming actual behavior; never weaken tests. |
| 03.2 | QA | Reproducible bug fixes, accessibility, performance and regression coverage; prioritize impact. |
| 03.3 | QA | Integrated staging checks, real vs mocked coverage, browser evidence, release gate and remaining blockers. Dot may monitor/triage if supported and authorized; no autonomous production changes. |
| 04.1 | Security / `security/omnilearn-hardening` | Authorized secret/exposure review; flag critical leaks immediately; redact findings and coordinate revocation/rotation. |
| 04.2 | Security | Server-side authentication, enrollment, sessions, authorization, tenant/data isolation; deny by default. |
| 04.3 | Security | Injection prevention suited to actual stack: parameterized SQL if SQL exists, validate NoSQL queries, XSS/CSRF/SSRF and untrusted input handling. |
| 04.4 | Security | Upload validation, rate limits, API protection, dependency/config audit and safe errors/logging. |
| 04.5 | Security | Security regression tests, residual risk and release gate. Use authorized local/staging only; no destructive live testing. |

Independent research and baseline tests can run in parallel. Serialize changes to shared modules; features should consume agreed UI contracts, QA tests integrated commits, security blockers are not deferred until final polish. Integration and production releases need owner approval.

## Verification and completion

For changed screens, verify 360/390/768/1024/1440 px, both themes, meaningful interactions, keyboard/focus, reduced motion and no new overflow. Use targeted tests on intermediate tasks; run the full regression suite at integration/release or when risk warrants it. Reuse passing evidence only when tested code/environment remains applicable. Do not claim acceptance from screenshots alone. Use current real data or explicit demo fixtures. Commit small verified changes, verify remote backup (or provide a portable verified bundle/ZIP if push is blocked), and record command/results, evidence, unresolved blockers and next stage. Stop at the requested boundary.

## Dynamic skill routing

Choose 1–3 installed skills for each execution phase according to the account, current task and authorized stage. Count all required companions, including `$antislop` for each `$antislop-*` specialty. Use the [agent contract](../../AGENTS.md#dynamic-skill-routing) for reuse, local fallback and index selection. Reuse available instructions and read supporting resources only when needed. Never repeat installation or registration checks.

| Account or stage | Task and preferred skills |
| --- | --- |
| 01 Design | Use `$replica-design` to interpret references, `$design-system` for tokens, `$impeccable` for hierarchy, `$ui-ux-pro-max` for interaction patterns and `$antislop-ui` for visual review. |
| 01.1 Shell | `$impeccable` and `$design-system` for shared components and states. |
| 01.2 Home and Dashboard | `$ui-ux-pro-max` and `$impeccable` for composition and interaction. |
| 01.3 Remaining tabs | `$replica-design` and `$impeccable` for visual decisions. Use `$antislop` with `$antislop-layoutmobile` for responsive refinement. |
| 01.4 Landing | `$design-taste-frontend` and `$frontend-design` for composition. Use `$antislop` with `$antislop-copywriting` for Indonesian copy. |
| 01.5 Teaser | Choose a suitable installed motion skill for the authorized shot or edit. Reuse the existing renderer and keep rendering dependencies separate. |
| 01.6 QA | `$playwright-cli` for browser checks, `$replica-test` for critical flows and `$verify-and-stop` for acceptance. |
| 02 Feature engineering | `$brainstorming` for open requirements, `$replica-architect` for interfaces and data flow, `$replica-build` for implementation, `$replica-backend` for server integration and `$antislop-code` for comment review. |
| 03 QA | `$playwright-cli` for browser verification, `$replica-test` for behavior, `$replica-diff` for baseline comparisons, `$antislop-human` for accessibility and `$verify-and-stop` for proof. |
| 04 Security | `$replica-backend` for defensive controls, `$codebasememorymcp` for callers or `$graphify` for relationships, then `$verify-and-stop` for authorized checks. |
| Shared | `$agentmemory` for handoffs, `$ponytail` for focused implementation, `$antislop` for craft checks, `$playwright-cli` for UI verification and `$caveman` for final reports. |

Use an existing relevant graph before indexing. Avoid rebuilding both indexes. Preserve active skills and key decisions by phase in the Git checkpoint. Report native cache hits only with measured evidence. Stage preferences guide selection and do not attest to previous activations.
