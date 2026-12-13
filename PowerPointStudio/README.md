# PowerPoint Studio

A zero-cost, reproducible PPTX authoring and QA toolkit, isolated from the Android applications in the parent repository.

## Included capabilities

- PptxGenJS-powered editable text, shapes and native PowerPoint charts.
- JSON-driven authoring engine with 10 slide layouts: `cover`, `section`, `bullets`, `split`, `quote`, `stats`, `chart`, `timeline`, `image`, `closing`.
- Four visual themes: `midnight`, `light`, `editorial`, `neon`.
- Per-slide native fade, push and wipe transitions.
- Speaker notes and local image placement.
- Structural PPTX validation and LibreOffice/Poppler rendering checks.
- GitHub Actions build that publishes PPTX, PDF and PNG artifacts.
- A five-slide showcase plus a nine-slide Formula 1 sample.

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

The JSON structure is defined in `schemas/deck.schema.json`. Each slide may include `notes` and `transition`. The `image` layout accepts a local image path relative to the JSON file.

## Quality gates

1. JSON Schema validation rejects unsupported slide data.
2. The PPTX package validator checks core Office parts, slide XML, relationships, and 16:9 dimensions.
3. CI opens each generated deck in LibreOffice and exports PDF and per-slide PNG files.
4. The render test checks that the PDF page count and PNG count match the slide count.
5. A final human review in PowerPoint is still recommended for typography, image crop and cross-version rendering.

## Dependency security

The project pins an override for the transitive `image-size` package to a patched release because the upstream PPTX dependency currently declares an affected version. CI runs `npm audit --audit-level=high` before building.

## Limits

- Per-object entrance animations and motion paths are not implemented; only slide-level transitions are supported.
- Embedded video authoring and automatic web image search/import are not yet included.
- Local images must be supplied by the user and must have appropriate usage rights.
- LibreOffice rendering is a strong smoke test, not a guarantee of identical Microsoft PowerPoint rendering.
- No paid API key is required for the current generator or CI pipeline.

## Next improvements

- Add layout overflow and text-fit diagnostics.
- Add licensed image import and attribution manifests.
- Add pixel-based visual regression thresholds.
- Add optional local LLM integration without making the build depend on an external API.
