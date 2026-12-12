# Dashboard V4 — memory capsule

Updated: 2026-12-12. Status: planning only.
Reference: [clean-room research](DASHBOARD-V4-CLEANROOM-RESEARCH.md) and [premium UX / motion extension](DASHBOARD-V4-PREMIUM-UX-MOTION.md).
Baseline main: 93ff45e40b8487cc1919e540e50b79624ae9eb22.

## Stable decisions / owner goals
- Landing V4 is accepted in overall direction; LP-04 deployment/live verification remains pending at last checkpoint. Preserve it. User wants later improvement, not another uncontrolled redesign.
- Distinguish public landing "/" from authenticated Home "/dashboard?view=home" and Dashboard "/dashboard?view=dashboard". Premium Home motion is proposed for both with separate scopes; no implicit production edits.
- Dashboard redesign proceeds per component; do not redesign all authenticated tabs at once.
- Clean-room ZIP is a standalone public-feature-inspired Node starter, not Pelajarin backend. Use its research/test principles, never copy it into production, add its volatile Map store, or replace existing engine/scheduler/XP.
- Preserve vanilla HTML/CSS/JS, Node/Express, current storage, security, routes and existing working features. No new packages or migrations without authorization.
- Prior reported LIVE-01 Tutor→tools, LIVE-02 overwritten draft, LIVE-03 answer index, LIVE-04 wrapping selector remain targeted backlog until reproduced/fixed. Actual code overwrite path noted in research extension; do not claim runtime pass.
- Proposed design extension Living Knowledge: meaningful motion, real source and content, compact hierarchy, jade emphasis, precise typography. H05 composer-to-chat and H08 chat-to-lesson are signature proposed interactions. Motion and owner acceptance require recordings and actual visual comparison.
- Use one primary agent and independent QA where available; avoid full rereads and broad scans. Git-backed memory is canonical fallback; no external memory service verified.

## Resume
1. Check HEAD, working tree, LP-04 release status and current owner authorization. Preserve dirty work.
2. Read STATE-DASHBOARD.md. First use or changed specification: read relevant research and motion files once, record blob IDs; otherwise reuse cached decisions and inspect relevant sections/diffs.
3. Research: §4 feature crosswalk, §5 engine boundaries, §6 D01–D07, §7 live defects, §8 stages. Motion extension: §4 H01–H10, §5 Dashboard, §6 separate LP-05, §7 evidence gates.
4. Inspect actual affected files and state. Record settled decisions and reasons in this capsule; update state at each stop gate. Use project-scoped AgentMemory if installed, otherwise Git. Do not store secrets or learner data.
5. No implementation, main merge, deployment or new scope without explicit authorization.

## Flagship research checkpoint (2026-12-12)
- [Flagship pack](flagship/README.md) extends prior research, not replaces stable project contracts. 33 records and 35 patterns; 6 original cinematic prompts. Direct competitor Chromium blocked; no live motion measurement, no UI ProMax database script. Source pointers and evidence grades retained.
- Three design studies: A Editorial Folio, B Kinetic Knowledge Atlas, C Learning Studio. Proposed B for public cinematic narrative, A reading restraint, C practical app UX. Owner selection pending. Preserve accepted LP-03 film, no LP-05 before LP-04 verified.
- Local HTML lab (blob ffaa5c8ffe8db4969d9ce006e16664484fb07668) is isolated under docs; 108 layout/visibility checks and 5 focused interaction groups passed in Chromium. Sample only, not production QA; no actual film rendered. Full visual capture ZIP supplied separately.
- Read flagship/PRD-FLAGSHIP-UX-ADDENDUM.md first after approval; consult IDs in reference/motion/prompt files only as needed. Keep DV4-00 audit and later per-component gates; no code integration, merge, release or unapproved dependencies.

## Owner visual calibration
- Owner explicitly identified Lusion as the main cinematic/flagship quality benchmark and liked kinetic/cinematic references generally. See [six recording observations](flagship/OWNER-REFERENCE-REVIEW.md). Proposed combination: Lusion craft, Apple framing, Linear precision, Brilliant educational clarity, Leonardo expressive type, Rebellion scene contrast. This is taste feedback, not final design or implementation approval.
- No more reference collection required before authorized exploration. Do not copy assets/code or introduce blocking loaders. Preserve prior release and stage gates. Raw recordings remain outside Git.
