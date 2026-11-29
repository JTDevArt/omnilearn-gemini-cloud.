# OmniLearn Home and Dashboard release

## Release record

| Gate | Status | Evidence |
| --- | --- | --- |
| Repository and base | PASS | GitHub reported `d0016452d75f352af79276d7d3a4a0a5dcb2b63e` on `main` on 29 November 2026. The isolated branch starts at that SHA. |
| Preview project protection | PASS | Vercel project `omnilearn-gemini-cloud-i7i9` uses Vercel Authentication with `all_except_custom_domains`. The production domain is unbound to any preview branch. Direct anonymous and authorized probes remain separate gates below. |
| Local build and browser QA | PARTIAL | Build, lint, and the tracked Chromium integration test passed for candidate `40a216d`. The tracked test exercised real local TXT upload and storage. It used declared fixtures for Gemini and YouTube playback. An earlier serial Node run passed 207 of 208. Its timed-out server fixture passed in isolation. |
| Private preview access and runtime | PASS | Vercel build is Ready. Anonymous Home request returned HTTP 302 to Vercel Authentication. Authorized health returned HTTP 200 and UI build `omnilearn-home-dashboard-redesign`. Deployed product commit `40a216d8686a5554e38e2470730b9d9ebdd3ace6`. |
| Gemini answer from a source | FAIL | Preview returned HTTP 500 `GEMINI_TIMEOUT` at `chat-generate` for a document with a known answer. Two earlier document-scoped production probes failed at `source-analysis` with `GEMINI_TIMEOUT` and `GEMINI_UNAVAILABLE`. The Hydrogen thinking mapping passed its regression test. |
| Google Sign-In | BLOCKED | Production returns HTTP 404 from `POST /api/account/google/start`. Vercel lists the Firebase project and Web API key. The server registers Google OAuth only with a configured `.run.app` staging origin and staging revision. A Vercel OAuth path and an authorized test identity are needed for a Vercel round trip. |
| GitHub review and CI | NOT TESTED | Record pull request URL, exact head, check runs, and approvals before merge. |
| Production | NOT TESTED | Record Vercel deployment ID, build logs, expected source revision, and route and integration smoke results. |

## Production baseline

The production domain `omnilearntech.vercel.app` returned HTTP 200 from `/api/health` with UI build `omnilearn-recovery-candidate-3`. The domain's production deployment during the probes was `dpl_J4Wn8wNXgZHhrXra5biLyL5YbFnB`. The health response reports the provider and configured model. A completed AI request supplies separate evidence of provider availability.

The private preview requires a Vercel identity with project access. [Open preview](https://omnilearn-gemini-cloud-i7i9-bqkrh226z-trail-leaves-some-blaze.vercel.app/dashboard?view=home) · [Build details](https://vercel.com/trail-leaves-some-blaze/omnilearn-gemini-cloud-i7i9/7aXimgRjR48H6BcvvgVDJrtjFoqi)

## Rollback

Record the current ready production deployment before promotion. If a release regression affects access or core study flows, restore that deployment with Vercel Instant Rollback, or revert the redesign merge through a GitHub pull request and let the linked project deploy the revert. Verify the domain, health endpoint, Dashboard and provider routes afterward. Keep learner storage in place. The focus timer remains in the existing local profile and completed sessions use the existing activity history.
