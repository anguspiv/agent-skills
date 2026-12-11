You need two of these eight items for Friday: the folder-to-PDF command (#1) and its tests (#7). Add a single fixed print style, cut down from the theme system (#2). The other five don't help hand the client one PDF, so they wait. That leaves two tickets, below.

**Goal:** "hand them my project notes as one PDF" at the client meeting on Friday.

| item | decision | why | what would bring it back |
| --- | --- | --- | --- |
| 1. `notewell export <folder> --pdf out.pdf` | keep | This is the deliverable for Friday. | |
| 2. Theme system (`--theme` light/dark/print) | narrow: one built-in print stylesheet, no `--theme` flag | The client needs one readable PDF. A dark theme or a theme choice doesn't change that. | Users asking for other looks, or for their own styling |
| 3. Plugin API for custom exporters | cut | Nobody but you exports on Friday. | Someone outside the project asks to write their own exporter |
| 4. DOCX and EPUB output | later | The client asked for a PDF. | A client or user asks for another format |
| 5. Table of contents page | later | One PDF of notes works without a TOC for a single meeting. | The PDF runs long enough that the client can't find their way around it |
| 6. Progress bar for large folders | cut | You export one folder once, and you can wait for it. | Exports of real folders take long enough that people think it has hung |
| 7. Tests for the PDF export | keep, inside ticket 1 | They show the command works before you rely on it Friday. | |
| 8. `--watch` mode | later | You export once before the meeting. | Repeated exports while editing turn into a regular workflow |

Check what exists before building this: use simpsons-did-it. The candidate to check first takes no new code: join the notes, open the HTML from `renderNote` in a browser, and use Print to PDF. Existing md-to-PDF tools (pandoc, `md-to-pdf`) can also get you through Friday if an agent's ticket slips. This check is the first step of ticket 1, not a ticket of its own. Your own command is still worth building because you want it in notewell. The tools above are a fallback, not a replacement.

## Tickets

**1. `notewell export <folder> --pdf <file>` writes one PDF of a folder's notes**
- First step: run the simpsons-did-it check on HTML-to-PDF options. Pick the engine, which is likely a headless-Chromium library added as a runtime dependency next to `commander` and `undici`.
- Reads the `.md` files in `<folder>`, renders each with `renderNote`, joins them in order with a page break between notes, and writes one PDF to `<file>`.
- Day-one cases it handles:
  - Images and links with paths relative to the note resolve correctly.
  - A missing folder, or a folder with no `.md` files, exits non-zero with a clear message.
  - Non-markdown files in the folder are skipped.
  - An existing output file is overwritten.
- Tests: running export on a fixture folder with 3 notes gives a PDF that has 3 notes' worth of text in order. A missing folder and an empty folder each return a non-zero exit.
- **Done when:**
  - `pnpm test` passes.
  - `pnpm notewell export test/fixtures/notes --pdf /tmp/out.pdf` writes a file that opens in a PDF viewer and shows every fixture note in order, each starting on a new page, with its images visible.
  - `pnpm notewell export does-not-exist --pdf /tmp/x.pdf` prints an error and exits 1.

**2. Built-in print stylesheet for the PDF**
- One fixed stylesheet applied during export:
  - readable body font and margins
  - code blocks that wrap instead of getting cut off at the page edge
  - headings that don't end up alone at the bottom of a page
- No flag and no theme choice. Keep the CSS in its own file so a theme system could swap it out later.
- **Done when:**
  - Exporting the fixture folder gives a PDF where a long code line wraps inside the margin. You can see this in the fixture note that has a 200-character line.
  - `pnpm test` still passes.

## Open questions (blocking ticket 1)

1. **What order should the notes go in?** Default: alphabetical by filename, so you control the order by naming the files `01-intro.md`, `02-...`.
2. **Should subfolders be included?** Default: top-level `.md` files only.
3. **Is a ~150 MB headless-Chromium dependency OK?** Default: yes, for Friday. You can revisit it after the meeting.

Handoff: use writing-issues to file these two tickets for the agents.
