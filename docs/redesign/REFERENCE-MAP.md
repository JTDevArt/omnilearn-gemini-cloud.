# OmniLearn reference map

Evidence checked on 29 November 2026. **Observed** describes visible states in sampled frames. **Documented** describes an official public source. **Inferred** describes a likely relationship or behavior with incomplete evidence. **Proposed** describes an OmniLearn design decision. Video offsets are elapsed time from each file's start. The sampling supports screen and state identification. It cannot establish exact animation duration, implementation or behavior between samples.

## Archive inventory

Read the ZIP directory metadata and computed whole-file SHA-256. Both archives remain intact. The inventory records path names and extensions; no member contents or competitor implementation were opened.

| Archive basename | File bytes | Entries / files | Declared file bytes | Filename inventory |
| --- | ---: | ---: | ---: | --- |
| `app-pelajarin-ai.zip` | 6,245,603 | 151 / 122 | 6,207,450 | Root `app-pelajarin-ai`. 109 JS, 5 PNG, 3 extensionless, one each CSS, HTML, JPG, WebP and WOFF2. |
| `pelajarin-ai.zip` | 8,052,267 | 112 / 88 | 7,794,062 | Root `pelajarin-ai`. 32 JS, 26 PNG, 7 WOFF2, 6 extensionless, 5 CSS, 5 WebP, 4 SVG, one each HTML, ICO and web manifest. |

The check found zero duplicate entry names and zero common absolute-path, parent-traversal or Unix-symlink indicators. This is a metadata result. Hash prefixes are `8cc2a3e3f777` for the app-named archive and `235da80fc507` for the other. The naming and extension counts carry no evidence about live behavior.

## Recordings inventory

Timestamp strings in this table identify capture filenames. Frames and identifiers visible inside browser or account chrome are kept in the private local workspace. The filenames are abbreviated here.

| ID | Capture date and start | Observed coverage |
| --- | --- | --- |
| R01 | Pelajarin, Nov 29 13-27-48 | Public hero variation, specific saved lesson and tool states, Classic Dashboard, Help, New Home and multiplayer entry. |
| R02 | ChatGPT, Nov 29 13-33-46 | Requested fifth recording located. Samples at 00:00.500, 00:02, 00:04, 00:06, 00:08, 00:10 and 00:11.250 show the Codex Skills list. Excluded from Pelajarin UI evidence. |
| R03 | ChatGPT, Nov 29 13-25-28 | Five samples from 00:01 to 00:15 also show the Codex Skills list. |
| R04 | Pelajarin, Nov 21 19-47-18 | Public page, light and dark treatments, locale changes, demo, legal/footer and FAQ. |
| R05 | Pelajarin, Nov 21 19-53-36 | Public entry followed by sign-in, onboarding, Home, conversation, lesson and study tools. |
| R06 | Pelajarin, Nov 21 19-53-04 | Landing plus a failed application navigation in the captured browser session. |
| R07 | Pelajarin, Nov 17 23-48-32 | Public → Classic empty library → populated New Home → lesson, source text and card settings. |
| R08 | Pelajarin, Nov 17 23-57-51 | Public light/dark landing, embedded lesson demo, feature comparison and FAQ. |
| R09 | Pelajarin, Nov 17 23-58-30 | New Home resumption, notes editor with tutor, quiz feedback, flashcard generation and cards. |
| R10 | Pelajarin, Nov 17 23-59-41 | New Home, formula-rich notes, expanded map, quiz feedback and a card answer with rating controls. |
| R11 | Pelajarin, Nov 18 00-00-36 | New Home, notes, map details, quiz and card question. |
| R12 | Pelajarin, Nov 15 17-47-08 | Chapter outline, locked later chapters, in-lesson feedback, cards and conversational source text. |
| R13 | Pelajarin, Nov 16 19-42-11 | New Home, public product inset and FAQ, Classic exams/dashboard and a new-note configuration dialog. |

Search covered the user's Videos directory and Downloads by app name, dates and exact suffix. The 116 sampled stills cover eleven Pelajarin and two ChatGPT files in Captures, all at 1376 × 736 capture pixels. R01 runs 03:22.23, R02 00:12.22, R04 04:22.02 and R05 08:59.11. The existing local written reference had two byte-identical copies. It served as a locator for R04 and R05 and its ambiguous map interpretation was cross-checked against actual frames.

## Screen and state inventory

