# Tables, diagrams, charts and pictures

A visual earns its place when it says something faster than the sentences
it replaces. Every visual has a sentence before it that states its point,
so a reader who skips it, and an agent that cannot see it, still gets the
point.

| when the content is | use | written as |
| --- | --- | --- |
| three or more items compared on the same attributes | table | Markdown table |
| how parts connect, or steps that branch or loop, taking more than three sentences to describe | diagram | Mermaid in a ```` ```mermaid ```` block |
| a trend or comparison the reader must see in numbers | chart | an image or Mermaid chart, plus the numbers in a table |
| a screen the reader must find something on | screenshot | an image with alt text that names what to find |
| anything else | sentences or a list | prose |

## Rules

- **Text that agents can read.** Prefer Markdown tables and Mermaid over
  images: agents read them, reviewers diff them, and they do not go stale
  silently. When an image is needed, the same facts are in the text or a
  table beside it.
- **One point per visual.** A diagram with more than about ten boxes is two
  diagrams, or a table.
- **Labels match the text.** Every box, column and axis uses the same name
  as the prose; no new names inside a visual.
- **Alt text says what the image shows and why it matters**: "Settings
  screen with the API tokens tab selected", not "screenshot".
- **A table needs a reason to be a table.** Two items, or items with
  nothing to compare, stay a sentence or a list.
- **No infographics in repository docs.** An infographic is a poster: it
  cannot be read by an agent, diffed or kept current. Make one only when
  the document is a slide, a post or a one-pager for people, and keep its
  facts in text as well.
- **Drawing the chart or diagram** is the job of the tool for it (Mermaid,
  a charting library, a diagram skill). This file decides whether to have
  one and what it must say.
