# OmniLearn agent working contract

Merge this short contract into any existing AGENTS.md; never replace unrelated instructions. For an OmniLearn task, identify the account (01–04) and explicitly authorized stage. Read `docs/omnilearn/PRD.md` once per fresh context, `docs/omnilearn/PRD-XX.md` for the assigned account (only the relevant stage and shared requirements), and `docs/omnilearn/STATE-XX.md` at resume. Read applicable portions of `docs/omnilearn/SKILL-ROUTING.md` for skill selection; reuse unchanged instructions. In an ongoing context, reuse the already-read PRD if unchanged. Resolve conflicting or stale state using the actual Git revision; do not assume chat memory or a cache hit.

## Resume protocol

1. Check branch, HEAD, `git status --short`, and the state file's last product commit. If needed fetch the authorized remote branch; inspect only relevant commit/diff paths and caller references. Never reset dirty work. If state is older than HEAD, reconcile changes before coding. Read another account's checkpoint from its remote branch only if a dependency requires it.
2. Use the state file's `Next` and the corresponding PRD stage. Execute exactly one authorized stage. No repeated full repo audit, re-reading unchanged files, broad skill loading, or lengthy planning. Read changed files and relevant call sites before editing; re-read after changes when correctness requires. Keep logs and tool output targeted, while retaining failure diagnostics. No quota circumvention.
3. Keep stable instructions stable and append small task requests in the same session when practical. Report native cache hits only when runtime measurements confirm them. If a supported project-scoped memory service exists, retrieve relevant decisions and save non-obvious new decisions; always preserve project memory in Git. Never store secrets or raw personal data.
4. Verify affected behavior using the PRD acceptance criteria. Update only your STATE file with changed paths, product commit, test commands/results, blockers, evidence and next stage. Keep it concise (roughly 60 lines). Mark evidence as reported versus observed. Commit and push your own branch normally; if push is blocked, create a verified portable backup and report its path. Never merge/deploy without permission. Record the implementation commit, not the self-referential state-only commit. Do not mark blocked work done.
5. Report in <=100 words: DONE / TESTED / BLOCKERS / COMMIT / NEXT. Stop. A stage-specific request overrides the next-stage suggestion but never safety or scope rules.

## Dynamic skill routing

- At each phase, match the account, authorized stage and actual task to the [master PRD routing table](docs/omnilearn/PRD.md#dynamic-skill-routing), the assigned account PRD, and the [full skill catalog](docs/omnilearn/SKILL-ROUTING.md). Use one primary agent. Select 1–3 relevant installed skills per phase, counting required companions. Split distinct activities into phases when needed. A catalog entry grants no authority to expand scope.
- Reuse applicable skill instructions already in context. Read only missing instructions and necessary supporting resources. If registration is unavailable, read the installed local `SKILL.md` directly. Never repeat registration or installation investigations. If a skill is missing, record the limitation and use a supported equivalent where possible.
- Prefer a current Graphify or Codebase Memory index for related questions. Query the smallest relevant scope and confirm findings in source. Use targeted search for simple lookups. Refresh only the necessary index if stale. Avoid duplicate builds and keep generated indexes out of commits.
- Record the skills actually activated by phase, important decisions and evidence in the account checkpoint. Commit it to Git alongside the project's history. Use `$caveman` for concise final reports.

## Cross-account state

Canonical PRD lives on the owner-approved shared docs ref. Initial proposal: the Account 01 design branch until an approved integration ref exists. Each account keeps its own `STATE-XX.md` on its assigned branch. Fetch/read other checkpoints without cherry-picking unrelated code. Do not edit another account's state or shared PRD without coordination. Report conflicting file ownership to the owner before integrating.

## Landing V4 workstream (scoped override)

For the public landing redesign only, use docs/omnilearn/PRD-LANDING-V4.md as the canonical landing-specific specification. It supersedes earlier landing V2/V3 and conflicting landing design instructions, not application/security contracts. The first authorized stage is LP-01 only when requested by the owner.

At resume, read docs/omnilearn/LANDING-MEMORY.md and docs/omnilearn/STATE-LANDING.md first. Verify HEAD, working tree and the PRD blob ID. Read the full V4 PRD once when first executing it or when its version changes; otherwise reuse unchanged context and read only needed sections. Check relevant source/diffs, actual assets and real browser evidence. If supported project-scoped agentmemory is available, recall decisions and record reasons/lessons; the committed capsule and state are the fallback. Never claim memory persistence or cache savings without evidence.

Work on feat/omnilearn-landing-v4. Preserve existing Account 01–04 contracts, app routes and security. LP-01 must deliver three isolated working hero/centered-film explorations and full-page storyboards; stop for owner selection. LP-02 requires full-page visual approval before production integration. No main merge or deployment authorization follows from this document. Update STATE-LANDING.md at each gate with evidence, actual product SHA, PRD blob, blockers and next authorized stage. Avoid rereading unrelated PRDs, reference research and unchanged files; do not skip required checks.

## Dashboard V4 planning (scoped workstream)

For explicitly authorized Dashboard V4 work, read docs/omnilearn/DASHBOARD-MEMORY.md and STATE-DASHBOARD.md first. Use DASHBOARD-V4-CLEANROOM-RESEARCH.md and DASHBOARD-V4-PREMIUM-UX-MOTION.md as proposed planning inputs; their stage/visual requirements must be confirmed by the owner. Reuse unchanged context and inspect only relevant current source and evidence. Distinguish public landing, authenticated Home, and Dashboard. The clean-room reference is not a replacement backend. Preserve existing Account 01–04 and Landing V4 contracts. No implementation until DV4-00 is authorized; no landing changes during LP-04 hold. No automatic merge or deployment. Record observed evidence and decisions in the Dashboard checkpoint. Follow existing skill routing and use Git-backed memory when no project-scoped service is available.
