# OmniLearn implementation references

Use [REFERENCE-MAP.md](REFERENCE-MAP.md) for observations, [PRD.md](PRD.md) for product requirements, [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) for the original visual direction and [MOTION-SPEC.md](MOTION-SPEC.md) for timings. These references specify what the implementation must demonstrate. The build owner chooses the exact wiring.

## Public reference decisions

| Source | Documented pattern | Proposed OmniLearn use |
| --- | --- | --- |
| [Pelajarin New Look](https://support.pelajarin.ai/new-look) and [first note](https://support.pelajarin.ai/create-your-first-note) | New Home centers intake and chapter-based study. Classic and New coexist. | Distinguish starting and organizing tasks in our own shell. Keep intake actions adjacent to the task. |
| [Google Gemini Notebook source citations](https://support.google.com/gemininotebook/answer/16179559?hl=en) | Source selection and citations that open underlying evidence. | Put the selected source next to the task or answer. Give a page/timestamp only for a verified anchor. OmniLearn also has a separate general tutor mode. |
| [Khan Academy student experience](https://www.khanacademy.org/khan-for-educators/k4e-us-demo/xb78db74671c953a7%3Aget-to-know-khan-academy/xb78db74671c953a7%3Aexplore-the-student-experience/v/working-through-content) | The tutor provides contextual hints and guided questions. | Give an optional hint or brief clarification when the answer or learner intent needs it. Keep the student's own reasoning visible. |
| [Quizlet Learn](https://help.quizlet.com/hc/en-us/articles/360030986971-Studying-with-Learn) | Practice depends on the selected set and session goal. | Bind question and card state to the chosen material and current practice attempt. |
| [Duolingo Handbook, The Path](https://handbook.duolingo.com/) | A sequenced path makes progression explicit. | Represent chapter order and current position in an accessible list. Keep optional jumps available when supported. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [APG modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [APG tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) and [APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) | Contrast, reflow, keyboard, focus and control interaction. | Use actual widget patterns. Local panels may use tabs. Route destinations are links. Use disclosure for optional inline context and a modal for a true blocking picker. |

UI/UX Pro Max was located in a separate local skill archive. Its written design guidance was available. The brief applies its touch, focus, reflow and status rules alongside the requested design-system, Impeccable and Anti Slop references. No generated style catalog output is cited.

## Integration handoff

- Start from current OmniLearn route and state behavior. Existing first-party research is in [archive Home and Dashboard](../design/archive-home-dashboard.md), [AI Home milestone](../milestones/UI-02-ai-home.md), [Dashboard notes milestone](../milestones/UI-03-05-dashboard-notes.md) and [study workspace milestone](../milestones/STUDY-WORKSPACE.md).
- Coordinate shell, Home and Dashboard work with the [engineering implementation plan](IMPLEMENTATION-PLAN.md). It identifies the existing direct URLs, shared chat lifecycle, source input routes and Dashboard ownership.
- First-party files identified in the feature checkout include [public Landing](../../public/landing.html), [Home and Dashboard shell](../../public/dashboard-shell.js), [Home styles](../../public/home.css), [upload queue](../../public/upload-queue.js), [tutor-to-material](../../public/chat-material.js), [local library](../../public/local-library.js), [lesson editor](../../public/lesson-editor.js) and [workbench](../../public/workbench.js). These are reuse entry points recorded by the prior OmniLearn recovery work and should be verified by the implementation owner against the candidate.
- The prior recovery and PR 11 renders are baselines. At 1440 and 390, Landing uses a left-aligned headline and an app preview labeled as a prior version. Within the 390 preview, most interface detail is too small to explain the flow. The new preview should show one readable source-to-study action. At both widths, Home uses a centered tutor panel. Dashboard puts the library and filters ahead of secondary activity, with the timer visible alongside at 1440. The mobile lesson check shows the learner answer, an example and explicit completion, which supports CAP10. These observations apply to the pictured states.
- Use current shell, composer and pending state for Home. Reuse existing material identity, folder/search behavior and view preferences for Dashboard. Take selection context from the active source, then capture it on submit. The provenance UI should reflect stored metadata and link destinations.
- Reuse the existing lesson and practice actions for P0. Keep chunked notes, quiz, cards and mind map discoverable. Connect save and resume to canonical stored IDs and recover when an item or source is missing. Preserve existing auth and data behavior when changing the shell.
- Render sample content that is synthetic and identified in the review record. Keep private reference captures and ZIPs outside Git. Review assets may show only OmniLearn and approved sample content.

## Render checkpoint

Provide candidate SHA or build ID, URL or route, viewport, theme, state and fixture/live provenance. Use clean synthesized material and no private account screenshot. Capture full viewport plus a crop only when useful. The first review needs a 1440 and 390 pair per surface. Run 768 and 360 for compact layout, and 320-equivalent reflow and 200% zoom for accessibility.

| Surface | Required state | What to inspect |
| --- | --- | --- |
| Landing | First viewport and sample preview | Title and action lead, preview agrees with actual app, two columns stack in reading order. |
| Home | New learner and selected source | One evident task, visible mode and source, selected source stays near work, resume appears only with real data. |
| Dashboard | Populated then empty or no matches | Library precedes metrics. Controls fit. Content remains reachable after filtering and clearing. |
| Lesson | Reading and source context | Source label and opener are easy to find, chapter order is visible, reading measures correctly. |
| Practice | Submitted or revealed, plus a failure state where applicable | Answer remains visible, feedback reads correctly without color, retry or next instruction is adjacent. A long card answer or formula wraps or scrolls within its own region and leaves rating controls fully usable. |

Use browser interaction or a short capture to verify keyboard focus, scroll, source selection, cancellation and reduced motion. A screenshot alone cannot verify those actions or the provider. Record precise findings by CAP ID, viewport, severity, evidence and next expected behavior.

## Review status

### Dashboard candidate, 29 November

Reviewed actual local Chromium Dashboard renders at 1440 and 390 CSS px in both themes, plus 360 and 1920 in light. The run reports build `omnilearn-recovery-candidate-3` on base `d001645`. The worktree diff fingerprint changed during the light run, so the set is an in-progress checkpoint. Sign-off requires a stable revision. The rendered data is from local QA, including an empty-library state and a timer completion fixture.

| Capability | Evidence and finding | Design disposition |
| --- | --- | --- |
| CAP07, high priority | At 1440, the library search begins below the metrics, activity, timer and level panels. At 390, the library heading begins around y=1390 in light and y=1370 in dark. This makes existing material difficult to reach from the first phone viewport. | Align with the provisional library-first brief by placing library/search before secondary activity in DOM order. If the product owner chooses an activity-first Dashboard, document that choice and provide an early route to saved materials. |
| CAP08, medium priority | In the 390 empty state, the activity chart shows seven tall empty slots and seven zero labels. The timer completion fixture shows a labeled completion state, updated count and recent activity. | Consider a concise no-activity state when the selected period is entirely empty. Keep the chart legible when it has recorded activity. Retain readable timer completion and restart controls. |
| CAP14, follow-up | The 390 and 360 light captures show the core library filters wrapped inside the viewport. The dark pair shows the same information order and distinct readable timer actions. | Test keyboard, focus, zoom and the 30-day chart in the browser. Measure rendered contrast separately. |

### Other surfaces

Reviewed the prior Landing, Home and lesson/self-check renders as baselines. The 390 lesson fixture shows a source opener and a page reference. After comparison, the written answer and the saved example remain visible together, with chapter completion exposed as a separate action. The new Home and populated Dashboard renders remain pending a stable candidate checkpoint. The older lesson and practice fixtures establish a baseline only.
