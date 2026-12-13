# LP-06 — Premium UX, design vocabulary & motion playbook
2026-12-13 | Optional implementation reference | Read the revised PRD first.

This document records research, derived design decisions, suggested choreography and skill routing. It is not a mandated visual concept, a UI implementation, or an owner-approved production release. Do not load all of it on every task.

## A. Product evidence and differentiation

Verified GitHub source: main `93ff45e40b8487cc1919e540e50b79624ae9eb22`, [public/landing.html](https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/landing.html), [public/landing.js](https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/public/landing.js), [package.json](https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/93ff45e40b8487cc1919e540e50b79624ae9eb22/package.json). Existing landing contains source/lesson/tutor/practice states, flashcard and quiz, feature captures, film playback/captions, FAQ, theme and navigation. The JavaScript already uses cancellable WAAPI for several transitions. Preserve real links, current data/security disclosures and existing behavior; do not recreate unrelated app features.

Asset reuse: `public/assets/atlas/` contains actual lesson/chat/notes/source captures, responsive captures, fonts, poster, atlas.mp4 (1,518,946 bytes) and atlas.vtt. `public/assets/omnilearn-film.mp4` (4,423,298 bytes), its poster and captions also exist. Both approved films must remain intact; compare hashes during implementation. Existing files/rights must be verified before reuse. Main's landing source is not a claim about the deployed site's live state.

