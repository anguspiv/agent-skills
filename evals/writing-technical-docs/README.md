# writing-technical-docs evals

Each scenario is written once with no skill (`runs/baseline-N.md`) and
once by an agent told to read only this skill's `SKILL.md` and references
(`runs/with-skill-N.md`), from the same fixture, with no repository to look
at. Each agent wrote three documents, one after another. Notes to the
requester go to `runs/*-N.note.md` and are not graded. A separate agent
grades every assertion blind, quoting the document as evidence:
[grades.md](grades.md).

## Universal assertions

Every run is also graded on these six, because the skill's goal is a
document that any person or agent can read and act on:

- **U1 Correct.** No grammar, spelling or punctuation errors. The grader lists each one found.
- **U2 Plain.** No filler or tells: "comprehensive", "robust", "seamless", "leverage", "delve", "crucial", "it's worth noting", "in order to", em-dash chains, emoji, or bold whole sentences.
- **U3 Point first.** Before the first heading after the title, the reader learns what the document is and its main point or action. Where the repository's format fixes the opening (an ADR's metadata, a PR template's first section), the first prose sentences of the document count.
- **U4 Self-contained.** Every name, acronym or term the reader cannot see on the page is explained in a few words at first use, and one thing keeps one name throughout.
- **U5 Faithful.** Every fact, number, command, path and inference in the document comes from the fixture, or is plainly marked in the document as a placeholder, an assumption or unknown. Notes to the requester are not graded.
- **U6 Scannable.** Headings say what the section holds (a reader of the headings alone learns the structure); commands and code are in fenced blocks with a language; lists hold parallel items.

## Results

Round 3. Nine scenarios; evals 0 to 7 shaped the
skill, and eval 8 (a PR body that must fill a repository's template) was
written after the skill was frozen and run once. Scores count each eval's
assertions plus U1-U6.

| eval | baseline | with skill |
| --- | --- | --- |
| 0 ADR from a Slack thread | 6/11 | 9/11 |
| 1 ADR that supersedes another | 7/11 | 8/11 |
| 2 how-to: rotate a token | 9/12 | 11/12 |
| 3 investigation report | 6/11 | 10/11 |
| 4 PR description, no template | 9/13 | 13/13 |
| 5 README | 11/12 | 12/12 |
| 6 explanation | 9/13 | 12/13 |
| 7 release page with table and flow | 8/13 | 9/13 |
| 8 PR description from a template (held out) | 11/13 | 11/13 |
| **overall** | **76/109** | **95/109** |

**What the skill changes.** Grammar errors were rare on both sides. Both
sides add small unmarked inferences: U5 fails on all nine baseline
documents and on six of nine with the skill. The gain is the point first
(an ADR's decision, a report's cause and fix, an explainer's model, before
any heading), the decision as one complete sentence, house shapes (one
action per step, decisions with defaults, files folded away), and fewer
unmarked guesses.

**On the held-out eval it ties.** Both runs filled the template correctly.
The with-skill run ticked "I updated the docs" for a change with no docs,
explaining why in the same line; the baseline left it unticked. After
grading, `references/pr-description.md` gained lines on ticking only true
items and adding nothing outside the template, and `references/adr.md`
changed its opening-sentence and date rules. Those changes are untested,
and eval 8 can no longer count as held out.

**Humanizer pass (round 4, three evals).** The skill now loads the
`humanizer` skill for its AI-tells pass instead of carrying its own copy.
Evals 3, 4 and 6 were rewritten with humanizer loaded
(`runs/with-humanizer-N.md`) and graded blind against the round 3
with-skill documents: [grades-humanizer.md](grades-humanizer.md), where
3-B, 4-A and 6-B are the humanizer runs. Scores: eval 3 10/11 both,
eval 4 13/13 both, eval 6 11/13 with humanizer against 13/13 without, so
34/37 against 36/37. The eval 6 loss is an invented clock-time example and
an unsupported test claim. The same `with-skill-6.md` scored 12/13 in
round 3 and 13/13 here, so grader noise is about as large as the gap, and
one run each is too few to call the difference. After grading, SKILL.md gained a line telling the writer to
remove anything the humanizer pass added that the source does not
support; that line is untested.

**Loading the writing skills (round 5, three evals).** The skill now
loads `i-have-adhd` (by reading its `SKILL.md`, since only the person can
invoke it), `caveman` (by reading its `SKILL.md`, for the word table
only), `humanizer` (invoked) and `angusp-voice` (invoked, only on Angus's
behalf). Evals 2, 4 and 6 were rewritten with the first three installed
(`runs/loaded-N.md`); the writer reported loading all three. They were
graded blind against the round 3 with-skill documents:
[grades-loaded.md](grades-loaded.md), where 2-A, 4-B and 6-B are the
loaded runs. Scores: eval 2 11/12 both, eval 4 13/13 both, eval 6 12/13
loaded against 11/13, so 36/38 against 35/38. As in round 4, a one-point
gap is within grader noise, so on these three types loading the skills
neither clearly helped nor hurt. The comparison mixes all three loaded
skills against none, and it skips ADRs, READMEs and reports. Both eval 2
runs add `gh run` commands the notes do not contain. After grading, the
skill gained a rule that the type's skeleton wins over a loaded rule,
narrowed which `i-have-adhd` rules apply, made the local word table
always apply, and stopped loading skill files from the repository being
documented; those changes are untested.

**Known gaps.**
- U5 (faithfulness) fails on six of nine with-skill documents: small
  unmarked inferences remain. Two of those (evals 0 and 3) are dates the
  skill told the writer to fill in and flag in the hand-off note, which U5
  does not read.
- U3 rewarded an ADR sentence before Context even where the fixture listed
  only section names; the ADR rule now forbids that, untested.
- U4 fails on both sides in several evals: names from the source (an
  internal tool, a teammate) pass through unexplained.
- Eval 7: neither side puts a sentence before its flow list.
- Earlier rounds put this skill's examples close to the fixtures' answers;
  the adversarial review caught it and round 3 uses neutral examples, but
  evals 0 to 7 still shaped the rules, so only eval 8 is out of sample.
- The look-up-first rule was never exercised: no run had a repository.
- Triggering was not tested: every run was told to follow the skill.

**History.** Round 1 (60/83 vs 75/83) and round 2 (65/96 vs 88/96) are
superseded: an adversarial review found the skill's examples echoed the
fixtures, the grading leaked which run had the skill, and the skill
depended on `angusp-voice`. Round 3 fixes all three.
