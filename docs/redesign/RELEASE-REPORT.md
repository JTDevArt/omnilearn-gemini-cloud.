# OmniLearn Home and Dashboard release

## Release record

| Gate | Status | Evidence |
| --- | --- | --- |
| Repository and base | PASS | GitHub reported `d0016452d75f352af79276d7d3a4a0a5dcb2b63e` on `main` on 29 November 2026. The isolated branch starts at that SHA. |
| Preview project protection | PASS | Vercel project `omnilearn-gemini-cloud-i7i9` uses Vercel Authentication with `all_except_custom_domains`. The production domain is unbound to any preview branch. Direct anonymous and authorized probes remain separate gates below. |
| Local build and browser QA | PARTIAL | Build, lint, 24 Chromium layout checks, and the tracked browser integration passed. The test exercised real local TXT upload and storage with declared fixtures for Gemini and YouTube playback. Full serial Node runs recorded 207 and 191 passes of 208. HTTP fixture startups timed out. An individually retried fixture passed. |
| Private preview access and runtime | PASS | Vercel build is Ready. Anonymous Home request returned HTTP 302 to Vercel Authentication. Authorized Home, Dashboard, core assets, and health returned HTTP 200. Health identified build `omnilearn-home-dashboard-redesign`. Deployed product commit `40a216d8686a5554e38e2470730b9d9ebdd3ace6`. |
| Gemini answer from a source | PARTIAL | The fix removed the synchronous analysis prerequisite for tutor chat. Hydrogen returned one correct source answer and one unavailable response. A protected Flash-Lite preview passed two live Chromium runs, including one successful fallback. The same model pair is scoped to the PR branch preview. Verify the branch deployment before promotion. |
| Google Sign-In | BLOCKED | The Vercel implementation passed local OAuth regression tests. Preview has Firebase configured and still returns HTTP 404 from `POST /api/account/google/start` while the three OAuth values are missing. Configure the branch and verify a real Google round trip. |
| GitHub review and CI | PARTIAL | [Draft PR #12](https://github.com/JTDevArt/omnilearn-gemini-cloud./pull/12) is open. GitHub `verify` and Vercel preview builds passed on `976185f`. Review and live integration gates remain open. |
| Production | NOT TESTED | Record Vercel deployment ID, build logs, expected source revision, and route and integration smoke results. |

## Production baseline

The production domain `omnilearntech.vercel.app` returned HTTP 200 from `/api/health` with UI build `omnilearn-recovery-candidate-3`. The domain's production deployment during the probes was `dpl_J4Wn8wNXgZHhrXra5biLyL5YbFnB`. The health response reports the provider and configured model. A completed AI request supplies separate evidence of provider availability.

The private preview requires a Vercel identity with project access. [Open preview](https://omnilearn-gemini-cloud-i7i9-bqkrh226z-trail-leaves-some-blaze.vercel.app/dashboard?view=home) · [Build details](https://vercel.com/trail-leaves-some-blaze/omnilearn-gemini-cloud-i7i9/7aXimgRjR48H6BcvvgVDJrtjFoqi)

## Rollback

Record the current ready production deployment before promotion. If a release regression affects access or core study flows, restore that deployment with Vercel Instant Rollback, or revert the redesign merge through a GitHub pull request and let the linked project deploy the revert. Verify the domain, health endpoint, Dashboard and provider routes afterward. Keep learner storage in place. The focus timer remains in the existing local profile and completed sessions use the existing activity history.

## Vercel Google Sign-In configuration

On the Vercel project `omnilearn-gemini-cloud-i7i9`, use the Preview scope for branch `feat/omnilearn-home-dashboard-redesign`. Add the following entries in Environment Variables and redeploy the branch.

| Name | Preview value |
| --- | --- |
| `GOOGLE_OAUTH_ORIGIN` | `https://omnilearn-gemini-cloud-i7i9-git-8aac02-trail-leaves-some-blaze.vercel.app` |
| `GOOGLE_OAUTH_CLIENT_ID` | Client ID of the Google Auth Platform web application used with the Firebase project |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Client secret of the same web application, stored directly in Vercel |

In Google Auth Platform, register the preview origin plus `/api/account/google/callback` as an authorized redirect URI. Enable the Google provider in Firebase Authentication and add the preview hostname under Authorized domains. If the Google consent screen is in Testing, add the Google account used for the browser test as a test user. Use the branch URL for the entire test so Vercel protection and the OAuth cookie use the same host.

Verify that `/api/account/status` responds with `googleSignIn: true`. Open the account page, choose Google, complete consent, verify the signed-in Firebase identity through `/api/account/me`, then sign out. A redirect to Google alone does not pass the gate.

After approvals, configure the same three entries separately for the Production scope. Set the Production origin to `https://omnilearntech.vercel.app` and register its corresponding callback and Firebase domain. Cloud Run staging continues to require its existing revision.

## Tutor latency and model configuration

Tutor chat sends the relevant source excerpt in one generation request. It reuses a cached source blueprint when available. Dedicated source analysis and study-generation routes still generate the blueprint as before.

On commit `2ff7c75`, the protected Hydrogen preview returned the known answer and page citation via HTTP in 3.65 seconds. A separate browser request returned `GEMINI_UNAVAILABLE` at `chat-generate`. The isolated Flash-Lite preview answered the browser's document question twice with the expected code and a page citation. It used `gemini-3.1-flash-lite` in 2.26 seconds and `gemini-3.5-flash-lite` in 3.59 seconds. Both browser runs recorded zero calls to `/api/source/analyze` during chat.

The PR branch's Preview scope sets `GEMINI_MODEL=gemini-3.5-flash-lite` and `GEMINI_FALLBACK_MODEL=gemini-3.1-flash-lite`. Apply this pair to the Production scope only after the live gates pass and verify the merged deployment with a fresh source question.
