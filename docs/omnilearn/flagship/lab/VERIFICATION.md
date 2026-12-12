# Isolated browser lab — verification, 2026-12-12

**PASS (scope: local exploratory HTML only).** Browser: system Chromium 144.0.7559.96, Python Playwright, set_content of our own local HTML. Verified HTML Git blob: ffaa5c8ffe8db4969d9ce006e16664484fb07668 (matches local git hash-object).

- 108 programmatic layout/visibility cases: 320, 390, 768, 1024, 1440, 1920 CSS px; 3 hero directions; 2 themes; 3 surfaces. 18 cases each width, zero horizontal overflow and selected view visible.
- 5 focused interaction groups: actual WAAPI slide animation and reversal, live reduced-motion cancellation; finite three-scene next/previous; Home CTA focus, synthetic attachment, composer and lesson draft; synthetic review count and 14-day chart; timer start/tick/pause/reset.
- 10 screenshots (desktop 1440 and mobile 390: A/B/C landing and shared Home/Dashboard). Original screenshot contact sheet is distributed separately with the local lab ZIP; MOODBOARD.svg is original schematic, not a screenshot.
- Zero page errors and external HTTP(S) requests during passing run.
- Initial comprehensive locator-matrix run reached timeout (120 seconds); not counted as a pass. Targeted check uses DOM-driven combinations for width/visibility plus Playwright locators for interactions. No physical device, competitor playback, actual production data, local persistence, real upload/provider call, Firefox/WebKit, or field performance proof.
- Browser external navigation to Prompt Motion and Jitter: blocked by administrator. Public source/case-study research remained available via web evidence. No policy bypass.
- Local exact test script SHA (Git blob): d6e318c52091ae68a755e60cbf2a3006c7850d8c; local exact JSON report SHA 68950683cd07f417a267f5c8c932cf558ddeeebd. Both distributed in local ZIP alongside actual captures; compact reproduce.py below repeats core checks, not the identical full screenshot script.

Open index.html in a local browser. The direction switch changes landing composition; app uses shared layout and token variants. Film is explicitly a placeholder slot for approved product film. All study values, prompts, attachments and responses are synthetic; user text does not trigger AI. No application files were edited. No deploy initiated.
