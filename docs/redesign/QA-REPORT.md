# OmniLearn redesign QA report

## Scope and evidence

Independent baseline and local redesign verification covered the public landing page, App Home, Dashboard, and representative saved-source and study flows. The commands and screenshots use the existing Express app. Tests use fresh browser profiles and an ephemeral loopback port. Gemini responses for the composer and generated lesson are explicit fixtures. Source storage, Dashboard activity, and timer state use the running product and real browser persistence.

The baseline is `d0016452d75f352af79276d7d3a4a0a5dcb2b63e`, verified against staging `HEAD`, `FETCH_HEAD`, and the remote `refs/heads/main`. Staging tracked files were clean. The existing untracked `visual-qa/` directory was outside this run. The host used Windows, Node `26.13.0`, and npm `11.20.0`.

Local runners and evidence are in the sibling `work/redesign-qa` directory. Each new runner result records the Git SHA and a hash of product changes at the start and end. During a mutable checkout run, a hash difference identifies interim evidence. Chromium runs identified Microsoft Edge `158.0.4370.45` in the result manifest.

## Independent baseline

| Check | Result | Evidence |
| --- | --- | --- |
| `npm run lint` | Passed | Syntax checks for 72 JavaScript modules and HTML inline scripts. |
| `npm run check` | Passed | Migration checks. |
| `npm run build` | Passed | Syntax and migration checks. |
| Type checking | Unavailable | The repository supplies JavaScript syntax checks and no configured standalone type-check command. |
| `npm test` | Failed | The standard run hit the design-preview and origin HTTP fixture startup limits. The serial retest reproduced the design-preview timeout at 15.7 seconds and passed origin in 12.6 seconds. The completed controlled suite ran 203 tests with 159 passing and 44 failing. Its failure log contains 41 fixture-startup errors, including in upload, provider, and readiness suites. See `artifacts/baseline/{targeted-startup-retest,test-concurrency-2}.log`. |
| Browser smoke | Chromium passed 6 of 6 | Landing, App Home, and Dashboard at 390 and 1440 px. All had HTTP 200, clear page and console logs, no request failures, no broken visible images, no document overflow, and zero reported axe violations on the sampled states. See `artifacts/baseline/visual-results.json`. |
| Functional browser coverage | Passed across original and corrected runs | Mobile keyboard and drawer, theme and system preference, composer draft and error recovery, timer, saved source and practice, library filters, and draft protection after navigating during a delayed response. The first composer assertion expected the fixture's raw error text. The product shows localized failure copy. The corrected run verified that copy and passed. See `artifacts/baseline/functional-results.json` and the `baseline-retest`, `baseline-extra`, and `baseline-composer-navigation` manifests. |
| Repository browser scripts | Home, navigation, startup, storage, and upload passed | The navigation script was run with its hardcoded `/usr/bin/chromium` path overridden in memory for Windows. The original Dashboard script timed out filling the hidden subject form. The independent runner exercised the mobile drawer and library filters on this checkout. |

Visual inspection at 390 and 1440 px confirmed usable landing and composer controls, a single-column mobile Dashboard, and desktop sidebar and work areas. Baseline screenshots use filenames `chromium-{landing,home,dashboard}-{390,1440}.png` under `artifacts/baseline/`. The light Dashboard puts the library before its progress cards at 390 px. The captured dark desktop Dashboard keeps statistics and timer next to the library.

## Dashboard implementation checkpoint

| Check | Result | Evidence |
| --- | --- | --- |
| Focused Node tests | Passed 11 of 11 on the updated feature checkout | `home-draft`, `dashboard-metrics`, `focus-timer`, `focus-session`, and `provider-config`, including configured Gemini 4 Hydrogen thinking level. |
| Light layout sweep | Passed all six viewport checks | 360, 390, 768, 1024, 1440, and 1920 px. The run covered HTTP status, horizontal document overflow, visible images, console/network, and axe at 390 and 1440 px. |
| Dashboard statistics and chart | Passed | Four new metric labels render. Period selection produces 7, 14, or 30 day buckets. The 30-day chart retains its own horizontal scroll area on mobile. |
| Persistent focus session | Passed | At 390 px, a one-minute session started by keyboard, continued with Dashboard closed, paused and resumed after reload, and added exactly one minute and one activity item after expiry. Another reload preserved the single event. Completing a break left the focus total unchanged. Playwright advanced the clock. |

