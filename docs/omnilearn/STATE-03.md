# Account 03 | Local QA · 2026-12-12

No published reliability branch found on inspection. This branch starts at d8ae8cb and includes no presumed unpublished changes. QA revision 79ea8b20bccd4fd1407bc33050db8cf1a151dd93.

- Reproduced obsolete disclosure and field selectors, a timer race, and shorthand color parsing. Updated verify-dashboard-browser.mjs, verify-home-browser.mjs and verify-design-browser.mjs. All passed, including 12 dashboard combinations.
- verify-navigation-browser.mjs checks desktop compact navigation remains interactive and mobile drawer focus is isolated. verify-ai-browser.mjs now exercises chat quota at the chat endpoint. verify-profile-admission.cjs runs a private keyless local server.
- verify-study-workspace.cjs checks legacy cards only under explicit document scope. verify-workspace-browser.mjs covers partial text approval, five quiz types, scoped reviews and drafts, nonempty WAV playback fixture and source revision. Both passed.
- Chromium 156 passed local scripts for startup, storage, uploads, exams, archive, interaction, HTML safety, responsive layouts and themes. Representative screenshot review covered Home, Dashboard, reader, flashcards and Profile. No design styles changed.
- 03.3 release blocked pending authenticated staging, live providers, broader browser coverage and security sign-off. Firefox and WebKit unavailable here. See HANDOFF-03-RELEASE.md on integration for the tested tree.
