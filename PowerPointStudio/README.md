# PowerPoint Studio

A zero-cost, reproducible PPTX generation starter isolated from the Android applications in the parent repository.

## What is included

- **PptxGenJS** for native, editable PowerPoint text, shapes, charts, layouts and media placement.
- A five-slide 16:9 visual showcase in Russian with a dark cinematic design system.
- **Structural QA** that opens the PPTX ZIP package, checks essential Office parts, slide XML, and slide relationship targets.
- **Render smoke test** using LibreOffice and Poppler to export a PDF and per-slide PNG previews, then compare rendered page count with the PPTX slide count.
- **GitHub Actions** build that generates and validates the deck and publishes it as a downloadable workflow artifact.

## Run locally

Requires Node.js 20+.

\`\`\`bash
cd PowerPointStudio
npm install
npm test
\`\`\`

Output: \`dist/showcase.pptx\`.

## Architecture

1. Research and narrative planning happen before slide production.
2. Content is represented as slide-level data and designed with a consistent grid, hierarchy, typography and color tokens.
3. PptxGenJS creates editable PowerPoint elements rather than flattening every slide into an image.
4. The validator checks package structure and broken internal slide relationships.
5. The CI render smoke test confirms that LibreOffice can open and render the deck and creates PDF/PNG previews. A human visual review in PowerPoint or LibreOffice is still required before delivery.

## Zero-cost operating model

The generator and CI use open-source packages, LibreOffice, Poppler and GitHub-hosted runners. No paid API key is required to build or render the included showcase. AI-assisted research, image generation, or local model inference are optional separate stages; they are not silently assumed to be free.

## Important limits

- Structural validation cannot guarantee that every font is installed or that every slide renders identically across Office versions.
- PptxGenJS is used here for editable slide construction. Complex PowerPoint-native entrance animations and transitions need a separate authoring/validation path; this starter does not claim to generate them.
- Use properly licensed photographs/video assets and keep source/attribution notes with the project.
- Do not place API keys or credentials in the repository.

## Next extension points

- Add a content JSON schema and reusable slide-layout library.
- Add image search/import with license and attribution tracking.
- Add LibreOffice PDF rendering plus slide-image visual review in CI.
- Add optional local LLM integration through Ollama/Presenton where the machine has enough RAM/CPU.
