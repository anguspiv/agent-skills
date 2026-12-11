Three of your eight items are needed for Friday: the folder export, one print style, and its tests. The other five can wait, and the tickets below cover only those three.

**Goal:** hand your client your project notes as one PDF at Friday's meeting.

| # | Item | Call | Why | What would bring it back |
| --- | --- | --- | --- | --- |
| 1 | `notewell export <folder> --pdf out.pdf` | keep | This is the goal. It's split into two tickets so a PDF is possible even before the PDF engine is chosen. | |
| 2 | Theme system (light, dark, print, `--theme`) | narrow | The client needs the PDF to look clean on the page, not a choice of themes. Narrowed to one built-in print stylesheet with no flag. | You or a client asks for a different look |
| 3 | Plugin API for exporters | later | Nobody else is writing exporters before Friday | A second exporter that you don't want to ship in core |
| 4 | DOCX and EPUB output | later | The client is getting a PDF | A client asks for an editable or e-reader copy |
| 5 | Table of contents page | later | One PDF meets the goal without it | The exported folder is long enough that the client needs to navigate it |
| 6 | Progress bar | cut | Your own folder exports once, and you'll be watching it run | An export takes long enough that it looks hung |
| 7 | Tests for the PDF export | keep | They show the export is correct before a client sees it | |
| 8 | `--watch` mode | later | You export once for one meeting | Re-exporting by hand becomes a regular chore |

## Tickets

**1. `notewell export <folder> --html out.html`: combine a folder into one print-ready HTML file**
- Read the `.md` files directly in `<folder>` in filename order. Render each one with the existing `renderNote` and join them into one HTML document, with a page break between notes and one embedded print stylesheet (item 2, narrowed).
- Day-one cases:
  - Skip files that aren't `.md`.
  - If the folder doesn't exist or has no notes, exit non-zero with a clear message.
  - Rewrite relative image paths so they still resolve from the output file.
  - Don't silently overwrite an existing output file.
  - Print the list of notes included, so you can check that no private draft goes to the client.
- Tests (item 7): a fixture folder with two notes, one image and one non-`.md` file. The test checks note order, the page break, the skipped file and the empty-folder error.
- No new dependency. This ticket is your Friday fallback: open the file in a browser, choose Print, then Save as PDF.
- **Done when:** `pnpm test` passes, and `notewell export fixtures/notes --html /tmp/out.html` lists the included notes. Opening `/tmp/out.html` and printing to PDF gives one document with each note starting on a new page and images showing.

**2. `--pdf out.pdf`: write the PDF directly**
- Feed the HTML from ticket 1 to the PDF engine you pick (see the question below). Before writing code, check whether a ready-made Markdown/HTML-to-PDF tool already does this well enough to wrap.
- Day-one cases: exit non-zero with a clear message if the engine or browser is missing. Same overwrite rule as ticket 1.
- Tests (item 7): export the fixture folder to PDF. The test checks that the file has one page per short note, or more, and that text from each note can be extracted.
- **Done when:** `pnpm test` passes, and `notewell export fixtures/notes --pdf /tmp/out.pdf` produces a PDF that opens and matches the printed output from ticket 1.

## Open question

1. **Which PDF engine?** You decide, and ticket 2 waits for your answer. Ticket 1 doesn't. Today notewell's only runtime dependencies are `commander` and `undici`. The options I can see:
   - a headless-Chromium library, which prints the HTML exactly as a browser would but is a large install
   - an external tool such as pandoc that users must install themselves
   - a pure-JS PDF library, which is small but would not reuse `renderNote`'s HTML
