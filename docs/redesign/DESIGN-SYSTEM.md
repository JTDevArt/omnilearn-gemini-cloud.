# OmniLearn design system

Proposed visual direction for the redesign. See the scope in [PRD.md](PRD.md) and interaction timings in [MOTION-SPEC.md](MOTION-SPEC.md).

## Visual direction

Use a Swiss editorial grid for a study desk. Left-align titles and controls. Thin rules separate the task from its context, and a strong blue marks the current action. The signature is a visible **source margin**. A thin blue rule marks a selected or cited source beside the relevant work. The same treatment becomes an inline block on narrow screens. Preserve recognizable OmniLearn wordmark assets where an approved variant is legible. Use OmniLearn-owned content and an original product preview. Give any illustration a concrete instructional role.

Landing has a left-aligned promise and one action paired with a real, synthetic-data OmniLearn preview. Home gives the composer most of the width and lets the context column carry resumption. Dashboard starts with a library index, with progress and timer available alongside at wide widths. Lessons use a narrow reading column and place sources where the learner can verify a claim. This hierarchy, blue-neutral palette, ruled composition and compact controls create a different visual identity from the Pelajarin captures.

## Token layers

Use raw colors and dimensions as primitives. Semantic tokens give them roles. Components bind to roles. A theme change swaps the semantic mapping. Avoid local palette exceptions.

| Semantic role | Light | Dark |
| --- | --- | --- |
| Canvas | `#F7F7F8` | `#111723` |
| Surface | `#FFFFFF` | `#182131` |
| Ink | `#14213B` | `#F4F7FF` |
| Muted ink | `#46536C` | `#B9C5DC` |
| Control stroke | `#687692` | `#7C8BA5` |
| Decorative rule | `#D4DBE7` | `#36445A` |
| Action and links | `#002FA7` | `#ABC1FF` |
| Action hover | `#002681` | `#C1D1FF` |
| Action pressed | `#001E67` | `#9BB3FA` |
| On action | `#FFFFFF` | `#101C37` |
| Focus ring | `#002FA7` | `#B1C5FF` |
| Selected fill | `#EAF0FF` | `#263858` |
| Success ink | `#17623B` | `#9BDDB4` |
| Success fill | `#E8F4ED` | `#1C3529` |
| Error ink | `#A32330` | `#FFB5BC` |
| Error fill | `#FCEBED` | `#432832` |
| Warning ink | `#6B4700` | `#F3CC7A` |
| Warning fill | `#FFF1D4` | `#3E3221` |

Use the decorative rule for redundant separation only. Use the control stroke where an edge communicates input or state. The focus outline is 2 CSS px with a 2 px offset so the outline contrasts against the adjacent surface. Increase offset around selected fills as needed. Links in prose are underlined. States have a word, shape or icon in addition to color. Keep inactive controls readable and explain a blocked action near it if the reason is relevant.

| Type role | Size / line height | Weight and use |
| --- | --- | --- |
| Display | 48/52 desktop, 34/38 compact | 650, Landing headline |
| Page title | 36/42 desktop, 28/34 compact | 650, one H1 |
| Section title | 24/30 desktop, 22/28 compact | 650 |
| Task title | 18/24 | 600 |
| Reading/body | 16/24, lesson reading 17/27 | 400 |
| Control and metadata | 14/20 | 500–600 for controls, 400 for metadata |

Use a single neutral sans family, e.g. Geist if already vendored and approved, with system sans fallback. Use rem equivalents, natural wrapping and tabular numbers for genuine durations or progress. Avoid raw color and font declarations per component. Spacing scale is 4, 8, 12, 16, 24, 32, 48 and 64 px. Radius is 6 for controls, 8 for surfaces and full only for count or status pills. Overlays may use a restrained shadow. Routine panels are flat. Use one consistent, approved icon family with an accessible name for standalone actions.

## Grid and reflow

| Range | Layout |
| --- | --- |
| 320–599 CSS px | One flow, 16 px page gutters. Primary action and source status before optional context. Navigation opens from a labeled trigger. Filters wrap or use a labeled filter dialog with an active-filter count and clear action. |
| 600–959 CSS px | 24 px gutters. One main column, with context running inline. Form controls may share a row when labels fit. Avoid a sticky action bar when it crowds the mobile keyboard. |
| 960–1199 CSS px | 32 px gutters. Show primary navigation when it fits. Keep the context below or inside the relevant work area. |
| 1200+ CSS px | Frame max width 1280 px and gutters 40–48 px. Working area and context separated by a 1 px rule and 24–32 px gutter. Aim for a 7:3 composition with 240–320 px context. Keep lesson text about 62–70 characters wide. |

