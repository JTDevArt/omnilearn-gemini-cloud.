# OmniLearn — LP-05.3R creative direction

**Status:** owner rejected LP-05.3. New local prototype, not production approval.
**Baseline:** `a834fc9` (implementation `21e3731`); verify actual HEAD. Scope: public landing `/`, nav through footer. Supersedes the prior Living Knowledge Atlas creative direction, not existing product/security contracts. Keep the rejected design for comparison.

## 1. Creative commission

Introduce OmniLearn as if a leading film-title and interactive-design studio had been commissioned to make learning irresistible. Surprise the viewer. Make them curious, then astonished by something they can genuinely understand, then ready to learn. Direct a continuous cinematic experience, not a SaaS feature checklist. Give the creative lead freedom over visual subject, layout, typography, staging, lighting and motion. Preserve only what earns its place. One exceptional original direction, not three more concepts.

**Product truth:** students use their own sources to understand material and practice. Show one credible learning moment resolving into the actual product. Indonesian copy, accurate capability claims, primary action `/dashboard?view=home` visible from arrival. Don't invent a new brand name or a grand metaphor.

## 2. Art direction

- Open on a compelling, large-scale visual composition; immediate readable proposition and CTA, no blocking intro. Full-bleed or deliberately framed artwork, one clear focal point, believable light/material/scale. Treat each still like a film poster. Let the image do the work.
- Choose a concrete subject from real lesson content. A scientific phenomenon shown in macro detail, then revealed as an explorable model, then matched into the actual lesson diagram is one possible route, not a mandatory prism/biology theme. Select the subject by quality of available or original assets. No compulsory object, AI orb, translucent paper stack, galaxy, robot or abstract "knowledge universe".
- Use a strong display face with intentional line breaks, contrast of scale, optical alignment and one typographic system; type can become foreground/negative space but important copy stays readable. Preserve brand recognition and restrained jade where it earns its place. Art-direct light and dark separately. Avoid repeated hero splits, floating mockups, generic gradients, same-size bento cards and decorative labels.
- Use composition changes, not more effects: establishing shot → macro detail → dramatic spatial reveal → legible product proof → quiet reading → final payoff. Avoid one object, one layout or one tempo repeated across the whole page.

## 3. Signature sequence — adapted motion commission

Create an original, jaw-dropping continuous shot for OmniLearn. Let camera movement, light, material and visual causality communicate the story without a wall of explanatory text. Anticipation, decisive acceleration, impact, a held frame, then release. The ending should make the next action irresistible. Surprise us; do not illustrate a prescribed list of animations.

Make this a finite **interactive web sequence**, driven by reversible scroll or explicit controls. Maintain a visible spatial anchor between poses; use motivated push-ins, foreground occlusion, match cuts or a change of focus to preserve continuity. Render strong opening, middle and closing keyframes before tuning motion. A static poster alone must be compelling. Don't force the whole site into a single pinned canvas.

An optional new short showpiece may use the one-unbroken-shot brief, with no promotional text burned into the image except the final OmniLearn mark; accessible captions remain available if needed. It must be a separate original asset, not a replacement for either approved film. No compulsory new film, copied soundtrack or misleading claims. Website text and controls remain ordinary HTML. Choose real-time, pre-rendered or hybrid graphics by quality and measured cost; label them truthfully.

## 4. Interaction grammar

| Input | Authored behavior |
|---|---|
| Pointer movement | Bounded visual surface responds to position **and velocity**: local material/light displacement with direction, inertia and decay. Not a global cursor glow or page tilt. Native cursor stays. |
| Hover / focus / press | Local reveal, directional underline, crisp pressure/response; immediate accessible state. Keep text and hit areas stable. |
| Scroll / reverse | Seek authored camera/subject poses continuously; changing shot sizes, selective kinetic type and one coherent transition into real UI. Reverse and fast scroll settle correctly. |
| Touch / drag | Direct manipulation within a bounded visual or lesson demo; tap/keyboard equivalents, native vertical scrolling, no forced tilt permissions. |
| Chapter / product action | Preserve selected content and use matched geometry to reveal the next state. Real controls and explanations; no fake AI progress. |
| Menu / theme / film | Short interruptible transitions, focus restoration, visible play/pause, captions, actual media state. |

Give every meaningful action feedback, not every element perpetual motion. Mix fast accents with slower camera moves and stillness. Use restrained overshoot/secondary motion to convey weight; no gratuitous shake, flash or simulated loading. If the result feels robotic, repetitive or uniformly eased, reframe/retime or replace the scene rather than add another effect.

## 5. Full-page and engineering contract

Keep actual navigation, product value, source-to-study demo, genuine feature evidence, FAQ, final CTA, footer, theme and routes. Preserve both approved films byte-for-byte; retain muted inline visible autoplay/loop where allowed, manual pause preference, offscreen/tab pause, poster and captions. Demo data clearly identified; no live backend required.

Use existing vanilla HTML/CSS/JS; no framework migration, new app deps or build changes. Isolate any experimental renderer. HTML owns content/layout; one active expensive scene, composed scroll/pointer/action state, timestamp-based RAF, cached bounds, pause when hidden/offscreen/settled; use CSS/WAAPI for normal controls. Degrade rendering resolution/effects by device capability; show a useful still on failure. No scroll hijack, autoplay audio, hidden content under reduced motion, or blocking CTA. Respect focus, contrast, native zoom and touch targets. Fix the existing abrupt swipe → next-tap defect; reset gesture state on cancel/end and suppress only the drag's own generated click.

## 6. Execution and visual gate

Read only this delta, current LP-05 state, actual prototype/approved assets and targeted reference notes. Use existing research cache; no new skill installs or repeated recon. Skills are tools for craft/review, not layout templates. Work from a storyboard and three strong stills of ONE direction; build the signature interaction, inspect its actual playback, then complete the whole page. Don't ask for another concept selection.

Before delivery, a separate reviewer (if available) inspects actual baseline/candidate stills and recordings, not the implementation summary. Judge composition, original art, emotional arc, temporal rhythm, tactile input, product clarity and mobile quality; cite frames and fixes. No self-awarded 9/10; owner decides. If reviewer unavailable, report that and perform a fresh visual pass. A technically green but visually ordinary result fails. Address material weaknesses before delivery, without endless cosmetic iteration.

Verify desktop/mobile, both themes, keyboard, reduced motion, normal/reverse/fast scroll, pointer response, rapid swipe→tap, film controls and context-loss fallback. Capture comparable 1440/390 screenshots, three signature poses, a continuous real interaction recording, actual frame timing/network weight and remaining risks. Report physical touch/cross-browser tests only if run. Target 60 Hz on capable hardware, not a universal guarantee; field CWV targets LCP 2.5s, INP 200ms, CLS .1 at p75 are targets, not lab results.

Deliver editable local prototype, compact before/after evidence, motion/state map and local checkpoint. Update project memory once. Stop for owner visual review. LP-04, main, production, authenticated Home/Dashboard and learning functionality remain untouched; no push, merge, deploy or unapproved dependency changes.

## Reference priority (read on demand)

See `FLAGSHIP-REFERENCE-NOTES.md` for timestamps and source links. Lusion: spatial continuity; Apple: shot composition and real product proof; Leonardo: expressive type; Linear/Brilliant: legibility and learning interaction; Rebellion: contrast and pacing. Dash Creative: directional pointer momentum; Podium: media-led transitions; The Spark: story-led scene design; Noho: adaptive rendering and rest. Borrow principles, never their artwork, source or signature composition.