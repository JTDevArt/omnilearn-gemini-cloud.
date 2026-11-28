# OmniLearn recovery task ledger

| ID | PRIORITY | OWNER | DEPENDENCY | STATUS | PROOF |
| --- | --- | --- | --- | --- | --- |
| REC-01 | P0 | Engineering | GitHub main | VERIFIED | Checkout and remote resolve to `1411bfca`; rollback ref created |
| REC-02 | P0 | Engineering | Chat API | VERIFIED | `provider-http.test.mjs` checks HTTP 413 and zero provider calls for oversized prompt |
| REC-03 | P0 | Engineering | Source validator | VERIFIED | Prose-only source accepts an empty formula and rejects a derived equation in `source-intelligence.test.mjs` |
| REC-04 | P0 | Release | Candidate Gemini credentials | BLOCKED | Deployed V18: general HTTP 200; grounded analysis HTTP 422, request `req-cfde4f62096b` |
| REC-05 | P0 | QA | Browser fixtures | VERIFIED | `verify-chat-material.cjs`, `verify-workspace-browser.mjs`, `verify-storage-browser.mjs`, `verify-ai-browser.mjs` |
| REC-06 | P0 | QA | Chromium | VERIFIED | `verify-study-workspace.cjs` and `verify-startup-browser.mjs` exercise responsive outline and retry/reload |
| REC-07 | P1 | Design | Repository reference map | VERIFIED | Landing, Home and Dashboard rendered at 1440, 768, 390, 360 px in both themes; 24 local Chrome scans |
| REC-08 | P1 | Owner | Pelajarin recordings | BLOCKED | Both recordings missing; repository map reviewed |
| REC-09 | P0 | Owner | Firebase project and approved legal policy | BLOCKED | HTTP session fixture passed; Google Sign-In, consent and account deletion need implementation and live verification |
| REC-10 | P0 | Release | Acceptance and AI Studio access | BLOCKED | Production still reports `omnilearn-v18-candidate-1` |
| REC-11 | P0 | Engineering | Home composer | VERIFIED | `verify-home-visual.cjs` holds the first response and checks one POST with Send still disabled |

## Historical V19 ledger

Baseline `e11fdca`. Baseline evidence applies to V18. Current gate results and blockers are in [STATE.md](STATE.md). Earlier task evidence remains in Git history.

## Reference

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 01 | A | Check VIDEO-1 availability | Blocked |
| 02 | A | Check VIDEO-2 availability | Blocked |
| 03 | A | Locate owner defect screenshots | Blocked |
| 04 | A | Verify VIDEO-1 duration | Open |
| 05 | A | Verify VIDEO-2 duration | Open |
| 06 | A | Record Landing actions | Open |
| 07 | A | Record app onboarding actions | Open |
| 08 | A | Record study timestamps | Open |
| 09 | A | Check Classic evidence separately | Verified |
| 10 | A | Save honest reference map | Verified |

## Product design

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 11 | A | Write permanent PRD | Verified |
| 12 | A | Separate Landing, Home and Dashboard | Baseline |
| 13 | A | Document original branding constraint | Verified |
| 14 | A | Define verified source workflow | Verified |
| 15 | A | Specify truthful loading | Verified |
| 16 | A | Specify privacy setup | Verified |
| 17 | A | Define mobile acceptance | Verified |
| 18 | A | Translate video to component specs | Blocked |
| 19 | A | Verify responsive implications of video | Blocked |
| 20 | A | Resolve owner policy and age rules | Blocked |

## Tutor and provider

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 21 | B | Trace tutor dispatch | Verified |
| 22 | B | Reject missing explicit document | Verified |
| 23 | B | Isolate general responses | Verified |
| 24 | B | Validate real source markers | Verified |
| 25 | B | Keep fallback bounded | Verified |
| 26 | B | Test malformed JSON | Verified |
| 27 | B | Test provider denial | Verified |
| 28 | B | Resolve hosted HTTP 403 | Blocked |
| 29 | B | Benchmark live provider | Blocked |
| 30 | B | Review alternatives before activation | Blocked |

