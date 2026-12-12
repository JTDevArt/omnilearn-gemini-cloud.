# OmniLearn Landing V4 — project memory capsule

Updated: 2026-12-12 · Stable decisions; current progress is in [STATE-LANDING.md](STATE-LANDING.md).  
Canonical spec: [PRD-LANDING-V4.md](PRD-LANDING-V4.md). Branch: feat/omnilearn-landing-v4.

## Locked owner decisions
- Public landing / only, navbar to footer. Authenticated Beranda/Dashboard/workspace are separate future work.
- Premium, elegant, minimal, original EdTech with electric jade and expressive typography; "luxury" means craftsmanship, not pricing.
- Reject centered black "Belajar tanpa batas" hero, standard glowing word/button and empty product frame. Changing color alone is not redesign.
- Center a polished product film in its own prominent upper-middle stage. Preserve original 25-second film; autoplay muted and loop while visible/eligible; manual pause, reduced motion and media failure are real states.
- Pelajarin.ai leads educational workflow references; Linear/Craft/Raycast/mymind/Readwise/Apple/Nothing contribute specific principles. Do not clone their assets/claims.
- Prompt Motion source is prompt-motion.com (hyphen). PRD §7 contains credited source links and three adapted ready-to-run briefs.
- Actual rendered visual and motion evidence + owner approval gate; green tests do not substitute. LP-01 isolated A/B/C hero+centered-film previews, then one selected full-page preview; no production changes until approved.
- Preserve application behavior/data/security, vanilla JS/CSS/HTML and existing build. No new dependencies/services without approval. Known live app bugs remain separate; never portray them as fixed.

## Proposed, not yet approved
Knowledge Atlas (A), Cinematic Folio (B), Kinetic Index (C); test real licensed fonts; palette and timing starts in PRD. No direction selected yet.

## Resume map
1. Read this capsule + STATE-LANDING; check branch/HEAD/status and PRD blob (git rev-parse HEAD:docs/omnilearn/PRD-LANDING-V4.md).
2. First use or changed PRD: read canonical spec once, record blob. Unchanged version: reuse instructions and consult only relevant section when needed.
3. PRD lookup: §3 references; §4 concepts/type; §5 S01–S09 including centered film; §6 M01–M08; §7 PM-A/B/C and sources; §8 tech/accessibility; §9 phase gates; §10 acceptance; §11 skills; §12 memory.
4. Check actual relevant source/diffs before editing. Reuse research/evidence; only refresh missing or stale relevant parts. Never reset dirty work.
5. If project-scoped agentmemory exists, recall decisions and save reasons/lessons; Git is fallback and canonical. Never store secrets or personal materials. No claimed cache hit/savings without measurements.
6. Update state at each stop gate with product SHA, PRD blob, evidence, skills actually used, blockers and next authorized action. Preserve rejected decisions to avoid repeating them.

Correction lesson: earlier redesign passed automated tests but user rejected its visual quality and found live failures. Use actual browser screenshots, recordings and independent critique; never infer premium visual quality from CI.

## LP-01 · 2026-12-12

- No owner selection yet. Preserve all three isolated studies at prototypes/lp01. Compare the same original film so that editorial treatment is the variable. Keep standalone review exports outside production.
- Atlas best connects source and lesson in self-review. Folio needs stronger product visibility, Index explains the workflow fastest. No new film cut approved.
- Browser lesson from B at 390px — a transparent copy layer intercepted a visible hotspot. Retest actual activation and the open overlay at phone widths after changing layer order.
- See LANDING-REFERENCE-EVIDENCE.md and LANDING-MOTION-EVIDENCE.md. External visual verification blocked. Refresh only with accessible reference material or changed access.

## LP-02 · 2026-12-12 · supersedes the LP-01 selection status

- Owner chose Cinematic Knowledge Atlas. Preserve A's educational typography and grid, B's controlled close-up and film transitions. C is limited to meaningful state changes. Keep botanical imagery confined to the hero. The lesson carries the story downstream.
- Keep the original film intact. Compare the silent question-led 25-second candidate in prototypes/lp02 with the original. One film element, inline controls, mobile scene text, real UI details and labeled examples. Tutor and recall are separate sample states.
- Test moving elements during resize. A stable-width check missed the card's brief 768px perspective overflow. Switching on reduced motion must cancel active browser animations as well as disable future effects.
- Isolated preview only. No approval of this page or film yet. Do not start LP-03 without owner authorization.

## Owner approval and LP-02 refinement · 2026-12-12

- Owner accepted the overall Cinematic Knowledge Atlas direction. Preserve layout, editorial hierarchy, typography family, jade palette and section order. The approved seven-point refinement pass is verified in 33c945c. This supersedes the previous pending-direction status.
- Use the 360px app captures for the phone viewer and the two dense film shots. Keep desktop detail and enlargement views. Change the whole flashcard at the caption boundary to avoid joining words. A single playback-driven line prevents conflicting progress signals.
- Keep the restrained closing annotation, looser headline tracking and paired phone settings links. The refined preview and LP-03 asset notes live in prototypes/lp02. The original public film remains separate. Await explicit LP-03 authorization.

## LP-03 · 2026-12-12 · approved integration

- The owner authorized the refined LP-02 port. Candidate `360ef6a` serves `public/landing.{html,css,js}` and `public/assets/atlas/` at the existing public entry point. Keep the original film and captions reachable through the transcript. Prototype sources stay outside production packaging.
- Compare static screenshots after fonts and the current responsive image finish loading, especially across 820/821px. Compare motion separately with normal playback. See STATE-LANDING.md for evidence and rollback. Await LP-04.

## LP-04 · 2026-12-12 · merged, awaiting production deployment

- The owner confirmed that Vercel project `omnilearnid` serves `www.omnilearn.lol`. PR #15 merged at `93ff45e40b8487cc1919e540e50b79624ae9eb22` with the approved tree. The preview passed. Production hit the daily limit. Keep this release pending until a production retry and live verification succeed.
- Check STATE-LANDING.md for the status, hosted QA failure, retry time and rollback tag `rollback/landing-v4-pre-lp04-0e3acac`. The owner will verify live behavior independently because Cloud blocks the domain. Do not start Dashboard work.
