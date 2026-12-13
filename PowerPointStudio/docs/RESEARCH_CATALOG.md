# Presentation Generation Research Catalog

Research snapshot: 2026-12-13. Living reading list; upstream projects change.

## Open-source systems
- PPT Master — AI-native editable PPTX; strategy-first workflow, narrative modes, style/template distillation, native OOXML, animations, speaker notes. https://github.com/hugohe3/ppt-master
- PPT Master Examples — real generated decks in editorial, technical blueprint, corporate, pixel-art, and data-journalism styles. https://github.com/hugohe3/ppt-master-examples
- Presenton — self-hosted AI slide product; template gallery, prompt/document input, editing, custom templates, editable PPTX/PDF. https://github.com/presenton/presenton
- PPTAgent — research/agentic generation; reference-deck analysis and iterative editing. https://github.com/icip-cas/PPTAgent
- Huashu Design — agent-oriented design system, broad style library, real imagery, web/PPT/video outputs. https://github.com/alchaincyf/huashu-design
- Frontend Slides — animated HTML presentation skill; fixed 16:9 stage, distinctive art direction, motion restraint, style previews. https://github.com/zarazhangrui/frontend-slides
- Slidev — Markdown/Vue developer presentations, diagrams, code, math, presenter mode. https://github.com/slidevjs/slidev
- reveal.js — browser-native transitions, fragments, nested sections, presenter view, plugins. https://github.com/hakimel/reveal.js
- Marp — reproducible Markdown-to-slide authoring. https://github.com/marp-team/marp
- PptxGenJS — native PowerPoint generation library. https://github.com/gitbrent/PptxGenJS
- OpenPresentation / OPF — structured deck format, design checks, rendering, agent workflows. https://github.com/OpenPresentation/opf
- SlidePoise — agentic, free-form visual design, editable PPTX, semantic planning and rendered critique. https://github.com/henryhyw/slidepoise
- siril9/presentation-skill — source-first JSON decks, native charts, editable output and rendered visual QA. https://github.com/siril9/presentation-skill
- PoplarPoplar/presentation-skill_-PPTskill — geometry, text-fit, overlap, contrast, placeholder and rendered visual QA gates. https://github.com/PoplarPoplar/presentation-skill_-PPTskill
- Noi1r/powerpoint-skill — paper-to-deck workflows, diagrams, math, proofreading and visual audit. https://github.com/Noi1r/powerpoint-skill

## Professional presentation examples and portfolios
- Liegeois Designs — executive, investor, keynote, healthcare and corporate presentation case studies: https://www.liegeoisdesigns.com/work
- Pixel Presentation — resort, Nike product storytelling, investor decks, 3D and animated PowerPoint examples: https://www.pixelpresentation.com/work
- Apple's 2007 iPhone keynote (historical product-launch storytelling): https://www.appleeventsarchive.com/
- Hans Rosling, “The best stats you've ever seen” — narrative data visualization: https://www.ted.com/talks/hans_rosling_the_best_stats_ever_seen
- Anna Rosling Rönnlund, Dollar Street — documentary photography used as data evidence: https://www.ted.com/talks/anna_rosling_ronnlund_see_how_the_rest_of_the_world_lives_organized_by_income

## Professional AI product examples
- PPT Master live examples: https://hugohe3.github.io/ppt-master-examples/
- Presenton template gallery: https://presenton.ai/explore
- Gamma: https://gamma.app/
- Beautiful.ai: https://www.beautiful.ai/
- Canva presentations: https://www.canva.com/presentations/
- Genspark AI Slides: https://www.genspark.ai/
Use public galleries as visual references, not proof that one model is universally more powerful. Demo decks are selected outputs, not controlled model benchmarks.

## Papers and design references
- Awesome Presentation Generation (papers, projects, datasets, commercial products): https://github.com/xubinrui/Awesome-Presentation-Generation
- OpenPresentation slide design principles: https://www.openpresentation.org/docs/reference/slide-design-principles
- RSNA presentation best practices: https://www.rsna.org/-/media/files/rsna/annual-meeting/preparing-to-attend/faculty-and-presenter-resources/rsna-2023-presentation-best-practices-v2.pdf
- PPTAgent: https://arxiv.org/abs/2501.03936
- AutoPresent: https://arxiv.org/abs/2501.00912
- EvoPresent: https://arxiv.org/abs/2510.05571
- PreGenie: https://arxiv.org/abs/2505.21660
- DeepSlides: https://arxiv.org/abs/2605.26451
- University of Wisconsin presentation design handout: https://designlab.wisc.edu/wp-content/uploads/sites/548/2021/10/Design-Principles-for-Presentations_CA-100_Handout_F21.pdf

## Selection guidance for PowerPoint Studio
1. Keep PptxGenJS as the lightweight, editable PPTX renderer.
2. Adopt narrative planning, separation of story and visual style, reference-template analysis, and iterative reviewer loop from PPT Master/PPTAgent.
3. Borrow gallery/preview and template-customization ideas from Presenton.
4. Use HTML/Slidev/reveal.js as optional companions when native PPTX cannot express an effect reliably.
5. Implement media search/import only with source attribution, rights metadata, and stable downloads.
6. Add geometry/text-fit/media validation before expanding slide templates.
7. Evaluate outputs by rendered slides, not star counts or README claims.
8. Treat visual authenticity as a system property: distinct layouts, evidence-led images, art direction, restrained decoration and intentional rhythm; do not rely on random variation.
9. Run geometric and content QA before visual inspection; then inspect rendered slides and perform at least one fix-and-render cycle.

## Licensing caution
Repositories have different licenses and dependencies. Read upstream LICENSE/notices before copying code, templates, screenshots, fonts, or media. This catalog records concepts and links; it does not vendor third-party source.

## 2026-12-13 — Native object animation feasibility

- The installed production dependency remains upstream `pptxgenjs@4.0.1`; its documented API covers slide transitions but does not expose a native object-build animation API.
- A separate fork, `@shbernal/pptxgenjs@11.0.0`, documents `slide.addAnimation()` with preset effects and triggers, but its own npm page marks the package deprecated/unmaintained, states it is a hard fork detached from upstream, and requires Node.js 24+. The current project CI and runtime target Node 22.
- Decision: do not replace the stable production dependency with an abandoned fork or raise the runtime floor just to claim animation support. Treat object-level animation as a separately engineered OOXML feature: use PowerPoint-generated fixtures, preserve shape IDs, validate `p:timing` and relationships, and test actual PowerPoint/LibreOffice behavior before exposing it as supported.
- Keep the existing transition support and document the limitation until a deterministic, cross-client-tested implementation exists.
- References: PptxGenJS upstream package/API; `@shbernal/pptxgenjs` npm package and its animation API documentation.