[Pelajarin.ai public homepage](https://pelajarin.ai/) — retrieved text (cached crawl) emphasizes faster studying, a dashboard sample, student pain points, feature catalogue, social proof, input formats, comparison and FAQ. This supports a comparison of messaging/architecture, **not** a judgment of its current rendered motion, performance or market superiority. OmniLearn should not repeat its efficiency claim, testimonials, graphic assets, layout or feature-comparison framing.

Recommended distinction: turn the learner into a participant in one source-grounded learning sequence. Prove how a question becomes understanding, rather than asserting that AI saves a quantified amount of time. A memorable brand treatment, calm controls and authentic product evidence should coexist. Do not claim these capabilities are exclusive unless independently established.

Prior critique: see LP06-REVIEW-RESEARCH.md for the owner-supplied 28.84s Prism recording and its frame analysis. Preserve real controls/copy clarity; reject the repeated left headline/right object composition and generic glass motif. Latest local Prism source and current deployment were not accessible in this research pass.

## B. Curated reference evidence and design transfer

The sources below are public product pages, creator-written case studies and official design/technical references. D = retrieved page text; S = search-index extract (the direct opener failed or was not used). These are documented design decisions, not a live-browser performance audit. Use the previous owner-supplied recordings for Lusion/Apple/Leonardo/Linear/Brilliant/Rebellion visual comparison. Never reuse reference artwork, source, trademark, copy or exact distinctive composition.

### Brand, product and art direction

| Reference | Documented mechanism | Transfer to OmniLearn |
|---|---|---|
| [Apple AirPods Pro 3](https://www.apple.com/airpods-pro/) — S | Different feature benefits receive dedicated product/use/detail visuals, followed by specific explanatory proof. | Make actual product functionality the visual subject. Show a different meaningful view for each claim, not repeated full dashboard crops. |
| [House of Yellow, Sep 2026](https://tympanus.net/codrops/2026/09/16/house-of-yellow/) — S | Typography, SVG forms, navigation, play control and video share an identity-driven motion language. | A recurring signature must govern chrome and content. Motion should express OmniLearn, not a generic shader pack. |
| [Bisous Production, Jun 2026](https://tympanus.net/codrops/2026/06/29/inside-bisous-designing-an-editorial-experience-for-cinematic-cgi/) — S | A consistent editorial grid and restrained typographic palette frame CGI; connected transitions sustain the experience. | Use a strict underlying grid but varied compositions. Let the learning imagery/product occupy the visual field, with calm navigation. |
| [1820 Productions, Feb 2026](https://tympanus.net/codrops/2026/02/13/1820-productions-minimal-design-maximal-motion/) — S | Reduced copy, bold typography, a small type system and motion studies make restrained layouts expressive. | Delete promotional filler before adding animation; use spacing, contrast, crop and movement to establish character. |
| [Spain Collection, Dec 2025](https://tympanus.net/codrops/2025/12/18/spain-collection-evolving-a-luxury-website-into-a-digital-ecosystem/) — D | Editorial luxury is combined with simple navigation, curated media, proportional grid and selective tactile effects. | Translate the discipline of luxury, not its wealth signals, palette or petal motif. Preserve familiar paths to learn/help/privacy. |
| [Gentle Rain, Jan 2025](https://tympanus.net/codrops/2025/01/16/case-study-gentle-rain/) — D | AI learning brand intentionally departs from prevailing dark/glowing technology aesthetics; visual identity and bespoke interaction were researched together. | Education can look distinct without AI clichés. Derive a real audience-specific graphic language. Do not copy its natural imagery or retro treatment. |
| [Hello Robo, Jul 2025](https://tympanus.net/codrops/2025/07/14/hello-robos-rebrand-distilling-complex-tech-into-interfaces-anyone-can-use/) — S | Visual identity is built from the firm's core competency; restrained functional motion conveys precision. | Show OmniLearn's core ability to structure and explain source material. Keep the demo understandable while the rest of the site is expressive. |
| [OFF+BRAND / Aether1, Aug 2026](https://tympanus.net/codrops/2026/08/17/creativity-at-enterprise-scale-without-compromise-the-offbrand-story/) — S | A continuous hero-to-footer experience embeds interactive product controls into the story and combines pre-rendered and real-time effects. | Treat one user-controlled learning moment as part of the scene, not an isolated widget. Match graphics choice to device capability. |
| [Podium, Jun 2026](https://tympanus.net/codrops/2026/06/23/podium-building-a-website-where-running-becomes-storytelling/) — S | Scroll pacing and directional transitions preserve a film-like narrative; restraint creates impact. | Alternate intense scenes with held readable frames; one content element should carry continuity rather than a decorative interstitial. |
| [Jitter, Sep 2025](https://tympanus.net/codrops/2025/09/02/a-behind-the-scenes-look-at-the-new-jitter-website/) — S | Motion was designed and prototyped before engineering, including menus and responsive scroll. | Make motion part of the storyboard and the design system. Use actual captures to calibrate timing. |
| [Zajno / Green Stack, Mar 2025](https://tympanus.net/codrops/2025/03/26/design-in-motion-the-animation-principles-behind-green-stack/) — S | A consistent directional movement principle and expressive type replace repetitive opacity reveals. | Establish one motion grammar across transitions. Do not copy blur, vegetation or greenhouse imagery. |

### Interaction, usability and technical evidence

- [Framer animation overview](https://www.framer.com/academy/lessons/framer-animations-overview) — S: layer effects and variants cover distinct state changes. Use state transitions, not nested entrance effects.
- [Framer scroll transforms](https://www.framer.com/academy/lessons/framer-animations-scroll-transform) — S: map scroll range to continuous properties and inspect start/end at each breakpoint. Distinguish scroll-linked progress from timed reveals.
- [Framer hover/press](https://www.framer.com/academy/lessons/framer-animations-hover-and-press-effects) — S: keep controls stable while their visual state responds. Provide touch/keyboard equivalents.
- [Framer section-aware navigation](https://www.framer.com/academy/lessons/scroll-animations) — S: adapt navigation variants as sections change. Preserve predictable anchors and focus.
- [Motion JavaScript animate](https://motion.dev/docs/animate), [scroll](https://motion.dev/docs/scroll), [springValue](https://motion.dev/docs/spring-value) — D: easing/physics, scroll progress and retargetable springs. Model those behaviors without requiring installation; the project is not React.
- [Motion view transitions](https://motion.dev/docs/animate-view) — S: snapshot-based view transitions and interruptible transform-based layout animation have different uses. Select appropriate method with immediate fallback.
- [NN/g homepage usability](https://www.nngroup.com/articles/113-design-guidelines-homepage-usability/) — S: communicate purpose, identity and next action immediately. Do not sacrifice comprehension for spectacle.
- [NN/g motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/) and [animation duration](https://www.nngroup.com/articles/animation-duration/) — S: attention is scarce; responsive state feedback and spatial relationships deserve movement. Short control transitions should not create wait.
- [web.dev animation performance](https://web.dev/articles/animations-guide) — S: inspect actual rendering cost; favor compositing for routine UI and do not assume expensive masks/blur/WebGL are free.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — S: baseline AA contrast, focus and non-drag alternatives; 2.2.2 pause/stop/hide requirements for persistent automatic movement. Adopt the additional 2.3.3 reduced interaction motion guidance (AAA) as a project quality requirement, not an assertion of certification.

**Synthesis:** passive cinematic film alone fails the interaction brief. A standard SaaS showcase alone fails the owner visual bar. A decorative 3D gallery fails product clarity. Choose an authored product introduction with one exceptional interactive visual sequence, an honest demo and a consistent motion/typographic system. Keep the exact creative subject open.

## C. Shared design vocabulary — translate words into visible decisions

| Term | Operational meaning |
|---|---|
| Editorial luxury / visual restraint | Few deliberately chosen elements, refined type, tuned edges, real assets, restrained palette. Richness concentrated in one focal region instead of everywhere. |
| Art direction / mise-en-scene | A coherent visual world: material, subject, light, crop, foreground, middle distance and background. Choose a real reason each belongs to learning. |
| Compositional hierarchy / visual tension | Primary focal point and secondary support, intentional asymmetry and mass/empty-space balance. Run the squint test. |
| Modular grid / optical alignment | Stable layout guides, purposeful full-bleed breaks, visually aligned glyphs/icons and consistent reading edges. |
| Typographic voice / hierarchy | Display vs body/control roles, distinctive line breaks, optical kerning, consistent weight and legible measure; not arbitrary font switching. |
| Tonal hierarchy / semantic accent | Light/dark surface and ink roles, deliberate color accents, contrast verified; not a decorative glow on every surface. |
| Editorial cadence | Dense proof alternating with generous breathing room. One idea per beat, no repetitive card forest. |
| Establishing shot / detail / reveal | Change shot size and emphasis to introduce context and then show something the visitor could not see before. |
| Match cut / shared element | A source detail keeps visual identity across a state/scene boundary, making the transformation understandable. |
| Occlusion / mask / depth | Motivate a transition through crossing/expanding geometry, selective focus or scale; no clipping of essential controls. |
| Anticipation / impact / hold / release | Brief preparation, decisive motion, readable final pose, natural settle. Avoid an endless smooth uniform pace. |
| Stagger / follow-through | Related supporting elements enter in a deliberate order; secondary motion follows primary motion and ends. |
| Spring / damping / retargeting | Momentum-aware response to a changed target, controlled overshoot and return to rest; repeated inputs continue from current state. |
| Scroll-linked / scroll-triggered | Continuous progress vs discrete trigger. Use one correct source of truth, not two overlapping timelines. |
| Tactility / direct manipulation | Pointer/touch has perceptible local cause-effect; no fake response or required mouse precision. |
| Progressive disclosure | Show the proposition and result first; open details when asked. Necessary help and trust content remains reachable. |

Proposed defaults, not visual constraints: use one base spacing rhythm, fluid content boundaries, no more font roles than necessary, normal body around 16px, comfortable prose measure, AA contrast; aim 44x44 CSS px primary touch targets with comfortable spacing. Inspect 320px and zoom before deciding type sizes. Do not auto-pick a color palette or another named design metaphor from a skill.

## D. Content-led storyboard and page-wide choreography

One possible sequence, **not an imposed theme**. Director owns the specific art and topology. Each beat must contain a credible still and a deliberate handoff; don't make all screens equal height if the content does not need it.

| Beat | Visitor learns / sees | Input and motion / rest |
|---|---|---|
| H0 header | OmniLearn identity, where to go, how to start. | Contrast/state follows section boundary; underline or other authored indicator, quick menu entry/exit, stable hit area. Always reachable without motion. |
| H1 opening | A strong campaign composition; a concrete learning proposition and recognizable product material. | Immediate readable poster; finite entrance; local pointer field alters meaningful visual property. Capture pointer sweeps while scroll stays fixed, then exit to rest. |
| H2 source | A real excerpt or source becomes a useful learning structure. | A selected region expands/reframes into lesson content with matched geometry. Reverse returns to the correct source. Preserve source label. |
| H3 understanding | The learner asks about one specific difficult part. | Select chapter or example question; the selected content anchors a tutor response. Keep the response readable and state accurate. No fabricated live generation. |
| H4 practice | Recall and check understanding with actual feedback. | Flashcard flip/reveal, selected answer and feedback use short spring/state transitions. Answer immediately without locking control during animation. |
| H5 breadth | Other supported subjects/capabilities, library or progress context, where relevant. | Show actual UI close-ups or independent visual compositions; direct selection changes the focus. No generic floating-panel parade. |
| H6 film | The existing cinematic product film adds context. | Frame/poster transition into the same page language. Media playback, captions, full screen, transcript and manual pause remain truthful. No automatic sound. |
| H7 confidence | Source limitations, data and help available without noise. | Quiet FAQ with interruptible expand/collapse, visible focus and state. Content stays stable while reading. |
| H8 close/footer | A confident next step and useful navigation. | Distinct concluding frame, restrained CTA response and link motion; back-to-top works immediately and respects reduced motion. |

Motion coverage applies to all interactive states, not constant movement across the entire document. For each row author: trigger, pre-state, active state, final state, interruption, touch/keyboard alternative, reduced-motion alternative. Group related elements once; don't animate both parent and children redundantly.

### Copy discipline

Example language only, to be refined with the actual composition:
- Hero: "Ruang belajar dari materimu." Support: "Ubah PDF atau catatan kelas menjadi bab, penjelasan tutor AI, dan latihan." CTA "Mulai belajar"; secondary "Coba contoh".
- Product beats: "Buka satu bab." / "Tanya bagian yang sulit." / "Uji pemahamanmu." Let selected source, question and feedback carry the meaning. Mark local examples clearly.
- Close: one specific invitation and same primary CTA. No repetitive aspiration slogans or fabricated social proof.

Budget: 4–8-word hero heading; ~12–24-word support; 3–8-word beat headings; no redundant paragraphs. Actual Indonesian text and user tests win over numeric targets. FAQ, notices, captions, labels and learning examples are not marketing filler. Keep full factual detail when needed.

### Framer-quality runtime mapping (vanilla default)

| Behavior | Preferred existing-stack technique |
|---|---|
| Variants / hover / tap | Data/state attributes, CSS transforms and transitions on visual child, semantic native controls. |
| Enter/exit / presence | Cancellable WAAPI on current pose, immediate logical state, cleanup on finish or cancel. |
| Shared layout / match move | Measured first/last geometry, FLIP or native View Transition where supported; direct DOM update on fallback. |
| Scroll transforms | Native scroll timelines when supported; otherwise cached section bounds and one frame scheduler. Normalize progress, seek forward/reverse; no wheel/touch interception. |
| Spring / pointer | Use timestamp-based bounded target/velocity mapping, damping, local influence and clean retargeting. A small solver is enough where CSS easing cannot express ongoing response. |
| Media / 3D | Bounded Canvas/WebGL only if it materially improves craft; responsive image/video or authored still as fallback, active only when useful. |

Suggested timing ranges in PRD are starting points. Control feedback should feel immediate; large authored moments can last longer only without blocking action. Avoid opacity/transform nesting that creates unreadable intermediate poses. Read geometry in batches, write once per frame, limit heavy paint. Handle visibility, resize, cancellation, rapid reversal, focus and reduced-motion changes. If the opening requires expensive assets, load a meaningful poster and usable CTA first. Measure actual initial/deferred bytes and frame-time distribution; optimize the high-impact bottleneck rather than declaring an unmeasured FPS score.

## E. Skill routing — selective, token-efficient

**The brief governs the product and quality bar.** Use actual installed skill entrypoints and only relevant references. Do not invent missing scripts, tool availability or installations; follow supported skill workflows where available. Avoid contradictory layout recipes or blanket loading.

| Stage | Skill and precise use |
|---|---|
| Creative commission | Impeccable 4.13.8: Persuade + Experience, new-work/new-work-world guidance; context/required setup if actually installed. Work from rejected Prism as anti-reference. Use overdrive for ambition and animate for authored choreography; do not treat an effect catalogue as requirements. |
| Design system | UI/UX Pro Max: run a targeted design-system search once if its local script/data are present, e.g. "education AI editorial cinematic" with project OmniLearn. Use style/type/UX and animation rules selectively; check exact results and adapt to vanilla stack. If missing, use its static quick-reference and disclose fallback. Do not overwrite global app tokens or blindly persist results. |
| Copy and craft | Design Taste: read relevant copy/voice and layout/motion guidance, use real UI and intentional compositions. Apply Impeccable typeset/layout for hierarchy and responsive structure. Keep the creative brief ahead of generic section templates. |
| Anti-generic pass | Unslop: inspect actual render for interchangeable AI artwork, excess containers, typographic noise and incoherent motion. Open Design may supply reference principles only; don't copy bundled templates or assets. |
| Engineering | ECC: use change-impact, strategic-compact, coding-standards or verification-loop when needed; Ponytail for smallest complete implementation. No whole ECC dump, React-only patterns, unnecessary migrations or new dependencies. |
| Handoff | AgentMemory OR AI Memory when supported, otherwise existing Git docs/checkpoint. Use compact summary of decisions/evidence; no new runtime/hooks/MCP installations. |
| Visual and motion review | Impeccable critique/animate capture guidance and Designer Skills for independent evidence-based review. Separate reviewer gets brief plus actual screenshots/video, not implementation praise. If no subagent, disclose fresh self-review. |
| Verification | Playwright/Playwright CLI plus Verify and Stop: targeted browser proof, keyboard/touch, responsive and reduced motion, film/state controls, export verification. Record unsupported browsers/physical-device limits. Stop at owner gate. |

Use a single creative lead; at most one focused independent reviewer and one technical verifier where available. Batch fixes. Cache source reading and use changed files plus relevant docs instead of repeated repo scans. Read optional research by problem, not linearly on every turn.

## F. Review contract and limitations

Review at actual 1440x900 and narrow mobile sizes: opening rest frame, two bridge poses, product state, finale, all page transitions. Compare same-viewport images against Prism; the old prototype is not the visual target. Ask a fresh reviewer to identify product and primary action after a brief view. If unavailable, label this as a self-check rather than user research.

Record a continuous desktop interaction with visible pointer path (stationary scroll while moving pointer; then slow and fast scroll, reverse, selection, quiz, menu/film/footer). Record actual mobile touch/tap equivalents. Inspect sampled frames and actual playback; report frame timing and load weight separately. Verify links, reduced-motion, focus, zoom, pause and media integrity. Separate subjective art-direction acceptance from functional pass/fail; owner decides final visual quality. Do not claim a score or smoothness without evidence.

This research pass used GitHub source, the earlier direct Prism recording review, retrieved public textual sources and installed skill instructions. Live www.omnilearn.lol was unavailable to the web opener; the Pelajarin.ai result was cached text; some case-study and Framer full pages and reference images could not be opened, so use the marked search extracts only. No new reference video playback or live-browser motion captures were performed here. No UI implemented, runtime installed, independent reviewer invoked or production changed. Time-box respected by completing a focused research/documentation pass, not a claim of exactly 20 minutes or a switch to a different model.
