# OmniLearn motion specification

Motion communicates input, location change or a saved result. Apply these proposed timings to [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) components. Durations describe OmniLearn. The reference frames show state changes with approximate capture offsets.

R05 05:47–06:18 shows reading, writing and an available outline in succession. R01 01:25–01:40 shows a map root followed by branches and detail. R12 01:57 captures a visibly tilted flashcard. OmniLearn uses textual phase changes, an anchored in-place reveal and a stable reading order for its own tasks. See [REFERENCE-MAP.md](REFERENCE-MAP.md) for the related observations.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| instant | 0 ms | Focus, content updates, urgent or reduced-motion states |
| feedback | 100 ms | Press, hover and small color changes |
| switch | 140 ms | Toggle or active row styling |
| surface | 180 ms | Overlay enter and small contextual entry |
| exit | 120 ms | Overlay close |
| enter ease | cubic-bezier(0.2, 0.8, 0.2, 1) | Enter and state appearance |
| exit ease | cubic-bezier(0.4, 0, 1, 1) | Dismissal |

## Transitions

| Trigger | Visible behavior | Focus and announcement |
| --- | --- | --- |
| Hover, press or focus | Color changes over 100 ms. Immediate focus ring. No geometry shift. | Native keyboard activation. Persistent toggled state uses text or a selected marker. |
| General → source selected | Reveal the selected source in a reserved row. Fade over 140 ms. | Focus stays with the trigger or returns from the picker. Announce the selected name once. |
| Drawer or modal opens | Backdrop fades. Sheet may translate 8 px and fade over 180 ms. Exit in 120 ms. | Focus moves when opened. Escape closes the top layer. Restore invoking focus on dismissal. |
| Loading → ready | Keep the source or lesson title and container. Replace reserved pending content as data arrives. Optional 140 ms opacity on the result. | Announce meaningful phase and terminal changes once. Keep live regions away from streaming answer tokens. |
| Enter saved lesson or switch chapter | Route or view changes immediately. Optional 140 ms opacity on newly inserted stable content. | Focus the new page or chapter heading on navigation. Back restores prior list anchor where supported. |
| Check answer or reveal card | Feedback appears adjacent to the input. A 100–140 ms color or opacity change may support the text. Both sides use a stable reading order. | Announce the feedback or move focus to its heading. Choose one to avoid duplicate reading. |
| Save, cancel, retry or error | Stable status appears near the relevant control. A cancel releases UI immediately according to the existing request contract. | Announce state. Keep draft and allow keyboard access to recovery. Ignore obsolete completions. |

## Guardrails and review

- Honor `prefers-reduced-motion: reduce` on first render and when it changes. Remove transitions, transforms, smooth scroll and animated progress loops. Keep a static pending indicator with the same text and semantics.
- Animate only opacity or transform for moving surfaces. Small color transitions are permitted on controls. Keep dimensions stable around async content. Preserve logical order before and after state changes.
- Leave content readable while a transition runs. Navigation and focus must work with transitions disabled, interrupted, repeated or backgrounded.
- Verify rapid open/close, Escape before enter finishes, source change during an answer, cancel → retry, back while loading, and answer feedback with motion reduced and keyboard only. A screenshot can show the endpoints. Use a short actual render capture or direct interaction to review timing, focus and interruption.
- Use WCAG 2.2 and the reduced-motion media feature as implementation references. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Media Queries Level 5](https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion).
