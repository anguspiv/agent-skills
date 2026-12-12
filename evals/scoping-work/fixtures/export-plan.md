You are an agent working on notewell, a Node 22 TypeScript CLI (ESM, pnpm) that syncs markdown notes to a server. It already renders a note to HTML with `renderNote(md): string` in `src/render.ts`. Runtime dependencies today: `commander` and `undici`.

The owner typed in chat:

"I have a client meeting Friday and need to hand them my project notes as one PDF. Here's my plan for the export feature, break it down into tickets I can hand to agents tomorrow:

1. `notewell export <folder> --pdf out.pdf` that combines the notes in a folder into one PDF
2. A theme system with light, dark and 'print' themes, selectable with `--theme`
3. A plugin API so people can write their own exporters
4. DOCX and EPUB output alongside PDF
5. A table of contents page at the front
6. A progress bar for large folders
7. Tests for the PDF export
8. A `--watch` mode that re-exports when a note changes"

Task: reply to the owner.
