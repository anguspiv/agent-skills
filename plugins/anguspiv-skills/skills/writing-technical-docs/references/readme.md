# READMEs, reference pages, explanations and specs

## README

A README answers, in this order: what is this, is it for me, how do I
start, where do I look things up. Each answer is a section the reader can
jump to.

- The opening paragraph says what it is and who it is for, in one or two
  sentences. Then the smallest working example, so the reader sees it work
  before reading anything else.
- Requirements (runtime versions, hardware, services) come before install,
  then usage, then reference.
- Every code sample matches the API as documented and would run if pasted
  with its placeholders filled. Placeholders go in angle brackets:
  `apiKey: '<api-key>'`.
- Each reference entry gives the signature, one sentence on what it does,
  its options, and what it returns or throws. Describe an error or an
  option only as far as the source does.
- Notices that change whether the reader can use it (unofficial, beta,
  unmaintained) go in or right after the opening paragraph. The license
  goes at the end in one line.
- Budget: 250 words per section, not counting code and reference tables.

## Reference page

One entry per item, with the same fields in the same order for each entry,
so an agent can parse it. Order entries alphabetically or by task, never by
the order the code was written.

## Explanation and spec

An explanation tells the reader how something works and why it is built
that way, so they can change it safely. A spec says what must be true when
the work is done.

- The opening paragraph gives the model in two or three sentences: the
  moving parts and the one rule that governs them.
- An explanation ends with the mistakes a newcomer makes, as rules to
  follow, and how to test a change.
- A spec states requirements as testable sentences, one per line, with
  "must" for requirements and "should" for preferences. Each has an id the
  code and tests can cite (`R3`).
- Open questions go in their own section, each with who decides.
- A diagram earns its place when the text would need more than three
  sentences to describe the same relationships; see
  [visuals.md](visuals.md).
- Budget: 700 words, not counting code, tables and diagrams.
