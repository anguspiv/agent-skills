# Plan: relative and natural-language `--since` for notewell

## Goal

`notewell sync --since <value>` accepts:

| Input | Meaning |
|---|---|
| `30m`, `2h`, `3d`, `1w` | that long before now |
| `today`, `yesterday` | local midnight at the start of that day |
| `last monday` … `last sunday` | local midnight of the most recent such day before today (on a Monday, `last monday` is 7 days ago) |
| `2026-12-01`, `2026-12-01T10:00:00Z` | an ISO date, as today |

Anything else is a usage error naming the accepted forms.

## Decision: write a small parser, add no dependency

I looked at existing libraries before planning a hand-rolled one:

- **chrono-node 2.10.3** (MIT, maintained, no deps, ships types). I installed it and ran the owner's examples. It does **not** parse `2h`, `3d`, `1w` or `30m`, which is half the request. Where it does parse, the defaults don't suit a sync filter. `last monday` and bare ISO dates come back at **12:00 noon**, not midnight, so notes edited that morning would be skipped. `yesterday` means "this time yesterday". Bare `monday` points to the *next* Monday. It also takes the first date it finds inside longer text instead of rejecting bad input. We would still need our own duration regex plus fixes for each of these, and it is about 9 MB installed, against the current two runtime deps.
- **ms** / **parse-duration**: these cover only the `2h`/`3d` part, which is one regex.
- Prior art for the meaning of the words: `git log --since` (git's "approxidate") accepts `2.hours`, `yesterday` and `last monday`. Our syntax is a subset of that idea, but with clearer rules.

The accepted forms are a short, closed list, and a ~60-line pure function covers them with exact, testable meanings. If the owner later wants free-form text ("two weeks ago last friday"), switch to chrono-node behind the same function and keep the rules below as tests.

## Changes

### 1. `src/since.ts`

Change the signature to return a `Date` and take an injectable clock:

```ts
export function parseSince(raw: string, now: Date = new Date()): Date
```

Steps, in order. Trim and lowercase the input first, and match the whole string with anchored regexes:

1. **Duration**: `/^(\d+)\s*(m|min|h|d|w)$/`. Subtract `n × unit` ms from `now`. Units: m=60 000, h=3 600 000, d=86 400 000, w=7×d. Reject `0`? No: `0m` means "now" and is harmless, so allow it. Leave out months and years because their length varies. Put that in the error text.
2. **`today` / `yesterday`**: copy `now` and call `setHours(0,0,0,0)` in local time. For yesterday, call `setDate(getDate() - 1)` first. Use `setDate`, not "minus 24h", so DST changes don't move the result.
3. **`last <weekday>`**: `/^last\s+(mon|tue|wed|thu|fri|sat|sun)[a-z]*$/`. Check the full name with a lookup table so that `last mondayx` fails. `diff = (now.getDay() - target + 7) % 7 || 7`, then take today's local midnight minus `diff` days via `setDate`.
4. **ISO date**: keep today's rule, but require it to look like ISO: `/^\d{4}-\d{2}-\d{2}([t ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(z|[+-]\d{2}:?\d{2})?)?$/i`, then `new Date(raw)`. Today `Date.parse` also accepts things like `"1"` or `"March 7"`, and how it handles those depends on the engine. Tighten this on purpose and list it in the changelog.
   - Note: per the JS spec, date-only `2026-12-01` is read as **UTC midnight**, but `2026-12-01T10:00` with no offset is **local**. To match `today`/`yesterday`, read a date-only input as **local midnight** (build it with `new Date(y, m-1, d)`). This changes current behaviour for users west or east of UTC, so the owner should confirm it (see Open questions).
5. Otherwise, or if the result is `NaN`, throw `InvalidSinceError` (export it) with a message like:
   `Invalid --since "foo". Use a duration (30m, 2h, 3d, 1w), today, yesterday, "last monday", or an ISO date (2026-12-01).`

Also reject a resolved time in the future (for example `2099-01-01`) with a clear error. Otherwise the sync quietly matches nothing.

### 2. `src/sync.ts`

- Compare `file.mtime.getTime() >= since.getTime()`. **Check the current comparison first.** If it compares the `Date` to the string `parseSince` returns today (`file.mtime > sinceString`), JS turns the string into `NaN` and the result is always `false`. That would mean `--since` is broken right now, and the owner should hear about it. If it already wraps the value in `new Date(...)`, just remove the wrapper.
- Decide `>=` versus `>` and keep it. I suggest `>=`, so a file edited at exactly the cutoff is included.
- If the resolved cutoff is sent to the server, send `since.toISOString()`.

### 3. CLI wiring (where the `commander` option is defined)

- Use commander's option parser argument: `.option('--since <when>', '…', (v) => parseSince(v))`. Bad values then fail when the arguments are parsed. Catch `InvalidSinceError` and rethrow it as `new InvalidArgumentError(msg)` from `commander`, so the user gets commander's normal error and exit code.
- Update the help text with the examples. Remind users in the help that values with spaces need quotes: `--since "last monday"`.

### 4. Tests: `src/since.test.ts` (Vitest)

Always pass a fixed `now`. Don't use `vi.useFakeTimers` for the parser itself. Run the suite with `TZ=UTC` set in the Vitest config (`test.env` or a `process.env.TZ` line in setup) so local-midnight results are stable in CI, and add one test block for a DST zone (for example `America/New_York`) that runs only under that TZ.

Cases:
- Durations: `30m`, `2h`, `3d`, `1w`, `  2H  ` (trims and ignores case), `0m`. Reject `2`, `h`, `2x`, `-2h`, `2.5h`, `2mo`.
- `today` and `yesterday` at 00:30 and 23:30, and over a month boundary (Mar 1 → Feb 28/29).
- `last monday` called on each weekday, including a Monday (→ 7 days back) and a Sunday. Also `last mon` and `LAST Monday`. Reject `last mondayx`, `last`, `next monday`, `monday`.
- ISO: date-only (local midnight), full datetime with `Z`, with an offset, with no offset. Reject `2026-13-01`, `2026-02-30` (check the round trip, because `new Date` rolls it over to March 2), `1`, `March 7`.
- A future date is rejected. A yesterday/last-weekday that crosses a DST change still lands on local midnight.
- An error message lists the accepted forms.

In `src/sync.test.ts`, add a test with one file just before the cutoff and one just after, checked through the real comparison. That also guards against the `Date`-versus-string bug above.

### 5. Docs

README `--since` section with the table above, and a CHANGELOG entry noting (a) the new forms, (b) that loose non-ISO strings Date.parse used to accept are now rejected, and (c) that date-only ISO now means local midnight, if the owner agrees.

## Out of scope

Months and years (`2mo`, `1y`), `ago` suffixes, `next …`, bare weekday names, other languages, and free-form text. Each can be added later as one more regex branch, or by switching to chrono-node.

## Open questions for the owner

1. Should date-only ISO (`--since 2026-12-01`) mean **local** midnight (matching `today`/`yesterday`; recommended) or stay **UTC** midnight as it is now?
2. Should `yesterday` mean the start of yesterday (recommended, calendar meaning) or exactly 24h ago (git's meaning)?
3. Are you fine with rejecting the loose `Date.parse` strings that work today, such as `"Dec 1 2026"`? If anyone uses those, we can keep a fallback to `Date.parse` after the strict branches, with a deprecation warning.

## Done when

- `pnpm test` and `pnpm tsc --noEmit` pass.
- `pnpm build && node dist/cli.js sync --since 2h --dry-run` (or the repo's equivalent) runs, and `--since nonsense` exits non-zero with the usage message.
- `package.json` runtime dependencies are still `commander` and `undici` only.
