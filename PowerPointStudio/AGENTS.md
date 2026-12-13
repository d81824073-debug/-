# PowerPoint Studio — Agent Instructions

Before creating or revising any deck, read:
- docs/PROFESSIONAL_PRESENTATION_PLAYBOOK.md
- docs/RESEARCH_CATALOG.md when selecting styles, workflows, or tooling.

Required workflow:
1. Define audience, purpose, central message, narrative mode, and delivery density.
2. Build a slide-by-slide storyboard before layout.
3. Choose one distinctive art direction (`cinematic`, `editorial`, `swiss`, `brutalist`, `minimal`, or `data-story`); keep the visual system coherent but vary layouts by content.
4. Avoid generic AI aesthetics: do not default to identical rounded-card grids, decorative gradients, random icons, fake metrics or filler. Use asymmetric/editorial composition, specific visual metaphors, authentic photos, meaningful diagrams and evidence-backed charts; track sources and licenses.
5. Keep PPTX objects editable where practical.
6. Render every slide to images/PDF; inspect both contact sheet and individual slides.
7. Run structural validation and fix clipping, overlap, broken media, poor crops, unreadable labels, and weak hierarchy.
8. Run `npm test`, including `preflight`, package validation, layout geometry audit and LibreOffice rendering. Fix every error and review density warnings.
9. Do not describe a deck as fully tested until rendering and validation have actually passed.
10. Disclose client-specific limitations for video, fonts, transitions, and animations.

Do not copy third-party code or templates without checking their license. Research notes are guidance, not a license grant.