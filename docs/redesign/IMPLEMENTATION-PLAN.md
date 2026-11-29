# OmniLearn Home and Dashboard implementation plan

The redesign gives learners two entry points in the existing workspace. Home starts a question or a study session from a source. Dashboard finds saved work and shows study progress and the focus timer. Both views use the current Express routes, browser scripts, and persistence APIs. Merge base is `d001645` on `feat/omnilearn-home-dashboard-redesign`.

Use the [redesign PRD](PRD.md), [design system](DESIGN-SYSTEM.md), [feature matrix](FEATURE-MATRIX.md), [motion spec](MOTION-SPEC.md), and [render checklist](IMPLEMENTATION-REFERENCES.md). Shell and Home cover CAP02–CAP06, CAP09, CAP12–CAP14 and the entry points for CAP10–CAP11.

## Entry points and ownership

| Area | Where it runs | Owner |
| --- | --- | --- |
| App entry | `server.js` serves `public/landing.html` at `/` and nonce-bearing `public/index.html` at `/dashboard`. The latter loads the workspace assets. `npm run build` validates current source. | Parent owns Vercel. Engineering owns shell asset loading and coordinates insertion of Dashboard assets. |
| Shared shell | `public/product.js` builds the sidebar, header, drawer, and material navigation. `navigate(view, push)` handles deep links, URL history, active links, and view dispatch. Load `public/redesign-shell.css` from `public/index.html` for the shell and shared `--desk-*` tokens. | Engineering. Parent owns the one-line `updateDashboard(mutator)` change to expose activity to the existing mutator. |
| Home | `public/dashboard-shell.js` renders the Home branch from `OmniProduct`. `public/home.css` contains existing Home and cross-view rules. | Engineering owns the Home branch and Home-scoped styling. Keep cross-view helpers and existing selectors used by Dashboard available. |
| Dashboard | `public/dashboard-shell.js` has a separate `view === 'dashboard'` branch. Dashboard uses `public/dashboard-metrics.js`, `public/learning-activity.js` and `public/focus-timer.js`. | Parent owns the Dashboard branch, Dashboard-only hooks and assets, including `public/dashboard.css`, and timestamp timer behavior. |
| Integrations | `public/app.js` sends chat and manages request state. `public/product.js` connects source intake, transcript, and tools. `public/account-workspace.js`, `lib/account-routes.js`, and `public/local-library.js` handle account and persistence. | Reuse these contracts. Coordinate any shared behavior change before editing. |

Use named anchors such as `if (view === "home")` and `if (view === "dashboard")` when editing the same file. Shared helper scopes include `library`, `openMaterialDialog`, and `continuation`. The render identity check protects against a superseded async view rendering into the active panel. Preserve it across navigation and rerender paths.

## Shared shell

- [x] Confirm the visual and interaction requirements against the handoff. Use left-aligned headings, neutral surfaces, visible active navigation, and a keyboard skip link.
- [x] Add browser assertions for the skip link and collapse icon, then update the sidebar and header markup and scope shared CSS to the intended shell.
- [ ] Keep `/dashboard?view=home` and `/dashboard?view=dashboard` directly reachable. Verify the existing default view, aliases, back and forward, active link, desktop collapse, and the mobile modal drawer. Exercise focus trapping, Escape, focus restoration, and hidden content keyboard access.
- [ ] Verify local theme selection and both displayed themes. Exercise account and privacy links, the source search, and source-specific navigation through their existing routes.

## Home

- [x] Use an editorial two-column study desk from 1200 CSS px, with the composer first and saved resume context second. Stack the work and context in that order on narrower screens. Keep one composer and move the shared chat transcript, request feedback, and retry controls through `OmniProduct.mountDashboardChat(host)`. These nodes carry the in-flight and retry state across view transitions.
- [ ] Route submits through `OmniProduct.submitDashboardChat(message)`. Clear a submitted draft after `{ ok: true }` through `clearSubmittedDraft` and only when it still matches. Verify failed and canceled submissions, double submit, and a newer draft entered after navigating away during a delayed response. Preserve the existing owner-change cleanup for the draft and chat session.
- [ ] Reuse `getChatScope()`, `setChatScope(scope)`, `getCurrentSource()`, and `selectSource(id)`. Exercise general and source-grounded chat history independently, disabled source scope without an eligible source, selecting a real source, and active source tool destinations.
- [ ] Keep `data-upload`, `data-record-audio` and `data-transcript` wired to the existing file input, microphone control, and transcript route. Bind composer file drops to `OmniUploads.enqueue(files)` so the picker and drop use the same validation and queue. Pasted text saves through `addSource()` and `persistAsync()`. YouTube import uses `/api/youtube/transcript` when configured, and the existing manual text and subtitle parser paths when needed.
- [ ] Populate resume and saved-material context from existing sources. Exercise empty and populated libraries, open/resume routing, pin and rename operations exposed by the design, and an input error and retry. Keep filters and actions served by the existing shared helpers. Verify existing explicit save-to-material and its persisted link to the canonical saved item.

## Dashboard integration

- [ ] Coordinate the stylesheet load order and smoke-test Home and Dashboard in the same session after both edits land.
- [ ] Verify the Dashboard data, library filters and layout, due-review navigation, and existing user data after reload. Use actual saved objects or labeled test fixtures for these checks.
- [ ] Verify the parent timer through start, pause, resume, reset, focus/break selection, leaving and returning to Dashboard, and expiry while backgrounded or reloaded. Report persistence and recorded activity separately when checking completion.

## Verification

- [ ] Run `npm run build`, `npm test`, and `git diff --check` from the feature worktree. Use the existing `tests/home-draft.test.mjs`, `tests/dashboard-metrics.test.mjs`, and `tests/focus-timer.test.mjs` as focused checks.
- [ ] Run the relevant Home, navigation, Dashboard, startup, storage and upload browser checks against the Express app. Where a remote service is intercepted or unavailable, report the fixture or configuration status with the result.
- [ ] Check Home and Dashboard in light and dark at 1440, 768, 390, 360 and 320 CSS px. Include 200% zoom and reduced motion. Confirm no horizontal overflow, visible keyboard focus, and readable pending, error, and empty states.
- [ ] Send the diff and verification results to the parent for the private preview gate. The parent controls Vercel and preview access.