The Dashboard screenshots and results are in `artifacts/candidate-dashboard/`. Light captures include `chromium-dashboard-360.png`, `chromium-dashboard-390.png`, `chromium-dashboard-1440.png`, `dashboard-chart-30d-360.png`, and `dashboard-focus-complete-390.png`. The early Dashboard runs shared the base SHA and product hashes changed while they ran. Their results are an implementation checkpoint. The corresponding dark run recorded six clear width checks and also spanned a product change.

The initial screenshots showed the library after progress and activity. At 390 px its heading started around y=1390. The early 30-day chart opened on the oldest days without a visible scroll hint. Layout comparisons against the baseline scored 24.2 at 390 px and 38.4 at 1440 px, consistent with moving the major sections. The diff images are `dashboard-layout-diff-390.png` and `dashboard-layout-diff-1440.png`.

The approved integrated order is metrics first, a desktop library alongside timer and XP, and the mobile library stacked before the timer. The integrated test also expects 14- and 30-day charts to open on the latest dates when scrollable, show the scroll hint, and respond to ArrowLeft for older dates. These checks are queued for the engineering handoff.

The expected integrated release identity is `omnilearn-home-dashboard-redesign`. The visual runner starts a fresh server and checks the marker in health, `/ui-build.json`, and each rendered HTML surface.

## Public baseline and release evidence

Read-only GETs on `omnilearnid.vercel.app` returned HTTP 200 for the landing page and health endpoint. Health reported `uiBuild` `omnilearn-recovery-candidate-3`, `version` `concise-ai-v4`, `productVersion` `forge-2.1`, `provider` `Gemini Cloud`, `model` `gemini-3.8-flash`, and `ready: true`. This establishes public reachability and secret configuration for that deployment. The local functional QA uses provider fixtures. [Landing](https://omnilearnid.vercel.app/) · [Health](https://omnilearnid.vercel.app/api/health)

The parent reported a baseline Vercel Google Sign-In POST returned HTTP 404. Current OAuth configuration intentionally rejects origins outside the supported `.run.app` deployment. Live Google Sign-In remains unverified.

The release domain is `omnilearntech.vercel.app`. The parent reported that its Vercel logs showed source analysis returning HTTP 500 for timeout or unavailability and that general chat was also unavailable. Those live service observations are separate from the local provider fixtures. The parent owns deployment and private preview smoke. The parent also reported Vercel protection on all five linked projects and no branch aliases.

The parent's isolated deck fixture hit a startup failure in the first serial attempt. Its retest passed 1 of 1 in 3.5 seconds.

## Reproduce

Run from `work`, with repository dependencies available in each target checkout. The runners use Playwright and axe from `work/qa-deps`. Set `PLAYWRIGHT_BROWSERS_PATH` to the installed browser cache. `QA_CHROMIUM_PATH` can select an installed Chromium-family executable.

```powershell
node redesign-qa/visual.cjs omnilearn-staging redesign-qa/artifacts/baseline 390,1440 chromium,firefox,webkit
$env:QA_EXPECTED_BUILD = 'omnilearn-home-dashboard-redesign'
node redesign-qa/visual.cjs omnilearn-redesign redesign-qa/artifacts/candidate-light 360,390,768,1024,1440,1920 chromium
$env:QA_COLOR_SCHEME = 'dark'
node redesign-qa/visual.cjs omnilearn-redesign redesign-qa/artifacts/candidate-dark 360,390,768,1024,1440,1920 chromium home,dashboard
node redesign-qa/functional.cjs omnilearn-redesign redesign-qa/artifacts/candidate-functional keyboard,theme,composer,composerNavigation,timer,sourceJourney,chartKeyboard,dashboardLayout
```

## Verification limits

Candidate `40a216d` passed the tracked Chromium check `node scripts/verify-home-browser.mjs` on a newly started Express process. It verified skip navigation, icon rail collapse and persistence, pending draft across views, removable file staging and real local TXT upload, source selection, paste and save, chapter resume, timer, video state and reflow. The tutor response and YouTube player transport in this runner are fixtures.

The final Chromium sweep recorded 24 clear layout checks across Home and Dashboard, six widths and both color schemes. Nine independent functional cases passed on the candidate. The composer runner initially raced Playwright's intercepted-route callback. Waiting for the callback directly resolved the race, and the isolated composer retest passed. The run covers simulated time and provider fixtures as documented above.

The first sweep used desktop Chromium with responsive viewports. Firefox and WebKit binaries were unavailable at that sweep, and installation is in progress. The screen reader, touch hardware, authenticated cloud sync, microphone permissions, and actual Gemini responses are outside the current evidence. Live HTTP checks took place against the public recovery build.