## Study tools

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 31 | B | Trace lesson generation | Verified |
| 32 | B | Check summary empty output | Verified |
| 33 | B | Check flashcard schema | Verified |
| 34 | B | Check mindmap schema | Verified |
| 35 | B | Check quiz grading | Baseline |
| 36 | B | Check podcast audio | Baseline |
| 37 | B | Check chapter IDs | Baseline |
| 38 | B | Check material save | Baseline |
| 39 | B | Check source revision binding | Baseline |
| 40 | B | Check safe cancellation | Verified |

## Documents and data

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 41 | B | Preserve original upload bytes | Verified |
| 42 | B | Retain source filename | Baseline |
| 43 | B | Verify native extraction | Baseline |
| 44 | B | Verify scan OCR locally | Baseline |
| 45 | B | Verify partial OCR reporting | Baseline |
| 46 | B | Verify live OCR | Blocked |
| 47 | B | Check IndexedDB namespaces | Verified |
| 48 | B | Check archive rollback | Verified |
| 49 | B | Check library erase after reload | Verified |
| 50 | B | Check guest backup before sign-in | Verified |

## Authentication and privacy

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 51 | Lead | Verify token before cookie issuance | Verified |
| 52 | Lead | Check Firebase renewal fixture | Verified |
| 53 | Lead | Verify existing logout scope | Open |
| 54 | Lead | Enable verified Google sign-in | Blocked |
| 55 | Lead | Verify Google session restoration live | Blocked |
| 56 | Lead | Expose Privasi & data route | Verified |
| 57 | Lead | Connect real device export and erase | Verified |
| 58 | Lead | Implement versioned consent | Blocked |
| 59 | Lead | Implement age and guardian flow | Blocked |
| 60 | Lead | Implement verified account deletion | Blocked |

## Progress and recovery

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 61 | C | Mount real startup view | Verified |
| 62 | C | Signal actual initialization completion | Verified |
| 63 | C | Bound startup wait | Verified |
| 64 | C | Add startup recovery | Verified |
| 65 | C | Use task language for tutor | Verified |
| 66 | C | Use task language for study tools | Verified |
| 67 | C | Retain technical diagnostics | Verified |
| 68 | C | Preserve upload cancellation | Verified |
| 69 | C | Verify bounded abort before POST | Verified |
| 70 | C | Verify reduced motion | Verified |

## Production screen follow-up

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 71 | C | Verify existing Landing CTA | Baseline |
| 72 | C | Link factual privacy disclosures | Verified |
| 73 | C | Add approved Policies and Terms | Blocked |
| 74 | C | Recheck video-grounded Landing | Blocked |
| 75 | C | Recheck video-grounded Home | Blocked |
| 76 | C | Recheck Classic Dashboard | Blocked |
| 77 | C | Recheck notes and lesson routes | Blocked |
| 78 | C | Recheck practice layouts | Blocked |
| 79 | C | Recheck product screenshot fidelity | Blocked |
| 80 | C | Verify brand/assets remain OmniLearn | Verified |

## QA

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 81 | C | Run startup and cancellation browser exercises | Verified |
| 82 | C | Check privacy at 1440px | Verified |
| 83 | C | Check privacy at 768px | Verified |
| 84 | C | Check privacy at 390px | Verified |
| 85 | C | Check privacy at 360px | Verified |
| 86 | C | Check keyboard access | Verified |
| 87 | C | Check theme and reduced motion | Verified |
| 88 | C | Run storage browser regression | Verified |
| 89 | C | Compare to video timecodes | Blocked |
| 90 | C | Review factual legal claims | Blocked |

## Delivery

| ID | Owner | Task | State |
| --- | --- | --- | --- |
| 91 | Lead | Verify main base | Verified |
| 92 | Lead | Open V19 branch | Verified |
| 93 | Lead | Update code map | Verified |
| 94 | Lead | Update state | Verified |
| 95 | Lead | Run lint | Verified |
| 96 | Lead | Run tests | Verified |
| 97 | Lead | Run build | Verified |
| 98 | Lead | Push V19 review branch | Verified |
| 99 | Lead | Open PR and verify CI | Blocked |
| 100 | Lead | Verify live V19 with approval | Blocked |