Use 44×44 CSS px targets as the product target for primary and standalone controls. Allow 8 px separating adjacent targets where practical. Use one scroll region for the main document where possible. Respect safe-area insets and keep sticky controls from obscuring focus. At 320 px and 200% browser zoom, full labels, dialogs and actions still fit without global horizontal scrolling. Keep tab and reading order aligned with visible order. At 400% reflow testing, use the WCAG 320 CSS px equivalent.

## Component contracts

| Component | Anatomy and states | Interaction |
| --- | --- | --- |
| App shell | Product mark, primary routes, page title, account/actions and skip link. Active route has an explicit marker. | Current page via native link semantics and `aria-current`. Compact navigation opens as a modal when background is inert. |
| Task composer | Visible label, text area, mode, selected-source row, intake actions, submit and status. Draft, ready, pending, done, canceled and recoverable error. | Use native form. Leave typing behavior intact. Disable submission for the active request. Announce completion without interrupting each streaming token. |
| Source margin | Source kind and title, optional page/timestamp, state and actions. Desktop beside the work. Inline between the task label and output on mobile where relevant. | Source opener is a link or button. Long names wrap. If the anchor cannot open, say why and give an available recovery action. |
| Resume block | Real lesson title, position and single action. Hidden or replaced with a short helpful prompt when no lesson exists. | Focus order follows composer and start actions. No placeholder progress. |
| Material index | Search label, subject/source filters, sort, list/gallery choice and material counts sourced from the current query. | List uses list semantics. Open title via link. Keep per-item menu a separate control. Preserve search value during feedback and return. |
| Lesson reader and chapter nav | Chapter title, reading, chapter order and actions. Current chapter, pending and unavailable appear in words. | Navigable URLs or existing view state. Focus heading on route change. Chapter completion stays separate from scoring. |
| Study tools | Question, answer control, feedback, review, then next or retry. Explicit card reveal. Mind map paired with text navigation when offered. | Native fieldset for multiple choice. Buttons work without swipe or hover. Feedback can be understood without color. |
| Status and overlays | Inline pending, error and recovery, modal source picker and optional disclosure. | Use polite status for meaningful steps. Modal naming, initial focus, Escape, inert background and return focus follow APG. Keep inline controls close to failures. |

Examples of authored Indonesian UI copy include `Tanya tutor`, `Pakai materi`, `Lanjutkan belajar`, `Cari materi` and `Coba lagi`. Use specific recovery text, e.g. “Teks dari video ini belum tersedia. Coba tautan lain atau unggah transkrip.” Only show options the current service supports.

## Palette contrast verification

Calculated from the proposed sRGB hex pairs using WCAG relative luminance. Values are ratios. This verifies specified token pairs and requires a separate rendered review for compositing, opacity, text size, focus and interactive states. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

| Pair | Light | Dark | Minimum |
| --- | --- | --- | --- |
| Ink on Canvas | 14.97 | 16.74 | 4.5:1 |
| Ink on Surface | 16.03 | 15.06 | 4.5:1 |
| Muted ink on Canvas | 7.23 | 10.32 | 4.5:1 |
| Muted ink on Surface | 7.74 | 9.29 | 4.5:1 |
| Ink on Selected fill | 14.05 | 10.95 | 4.5:1 |
| Action and links on Canvas | 9.98 | 10.08 | 4.5:1 |
| Action and links on Surface | 10.69 | 9.07 | 4.5:1 |
| Action and links on Selected fill | 9.37 | 6.60 | 4.5:1 |
| On action on Action and links | 10.69 | 9.49 | 4.5:1 |
| On action on Action hover | 13.17 | 11.12 | 4.5:1 |
| On action on Action pressed | 15.20 | 8.22 | 4.5:1 |
| Focus ring on Surface | 10.69 | 9.46 | 3:1 |
| Focus ring on Canvas | 9.98 | 10.51 | 3:1 |
| Focus ring on Selected fill | 9.37 | 6.88 | 3:1 |
| Control stroke on Surface | 4.57 | 4.68 | 3:1 |
| Control stroke on Canvas | 4.27 | 5.21 | 3:1 |
| Control stroke on Selected fill | 4.01 | 3.41 | 3:1 |
| Success ink on Success fill | 6.53 | 8.42 | 4.5:1 |
| Error ink on Error fill | 6.42 | 7.93 | 4.5:1 |
| Warning ink on Warning fill | 7.44 | 8.16 | 4.5:1 |
