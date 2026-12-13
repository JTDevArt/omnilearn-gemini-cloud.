# OmniLearn LP-06 — Luxury product introduction & cinematic choreography
Revision 2 | 2026-12-13 | Agent 02 | Persuade + Experience

## 1. Commission

Reimagine the **entire public homepage `https://www.omnilearn.lol/` from header to footer** as the launch experience of an exceptional education technology product. Make a learner want to explore, understand and begin studying. Creative ambition: Lusion-level authorship, Apple-level product presentation, editorial luxury and Framer-quality tactile interaction. These are quality references, not styles to copy. No claims about company valuation.

The owner rejected the leaf and Prism directions. This revision supersedes prior aesthetic briefs, not their functional/security requirements. Do not refine the old composition. No prescribed metaphor, sculpture, scene theme, palette or layout. Select one original visual direction and execute it with conviction. Preserve product truth, brand recognition and functionality.

**Product promise:** learn from your own material. Show how a supported source becomes structured chapters, a contextual tutor explanation and useful practice. The site is an interactive product film, not an art portfolio, feature catalog or ordinary SaaS template. Differentiate the presentation from Pelajarin.ai; do not claim unsupported feature superiority or copy competitor assets.

## 2. Premium UX and minimal copy

A first-time learner should understand what OmniLearn does, what they can bring, and how to start in five seconds of viewing the opening frame. Real product evidence belongs in the arrival or immediate next viewport; no long abstract prologue. Offer the existing primary action `/dashboard?view=home` immediately, plus one optional action to explore a demo or film. Do not force the visitor through the cinematic path to reach the app.

Indonesian copy: one strong, specific headline (aim 4–8 words), one short factual supporting sentence, at most two hero actions. Each subsequent visual beat makes one point: headline, the visual proof, a short supporting line only when needed. Replace explanation with demonstration; remove repeated claims, filler badges, eyebrow labels and sales jargon. Preserve readable demo text, labels, FAQ, privacy and accessibility content; no word limit on necessary explanations. No fake metrics, testimonials, countdowns, partner logos or promises of better grades.

Keep source provenance and example status visible. The current product supports documents, notes and supported recordings; YouTube requires a permitted transcript. OCR and AI can be wrong. Keep data/storage/provider and backup disclosures consistent with the verified product, not another site's claims. Do not silently upload visitor material in a landing demo.

## 3. Luxury art direction

Luxury here means **precision, confidence, restraint and exceptional subject craft**, not gold, ornamental borders or dark gradients. Establish one unmistakable visual language across header, page, footer and interaction details.

- Compose opening, bridge, product proof and closing frames as campaign stills. One decisive focal point per frame; deliberate crop, depth, scale contrast, optical alignment, typography and negative space. Reject the repeated text-left/object-right formula, floating UI cards, decorative prisms/orbs/reactors/portals, botanical wallpaper and generic bento grids.
- Choose an authored visual subject that belongs to actual learning. Let source content, a meaningful diagram, typography or a recognizable product region carry the composition and transitions. Use authentic app UI and original or properly licensed assets. Do not hide weak artwork under blur, glow or animation.
- Choose one coherent type system (display and readable text roles), semantic colors and spacing/grid; make light and dark intentional compositions. Express identity through the actual material, typographic voice and one recurring interaction signature, not a different gimmick per screen. Keep visual richness in the content and navigation calm.
- Internally compare distinct composition studies cheaply; select one based on first-frame impact, product clarity, originality and achievable motion. No three complete prototypes, no new metaphor brainstorming loop. Owner visual approval remains the release gate.

## 4. Direct the whole page, not only the hero

Treat these as required experience roles; the director may merge/reorder them into an original story. Design each beat's rest pose, transition into it, interaction and exit. Use the accompanying playbook for detailed motion vocabulary and examples.

| Surface | Required experience |
|---|---|
| Header and menu | Recognizable brand, short clear navigation, active state and section-aware contrast. Cohesive enter/exit and hover/press transitions; native back/anchor/focus behavior. |
| Arrival | A compelling static composition and immediately readable proposition/CTA. A short non-blocking entrance and noticeable **mouse-reactive visual area**: position and velocity change material, depth, light, geometry or focus locally. Decay naturally on exit. |
| Cinematic bridge | Reversible scroll-driven composition changes, not a new fade on every section. Use an identifiable source/detail as a spatial anchor through a dramatic change of scale, crop or viewpoint into real product proof. |
| Product theater | Show one continuous credible source -> chapter -> tutor -> practice flow. Real controls and state transitions, not pasted screenshots alone. Preserve selection and source context. Use a contrasting subject/example when useful; no all-photosynthesis identity. |
| Capability and film | Curated close-ups or purposeful visual scenes clarify distinct capabilities. Bring both approved films into the visual rhythm with purposeful framing and controls; keep captions, transcript and alternate access. No replacement films required. |
| FAQ and trust | Calm readable space. Clear disclosure, responsive expansion, focus and anchor behavior. Do not turn information into an animation obstacle. |
| Finale and footer | A new closing composition earns the final CTA; do not reuse a cropped hero ornament. Crafted wordmark/layout and responsive links, back-to-top and focus feedback. Utility information stays stable and usable. |

