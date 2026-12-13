# PowerPoint Studio

A zero-cost, reproducible PPTX authoring and QA toolkit, isolated from the Android applications in the parent repository.

## Included capabilities

- PptxGenJS-powered editable text, shapes and native PowerPoint charts.
- Hardened HTTPS image ingestion with public-address DNS checks, redirect-by-redirect validation, strict content types and streamed 20 MB limits.
- JSON-driven authoring engine with 18 layouts: `cover`, `section`, `bullets`, `split`, `quote`, `stats`, `chart`, `timeline`, `image`, `video`, `cards`, `comparison`, `big-number`, `hero-image`, `image-text`, `process`, `table`, `closing`.
- Eight visual themes: `midnight`, `light`, `editorial`, `neon`, `obsidian`, `crimson`, `aurora`, `paper`. Six art-direction presets: `cinematic`, `editorial`, `swiss`, `brutalist`, `minimal`, `data-story`.
- Per-slide native fade, push and wipe transitions.
- Speaker notes; local photos or direct HTTPS image URLs, with crop/contain positioning, alt text, captions and source credits.
- Dedicated video slides with embedded local MP4/M4V/MOV/MPG files, plus YouTube embed links for Microsoft 365.
- Structural PPTX validation, full Open Packaging Convention relationship/media audit, geometry checks, font-aware text-overflow estimation, accessibility/readability checks (image descriptions, tiny text, and explicit color contrast), and LibreOffice/Poppler rendering checks.
- GitHub Actions build that publishes PPTX, PDF and PNG artifacts.
- A five-slide showcase plus an 18-slide Formula 1 sample.

## Design knowledge and agent workflow

- [Professional Presentation Playbook](docs/PROFESSIONAL_PRESENTATION_PLAYBOOK.md) — narrative, art direction, composition, media, charts, review loop, quality checklist.
- [Research Catalog](docs/RESEARCH_CATALOG.md) — open-source generators, professional AI presentation galleries, papers, and adoption guidance.
- [AGENTS.md](AGENTS.md) — required workflow instructions for agents working on this project.

## Run locally

Requires Node.js 20+ and LibreOffice/Poppler for the full render test.

```bash
cd PowerPointStudio
npm install
npm test
```

## Generate a custom deck

Copy `examples/demo.json`, edit its text and data, then run:

```bash
node src/build-deck.mjs examples/demo.json dist/my-presentation.pptx
```

The JSON structure is defined in `schemas/deck.schema.json`. Set the deck-level `style` to `cinematic`, `editorial`, `swiss`, `brutalist`, `minimal`, or `data-story`; choose a color `theme` separately. Each slide may include `notes` and `transition`. The `image`, `image-text`, `hero-image`, and image-backed `cover` layouts accept a local image path relative to the JSON file or a direct HTTPS image URL. It supports `x`, `y`, `w`, `h`, `fit` (`cover`/`contain`), `alt`, `imageCaption`, and `imageCredit`.

The `video` layout accepts either a local video file (`video`, embedded into the PPTX) or a YouTube embed URL (`videoUrl`, online playback in supported Microsoft 365 versions). Use MP4/H.264 for the broadest compatibility. Example:

```json
{
  "type": "video",
  "title": "Race highlights",
  "video": "media/race-highlights.mp4",
  "videoCaption": "Race highlights — licensed footage"
}
```

Or for a YouTube embed:

```json
{
  "type": "video",
  "title": "Onboard lap",
  "videoUrl": "https://www.youtube.com/embed/VIDEO_ID"
}
```

Direct HTTPS image URLs are downloaded during generation and embedded into the PPTX (20 MB per-image limit; JPEG, PNG, GIF, WebP and TIFF content types). Downloads reject private/non-public IP destinations, revalidate every redirect, and enforce the byte limit while streaming. Use stable direct image-file URLs, not search-result or webpage URLs. Include creator/license information in `imageCredit` and ensure you have rights to reuse the media.

## Quality gates

1. `scripts/preflight.mjs` checks slide count, canvas bounds, chart data, layout requirements and likely text-density problems. `scripts/layout-audit.mjs` inspects object geometry and text-density risks. `scripts/font-audit.mjs` estimates text fit using per-run font sizes, character-width classes, paragraph wrapping and text-box insets; it reports likely overflow and inventories fonts. `scripts/accessibility-audit.mjs` checks image alternative descriptions, very small text, and contrast where explicit foreground/background colors can be paired. `scripts/package-audit.mjs` walks every internal OPC relationship, verifies target parts, inventories media/notes, and checks transition effects. Run `npm test` for the full gate.
2. JSON Schema validation rejects unsupported slide data. The PPTX package validator checks core Office parts, slide XML, relationships, and 16:9 dimensions.
3. CI opens each generated deck in LibreOffice and exports PDF and per-slide PNG files.
4. The render test checks that the PDF page count and PNG count match the slide count.
5. A final human review in PowerPoint is still recommended for typography, image crop and cross-version rendering.

## Dependency security

The project pins an override for the transitive `image-size` package to a patched release because the upstream PPTX dependency currently declares an affected version. CI runs `npm audit --audit-level=high` before building.

## Limits

- Per-object entrance animations, motion paths and timeline choreography are not implemented; only slide-level transitions are supported.
- The generator embeds direct HTTPS image URLs but does not provide an in-app image search browser; choose a direct image URL and record its license/creator.
- Embedded local video playback depends on the viewer's PowerPoint version and installed codecs; online YouTube embeds require Microsoft 365/Office 365 and internet access.
- Local images/videos must be supplied by the user and must have appropriate usage rights.
- LibreOffice rendering is a strong smoke test, not a guarantee of identical Microsoft PowerPoint rendering.
- No paid API key is required for the current generator or CI pipeline.

## Next improvements

- Add a searchable, license-aware media library and attribution manifests.
- Add pixel-based visual regression thresholds.
- Add optional local LLM integration without making the build depend on an external API.


### Evidence and accessibility metadata

For chart slides, set `chart.source` to a concise source citation or explicitly state that values are illustrative. The source is rendered on-slide and the content preflight warns when it is missing. Supply meaningful `alt` text for every image and a `videoCaption` fallback for video slides. The accessibility audit also reports missing image descriptions and very small text.
