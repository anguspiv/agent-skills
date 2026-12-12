# Plain English pass

Use this list in the final read of every document.

SKILL.md loads `i-have-adhd`, `caveman`, `humanizer` and `angusp-voice`
when they are installed. What stands in when one is not:

- `caveman`: nothing is lost; the small-word table below always applies.
- `humanizer`: the [tells list](#tells-to-cut).
- `i-have-adhd`: the one-action-per-step and point-first rules in SKILL.md,
  the hedge and idiom items of the tells list, and the
  [last check](#last-check).
- `angusp-voice`: no fallback; it only adds Angus's own voice.

The grammar list applies either way, because none of those skills checks
grammar.

## Small words

Swap the long word when a short one means the same thing. When `caveman`
is loaded, add its table to this one.

| instead of | write |
| --- | --- |
| utilize, leverage | use |
| implement | build, add |
| approximately | about |
| additionally | also |
| however (opening a sentence) | but |
| therefore | so |
| in order to | to |
| prior to | before |
| modify | change |
| facilitate | help, let |
| commence | start |
| sufficient | enough |
| a number of | some, or the number |
| at this point in time | now |

Keep a technical term when it is the precise name of the thing (`idempotent`,
`B-tree index`); define it in a few words at first use if the reader may not
know it.

## Tells to cut

Use this list only when `humanizer` is not installed. Each of these adds
weight without adding a fact. Rewrite the sentence to state the fact.

1. Contrast with a claim nobody made: "This is not just a cache, it is
   a sync layer." State what it is.
2. Closer that repeats: a one-line paragraph or "Overall, ..." sentence
   that says again what the section said.
3. Run-up before the point: "Let's dive in", "Here's what you need to
   know", "It's worth noting that". Start with the point.
4. Threes by habit: three adjectives or three examples where the
   meaning has one or two.
5. Inflation: "critical", "powerful", "seamless", "robust",
   "comprehensive", "game-changing" on an ordinary fact.
6. Dashes as rhythm: more than one em dash in a paragraph. Use a period
   or a comma.
7. Formatting by rule: bold on every list label, title case on every
   heading, a heading over every two sentences.
8. Chat leftovers: "I hope this helps", "Let me know", "Great
   question", "As an AI". A document has no greeting and no sign-off.
9. Hedges that carry nothing: "perhaps", "might potentially", "it seems
   that". Keep a hedge that states real uncertainty, and say what the
   uncertainty is.
10. Idioms: "circle back", "out of the box", "low-hanging fruit".
    Write the literal action.

## Grammar

Read each sentence once for:

- subject and verb agree, including across a long subject ("the list of
  tokens is", not "are");
- one tense per passage: present for what is true now, past for what was
  measured;
- no comma splice: two sentences joined by a comma become two sentences or
  take "and", "but" or "so";
- articles present: "run the script", not "run script";
- parallel list items: every item starts the same way (all verbs, or all
  nouns);
- one spelling for each word, US English unless the repository uses another;
- a number and its unit with a space ("250 ms", "12 KB"), the same unit
  style throughout.

If a grammar or prose linter is configured in the repository (Vale,
markdownlint, Harper), run it on the file and fix what it reports before
the manual read.

## Last check

Read only the title, the opening paragraph and the headings. A reader who
reads nothing else should know what the document is, what was decided or
what to do, and where to find each part. If they would not, fix the opening
before anything else.
