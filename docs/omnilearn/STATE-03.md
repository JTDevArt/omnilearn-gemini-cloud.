# Account 03 | Reliability & QA
- Branch: `fix/omnilearn-reliability`
- Last verified product commit: not established; inspect actual branch/base before work.
- Status: not started in this plan.
- Known handoff: Account 01 reported two legacy scripts failing due to obsolete disclosure selectors and async timer assumptions. Independent corrected interaction flows reportedly passed; scripts unchanged. 210 automated tests, 98 layout checks and 9 focused Playwright tests were reported passing at 24fa998, not guaranteed on later commits.
- Next: 03.1 reproduce legacy failures against the intended integration baseline; distinguish stale tests from regressions. Update test code only when verified behavior warrants it. Do not weaken assertions. Coordinate fixes with the owning account. Dot monitoring is optional, not configured or confirmed.
- Tests/evidence/blockers: record actual results here after execution.
