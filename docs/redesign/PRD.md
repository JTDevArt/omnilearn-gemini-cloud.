# OmniLearn redesign PRD

Draft for the Home and Dashboard redesign. Product requirements use the IDs in [FEATURE-MATRIX.md](FEATURE-MATRIX.md). Observations and public references live in [REFERENCE-MAP.md](REFERENCE-MAP.md) and [IMPLEMENTATION-REFERENCES.md](IMPLEMENTATION-REFERENCES.md).

## Product decision

Help an Indonesian-speaking secondary or university learner choose a starting point, see which material a tutor answer used, and return to the same chapter or practice session. Treat phone use and long reading sessions as first-class. Retain existing OmniLearn entry points for saved work and study tools.

Use a study desk with a working area and a narrow context column. Home answers “what can I start or resume?” Dashboard answers “where is my material and how far did I get?” Lesson answers “what am I studying and what supports it?” The same source and lesson labels carry across all three. This is a proposed direction. A separate full-screen tutor flow would give more room to a long exchange but would obscure resumption. A statistics-led Dashboard would give more space to progress but move the library farther from the initial task.

## Scope

| Priority | Product slice |
| --- | --- |
| P0 | Home intake and resumption, Dashboard library, source-aware tutor modes, source recovery, explicit save-to-lesson and continuity into the existing lesson and practice entry points. |
| P1 | Refine the public Landing preview, participation in existing progress and timer tools, and additional study-tool presentation. Retain reachable existing capabilities during P0. |
| Later | Evaluate multi-source synthesis, spaced review scheduling, or guided onboarding when there is a validated product need. These are proposed opportunities. |

Use the existing public sign-in, guest, settings, data and navigation paths where available. Auth, cloud, consent, content-provider, billing and social redesign require separate product decisions. Any existing policy or limit must appear where it affects a real action, with the available recovery path. The worktree release decision belongs to the integrating owner.

## Learner flows

| Flow | Expected sequence | Acceptance |
| --- | --- | --- |
| F01 Start with a question | Home → type → `Kirim` → answer → optional `Simpan sebagai materi` | General mode works with no source. Preserve the prompt on error. A failed generation leaves the answer and draft usable. |
| F02 Start with material | Add file or supported link, or pick a saved source → validate → confirm selected source → ask or open material | Display the source name and ready or failed state before submission. Source-backed result can open the same source, with a page or timestamp only when available. |
| F03 Continue a lesson | Home resume or Dashboard result → saved lesson → last meaningful point → explicit completion | A committed position survives reload. Resume ordering uses actual study activity. An absent lesson offers a path back to the library. |
| F04 Check understanding | Lesson → answer or reveal → feedback → review source or next chapter | Keep the learner’s answer visible. Distinguish automatic scoring supported by the question from a learner’s self-check. Mark completion only on an explicit action or a supported recorded event. |
| F05 Manage materials | Dashboard → search or filter → open or see no results → clear filters | Distinguish an empty library from an empty result set. Keep a usable selected view across app navigation through the existing storage path where applicable. |

## State and integrity

- General and attached-source modes have independent visible context. Changing selection must update the draft context before submission. An in-flight answer keeps the source identity captured at submit time.
- Input capture, upload, extraction, answer generation, lesson creation and saving report their own state when available. Show activity text when there is no reliable total. Disabled submit prevents duplicate active requests. For retry, preserve inputs and reuse the existing request or deduplication contract where supported.
- Retain active draft, selected material and committed content through recoverable failure. A late response after cancel, a mode change or a newer retry must never overwrite a newer result. Use pre-existing identities and persistence rules.
- Save creates or updates a single material via the existing canonical save flow. Display a saved confirmation only after persistence succeeds. The learner can open it from Home or Dashboard after reload.
- Keep original materials and generated content linked by existing identities. Keep source metadata distinct from a generated summary. Broken or unavailable source anchors show a recoverable message. A library empty state needs one actionable next step.
- Show actual progress and source availability. Distinguish local persistence from cloud sync with whatever verified states the current product supports. Avoid surfacing provider internals in normal status copy.

## Acceptance

- At 1440, 768, 390 and 360 CSS pixels, the user can ask a question, select a source, find a saved lesson and start practice. Cover light and dark themes. Verify the representative visual states listed in [IMPLEMENTATION-REFERENCES.md](IMPLEMENTATION-REFERENCES.md).
- The design works at 320 CSS pixels or the equivalent 400% zoom reflow test. Controls are usable with keyboard and touch, content order follows reading order, and focus stays visible around sticky regions and dialogs. Run reduced-motion checks.
- Reproduce one valid source intake, one empty/unsupported input, one timeout or failure → retry, one cancel, one source mismatch attempt, one offline/refresh recovery and one persisted practice or progress change. Record fixture or live provenance for each.
- Collect baseline task completion and step counts from the candidate before setting performance targets. Suggested measures are successful first ask or first material creation, opens that resume correctly, source-anchor success, and duplicate-submit rate. Use aggregate counts or consented research. Exclude question, source and answer text from telemetry.
