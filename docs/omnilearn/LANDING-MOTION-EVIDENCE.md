# Motion review · LP-01

12 Dec 2026 · e648ea4 · Chromium 156.0.8078.79 via Playwright on Linux. SELF-REVIEW / INDEPENDENT PENDING.

## Original master

Inspected public/assets/omnilearn-film.mp4. H.264/AAC, 1920×1080, 30 fps, 750 frames, 25 s, 4,423,298 bytes. See film.png at one-second intervals. Found editable capture, score and render scripts under /workspace/step-01.5/source. No master changes.

| Seconds (approximate) | Observed beat | Review |
|---|---|---|
| 0–3 | Landscape, plane, title | Recognizable identity. Delays the first product action. |
| 3–7.5 | Home and Fotosintesis.pdf | One clear starting action. Filename small on phones. |
| 7.5–12 | Reaksi terang and yellow highlight | Strongest link to A. Poster taken here. |
| 12–17.5 | Recall card and answer | Natural payoff to the lesson. |
| 17.5–22 | Dashboard | Contextual example. Fine labels require a larger view. |
| 22–25 | Return to scenery and brand | Shared backdrop softens the cut. Lettering jumps on restart. |

Use the intact master for comparison. If authorized later, try a 10 s excerpt from PDF selection through the flashcard, closing on the highlight to match the opening filename. Alternatively start on the chapter and return from the answer to the same highlighted clause. The first shows workflow, the second minimizes the loop discontinuity. Neither cut has been made.

## Interaction evidence

At http://127.0.0.1:4010/prototypes/lp01/ with initial #A, #B or #C. Use separate loads. Files A/B/C + 1440 or 390, heights 900 and 844. Default light A, dark B/C. Silent browser recordings transcoded to H.264. Corresponding PNGs show initial, -inspect, -film, -alternate and -full states.

- M01–02, M07. Six recordings include entry, inspection, film navigation and theme reversal. Mobile menu Escape returns focus. B mobile initially failed a real click because copy intercepted the marker. Raised the control, cleared the title behind the open question and recorded again.
- M03. Inline muted playback visibly advances. Pause, resume and caption controls exercised. play.log covers all three embedded HTML exports served on localhost port 4011. Verified a seek across the loop, offscreen pause, return and explicit pause held after reentry. On A also checked reduced motion and simulated play rejection with manual recovery, plus aborted MP4 request with fallback (reduce.png, error.png). No hidden-tab or physical device claim.
- M04–05. A exposes a highlighted excerpt, B zooms into the leaf, C changes the expanded index band. C gives the most direct feedback. The extended source transformation belongs to the selected page and remains untested.
- M06–08. A-story.mp4 samples the shared lower storyboard through practice, FAQ and footer. Answer text changes immediately. Final animation and complete keyboard coverage pending selection.

matrix.log covers 36 combinations of width, direction and theme. No horizontal document overflow or right-edge overshoot of sampled headings, links or buttons. Motion review used decoded recording frames. No field performance or frame-rate guarantee. Embedded HTML duplicates media for offline viewing and download, so its transfer size is unsuitable for production benchmarking.