| ID | Surface | Observed evidence | Inference or limit | Proposed OmniLearn transfer |
| --- | --- | --- | --- | --- |
| S01 | Public Landing | R04 00:01 dark hero, 00:28 embedded lesson/editor demo, 01:12 footer, 04:10 English FAQ. R08 00:08 light embedded lesson preview. R01 00:02 different exam-led hero. | A different headline was visible. Cause and rollout mechanism are unknown. A preview does not establish app behavior. | A specific source-to-study promise, one start action and a synthetic OmniLearn preview. |
| S02 | App entry and onboarding | R05 01:15, 02:20 and 03:00 show connecting. 03:15 shows an app splash. 03:32, 03:52 and 04:40 show onboarding questions or date picker. R06 00:05 shows a browser connection error. | Session outcome and data collection are unknown. Distinguish a browser failure from a product-level error state. | Reuse current entry and settings. Provide bounded feedback and applicable recovery. |
| S03 | New Home | R01 03:14 collection in gallery view with a text-source card. At **03:15** the composer has record/upload/YouTube and submit, with a genuine resume title, folder/source filters and gallery/list choice. R07 01:32 has a populated collection. R05 05:02 shows the composer. | Near 03:12 the profile view appeared before Home. These screens cannot establish exact switching steps or mobile behavior. | Put source and tutor controls in the work area and resume in the side context, then stack on phones. |
| S04 | Classic Dashboard | R01 **02:45** shows new-note action, four metrics, XP band, note search, subject and sort selectors, grid/list and a 25:00 timer control. 02:42 and 02:44 show the same dashboard. 02:46–02:48 moves to Help. 02:52 returns to Dashboard. R07 00:58 shows the empty collection and its CTA. | The Classic and New views both appear at the Dashboard address at sampled points. Note counts differ by view in this session. Shared storage and timer behavior are unknown. | Library first. Keep real progress and timer as supporting context. |
| S05 | Tutor dialogue and creation | R05 05:21 follow-up dialogue, 05:47 reading status, 06:02 first-chapter writing status, 06:18 lesson outline. | A generated path is visible. The timing, progress calculation and storage are unknown. | Use explicit general/source context and a durable save action. |
| S06 | Lesson overview and reader | R05 06:18 outline, 06:37 reading step, 06:54 checked step and celebration. R01 00:28 locked outline, 00:42 multiple choice, 00:55 wrong state, 02:35 overview with 13% and one of eight complete. | More than one activity type is visible. The recording does not establish cross-session persistence. | Ordered chapter links and adjacent feedback with a clear distinction between completion and score. |
| S07 | Notes, source and tutor tools | R09 00:12 notes editor and contextual tutor. R07 03:15 shows source text alongside its lesson chat. R12 02:20 shows conversational source text and a tutor panel. | The displayed source appears to be a topic conversation for these lessons. File and video anchor accuracy are unknown. | Persistent source label and an opener for verified source evidence. |
| S08 | Study tools | R01 01:25 map root; 01:40 branches, selected-node detail and an open-in-notes action. R05 08:48 and R11 00:15 show a populated map. R05 07:25 quiz creation, 07:55 graded result. R09 00:36, 00:48 and 00:53 show flashcard generation and card navigation. R01 02:10 and R10 00:32 show revealed answers with ratings. | Map rendering is visually established. Keyboard support, note jump, grading rules and scheduling are unknown. | Reuse reachable study tools. Offer explicit reveal, visible question feedback and a text map path where relevant. |
| S09 | Other views | R01 02:58 and 03:05 Classic exam empty view. 03:16 shows transition, 03:18 multiplayer start view, 03:21 quiz-source modal. R13 01:44 new-note configuration. | Multiplayer entry and source-choice modal are visible. No joined or completed match is established by these frames. | Retain existing OmniLearn routes. Multiplayer and competitive ranking are outside this redesign proposal. |

The nearest verified samples around 02:45 and 03:15 show different transitions. The first is a Classic Dashboard → Help page switch. The second is New Home → multiplayer. The brief browser splash and the clipped card movement are observations of visual change. Frame samples cannot provide exact easing or timing.

Approximate dimensions in the two 1376 × 736 stills, including browser chrome, are a 240 px rail beside Classic and a 765 px wide center composer in New Home. Both app views use a dark canvas, higher-contrast text and colored accents. Classic distributes the accent among stat icons and its progress band. New Home concentrates it in its action and navigation controls. These measurements identify composition choices and do not supply OmniLearn tokens.

## Inferred data relationships

| Concept | Evidence | Confidence and limit |
| --- | --- | --- |
| Material with ordered chapters and one resume position | R01 S03, S06 and R05 S05 | High for the visible relationship. Persistence key and completion strategy unknown. |
| Material with source type and optional folder | R01 03:14–03:15 and documented New Look | High for the grouping/filter concept. Cross-view counts and storage semantics are unknown. |
| Learner and practice attempt linked to a question or card | R05 07:55, R09 00:48–00:53, R10 00:32 | High for the visible interaction. Grade computation and recorded state are unknown. |
| Separate account display and study activity | R01 S04 and nearby profile | Medium for the visual model. Exact metric definitions and sync behavior are unverified. |

## Official public corroboration

- Pelajarin describes switchable New and Classic views, says the preference is per browser and distinguishes Home creation, folders and chapters. Use this to identify variants and keep any apparent capture conflicts qualified. [Pelajarin New Look](https://support.pelajarin.ai/new-look)
- Pelajarin documents source intake and first-use generation for cards and quizzes. Articles describe plan-dependent access. This is product documentation rather than a test of the recorded account. [First note](https://support.pelajarin.ai/create-your-first-note) · [Pelajarin Help](https://support.pelajarin.ai/)
- The observed Classic timer, note controls and New Home filter/resume affordances inform CAP06–CAP08. Color, imagery, language choices, animations and promotional placements are venue-specific. See [FEATURE-MATRIX.md](FEATURE-MATRIX.md) for proposed scope and [IMPLEMENTATION-REFERENCES.md](IMPLEMENTATION-REFERENCES.md) for independent references and OmniLearn verification criteria.
