---
name: simpsons-did-it
description: Use before building a library, parser, client, bot, CLI, integration, or service that may already exist, and whenever someone asks whether it does. Trigger on "is there a package for", "before we build", "does this already exist", "should we write it ourselves", "what can we swap for a package", "simpsons did it", or a review of hand-rolled helpers or a home-grown dependency updater. Not for a few lines of project-specific code. Ends in one verdict per need, use X, extend X, or build it, backed by maintenance signals looked up today.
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

## Skip the search when

The code is under about ten lines with no tricky edge cases, or it is logic
only this project has, or the owner already chose the package. Then write one
line, "build it: too small to need a dependency" (or name their choice), and
move on. No lookups, no report.

## The report

Use this shape whether the answer is a chat reply, a section of a plan, or a
review. A review of several helpers opens with one table, a row per helper
(helper, verdict, one-line why), and gives each helper's candidates and
evidence below it. Keep what the owner reads before the first table under 150
words; candidate tables, reproduced bugs, and sources can sit in `<details>`.

1. **Verdict** as the opening sentence: `use X`, `extend X` (use it and
   wrap or configure the gap), or `build it`, with its reason in the same or
   the next sentence. Nothing comes before it, not even the need.
2. **Need**, one sentence, in the owner's words: what goes in, what comes out.
3. **Candidates**, each with signals you looked up today, never recalled:
   latest version and the date that version was published, license, and one
   of weekly downloads, open issues, or archived status. Write today's date
   once: `checked YYYY-MM-DD`. A candidate you rejected keeps its signals and
   gets the reason it lost. A platform built-in gets the runtime version
   instead.
4. **Fit**: map each stated requirement to whether the chosen option covers
   it. A gap is what `extend` or `build it` must close. Every "covered" must
   be true of the code or config you propose, not of the package in general.
5. **What I did not check**: one line, always, naming what is unverified
   (a lookup that failed, a package you did not install, an edge case you did
   not try).

Then the rest: config to add, a plan, a code sample. Never a hand-written
version of the thing as the main answer when the verdict is a package.

## Where to look, in order

1. The platform and what the project already depends on: the standard
   library, the framework in use, a validator or HTTP client already in the
   lockfile. No new dependency beats a good one.
2. The ecosystem's registry, then tools and hosted services that do the job
   without code (a bot or a CI action instead of a script).
3. Prior art for behaviour, even when you build: how a well-known tool or an
   RFC defines the same input.

## Looking up signals

| ecosystem | command |
| --- | --- |
| npm | `curl -s https://registry.npmjs.org/<pkg> \| jq -r '."dist-tags".latest as $v \| [$v, .time[$v], .license, (.versions[$v].deprecated // "not deprecated")] \| @tsv'` |
| npm downloads | `curl -s https://api.npmjs.org/downloads/point/last-week/<pkg>` |
| PyPI | `curl -s https://pypi.org/pypi/<pkg>/json \| jq -r '[.info.version, .urls[0].upload_time_iso_8601, (.info.license_expression // .info.license)] \| @tsv'` |
| GitHub repo | `gh api repos/<owner>/<repo> --jq '[.archived, .pushed_at, .license.spdx_id] \| @tsv'`; open issues without PRs: `gh api -X GET search/issues -f q='repo:<owner>/<repo> is:issue is:open' --jq .total_count` |

Use the publish date of the latest version, not the registry's `modified`
time: a deprecation or tag move updates `modified` on a package abandoned
years ago. If a lookup fails, say so in "What I did not check" rather than
filling the gap from memory.

## Choosing the verdict

| situation | verdict |
| --- | --- |
| A maintained option covers every requirement | use X |
| It covers most, and the gap is config or a thin wrapper | extend X |
| Every candidate is abandoned, too heavy for the gain, or wrong for the need, and you showed which | build it |
| The hand-rolled code has a bug the package fixes | use X, and name the bug |

When the verdict is `build it`, say what would flip it (a new requirement the
best candidate already handles).

## Common drift

| drift | fix |
| --- | --- |
| Versions written from memory ("7.8.x") | Look them up; write the date checked. |
| The registry's `modified` time given as the release date | Use the latest version's publish time. |
| Signals for the winner only | Every candidate named gets signals, or is cut. |
| Good research, no "what I did not check" | Always add the line, even when it is short. |
| Need, heading, or preamble before the verdict | The verdict is the first sentence, its reason right after. |
| Relative dates ("published 2 days ago") | Absolute date; the reader comes back later. |
| A full report for a one-line helper | Skip the search; one line. |
