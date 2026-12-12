# OmniLearn | Full skill catalog and selective routing v3

Scope: all four authorized OmniLearn accounts. This supplements the master PRD and AGENTS.md; it does not authorize new features, deployment, installation, or changes to previously completed work. The owner requested that the entire available skill catalog be considered rather than repeatedly defaulting to the same few skills.

## 1. Discovery and routing contract

At the start of an authorized stage, read the relevant account PRD and checkpoint; use the installed skill metadata to match the work to the catalog below. Resolve actual registered names and capabilities, including individually installed Superpowers and Replica modules. The upstream URLs identify owner-listed sources, not independently verified installations. No network fetch or reinstall is required just to select a skill. If a skill is available only as a local directory, read its SKILL.md and necessary local references. If unavailable, use a supported equivalent and record the gap.

Select a primary skill for each distinct execution phase, then add only necessary companions (normally 1-3 active skills including mandatory companions). The full catalog is a routing pool, not a list to invoke simultaneously. Prefer an already-loaded equivalent when suitable. Do not claim a skill was used unless its instructions or tool were actually exercised. Do not create extra tasks merely to use idle skills. Apply the skills' own relevant requirements; split phases if required companions increase the count. One primary coding agent by default; multi-agent or cloud tasks require authorization and actual capability. Do not bypass limits.

## 2. Owner-listed catalog

| Source / family | Appropriate role | Boundary |
| --- | --- | --- |
| [agentmemory](https://github.com/rohitg00/agentmemory) | Recall scoped decisions, save lessons, resume and handoff | Use only an actually connected memory service; Git fallback |
| [ai-memory](https://github.com/akitaonrails/ai-memory) | Alternative durable memory, when configured | Select one primary memory backend; no duplicate writes or private data export |
| [Playwright](https://github.com/microsoft/playwright) / playwright-cli | Browser reproduction, interaction, traces, screenshots, accessibility and cross-engine checks | Installed package/browser/CLI required; no claim of unavailable engine coverage |
| [ponytail](https://github.com/dietrichgebert/ponytail) | Smallest complete implementation and targeted checks | Never omit validation, data protection, accessibility, tests or required functionality |
| [caveman](https://github.com/juliusbrussee/caveman) | Concise factual reports | Preserve evidence, uncertainty, blockers and next step |
| [replica-skill](https://github.com/Jakeschincariol/replica-skill) / replica-* | Reference mapping, architecture, components, implementation, QA, comparison, original branding and authorized release work | Use individual relevant module; no copying proprietary source/assets; no unauthorized launch/deploy |
| [impeccable](https://github.com/pbakaus/impeccable) | Design vocabulary, hierarchy, interaction, responsive and visual refinement | Avoid reopening accepted design without authorization |
| [unslop](https://github.com/heydamir/unslop) | Review generic, artificial or unnecessary output using actual installed instructions | Do not rename or conflate with antislop; verify scope from metadata |
| [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Relevant UX/UI modules, design-system research and responsive guidance | Select only the installed module relevant to the work |
| [context-mode](https://github.com/mksglu/context-mode) | Reduce large tool-output reads and retrieve focused context if supported | A SKILL.md alone cannot provide execution, indexing or compression |
| [headroom](https://github.com/headroomlabs-ai/headroom) | Context optimization if actually configured and supported | Do not install proxies, redirect requests or transmit secrets without authorization; do not stack overlapping compression by default |
| [superpowers](https://github.com/obra/superpowers) | Resolve installed modules for brainstorming, writing plans, test-driven development, systematic debugging, review, verification, and other relevant engineering workflows | Use exact available module names; no blind invocation of nonexistent parent or namespace |
| [design-taste-frontend](https://github.com/changemaner/design-taste-frontend) | Distinctive landing composition, type, real product imagery and motion | Only authorized design scope; preserve app functions |
| graphify | Existing knowledge graph: relationships and project map | Prefer existing index for broad graph questions; verify findings against code |
| codebasememorymcp | Existing code graph: symbols, callers and impact analysis | Use for relevant code questions, not duplicate indexing |
| antislop and specialties | Core plus code, UI, copywriting, accessibility/human and mobile layout modules | Load core with required specialties; choose over overlapping reviewer where appropriate |
| design-system, frontend-design, design-taste-frontend, verify-and-stop | Specialized tokens, visual direction, or acceptance evidence | Use only the matching stage; no redundant polish after acceptance |

Also consider installed UI/UX, browser, security and motion specialties not individually named above, based on their actual advertised scope. Record the resolved names, not guessed aliases. For Superpowers, search metadata for the desired role (e.g. systematic-debugging, test-driven-development, writing-plans, requesting-code-review, verification-before-completion) and use the actual installed name. Use brainstorming only for unresolved decisions; do not restart approved plans. A review skill may be applied by the primary agent when independent reviewers are unavailable, with that limitation stated.

## 3. Replica module routing

- replica-recon: narrowly map an unresolved observable workflow, reuse existing references, avoid repeated 403 retries.
- replica-architect: existing architecture and interfaces where a feature or security boundary needs explicit contracts.
- replica-design: component/state design; replica-build: authorized feature or screen implementation; replica-backend: API, auth, storage and integration changes.
- replica-test: actual user flows; replica-diff: compare against the approved product/visual baseline rather than copying a competitor.
- replica-entrepreneur and replica-brand: only an explicitly authorized product positioning/branding task. No reopening completed design or paid-tier invention.
- replica-launch and replica-deploy: only a separately authorized release task after QA/security gates. No implied permission to publish, merge, or deploy.
- replica (umbrella): route to the specific module when available rather than load the entire end-to-end workflow.

## 4. Shared context and token-efficiency protocol

1. Durable truth is Git: master PRD, account PRD, STATE-XX, relevant handoff, actual HEAD. Verify branch/status and checkpoint; never overwrite newer progress.
2. Prefer project-scoped memory recall with a narrow query and provenance check (AgentMemory OR ai-memory if operational). Save only non-obvious decisions/reasons, lessons and handoff pointers. Do not duplicate code contents or raw logs in memory. If no memory engine is connected, update Git state; no infrastructure setup during a stage.
3. For a simple lookup, use targeted search. For a relationship question, choose the existing suitable codebasememorymcp OR graphify index. Refresh only necessary stale data; confirm in source. Do not rebuild both indexes for every stage.
4. If available, choose one applicable context optimization path (context-mode OR headroom, or their non-overlapping capabilities only if the owner approves and they are validated). Otherwise use selective reads, line ranges, bounded logs and Git diffs. Keep exact error/test evidence and necessary source context; never compress away security rules or acceptance criteria.
5. Reuse stable system/task prefix and existing loaded instructions where possible, keep large stable docs separate from changing checkpoint, avoid repeating unchanged file reads. Native prompt-cache behavior depends on model/runtime; report cache metrics only if measured. No assumed cross-account cache or guaranteed quota savings.
6. Record in your checkpoint: stage and product commit; skills actually used per phase; memory/context mode actually available; relevant decisions and changed paths; commands/results; blockers/evidence and next step. A missing skill or unavailable backend is a limitation, not a reason to stop an otherwise feasible task.

## 5. Global verification and stop gates

Use Superpowers debugging for reproducible failures, TDD where behavioral changes require tests, and review/verification modules when available. Prefer existing verified tests plus focused changed-path checks. Run integration/release checks when required by the master PRD. Playwright browser evidence must distinguish actual engines, simulated devices, physical devices, mocked services and live services. Use verify-and-stop once the requested acceptance conditions are proven. Never fix unrelated findings without authority. Keep caveman reports concise but truthful. Do not mark incomplete stages complete.