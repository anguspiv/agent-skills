# scoping-work evals

Six scenarios, each run by a fresh agent once with no skill
(`runs/baseline-N.md`) and once told to follow `SKILL.md`
(`runs/with-skill-N.md`). Prompts ask to break work down, review a plan,
say whether it is too big, or find the shortest path. Eval 3 is a control
whose plan is already minimal. Eval 5 is the only held-out scenario: it was
written and run after `SKILL.md` was frozen. Every with-skill run is on the
final skill. A separate agent graded every assertion with quotes checked
against the run files: [grades.md](grades.md). It could see which run was
which.

| eval | baseline | with skill |
| --- | --- | --- |
| 0 export plan into tickets | 4/7 | 7/7 |
| 1 household accounts | 2/6 | 6/6 |
| 2 CI-failure alerts, too big? | 5/6 | 5/6 |
| 3 timezone fix (control) | 1/3 | 2/3 |
| 4 focus-hours blocker | 5/6 | 6/6 |
| 5 invoice export (held out) | 4/6 | 6/6 |
| **overall** | **21/34** | **32/34** |
| format assertions | 2/11 | 10/11 |
| advice assertions | 19/23 | 22/23 |

Run 2026-12-11.

**What the skill changes, honestly.** Most of the gain is format: a goal
sentence, an item-by-item table, and a done-when check on every slice. On
which items to keep or cut, the baselines were already good. The issue's
done-when is shown only narrowly: baseline-0 keeps the owner's table of
contents as a stretch ticket and with-skill-0 defers it with a reason. On
the held-out eval 5 both runs cut the same items. The clearest change in
judgement is the control: baseline-3 adds 643 words of required work to a
three-step fix, with-skill-3 adds none (163 words, over its own 150 limit).

**History.** Round 1 scored 27/28 on five evals; grading found eval 4's
items named in `SKILL.md`, cut reasons written twice, and a first slice with
no PDF. Round 2 scored 28/28; grading found eval 1 joining accounts by email
with no consent. An adversarial review of the PR then found that safety
items could be cut, that tight-plan reviews suppressed correctness notes,
that eval 4 was not really held out, that one-line asks got invented items,
and that defaults were given for choices about data and dependencies. The
skill was fixed for each, eval 5 was added, and every with-skill run was
redone.

**Known gaps.**
- Rule 5 asks for questions that block the first slice only, but also says
  data and dependency questions wait for an answer; four runs list a
  question that blocks a later slice. The rule needs one wording.
- with-skill-5 misses that Q4 data is not complete until January 1, which
  baseline-5 plans around. with-skill-2's mapping file in a shared repo
  needs cross-repo read access it does not set up. with-skill-3 gets how
  Node reads `TZ` wrong. Scoping decides what to build, not whether a
  design is right.
- with-skill-1 keeps a "leave a household" slice as a privacy constraint;
  that is defensible but cuts against the drift-table row on management
  screens.
- Evals 2 and 4 are longer with the skill than without.
- Triggering was not tested: every run was told to follow the skill.
