# OmniLearn — Landing Page V4 | Luminous Editorial

Version 4.0 · 12 December 2026  
Status: planning baseline; visual direction not yet approved  
Public site: https://www.omnilearn.lol/  
Repository: https://github.com/JTDevArt/omnilearn-gemini-cloud.  
Work branch: feat/omnilearn-landing-v4  
Inspected baseline: 0e3acace7cab36dd70d4c4cd459c5dd237713469  
Scope: public landing page /, from navigation through footer.

This is the canonical landing-specific PRD. It supersedes the previous Landing V2/V3 briefs, the neon amendment, and older landing redesign instructions wherever they conflict. It does not supersede the master application/security contracts or authorize changes to the authenticated app. Start with [LANDING-MEMORY.md](LANDING-MEMORY.md) and [STATE-LANDING.md](STATE-LANDING.md); consult the relevant section of this PRD rather than rereading unchanged material every turn.

## 1. Outcome and non-negotiable requirements

Build a premium Indonesian EdTech landing experience with a recognizable visual identity: confident editorial composition, restrained electric-jade accents, distinctive real typography, and software visuals that actually move with purpose. Original OmniLearn branding remains. The public landing is not the authenticated Beranda.

Owner requirements:
- Total visual redesign from navbar to footer. Make it elegant, minimal, energetic and distinctive; not a generic AI template.
- Pelajarin.ai is an essential education/product reference, not a license to clone its branding or claims.
- The existing product film must be a prominent, horizontally centered, polished inline showcase, playing automatically and looping when eligible, without an initial click.
- Motion is a core product-design requirement; show observable animation and meaningful transitions, not just CSS declarations.
- Do not approve the rejected black canvas / centered "Belajar tanpa batas" / green highlighted word / standard CTA / empty preview formula. A color change, font swap or different headline alone does not solve it.
- Prove the design in a real browser and give the owner visual approval gates. A test pass does not certify taste or live product behavior.
- Preserve current working application features, routes, security and data. Dashboard and other authenticated views come later, separately.

Primary action: Mulai belajar → /dashboard?view=home, or the actual verified current app-entry route if it has changed. Use Indonesian copy. The visitor must understand the product and next action without watching the film.

Proposed direction: Luminous Editorial / Knowledge Atlas. The name, visual treatments, typography options and numerical targets below are design proposals until approved. The requirements above are locked. This stage is documentation and exploration, not product release authorization.

## 2. Current implementation and scope boundary

The prior landing implementation inspected on main has public/landing.html, public/landing.css, public/landing.js, public/theme.js, public/fonts.css and shared design tokens. It presents a mountain/paper-plane hero, app preview, click-to-open 25-second product film, learning workflow, feature links, FAQ, closing CTA and footer. The earlier inspected film assets include /assets/omnilearn-film.mp4, poster, captions and transcript; resolve their actual current names from HEAD. Reconcile this baseline if the repo changes. Reuse genuine captures and preserve the original full film.

Production changes after approval: landing HTML/CSS/JS, isolated landing assets/fonts, focused verification scripts and landing docs. Existing Node/Express, HTML/CSS and vanilla JS remain. No React/Next migration, new app build process, CDN dependency, unrelated redesign, provider/database/auth changes, or security weakening. Do not change shared tokens in ways that restyle the app.

Known separately reported app defects: Tutor-created lessons rejected by Flashcard/Quiz/Mindmap, draft overwritten by suggested topic, quiz answer label index rendered instead of text, and broken chapter-selector wrapping. These are not landing implementation scope. Do not imply their repair or hide them with marketing. Practice interactions here are clearly identified local demos, not live AI requests.

