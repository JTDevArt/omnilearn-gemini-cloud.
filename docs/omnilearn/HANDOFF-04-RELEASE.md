# Account 04 security handoff · 2026-12-12

**Hold release.** Tested integration ea561e5ee82bbaad8e043cd8dd62e40139172b1d, security revision d8ae8cbdc96241f3842b5d865a5a606be388a29c. Local Node 24.22.3 and Chromium 156. Scope covers learner records, files, sessions, untrusted rendering, API budgets and provider credentials.

| Control | Evidence | Remaining checks |
| --- | --- | --- |
| Identity and storage | npm test covers mocked provider verification, HttpOnly sessions, guest denial, account ownership and OAuth callbacks. verify-storage-browser.mjs checks IndexedDB boundaries. | Verify enrollment, refresh, logout, user A/B isolation and deployed Firestore rules on staging. |
| Rendering and content | verify-html-safety.cjs passed six fixtures. npm test includes origin, archive, source and input validation. | Review deployed headers and outbound service restrictions in the actual hosting environment. |
| Uploads and abuse | npm test covers malformed inputs, file budgets, cancellation and proxy handling. verify-profile-admission.cjs reproduced local admission on request 81 with Retry-After 900. Sync is capped at 60 per minute per process and client. | Confirm platform body limits, gateway enforcement and trusted forwarding. Process memory cannot enforce a distributed quota. |
| Dependencies and secrets | npm audit returned zero after DOMPurify and ws updates. Selected tracked-key pattern check returned no hits. | Hosting configuration, full history and logs remain unverified. |

Use server-side GEMINI_API_KEY, FIREBASE_PROJECT_ID and FIREBASE_WEB_API_KEY. TRUST_PROXY_HOPS should only be enabled for a verified single trusted hop that replaces forwarding headers. Vercel mode assumes that topology. Test on approved staging before production.

On suspected exposure, restrict the affected service, revoke and rotate credentials, invalidate sessions where needed and review redacted access records. Before release preserve a backup branch and rollback tag at the newly verified main tip. If rollback is needed, restore the previous approved build using normal review and a revert commit. Retain cloud and local records, verify exports and recheck access rules. No schema migration in this round.