## 5. Motion quality contract

Achieve the feel of Framer/Motion without requiring a framework migration: responsive variants, spring-like settling, shared geometry, gesture feedback, reversible scroll progress, intentional entrance/exit and selective kinetic typography. Animate meaningful regions throughout the page, including controls, not every object continuously.

Author one outstanding hero-to-product sequence and a different closing/payoff moment. Design anticipation, acceleration, visual impact, a readable hold, and recovery. Distinguish a scroll-linked pose from an entrance triggered on visibility. Avoid uniform easing, duplicate/nested reveal groups, repetitive stagger, gratuitous camera shake, forced smoothing or perpetual wobble.

Pointer: bounded input surface, position/direction/velocity mapped to real visual change; continuous retargeting from current pose, inertia/damping and clean rest. Keep labels and hit targets still. Touch: authored mobile composition with bounded drag/tap alternatives, native vertical scroll, normal zoom and keyboard. Fix swipe->tap by clearing gesture state on end/cancel and suppressing only that drag's own click. Do not require hover or device-tilt permission.

Starting timing guidance (tune after renders): press 90–140ms; hover 140–240ms; UI/state 180–300ms; shared transition 350–600ms; composed arrival 500–900ms. Seek scroll scenes by progress, not fixed elapsed time. Use material continuity, masking, matched transforms and controlled depth when they communicate something. Motion and reduced-motion versions must both look intentionally designed.

## 6. Implementation boundaries

Preserve Node/Express, vanilla HTML/CSS/JS, routes, data and all existing landing functionality. No React/Next/Tailwind migration, new dependency, external CDN, trackers or build step without approval. Motion's JavaScript API is a research reference, not approval to install it. Use CSS/WAAPI, native View Transitions with fallback, bounded RAF, SVG/Canvas/WebGL or pre-rendered original media according to the measured need.

HTML owns content and interaction semantics. One active expensive renderer; cache geometry, separate layout/scene/pointer state, avoid competing transforms, clamp frame deltas and release resources offscreen/hidden/settled. Deliver meaningful default content if JS/GPU fails. Lazy-load nonessential media and preserve aspect ratios; responsive posters, adaptive resolution and static fallback. No autoplay sound. Provide pause/stop for persistent automatic movement and honor reduced motion, focus, contrast and touch targets.

Keep both approved films byte-for-byte (`public/assets/atlas/atlas.mp4`, `public/assets/omnilearn-film.mp4`), captions and existing playback/privacy contracts. LP-04, authenticated Home/Dashboard, learning engine, security and main remain untouched. No production integration, merge or deployment.

## 7. Skill routing and execution

Use only relevant modules from omnilearn-frontend-skills. **Impeccable** (new-work, animate, typeset/layout, critique) leads; **UI/UX Pro Max** supplies targeted design-system/UX checks; **Design Taste** improves copy, imagery and composition; **Unslop** removes generic patterns; **Playwright** and **Verify and Stop** prove results. Optional ECC change-impact/strategic-compact/verification-loop, Ponytail and one memory workflow. Open Design is inspiration, not a seed to copy. Read exact routes in LP06-PREMIUM-UX-MOTION-PLAYBOOK.md; no blanket bundle loads, new skill installs or automatic hooks.

Resume only from a verified accessible checkpoint. Agent 01 reported Prism 697a67a; if source is inaccessible, use its recording as anti-reference and existing repo assets for a fresh local prototype. Do not assume cross-account local state.

G0 static: one-page storyboard, motion thesis and actual rendered hero/bridge/proof/finale stills desktop/mobile; reject replaceable SaaS art.
G1 motion: build signature sequence early; inspect mouse-only, forward/reverse scroll, touch and actual UI interaction captures. Fix weak staging/timing before completing full page.
G2 review: one fresh visual reviewer if available; compare same-size baseline and candidate, inspect continuous playback. Cite frames and specific changes; one batched revision and recheck. No invented 9/10.
G3 verify: 320/360/390/768/1024/1440, both themes, keyboard/zoom/reduced motion, rapid swipe->tap, CTA/anchors/demo, both films, renderer failure. Measure frame timing and network weight, target 60Hz on capable devices and field CWV LCP <=2.5s / INP <=200ms / CLS <=0.1 at p75; distinguish lab from field and emulation from physical devices.
G4 handoff: preflight export with a small file first. Deliver runnable HTML/assets, before/after stills, continuous desktop/mobile MP4s, concise motion map, ZIP and checkpoint through a verified accessible path. Use private authorized transfer for unpublished assets. Internal paths are not downloads. No regeneration solely for export. Stop for owner approval.

**Acceptance:** a recognizable, cinematic and responsive OmniLearn experience across the whole homepage, with visually exceptional static frames, meaningful motion, clear product proof and genuinely usable controls. Technical green alone is insufficient. Read the playbook on demand; use previous LP06-REVIEW-RESEARCH.md only for the baseline and historical references.
