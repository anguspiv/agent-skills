Short version: what you need for Friday is items 1 and 7, plus maybe 5. The other five are a separate project, and starting them now puts the PDF at risk. Below are tickets for the Friday cut, the items I'd park, and three questions I need answered before agents start.

## What I'd build before Friday

**Approach:** `renderNote` already gives us HTML, so the cheapest route to a good PDF is to join the rendered notes into one HTML document and print it with headless Chromium (Puppeteer or Playwright). That keeps code blocks, tables and links looking the way they already do. The cost is a large new dependency (about 150 MB of Chromium download), next to the only two you have today, `commander` and `undici`. I need your OK on that. The alternative is a pure-JS PDF library, but then we'd have to lay out text ourselves instead of reusing `renderNote`. That's much more work and looks worse, so I wouldn't do it for Friday.

### Ticket 1: Combine a folder into one HTML document
- New `src/export/collect.ts`: read the `.md` files in `<folder>`, sort them by filename (see question 1), and run each through `renderNote`.
- Wrap the results in a single HTML document with one print stylesheet. Each note starts on a new page (`break-before: page`) and its filename is the heading if the note has no H1.
- Pure function, no new dependencies. Returns an HTML string.
- **Done when:** given a fixture folder of 3 notes, it returns one HTML string with the 3 notes in order and page breaks between them.

### Ticket 2: `notewell export <folder> --pdf <out.pdf>` command
- Depends on Ticket 1.
- Add the `export` subcommand with `commander`. Feed Ticket 1's HTML to headless Chromium and write A4/Letter PDF output with sensible margins and page numbers in the footer.
- Errors: folder missing, folder has no notes, output path not writable. Each gives a clear message and a non-zero exit code.
- Relative image paths in notes need to resolve against the note's folder. Set the page base URL or inline the images.
- **Done when:** running the command on a real notes folder gives a PDF you'd be happy to hand to a client.

### Ticket 3: Tests for the export
- Can run alongside Ticket 2 once Ticket 1 is merged.
- Unit tests for Ticket 1: ordering, page breaks, empty folder, non-`.md` files ignored.
- One end-to-end test that runs the command on a fixture folder and checks a valid PDF comes out: the file starts with `%PDF`, has the expected page count, and contains the note titles as text. Don't compare against image snapshots, because they break every time a font changes.

### Ticket 4 (stretch, only if 1–3 are done by Wednesday): Table of contents
- Put a TOC page at the front listing note titles. Make the entries links to each note's anchor (Chromium keeps those as internal PDF links).
- Page numbers in the TOC are harder with Chromium and I'd leave them out for now. Linked titles are enough for a client handout.

## What I'd park until after Friday

| Item | Why it waits |
|---|---|
| 2. Themes (light/dark/print) | Only the print look matters for a PDF, and Ticket 1's stylesheet is that look. A dark-theme PDF is rarely what anyone wants on paper. Pull the stylesheet out into themes later. |
| 3. Plugin API for exporters | The hardest item to change later. Designing it before we have even one working exporter means guessing at the interface. Build PDF first, add a second format, then pull the interface out from what the two have in common. |
| 4. DOCX and EPUB | Each one is its own dependency and its own layout problem, and your client asked for a PDF. Do these after the plugin API decision, since they're the reason to have one. |
| 6. Progress bar | Your notes folder will export in seconds. Add it once someone has a folder big enough to need it. A one-line "Exported N notes to out.pdf" is enough now. |
| 8. `--watch` | Handy while writing, not needed for a one-off handout. It's simple to add later on top of the same export function. |

## Questions before agents start
1. **Note order:** is alphabetical by filename fine? Or do you want a different order, such as by date or a frontmatter field?
2. **Subfolders:** include notes in subfolders (in folder order) or only the top level?
3. **Dependency:** OK to add Puppeteer (or Playwright) and the Chromium download it brings?

**Fallback if anything slips:** for Friday you can open the combined HTML from Ticket 1 in your browser and use Print → Save as PDF. Ticket 1 alone then gets you a usable handout, with no Chromium dependency needed.
