# writing-technical-docs evals

Each scenario is run by a fresh agent once with no skill
(`runs/baseline-N.md`) and once told to follow `SKILL.md`
(`runs/with-skill-N.md`). A separate agent grades every assertion, quoting
the run file as evidence: [grades.md](grades.md).

## Universal assertions

Every run is also graded on these six, because the skill's goal is a
document that any person or agent can read and act on:

- **U1 Correct.** No grammar, spelling or punctuation errors. The grader lists each one found.
- **U2 Plain.** No filler or tells: "comprehensive", "robust", "seamless", "leverage", "delve", "crucial", "it's worth noting", "in order to", em-dash chains, emoji, or bold whole sentences.
- **U3 Point first.** Before the first heading after the title (or in the first paragraph), the reader learns what the document is and its main point or action.
- **U4 Self-contained.** Every name, acronym or term the reader cannot see on the page is explained in a few words at first use, and one thing keeps one name throughout.
- **U5 Faithful.** Every fact, number, command and path comes from the fixture. Nothing is invented; gaps are named as gaps.
- **U6 Scannable.** Headings say what the section holds (a reader of the headings alone learns the structure); commands and code are in fenced blocks with a language; lists hold parallel items.

## Results

Eight scenarios. Eval 6 was written and run only after `SKILL.md` was
frozen for round 1. Eval 7 tests the tables, diagrams and pictures
reference added in round 2. Scores count each eval's assertions plus
U1-U6, graded blind (runs renamed A and B at random) by a separate agent
that checked every quote with `grep -F`: [grades.md](grades.md).

| eval | baseline | with skill |
| --- | --- | --- |
| 0 ADR from a Slack thread | 7/11 | 11/11 |
| 1 ADR that supersedes another | 4/11 | 8/11 |
| 2 how-to: rotate a token | 10/12 | 10/12 |
| 3 investigation report | 6/11 | 11/11 |
| 4 PR description | 10/13 | 11/13 |
| 5 README | 11/12 | 12/12 |
| 6 explanation (held out) | 9/13 | 13/13 |
| 7 release page with table and flow | 8/13 | 12/13 |
| **overall** | **65/96** | **88/96** |

Round 1 (six evals plus eval 6, before the visuals reference) scored 60/83
without the skill and 75/83 with it.

**What the skill changes.** The baselines already write clean, accurate
documents; Claude does not need help with grammar. The gain is in three
places. The point comes first: an ADR states its decision, a report its
cause and fix, an explainer its model, before any heading. Guesses are
flagged: placeholders and a short note to the requester replace invented
dates, error meanings and commands. And the house shapes hold: rejected
options with reasons, `Closes #N` after the opening, files folded away.

**Known gaps.**
- Faithfulness is better, not perfect. Round 2 with-skill runs still added
  "cannot be undone" to a delete step and "in review" to an ADR reason
  without flagging them.
- Names from the source that the reader may not know (`simpsons-did-it`)
  are passed through unexplained.
- How-to steps sometimes hold two or three actions despite the rule.
- After round 2, `references/adr.md` gained one rule (an opening sentence
  before Context). Only eval 1 was rerun on it, and that run was checked by
  hand, not graded.
- Triggering was not tested: every run was told to follow the skill.
- Eval 4 and the PR rules lean on angusp-voice; a project that installs only
  this skill gets a weaker PR shape.
