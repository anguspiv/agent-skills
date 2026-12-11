---
name: simpsons-did-it
description: Use before building something that may already exist, and whenever someone asks whether it does. A plan that adds a new utility, parser, client, bot, CLI, or service; "is there a package for", "before we build", "does this already exist", "should we write it ourselves", "what can we swap for a package", "simpsons did it". Also when reviewing hand-rolled helpers or a home-grown dependency updater. Ends in one verdict per need, use X, extend X, or build it, backed by maintenance signals looked up today.
license: MIT
metadata:
  version: "0.1.0"
  author: anguspiv
---

# simpsons-did-it

## Overview

Whatever you are about to build, someone probably built it already. Search
before you plan, then give one verdict the owner can act on, with the evidence
dated so they can tell how fresh it is. Building is a fine verdict when it is
earned; the point is that it is a choice, not a default.

## The report

Use this shape whether the answer is a chat reply, a section of a plan, or a
review. A review of several helpers opens with one table, a row per helper
(helper, verdict, one-line why), and gives each helper's candidates and
evidence below it. Keep what the owner reads before the first table under 150
words; candidate tables, reproduced bugs, and sources can sit in `<details>`.

1. **Need**, one sentence, in the owner's words: what goes in, what comes out.
2. **Verdict** in the first two sentences: `use X`, `extend X` (use it and
   wrap or configure the gap), or `build it`, with one reason.
3. **Candidates**, each with signals you looked up today, never recalled:
   latest version and its publish date, license, and one of weekly downloads,
   open issues, or archived status. Write the check date once:
   `checked 2026-12-11`. A candidate you rejected keeps its signals and gets
   the reason it lost.
4. **Fit**: map each stated requirement to whether the chosen option covers
   it. A gap is what `extend` or `build it` must close.
5. **What I did not check**: one line, always, naming what is unverified
   (downloads endpoint unreachable, did not install it, did not read the
   source, did not test edge case Y).

Then the rest: config to add, a plan, a code sample. Never a hand-written
version of the thing as the main answer when the verdict is a package.

## Where to look, in order

1. The platform and what is already installed: `node:util`, `node:test`,
   `Intl`, the framework in use (Express ships cookie parsing middleware,
   Zod already validates). No new dependency beats a good one.
2. The registry for the ecosystem, then tools and hosted services (Renovate
   and Dependabot for dependency bumps, a GitHub Action instead of a script).
3. Prior art for behaviour, even when you build: `git log --since` for date
   words, an RFC for a header format.

## Looking up signals

| ecosystem | command |
| --- | --- |
| npm | `npm view <pkg> version time.modified license deprecated` or `curl -s https://registry.npmjs.org/<pkg>` |
| npm downloads | `curl -s https://api.npmjs.org/downloads/point/last-week/<pkg>` |
| PyPI | `curl -s https://pypi.org/pypi/<pkg>/json` (`info.version`, `releases`) |
| GitHub repo | `gh api repos/<owner>/<repo> --jq '.archived,.pushed_at,.open_issues_count,.license.spdx_id'` |

If a lookup fails, say so in "What I did not check" rather than filling the
gap from memory.

## Choosing the verdict

| situation | verdict |
| --- | --- |
| A maintained option covers every requirement | use X |
| It covers most, and the gap is config or a thin wrapper | extend X |
| The code is a line or two and correct (`clamp`) | build it (keep it) |
| Every candidate is abandoned, too heavy for the gain, or wrong for the need, and you showed which | build it |
| The hand-rolled code has a bug the package fixes | use X, and name the bug |

When the verdict is `build it`, say what would flip it ("switch to chrono-node
if free-form dates are wanted").

## Common drift

| drift | fix |
| --- | --- |
| Versions written from memory ("7.8.x") | Look them up; write the date checked. |
| Signals for the winner only | Every candidate named gets signals, or is cut. |
| Good research, no "what I did not check" | Always add the line, even when it is short. |
| Verdict buried under a long plan | Verdict in the first two sentences. |
| Relative dates ("published 2 days ago") | Absolute date; the reader comes back later. |
