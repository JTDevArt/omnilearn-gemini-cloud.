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

## LP-02 · Cinematic Knowledge Atlas · 12 Dec 2026

Owner selected A + B with C limited to interaction feedback. Prototype f5a8459 at http://127.0.0.1:4010/prototypes/lp02/. SELF-REVIEW / INDEPENDENT PENDING. The web edit and 1080p proof are candidates for visual approval.

### PM-A and PM-B

| Time | Frame, actual source and camera | Learning purpose |
|---|---|---|
| 0–3 | “Apa peran klorofil?” with orbit and Biologi / Fotosintesis label | Ask the same question the card will answer. |
| 3–7 | 01 Pilih materi · slight push into Fotosintesis.pdf in pdf.png | Establish the source. |
| 7–12 | 02 Baca per bab · lesson.png · Bab 2 dari 4, Reaksi terang, then “Klorofil pada membran tilakoid menyerap cahaya.” | Isolate one sentence with a jade highlight. |
| 12–17 | 03 Tanya tutor · chat.png · “Apa peran klorofil?” and “Klorofil menyerap cahaya. Energi cahaya ini menggerakkan elektron pada reaksi terang.” | Read a seeded example at a fixed pace. |
| 17–21.3 | 04 Uji ingatan · front.png → back.png · same question, “Menyerap energi cahaya.” | Answer as a separate example. Extra 0.3 s keeps the answer readable. |
| 21.3–25 | Original study mark and “omnilearn / Dari catatan ke latihan.” | A periodic orbit behind the wipe returns to the opening. |

The original's wide UI and scenic cuts compete with the lesson on a phone. The new film sacrifices the dashboard overview to keep the question, file, chapter, explanation and recall legible. The Tutor paragraph remains the densest phone shot. The page supplies a readable scene summary, captions, complete transcript and full view. The full loop now returns to the same opening, so a separate short cut would drop context without solving a visible seam.

Before encoding, reviewed shots.png and strips.png and adjusted the title crop, edges and chapter framing. Comparison.mp4 puts the original at left and the review cut at right. bound.png compares decoded web frames 0–2 above 747–749. Loops.mp4 records two continuous muted cycles in Chromium at 1440×1000. The browser counted 9 dropped frames out of 1,536 during screen recording. The original and its audio remain unchanged. Both new H.264 30 fps silent encodes decoded fully, 750 frames each. 1920×1080 proof 8,714,195 bytes, 1280×720 web 2,256,614 bytes, WebP poster 94,778 bytes. Source and commands in prototypes/lp02/README.md.

### PM-C · browser proof

- M01–02. Headline, fern and annotation enter in 830 ms. Klorofil reveals the macro crop and lesson. Scroll changes the header surface. Escape closes the phone menu and restores focus.
- M03. Film moves up 20px and widens from a 6% inset on both sides in 700 ms. Tested play, pause, captions, offscreen pause and eligible return, manual hold, deliberate reduced-motion play, simulated Save-Data, rejected autoplay and failed media. A synthetic document.hidden change paused and resumed playback. Headless tab switching did not deliver a native hidden state.
- M04–05. The marked phrase moves from the previous location to the new passage over 650 ms. Select any step or reverse directly. Four genuine app views reveal in 510 ms with a full capture dialog. Rapid changes and keyboard controls tested.
- M06–08. 320 ms card turn, 260 ms quiz feedback, 220 ms FAQ and menu entrance, 820 ms one-time closing orbit. The final motif echoes the film. Corrected missing arrow glyphs, hero background seams and footer overlap. Lengthened perspective to contain the card during a 768px flip. Sampled 22 animation frames per width across six widths. No overflow. Zero animations remained after enabling reduced motion.
- Tour-1440.mp4 and Tour-390.mp4 show the page from top through footer and back. 1440×900 desktop and 390×844 mobile light/dark PNGs are static reduced-motion views. Browser width checks also covered 320, 360, 768, 821, 1024 and 1920px. Tested in Chromium 156 on local Linux without network throttling. Initial resources totaled 856,824 bytes before video at 1440×900. The 9.23 MB self-contained export includes media twice to support downloads. No field performance or full accessibility claim.
- Existing reference credits and access limits apply. Real captures use synthetic lesson data. No external reference assets or new dependencies. Native hidden-tab behavior, battery cost, Firefox, WebKit, physical phones, independent review and production behavior remain unverified.
