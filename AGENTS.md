# OmniLearn agent working contract

Merge this short contract into any existing AGENTS.md; never replace unrelated instructions. For an OmniLearn task, identify the account (01–04) and explicitly authorized stage. Read `docs/omnilearn/PRD.md` once per fresh context and the relevant `STATE-XX.md` at resume. In an ongoing context, reuse the already-read PRD if unchanged. Resolve conflicting or stale state using the actual Git revision; do not assume chat memory or a cache hit.

## Resume protocol

1. Check branch, HEAD, `git status --short`, and the state file's last product commit. If needed fetch the authorized remote branch; inspect only relevant commit/diff paths and caller references. Never reset dirty work. If state is older than HEAD, reconcile changes before coding. Read another account's checkpoint from its remote branch only if a dependency requires it.
2. Use the state file's `Next` and the corresponding PRD stage. Execute exactly one authorized stage. No repeated full repo audit, re-reading unchanged files, broad skill loading, or lengthy planning. Read changed files and relevant call sites before editing; re-read after changes when correctness requires. Keep logs and tool output targeted, while retaining failure diagnostics. No quota circumvention.
3. Keep stable instructions stable and append small task requests in the same session when practical. Native prompt caching is runtime-dependent; do not claim guaranteed cache hits. If a supported project-scoped memory service exists, retrieve relevant decisions and save non-obvious new decisions; Git remains the durable fallback. Never store secrets or raw personal data.
4. Verify affected behavior using the PRD acceptance criteria. Update only your STATE file with changed paths, product commit, test commands/results, blockers, evidence and next stage. Keep it concise (roughly 60 lines). Mark evidence as reported versus observed. Commit and push your own branch normally; if push is blocked, create a verified portable backup and report its path. Never merge/deploy without permission. Record the implementation commit, not the self-referential state-only commit. Do not mark blocked work done.
5. Report in <=100 words: DONE / TESTED / BLOCKERS / COMMIT / NEXT. Stop. A stage-specific request overrides the next-stage suggestion but never safety or scope rules.

## Cross-account state

Canonical PRD lives on the owner-approved shared docs ref. Initial proposal: the Account 01 design branch until an approved integration ref exists. Each account keeps its own `STATE-XX.md` on its assigned branch. Fetch/read other checkpoints without cherry-picking unrelated code. Do not edit another account's state or shared PRD without coordination. Report conflicting file ownership to the owner before integrating.