Baseline sources: [landing.html](https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/0e3acace7cab36dd70d4c4cd459c5dd237713469/public/landing.html), [landing.css](https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/0e3acace7cab36dd70d4c4cd459c5dd237713469/public/landing.css), [landing.js](https://github.com/JTDevArt/omnilearn-gemini-cloud./blob/0e3acace7cab36dd70d4c4cd459c5dd237713469/public/landing.js).

## 3. Research-backed reference map

Research checked on 12 December 2026. Public page text/structure and the explicitly linked reference stills were inspected during preparation; animated browser interactions, current authenticated reference interfaces and complete rendered full-page reference captures were not independently verified. Search/cache versions may be older than the current sites. The implementing agent must lock visual evidence before claiming a visual match.

### Primary references: product relevance first

| Source | Observed or specifically documented | Original OmniLearn application |
| --- | --- | --- |
| [Pelajarin.ai](https://pelajarin.ai/) · [public support overview](https://support.pelajarin.ai/what-is-pelajarin-ai) | Indonesian learner-focused proposition; product examples for notes, tutor, recall and quizzes; input-format explanation; questions and grouped footer links. | Preserve the educational workflow and understandable feature demonstrations. Show how one material becomes a study session. Do not copy its mascot, orange palette, exact layout, wording, speed/accuracy claims, metrics, social proof, pricing, affiliations or product capabilities. |
| [Linear](https://linear.app/) | Product interface presented as a main visual; feature-led narrative; closing action and structured footer with product, resource and legal groups. | Align hero, video and sections to a precise grid. Show authentic UI at readable scale. Use a compact, genuinely useful footer. |
| [Raycast](https://www.raycast.com/) | Short product proposition; keyboard/launcher-centered feature explanation and focused software demonstrations. | Build an original atmospheric product presentation and direct UI-driven story; avoid copying its diagonal visual motif. |
| [Craft](https://www.craft.do/) | Notes and document-centered proposition, varied usage examples and concrete workflows. | Let actual study material and annotations become the visual language, with editorial reading rhythm. |
| [mymind](https://mymind.com/) | A memorable promise about organizing information, followed by content and search use cases. | Use a distinctive typographic composition and recognizable knowledge-related visual motif. Avoid copying its headline or warm circular treatment. |
| [Readwise Reader](https://readwise.io/read) | Multiple source formats, annotation, review and readable product examples. | Explain the study workflow through concrete materials and review actions rather than claims about magic AI. |
| [Apple iPad Pro](https://www.apple.com/ipad-pro/) | Large product imagery, ordered feature highlights and closer product inspection. | Make the centered film a deliberate reveal, followed by clearly sequenced chapters of product value. Do not borrow Apple artwork or typography without rights. |
| [Nothing](https://nothing.tech/) | Distinctive product naming, restrained presentation and graphic identity. | Explore a technological display type and graphic precision; never copy its proprietary marks or dot-matrix identity. |
| [reMarkable](https://remarkable.com/) | Secondary art-direction target for calm and focused learning-product presentation; verify current page in LP-01. | Balance expressive technology with visual restraint. |
| [Lusion](https://lusion.co/) | Secondary creative-motion target; verify actual accessible interactions in LP-01. | One memorable sequence, not a heavy WebGL imitation. |
| [Animations.dev](https://animations.dev/) · [Emil Kowalski: Agents with Taste](https://emilkowal.ski/ui/agents-with-taste) · [Train Your Judgement](https://emilkowal.ski/ui/train-your-judgement) | Public materials emphasize deliberate duration/easing, performance and comparing motion quality, not merely generating animation code. | Define animation roles, make ordinary controls quick and interruptible, and review competing versions by watching them. |
| [Motion](https://motion.dev/) | Optional technical reference for browser animation. | Prefer native CSS, Web Animations API and observers; a library is not automatically authorized. |

### Visual stills already identified (reference-only)

- Pelajarin older landing screenshot: [Uzone article with Pelajarin image](https://uzone.id/pelajarinai-dan-4-platform-belajar-ai-terbaik-untuk-mahasiswa-2026). The still shows a dark surface, bold left-aligned proposition and prominent warm accent actions. It is a historical reference, not proof of the current rendering or motion.
- Linear dark product-led landing still: [Saaspo capture](https://saaspo.com/pages/linear-landing-page-v4). Useful for a large readable software presentation below concise copy and aligned margins. The capture is third-party and may be outdated.
- Raycast visual still: [Efficient App review](https://efficient.app/apps/raycast). Useful for how an atmospheric graphic frames a product proposition; do not recreate the artwork.
- mymind visual still: [Kuakua reference](https://kuakua.app/en/explore/mymind-is-the-extension-for-your-mind). Useful for distinct display typography and visual personality rather than repeating a centered SaaS treatment.

In LP-01 create LANDING-REFERENCE-EVIDENCE.md with reference URL, date, captured viewport, section, observable composition/type/layout, observed motion or NOT OBSERVED, extracted design principle, OmniLearn application and what must not be copied. Capture actual rendered reference stills or recordings where authorized; use existing owner-supplied Pelajarin recordings/screenshots if present and accessible. Do not repeatedly retry a blocked domain or claim unseen motion. Keep third-party screenshots, licensed media and owner attachments in approved evidence locations; do not publish them as OmniLearn assets or add private evidence to the public Git repository. Research once per version; refresh only changed/missing relevant evidence.

### Reference-to-section contract

| Landing section | Lead reference | Design decision |
| --- | --- | --- |
| Navbar | Linear / Nothing | Clean aligned header, quiet links, one primary action, coherent mobile menu. |
| Hero | Pelajarin / mymind / Raycast | Specific learning proposition, bold original typography, off-center composition with a genuine knowledge visual. |
| Centered video | Apple / Linear / Prompt Motion | Large cinematic screen, restrained frame, clear video content and unobtrusive playback controls. |
| Journey | Pelajarin / Readwise | Follow one source through understanding and practice; connect states visually. |
| Product stories | Craft / Linear | Varied editorial layouts with real UI and concrete learner actions. |
| Practice | Pelajarin / Readwise | Meaningful demo of active recall and a short quiz, not marketing icon tiles. |
| FAQ and trust | Pelajarin / Readwise | Accurate answers and concise scope; no unsupported claims. |
| Closing/footer | Linear / Nothing | One final action, ordered useful links and an original typographic closing. |
| Motion across page | Emil Kowalski / Prompt Motion | Coordinated timing, legible transitions, spatial continuity and evidence-based polish. |

## 4. Art direction: Luminous Editorial / Knowledge Atlas

The original graphic idea is "knowledge taking shape": recognizable source material turns into organized chapters, annotations and recall. Use a disciplined annotation rail, precise rules, marked passages, page edges or a bespoke knowledge index as visual language. Avoid floating generic glass cards, stock AI landscapes, arbitrary particle constellations and fake futuristic dashboards. A signature detail must communicate an actual learning concept.

### Three visual alternatives to build in LP-01

These are distinct design hypotheses, not approved mockups. Each includes the centered film module after/in continuity with the hero, and a full-page storyboard.

A — Knowledge Atlas (recommended starting exploration):
- Asymmetric editorial title on the left, structured authentic study-source/UI composition on the right; an annotation line or page-index element ties the two sides together.
- The visual motif expands into the centered product-film stage. Subsequent chapters share a precise aligned grid with deliberate large typography and realistic document imagery.
- Bold technological typography; dark jade ink with one luminous accent. Strong option for an original educational identity.

B — Cinematic Folio:
- Poster-like oversized typography on an offset grid, using a single original document/lesson visual rather than generic floating UI. A wide screen occupies the next central stage.
- Alternate dark cinematic and quiet reading surfaces; typography controls the editorial pacing. More luxurious and restrained than A.
- Show the product within the first viewport; the poster cannot become an art-only splash.

C — Kinetic Index:
- Compact text cluster and broad interactive representation of a source document becoming chapter rows, notes and recall.
- A distinctive sequential numbering/annotation motif carries through the page; the central film continues the story.
- More product-oriented and visibly interactive. Motion must not displace the CTA or interrupt reading.

All directions must be materially different in composition, type treatment, visual motif and responsive arrangement, not just palette changes. Use actual browser-loaded fonts, real OmniLearn UI assets and a working motion preview. The rejected centered-black neon headline is a hard rejection condition, not a fourth option.

### Palette and contrast

| Role | Dark starting point | Light starting point |
| --- | --- | --- |
| Canvas | #080E0C | #F5F7F3 |
| Raised surface | #121D18 | #FFFFFF |
| Primary ink | #F1F7F3 | #14251E |
| Secondary ink | #A2B5AC | #4C6055 |
| Electric jade | #50FFC1 | #006F50 for foreground; #50FFC1 as controlled decorative accent |
| Soft luminous | #A1FFE0 | #C8F3DE |
| Rule/border | #2D3D34 | #D7E2DA |
| Text on electric CTA | #080E0C | #080E0C |

Neon belongs to the focal detail, primary action, selected state or annotation path. No full-page neon bath, gradient-dependent body text, cyberpunk effect or repeated glow halos. The light theme needs the same art direction, not an automatic inversion. Verify contrast in normal, hover, focus, disabled and media-control states. Preserve recognizable OmniLearn logo.

### Typography (mandatory rendered specimens)

Compare these real licensed combinations in the same hero content/composition:
- Clash Display + Instrument Sans ([Clash Display](https://www.fontshare.com/fonts/clash-display), [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans)).
- Space Grotesk + Instrument Sans ([Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk)).
- Bricolage Grotesque + Instrument Sans ([Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque)), or one documented justified alternative.
- Existing Plus Jakarta Sans as the baseline control, not an automatic default.

Check licenses and permitted self-hosting; load official local WOFF2, only needed weights, Indonesian glyphs and punctuation; verify network success and actual browser rendering. Never claim a fallback font is the candidate. Use at most two main families and mono only for meaningful indices/metadata. Display headings may start at 76–108px desktop and 40–56px mobile; section heads 42–64px / 30–40px; body 16–18px. Tune fluid sizes, line breaks, weight and tracking for each composition; no forced clipping, oversized typography with empty space, or novelty esports font. Constrain reading measure.

### Layout

Proposed max content width 1200–1320px; equal outer edges; 12-column desktop grid, flexible four-column mobile grid. Desktop section spacing 88–144px, mobile 48–80px, tuned by actual content. Do not force every section to be exactly a viewport tall if content or accessibility suffers. One strong idea per section, no repeated bento grids. Preserve normal browser scroll, zoom, text selection and document reading order.

## 5. Complete page specification

### S01 — Navigation

Existing logo/wordmark, Cara kerja, Fitur, Pertanyaan umum, theme switch and Buka aplikasi. Start with clear alignment. A compact scroll-responsive header may change its surface or height slightly without layout jumps. No duplicate navigation. Mobile menu has accessible names, Escape, focus return, touch feedback and proper state. All anchor targets account for sticky header height.

### S02 — Hero

Explain the product before the user scrolls or plays video. Use a unique typographic composition and actual learning-related visual. Proposed copy to test:

"Dari catatan kelas, ke pemahaman."

"Susun materi per bab, tanyakan bagian yang belum dipahami, lalu berlatih dengan OmniLearn AI."

Primary CTA: Mulai belajar. Optional secondary: Lihat cara kerja. No false time-savings, exam predictions, testimonials, price claims or generic "unlimited" slogans. Prefer editorial specificity over trendy decoration. The product must be recognizable even with motion disabled.

### S03 — Centered cinematic product film (locked centerpiece)

- Place a dedicated, horizontally centered cinematic stage in the upper-middle page, immediately after or visually continuous with the hero, before detailed feature storytelling. The video is the main visual there, not a background behind unreadable text or a small card pushed aside.
- Proposed desktop stage: 1040–1180px within the content grid, 16:9 video with reserved dimensions, intentional border/frame, minimal player chrome and sufficient negative space. Tune to actual composition. At mobile use readable media and a considered crop or alternate mobile-safe edit, not distorted video or tiny unreadable UI.
- Retain original 25-second film and source if available. Polish pacing, transitions, UI framing, typography, loop continuity and theme-aware presentation. Keep complete master accessible. A separate shorter silent seamless preview is optional if full-film looping is visually awkward; no substitute without showing both to owner.
- Start automatically muted, inline, loop while eligible. No required modal, large initial play overlay, forced sound or animated loading cover that blocks the first view.
- Provide persistent unobtrusive play/pause control, accessible sound/full-view option where useful, captions/transcript and useful poster fallback. The control remains readable over every frame.
- Pause substantially offscreen (start with 50% visible and adjust for actual tall/mobile frame), tab hidden, page teardown, reduced motion or data-saver conditions where detectable. Resume only while eligible and if the visitor did not explicitly pause; respect deliberate play even in reduced-motion mode. Manual pause must survive scrolling away and returning in the same page session. Catch autoplay rejection and present clear manual play. No retry loop.
- Avoid simultaneous playing videos or a hidden background decoder. Reserve dimensions and prioritize poster/hero loading; lazy-load the video when appropriate. Document actual behavior on Chromium and available Safari/WebKit/Firefox/mobile, and any autoplay policy restrictions.
- Mark demonstration scenes accurately; actual UI may use synthetic examples, never fake user activity or live generation. If original editable source is missing, report re-edit blocked; polish presentation/player and reconstruct a separate film only using verified OmniLearn assets and approved tooling.

The complete film brief, sourced prompts, shot list and proof are specified in Section 7.

### S04 — The learning journey

One connected original visual: add material → organize chapters → understand with Tutor → practice. Use one consistent synthetic source such as a short lesson on photosynthesis. Animate the transition from a highlighted source passage to chapter organization and a recall prompt, so visual continuity communicates the operation. Desktop may use a short sticky/stepped sequence inside its section only if natural scrolling and reading stay intact. Mobile uses a self-contained stacked or step-driven flow. No scroll trapping, mandatory wait or navigation tied to a timeline.

### S05 — Product stories

Show contextual Tutor, structured learning workspace and source/notes organization. Each section demonstrates one distinct benefit with an authentic readable UI view. Alternate broad frames and editorial split compositions, maintaining common edges and typography. Do not show the same dashboard screenshot for every feature, fabricate screens or imply a mock is production-ready. Current application capabilities and limitations govern the copy.

### S06 — Interactive practice

A local sample flashcard with real front/back, and a small sample quiz with answer feedback. Optional compact concept map if it clarifies the story. Clearly label "Contoh interaktif"; no production AI calls, authentication, external tracking or fake XP. Use proper button states, keyboard input and reduced motion. The demo must not imply known app bugs have been fixed.

### S07 — FAQ and trust

Concise readable accordion with accurate explanations of supported materials, OCR and transcript limits, AI accuracy/source checking, browser-local data, backups and optional account sync. Preserve actual privacy/data-processing disclosures and links. Do not claim universal security, anonymity, uptime, or privacy guarantees. Answer practical student questions without copying competitor promises.

### S08 — Closing CTA

An expressive original statement with one clear application entry. Echo the knowledge motif in a resolved, quieter composition. No giant generic colored conversion card. The CTA destination must be real.

### S09 — Footer

Design the footer as a final composed section. Group real product navigation, support and account/privacy resources; retain Pembaruan, Bantuan, Akun, Privasi & data where those routes exist. Include original logo/wordmark, concise product description and appropriate copyright. A large typographic wordmark can provide closure if readable and not clipped. No fabricated corporate addresses, social accounts, legal destinations, contact details or placeholder links. Verify every link.

## 6. Website motion system — actual implementation required

Motion is a design requirement, not an optional animation checklist. Use a small set of landing-specific tokens, and articulate the reason for each move. Ordinary UI should respond quickly; longer cinematic transitions are reserved for the hero and product story. Timings below are starting points; judge actual render and tune by travel distance, visual scale and input.

| ID | Trigger / interaction | Behavior | Acceptance proof |
| --- | --- | --- | --- |
| M01 | Initial hero entry | One coordinated 550–850ms sequence: typography, source/annotation motif and genuine product visual arrive in intentional order. No hidden CTA while waiting. | Navigation recording; compare start/end and reduced-motion screenshot. |
| M02 | Scroll header and links | 180–260ms bounded surface/position change without shift; mobile nav is quick and interruptible. | Down/up and menu open/close recording; keyboard test. |
| M03 | Film stage | Muted autoplay, visible loop, pause/resume policy; stage reveal is distinct from film content. | Actual currentTime progression, loop boundary, offscreen/hidden/manual pause, rejected-play and poster fallback evidence. |
| M04 | Source-to-knowledge transformation | A 450–900ms staged action links source highlight, chapter and practice state; use spatial continuity, not unrelated fades. | Full sequence recording, reverse/interrupt and static alternative. |
| M05 | Product storytelling | Intentional UI state changes, one focal point per moment; no perpetual decoration around paragraphs. | Record actual view and state transitions. |
| M06 | Sample practice | 200–350ms natural flip/answer feedback; focus and score semantics correct. | Pointer and keyboard recording; rapid repeated interaction. |
| M07 | FAQ / menu / CTA | Small 100–280ms state feedback; accessible state immediately updated. | Open/close, hover/press, focus and touch tests. |
| M08 | Closing/footer | Deliberate visual resolution of the page motif; no endless footer animation. | Full scroll recording and readable final state. |

Native CSS/WAAPI, IntersectionObserver, visibility events and existing utilities first. Transform/opacity where practical; avoid layout thrash, unnecessary animation loops and blanket will-change. Never scroll-jack or require animation to read/interact. Add a library only with owner authorization and measured justification. Honor prefers-reduced-motion, input changes and visibility. Test performance on constrained mobile, not only a powerful desktop. Use [Emil's public motion guidance](https://emilkowal.ski/ui/agents-with-taste) and [comparison exercises](https://emilkowal.ski/ui/train-your-judgement); do not mistake a course link or skill for observed implementation.

## 7. Film motion references and original adapted prompts

Correct source: https://prompt-motion.com/ (hyphenated). The non-hyphenated promptmotion.com was a domain-sale page when researched. The gallery describes its entries as creator-shared motion prompts/skills; credits remain with their creators. Use the linked prompt pages as research. Do not import another creator's footage, soundtrack, assets or code without permission. The following project briefs are original adaptations of the observed prompt methods, not verbatim copies. Prompt pages were read; their full video playback was not verified during PRD preparation.

| Reference prompt (source/creator) | Method to learn | OmniLearn adaptation |
| --- | --- | --- |
| [Shape morphing through UI states](https://prompt-motion.com/twoclipping-5cba86), @twoclipping, 24 Sep 2026 | Continuous shape/state transitions, restrained spring response, cursor-driven actions and matching loop endpoints. | Transform one source page into a chapter list, highlighted explanation and recall card; preserve object identity and reading clarity. |
| [TanStack AI launch film](https://prompt-motion.com/howdevelop-f97920), @HowDevelop, 26 Sep 2026 | Explicit time-coded product beats, brand constraints, genuine capabilities, central safe area and editable source. | A short, accurate EdTech story with real OmniLearn UI, readable mobile crops, timed review and output requirements. |
| [Field guide site launch film](https://prompt-motion.com/deeprajo1-27fb9f), @deeprajO1, 28 Sep 2026 | Product identity and features presented through kinetic typography, motion and camera choices. | Polish the current film as a distinctive product launch, rather than a slideshow or generic dashboard flythrough. |
| [Prompt Motion showreel template](https://prompt-motion.com/templates/showreel) | One visual concept, linked shots, planned rhythm, frame review before final render. | Establish the knowledge motif and a consistent transition grammar; inspect stills at planned beats. |
| [Prompt Motion: plan/check/fix](https://prompt-motion.com/blog/fix-ai-motion-graphics-with-claude) | Storyboard, contact sheet and transition-frame checks, then targeted revisions and retained decisions. | Make film approval evidence-based and resume from documented shot decisions instead of recreating every render. |
| [Prompt Motion: reducing generic AI motion](https://prompt-motion.com/blog/make-ai-motion-graphics-look-less-ai) | Explicit exclusions and attention to continuity, timing and readable composition. | Ban effects unrelated to learning; use electric jade as a semantic accent, not a blanket glow. |

### PM-A — Film director prompt (ready to send to the motion agent)

You are the motion director for OmniLearn, an Indonesian study application. Read the approved landing art direction and the verified feature/asset manifest. First inspect the current film, editable source and the real application captures. Identify the strongest existing scenes and weak cuts, text, camera paths and loop seam. Preserve the original film as a separate artifact. Work with the approved landing typography and the existing OmniLearn logo; do not invent branded features or product screens.

Create a 25-second 16:9 product film that works entirely without audio. Concept: one learner's source material becomes structured knowledge and practice. Use a real or faithfully captured UI from the authorized revision, populated with synthetic Indonesian study content. Make the source passage, chapter organization and resulting learning task visually related. Use precise masks, shared-object movement, a restrained camera and controlled electric-jade annotation. Avoid random particles, fake AI visualizations, excessive lens effects, shaking, meaningless spins, decorative gradients on controls and unreadably fast cuts. Keep UI sharp and type readable, especially the center safe region for narrow screens.

Storyboard starting point (adjust only with a documented reason):
- 00:00–00:03: recognizable source/lesson, brief title or annotation introduces the learning problem.
- 00:03–00:07: the source moves into actual material intake; show the selected file or pasted content clearly.
- 00:07–00:12: the selected content becomes a structured lesson with meaningful chapter headings and a visible link to the original passage.
- 00:12–00:17: contextual Tutor explains one specific concept; show a deliberate readable excerpt, not fabricated live timing.
- 00:17–00:21: demonstrate active recall/quiz using verified or clearly marked synthetic example states. Do not represent the known Tutor-to-practice failure as already fixed.
- 00:21–00:25: resolve into an authentic overview or original wordmark, with a spatial transition back to the opening motif if appropriate for looping.

Before final rendering, deliver the beat/shot table (time, focal element, UI source, exact copy, camera, transition, purpose), a contact sheet with at least one legible still per shot and frame strips around the most important transitions. Compare them at desktop and phone-sized display. Correct clipping, generic template composition, tiny text, inaccurate UI, awkward pauses and incoherent camera changes. Do not render the entire final film repeatedly to test a small revision.

After shot approval, render the 1920×1080 master at stable 30fps or a justified 60fps; export an optimized web MP4 with broad browser compatibility, poster and captions/transcript. Use the existing renderer if available; otherwise propose a deterministic frame-based rendering approach in the existing toolchain before introducing dependencies. Optional audio must be original or licensed, never necessary to understand the story. Provide source/editable project if available, rendering instructions, asset provenance, measured size, exact duration/frame rate, full-decode check and actual final preview. Keep the production app dependency graph unchanged. No new external service or renderer installation without authorization.

### PM-B — Seamless centered autoplay preview prompt

Using the approved master or approved genuine captures, create a polished inline loop specifically for the centered landing stage. Preserve the 25-second original. If the full master loops elegantly, use it; otherwise propose an 8–12 second preview cut with a separate full-film action. Make each visual transition continue from the preceding composition: preserve at least one shared object, annotation line or framing relation. The ending should return to an intentionally compatible opening state, with matching position, scale and palette. Design this for mute; no sound-dependent timing. Keep the main UI large enough to understand on a phone. Show a loop-boundary strip and record at least two complete consecutive loops before approval. No abrupt logo-to-black cut, cursor teleport, repeated flash, placeholder frame or disguised film restart. Test compression on actual UI text, choose an optimized poster, document source, width, duration, codec and bytes. Do not replace the original with the short preview.

### PM-C — Browser interaction motion prompt (not a video prompt)

Implement M01–M08 for the selected landing design using the actual rendered DOM and native animation primitives where practical. Start by showing a concrete start/end state and timing diagram for the centered product reveal and document-to-knowledge sequence. Then implement real state transitions, not a prerecorded screen passed off as interactive UI. Use consistent easing, short responsive control transitions, and spatial continuity for larger objects. Make rapid re-entry, reverse scrolling, manual pause, resize, tab hiding and reduced-motion state safe. Keep navigation, CTA and text usable even when animation or JavaScript fails. Capture actual interaction video and compare it with the approved storyboard. Inspect rendered frames; fix only evidenced weaknesses. Do not call the page complete because animation CSS exists.

### Film and motion evidence checklist

- Source inventory, current film inspection and actual availability of editable project.
- Two alternative opening/closing treatments if the original is weak, with reasons.
- Approved shot table, contact sheet, transition strips and loop-boundary proof.
- Actual rendered video, readable UI in phone-size crop, posters/captions/transcript, original preserved.
- Playback lifecycle tests: visible autoplay, mute, loop, manual pause, offscreen/hidden pause, eligible resume, no automatic resume after manual pause, explicit playback on reduced-motion path, error fallback.
- Record output size, dimensions, frame rate, duration and decode validation. Confirm browser playback and real motion, not just FFmpeg completion.
- Third-party license/credit record. Do not falsely claim any reference clip was viewed or reproduced.

## 8. Implementation and performance constraints

Preserve the existing stack and application behavior. Inspect relevant route, theme and asset contracts before changing code. Scope styles to landing. Use local appropriately licensed WOFF2 and optimized images/video; do not ship third-party reference media. Keep rendering dependencies out of production; no unapproved new framework, CDN, heavy effect engine or tracking.

Make the initial page usable without the film. Reserve media dimensions and avoid a blocking animation gate. Target LCP <= 2.5s, CLS <= 0.1 and INP <= 200ms where representative field data exists. Report lab test device/network conditions separately; do not equate a local benchmark with field Core Web Vitals. Record total asset weight, poster and video bytes and playback behavior. Optimize the existing media, with a useful target for a short loop around 1–3MB if quality permits; the complete master may need more. Do not reduce legibility to meet a number. Check battery/resource cost, mobile smoothness and no persistent offscreen animation.

Accessibility target: applicable WCAG 2.2 AA, with visible focus, contrast, semantic landmarks, valid heading order, accessible controls, appropriate target sizes, keyboard and zoom support, captions/transcript and user control over continuous movement. No claim of full compliance without evidence.

## 9. Execution phases and owner gates

LP-01 — Reference lock and three working visual explorations.
1. Read AGENTS landing rules, memory capsule and state; verify branch, status, baseline and PRD blob identity. Reuse prior findings; inspect changed files or missing evidence only.
2. Capture current landing from navbar to footer, desktop/mobile, both themes. Inspect actual reference frames and original film. Write the evidence map and concise asset inventory. Mark blocked references honestly.
3. Use ui-ux-pro-max design-system/typography/motion guidance; if the search script exists, run a targeted query such as "education software premium editorial futuristic" with proposed variance 8, motion 8, density 4. Record actual output and reasoned choice, not a fabricated search result; do not overwrite an existing master design system without authorization.
4. Build A/B/C as isolated, browser-working hero + centered film prototypes, each with true typography, distinct composition and at least two observable motion interactions. For each also provide a full-page storyboard covering S01–S09. Do not spend time implementing three full pages or touch production landing files yet.
5. Provide desktop/mobile actual screenshots, short interaction recordings, font proof, working accessible preview and comparison with specific design critique. Record reference limitations. If no independent reviewer is available, say SELF-REVIEW / INDEPENDENT PENDING.
STOP: owner selects a direction, or rejects all. Do not treat this PRD as approval of an actual visual design.

LP-02 — Selected full-page preview.
- Implement selected full page in isolation, including S01–S09, M01–M08 and actual film playback.
- Apply PM-A/B/C as appropriate. Show storyboard/contact sheet before expensive final film render; preserve original video. Review selected film and full page.
- Capture actual full-page desktop/mobile light/dark stills and full-scroll video, plus motion interaction evidence. Independent reviewer provides specific before/after critique; fix identified issues.
STOP: owner accepts full rendered preview and motion. Do not port just because hero was approved.

LP-03 — Production integration.
- After approval, port selected landing into actual landing files only. Check no unintended authenticated-app styling, route, data or security changes.
- Run build/lint, focused landing and relevant app regression tests; produce preview for exact candidate SHA with screenshots and real browser behavior. Keep reference evidence aligned with candidate.

LP-04 — Independent verification and release.
- Independent reviewer (ChatGPT dot or authorized QA) checks exact candidate, not just screenshots. Verify table below and fix confirmed landing regressions.
- Obtain owner visual approval of exact candidate and separate authorization to merge/release. Preserve rollback references, use repository's normal PR/merge workflow, verify CI/deployment status and smoke-test public landing when accessible.
- Do not bypass critical security issues; do not claim unrelated live Gemini/Firebase/OCR/speech verified. Do not make unrelated live-integration tests a blanket gate for isolated landing visuals.
STOP after scoped release or documented blocker. Dashboard redesign requires a separate task.

## 10. Acceptance matrix and rejection conditions

| Gate | Observable evidence |
| --- | --- |
| Art direction | Distinct visual identity, original knowledge motif and product-led composition; owner accepts actual page, not a score. No rejected centered-neon template. |
| Typography | Real comparison renders; license, actual fonts loaded, readable Indonesian copy and no overflow/fallback misrepresentation. |
| Section quality | Actual full-page captures, individual section scrutiny including footer, coherent spacing and authentic product visuals. |
| Responsive | 320, 390, 768, 1024, 1440, 1920 CSS-pixel widths; both themes; desktop and mobile screenshots; no clipped controls or horizontal overflow. |
| Motion | M01–M08 recordings or explicit not-applicable evidence; runtime behavior, input interruption and reduced-motion checks. |
| Film | Actual video progression and loop boundary, manual pause/visibility behavior, poster/error fallback, complete film preservation, readable master and preview. |
| Functional | CTA/app entry, anchors, keyboard menu, theme, demo quiz/card, FAQ, actual footer links; no unintended app changes. |
| Accessibility | Keyboard/focus, contrast, semantic labels, zoom, captions/transcript, continuous-motion controls and static alternative. |
| Performance | Asset sizes, layout shifts, loading/interaction measurements, mobile conditions and limitations reported honestly. |
| Engineering | Exact SHA, build/lint/tests and actual commands/results, isolated change list. |
| Final approval | Owner accepts candidate and independent reviewer supplies specific evidence; tests alone cannot satisfy this gate. |

Status: PASS / FAIL / BLOCKED / NOT TESTED / NOT APPLICABLE (with reason). Hard fails: generic centered-black template; invisible required motion; copied reference identity; fake product screenshots/claims; inaccessible controls; unreadable typography; broken mobile/desktop; empty or missing footer; autoplay without pause; owner rejection; unapproved production edits; fabricated evidence. Judge composition and motion visually, do not assign arbitrary perfect scores.

## 11. Agent roles, skills and execution discipline

One primary design/implementation agent; one independent reviewer when genuinely available. The motion director may be a phase of the design agent, not a new parallel implementation branch. Reviewer should not write the design it approves. Reuse existing work and inspect exact diffs.

LP-01: ui-ux-pro-max, impeccable, design-taste-frontend/frontend-design (select relevant 1–3 per phase). LP-02: landing design/motion guidance, antislop companions as needed. LP-03: ponytail and actual code graph or targeted caller search. LP-04: playwright-cli, verify-and-stop, independent critique. Use available agentmemory and caveman for durable decisions and compact reports. Do not repeatedly reload every skill or claim an unavailable tool ran. No unnecessary package/skill installation.

## 12. Durable project memory / context budget

Authoritative docs: this PRD; LANDING-MEMORY.md (stable decisions, exclusions, lookup map); STATE-LANDING.md (short current stage, actual SHAs, evidence, blockers, next authorized action). Root AGENTS.md contains landing-specific routing. Git remains the durable source of truth, not a chat summary.

At a fresh session read AGENTS landing section, memory capsule, and current state. Check git status/HEAD and current PRD Git blob ID. For first execution or a changed PRD version, read the complete canonical specification once and record its blob ID; on resume with unchanged version, read only the authorized phase and affected acceptance sections if needed. In a continuing session reuse the already-read instructions. If the PRD or state changed, compare relevant diffs and reconcile; never skip necessary source inspection or trust stale memory.

Use project-scoped agentmemory tools if actually present: search existing landing decisions before work, save non-obvious settled decisions with reasons and file pointers, and record owner corrections as lessons. No credentials, personal data, raw learner materials or reference attachments in memory. If no service is installed, Git capsule/state/handoffs are the supported fallback. No claims of memory storage, native token-cache hits or savings unless measured. Do not install services or hooks just for this task. Keep state roughly <=60 lines and update at every stop gate, not every minor tool call. Read code via relevant paths/targeted callers; do not scan unrelated branches or regenerate existing repo graphs needlessly.

## 13. Deliverables, owner handoff and first command

- PRD-LANDING-V4.md (canonical).
- LANDING-MEMORY.md and STATE-LANDING.md (committed short resume context).
- LANDING-REFERENCE-EVIDENCE.md (observations, URLs and proof paths).
- LANDING-MOTION-EVIDENCE.md (shot table, selected choices, film/interaction evidence, measurements).
- Isolated preview paths, actual screenshots and recordings with viewport/theme/URL/revision/test conditions. Keep bulky evidence and external images in appropriate authorized locations, not production assets.
- Each checkpoint: DONE / VISUAL / MOTION / TESTED / BLOCKED / COMMIT / NEXT. Include evidence pointers and actual revision; distinguish observed vs reported. No claim that a plan is an implementation.

Immediate authorized task when owner sends the start instruction: LP-01 only. Produce actual visual explorations and the centered film treatment; no production file edits, no main merge, no manual deployment, no app redesign. Stop for owner selection. Future phase authorization is explicit.
