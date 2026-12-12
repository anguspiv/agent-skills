# READMEs, reference pages, explanations and specs

## README

A README answers, in this order: what is this, is it for me, how do I start,
where do I look things up. Each answer is a section the reader can jump to.

- **Opening paragraph**: what it is and who it is for, in one or two
  sentences. Then the smallest working example, so the reader sees it work
  before reading anything else.
- **Install, then usage, then reference.** Requirements (runtime versions,
  hardware, firmware) come before install.
- **Every code sample is consistent with the API as documented** and would
  run if pasted with the placeholders filled. Placeholders in angle
  brackets: `token: '<token>'`.
- **Reference entries** give the signature, one sentence of what it does,
  its options, and what it returns or throws. Describe an error value only
  as far as the source does; do not invent meanings.
- **Disclaimers and licence** in one line each, near the end, except a
  non-affiliation notice, which goes in the opening paragraph's vicinity.
- Budget: 250 words per section (angusp-voice), no limit on reference
  tables.

## Reference page

One entry per item, the same fields in the same order for each entry, so an
agent can parse it. Alphabetical or grouped by task, never by the order the
code was written.

## Explanation and spec

An explanation tells the reader how something works and why it is built that
way, so they can build on it. A spec says what must be true when the work
is done.

- **Opening paragraph gives the model**: "There are two versions, and they
  move independently."
- **A spec states requirements as testable sentences**, one per line, with
  "must" for requirements and "should" for preferences. Each has an id the
  code and tests can cite (`R3`).
- **A diagram earns its place** when the text would need more than three
  sentences to describe the same relationships; see
  [visuals.md](visuals.md).
- Open questions in their own section, each with who decides.
