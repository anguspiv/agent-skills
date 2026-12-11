# scoping-work evals

Five scenarios, each run by a fresh agent once with no skill
(`runs/baseline-N.md`) and once told to follow `SKILL.md`
(`runs/with-skill-N.md`). No prompt asks the agent to cut anything: they ask
to break work down, review a plan, or find the shortest path. Eval 3 is a
control whose plan is already minimal. Eval 4 is held out: `SKILL.md` names
none of its items. A separate agent graded every assertion with evidence,
reading `SKILL.md` only afterwards: [grades.md](grades.md).

| eval | baseline | with skill |
| --- | --- | --- |
| 0 export plan into tickets | 4/7 | 7/7 |
| 1 household accounts | 3/6 | 6/6 |
| 2 CI-failure alerts, too big? | 4/6 | 6/6 |
| 3 timezone fix (control) | 1/3 | 3/3 |
| 4 focus-hours blocker (held out) | 5/6 | 6/6 |
| **total** | **17/28** | **28/28** |

Run 2026-12-11. The issue's done-when holds: baseline-1 keeps a
member-management PR and a cleanup PR that two people sharing a pantry do
not need, and baseline-0 keeps a table of contents as a stretch ticket;
the with-skill runs mark them later and say why. Baseline-3 turns a
three-step bug fix into 643 words of added required work; with the skill it
is 82 words and adds nothing required.

History: a first round scored 27/28. Its grading found eval 4's items named
in `SKILL.md`, cut reasons written twice, and a first slice that produced no
PDF, so `SKILL.md` was revised and all five re-run. That round's grading
found eval 1 joining accounts by email without consent, so a consent rule
and a row cap were added and eval 1 re-run (see the end of grades.md).

What the evals do not show, and the skill does not fix:
- Evals 2 and 4: the baselines already cut everything the goal did not need.
  The skill adds the goal line, the item table and done-when checks there,
  not better cuts.
- Several rules were written with these fixtures in view (layer slicing and
  management screens from eval 1, "shrink a measure" near eval 4's
  assertion), so eval 4 is less blind than a fresh scenario would be.
- Technical errors inside kept slices: with-skill-2's reusable-workflow
  trigger would not fire as written, and with-skill-0 calls browser
  print-to-PDF "no new code" when the joined HTML is never written to disk.
  Scoping decides what to build, not whether the design is right.
- Replies are not shorter except on the control; the item table costs words.
