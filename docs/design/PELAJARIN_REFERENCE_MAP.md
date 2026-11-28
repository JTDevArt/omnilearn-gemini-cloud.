# Pelajarin reference map

Evidence checked 21 November 2026. The V19 brief identifies VIDEO-1 as a `04:22` public website recording and VIDEO-2 as an `08:59` application recording. The two videos and the current OmniLearn defect screenshots are absent from the available attachments and workspace Library. The workspace contains the V17 and V19 text briefs and OmniLearn's own demo video. It has no callable Library search connector.

The descriptions in the brief define what to look for when the recordings are available. `UNKNOWN` denotes evidence that has not been observed. The two public application URLs returned proxy CONNECT 403 during V18 review. The previous Classic Dashboard and New Look findings are indexed separately below.

## V19 recording observations

| VIDEO | TIMESTAMP | SCREEN | LAYOUT | ACTION | RESULT | TRANSITION | OMNILEARN COMPONENT | GAP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| VIDEO-1 | UNKNOWN | UNKNOWN (brief lists public landing, demos) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Landing `/`, demo, primary CTA | `04:22` recording unavailable |
| VIDEO-1 | UNKNOWN | UNKNOWN (brief lists pricing, FAQ, legal) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Landing feature details, FAQ, policy and terms links | Pricing, navigation, footer hierarchy and responsive behavior unobserved |
| VIDEO-2 | UNKNOWN | UNKNOWN (brief lists login and onboarding) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Account, session restoration, privacy setup | `08:59` recording unavailable |
| VIDEO-2 | UNKNOWN | UNKNOWN (brief lists loading and application Home) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | App initialization, application Home, shared navigation | Navigation hierarchy and loading transitions unobserved |
| VIDEO-2 | UNKNOWN | UNKNOWN (brief lists AI Tutor) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Composer, source selection, tutor conversation | Submit, pending, response and retry lifecycle unobserved |
| VIDEO-2 | UNKNOWN | UNKNOWN (brief lists lesson and notes) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Lesson reader, chapter outline, note editor | Chapter and edit/save interactions unobserved |
| VIDEO-2 | UNKNOWN | UNKNOWN (brief lists quiz and flashcards) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Quiz practice, flashcard review | Generation, feedback, reveal and review motion unobserved |
| VIDEO-2 | UNKNOWN | UNKNOWN (brief lists podcast and mindmap) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Podcast controls, editable mindmap | Configuration, navigation and responsive behavior unobserved |

## Earlier owner evidence

These reports came from distinct earlier research. Their timestamp and screenshot references belong to the named historical inputs. The originals are currently unavailable for reinspection.

| Earlier reference | Observation reported in repository | OmniLearn design and acceptance implication |
| --- | --- | --- |
| 12 Nov New Look recording at `121.6s`, screenshot `154732` | The Home composer offers multiple inputs. Resume and the note collection follow it. | Keep one centered composer, visible source scope and the existing input actions. Verify that switching the selected source preserves the draft and binds the intended source ID. [V15.3 design record](v153-production.md) |
| 12 Nov Classic Dashboard recording at `70.9s` and `188.6s`, screenshot `154727-1` | The screen shows a labeled rail, greeting, note action, four indicators, level progress, searchable notes, and a timer control. | Place the material action by the greeting and use existing real level, streak and review data. Verify that search, subject filter, sort and timer controls work with both empty and populated libraries. [Archive review](archive-home-dashboard.md) |
| Earlier lesson screenshots `154727` and `154736` | The earlier report identifies an introduction and chapter progression. | Keep the verified topic and active chapter visible. Verify that chapter selection and progress persist with the same source after reload. [Recovery design record](v16-product-recovery.md) |
| Earlier quiz screenshots `154737` and `154739`, flashcard screenshots `154740`, `154743`, `154746` | The report records answer feedback and a long flashcard answer colliding with the rating controls. | Keep quiz feedback beside the submitted answer. Verify that a long flashcard answer expands, with rating actions after the answer at phone and desktop widths. [Recovery design record](v16-product-recovery.md) |
| Earlier source screenshot `154749` | The reported workspace presents a source alongside a contextual tutor. | Show the active source in the reader and during document chat. Verify that navigation never changes the question's source silently. [Recovery design record](v16-product-recovery.md) |

Use the [V18 screen and flow map](../agent/RECON.md) for OmniLearn's existing routes and fixture-backed checks. V19 product requirements for onboarding, privacy, provider progress and source recovery come from the brief. Their exact reference layout or interaction remains unknown. Validate OmniLearn at `1440`, `768`, `390`, and `360` in both themes with keyboard access and reduced motion. Leave the video comparison gate pending until the two recordings and defect screenshots are available. When supplied, confirm each file's duration, record the start time of each interaction and its visible outcome in one pass, and revisit unclear timestamps only.

## PR #11 comparison from public documentation

The Pelajarin help center documents the Classic note flow and a New Look lesson flow. These observations describe the public documentation. They do not verify the signed-in app or the recordings above.

| Flow | Pelajarin evidence | OmniLearn change or decision | Verification |
| --- | --- | --- | --- |
| Start with a source | Materials become a note with study tools. The New Look documents pasted text and structured chapters. [First note](https://support.pelajarin.ai/create-your-first-note) · [New Look](https://support.pelajarin.ai/en/new-look) | Home shows **Tempel materi** alongside the source picker. **Simpan dan buka materi** goes straight to the saved source's chapter screen. **Simpan materi** stays on Home. | Keyboard submit, short-input feedback, reload of the same source in `scripts/verify-home-visual.cjs`. |
| Choose how to study | The documented note flow puts flashcards and quizzes with the study material. [First note](https://support.pelajarin.ai/create-your-first-note) · [Flashcards](https://support.pelajarin.ai/flashcards-spaced-repetition) | Home exposes Bab, Ringkasan, Flashcard, Kuis and Mindmap for the material shown. Opening a tool is independent of whether tutor chat is general or based on the material. Generation begins only when requested. | Switch between two sources and open five tools with no inference request in `scripts/verify-home-visual.cjs`. |
| Study from an upload or a video | The documented first-note flow accepts files and YouTube links. [First note](https://support.pelajarin.ai/create-your-first-note) | After saving a transcript or selecting an uploaded source for review, its text can go directly to the chapter screen. | Browser regression covers saving a transcript and uploading a TXT file, then opening the chapter screen without inference. Live automatic captions require their own configured provider. |
| Resume the right chapter | The public demo has a resume action, a chapter outline, and a count of completed chapters. [Public demo](https://pelajarin.ai/) | Home shows the active chapter or the first unfinished chapter. The reader follows the same selection rule. | Browser checks a saved lesson with no selected chapter and one completed chapter, then verifies the displayed chapter opens. |
| Check understanding after reading | The public lesson demo follows an explanation with a short question, answer feedback, and an action to continue. [Public demo](https://pelajarin.ai/) | A chapter with a practice question shows a single self-check after its explanation and recap. The learner can write an answer and compare it with the saved example before moving on. | Browser tests the feedback, same-source resume, and no generation call during comparison. |
| Review quiz mistakes | The help center describes per-answer feedback and repeat practice. [Quiz guide](https://support.pelajarin.ai/quizzes) | Multiple-choice results let learners retry missed questions locally and open the tutor with a source-bound draft. The initial result and new practice progress stay separate. | Browser checks the separate scores, preservation across reload, and zero generation calls to retry. |
