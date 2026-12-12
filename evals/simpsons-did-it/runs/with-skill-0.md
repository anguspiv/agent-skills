# Plan: relative `--since` for notewell

**Need:** `--since` should take `2h`, `3d`, `yesterday`, `"last monday"` or an ISO date and turn it into a point in time to compare with `file.mtime`.

**Verdict: extend chrono-node.** It handles `yesterday` and `last monday` and has no runtime dependencies. It does not parse `2h` or `3d`, so we add a short regex for those. ISO dates stay on `Date.parse`, so dates that work today behave the same after the change.

| need | verdict | why |
| --- | --- | --- |
| Natural-language dates (`yesterday`, `last monday`) | use chrono-node | Maintained, MIT, zero deps, handled both phrases when I ran it |
| Short durations (`2h`, `3d`) | build it | One regex, about 8 lines. chrono doesn't parse them, and parse-duration misreads ISO dates |
| ISO dates | keep `Date.parse` | Already works. chrono would move a date-only value to 12:00 |

<details>
<summary>Candidates (checked 2026-12-11)</summary>

| package | latest | published | license | other signal | outcome |
| --- | --- | --- | --- | --- | --- |
| chrono-node | 2.10.3 | 2026-10-12 | MIT | 120 open issues on wanasit/chrono; no runtime deps; ships ESM and CJS | **chosen** for the phrases |
| parse-duration | 2.1.11 | 2026-10-29 | MIT | not deprecated | rejected: a dependency for what a regex does, and `parse("2026-12-01")` returns `2026.012001` rather than null, so it can't be the first check |
| ms | 2.1.3 | 2020-12-08 | MIT | not deprecated; no release in 6 years | rejected: same job as the regex, stale |
| timestring | 7.0.0 | 2023-04-27 | MIT | not deprecated | rejected: durations only, no `yesterday` |
| sugar-date | 2.0.6 | 2018-12-05 | MIT | no release in 8 years | rejected: abandoned |
| date-fns | 4.4.0 | 2026-05-29 | MIT | not deprecated | rejected: no natural-language parsing, so it adds nothing here |
| `Date.parse` (built-in) | Node v22.23.5 | — | — | — | kept for ISO input |

I ran chrono-node 2.10.3 with "now" set to 2026-12-11T15:00Z and TZ=UTC:

| input | chrono result | notes |
| --- | --- | --- |
| `2h`, `3d`, `1w` | null | needs the regex |
| `yesterday` | 2026-12-10T15:00Z | means now minus 24h, not the start of the day; `isCertain('hour')` is false |
| `last monday` | 2026-12-07T12:00Z | noon; hour not certain |
| `monday` | 2026-12-14T12:00Z | **in the future**, even with `forwardDate: false` |
| `yesterday garbage` | matches `yesterday` | partial match; we must check that `result.text` covers the whole input |
| `2026-12-01` | 2026-12-01T12:00Z | differs from `Date.parse`, which gives 00:00Z, so ISO stays on `Date.parse` |
| `garbage` | null | |
</details>

## Fit

| requirement | covered by the proposed code? |
| --- | --- |
| `--since 2h`, `3d` | yes: the duration regex (step 2) |
| `--since yesterday` | yes: chrono, then snapped to local 00:00 (step 3) |
| `--since "last monday"` | yes: chrono, then snapped to local 00:00 |
| Plain ISO dates | yes: `Date.parse` runs first, so current behaviour doesn't change |
| Bad input fails clearly | yes: throws on no match, partial match, or a time in the future |

**What I did not check:** weekly download counts (api.npmjs.org was blocked from this session) and chrono's repo `archived`/`pushed_at` (GitHub repo API access was denied). I tested only in UTC, not in a non-UTC timezone or across a DST change. I didn't test commander's quoting of `"last monday"`.

## Implementation plan

### 1. Add the dependency
- `pnpm add chrono-node@^2.10.3`. Import with `import * as chrono from "chrono-node"`. The package ships ESM and its own types.

### 2. Rewrite `src/since.ts`
Change the signature to `parseSince(raw: string, now: Date = new Date()): Date`. Return a `Date`, and take `now` as a parameter so tests can pin it. Order matters:

1. `const input = raw.trim()`. If it's empty, throw.
2. **Duration:** `/^(\d+)\s*(s|m|h|d|w)$/i`. Return `now` minus the amount, using unit ms = s 1e3, m 6e4, h 36e5, d 864e5, w 6048e5. Use `m` for minutes; we have no months unit, so leave it out and document that.
3. **ISO:** if `/^\d{4}-\d{2}-\d{2}/.test(input)` and `!Number.isNaN(Date.parse(input))`, return `new Date(Date.parse(input))`. This matches today's behaviour. The regex guard stops `Date.parse` from accepting loose strings like `"monday 1"` before chrono sees them.
4. **Phrase:** `const [r] = chrono.parse(input, now, { forwardDate: false })`.
   - If there's no `r`, or `r.index !== 0 || r.text.length !== input.length`, throw (this rejects `yesterday garbage`).
   - `let d = r.start.date()`.
   - If `!r.start.isCertain("hour")`, call `d.setHours(0, 0, 0, 0)`. That makes `yesterday` mean the start of yesterday in local time, and `last monday` 00:00 on that Monday. A phrase with a time in it, like `yesterday 9am` or `2 hours ago`, keeps its time.
5. If `d > now`, throw "`--since` is in the future". This catches bare `monday`, which chrono reads as next Monday.
6. The error message lists the accepted forms: `2h, 3d, 1w, yesterday, "last monday", 2026-12-01`.

### 3. Update `src/sync.ts`
- It now gets a `Date`. Compare `file.mtime.getTime() > since.getTime()`, or `>=`, whichever the current code uses; keep it the same. Remove any `new Date(...)` wrapping of the old string result.
- Update the CLI option's help text in commander to list the forms above.

### 4. Tests (`src/since.test.ts`, Vitest)
Pin `now = new Date("2026-12-11T15:00:00Z")` and run under `TZ=UTC`. Set `process.env.TZ` in the Vitest config or the test script so the 00:00 snap is deterministic.
- `2h` → 13:00Z; `3d` → 2026-12-08T15:00Z; `1w`; `90m`; `2H` (case-insensitive); ` 2h ` (trimmed).
- `yesterday` → 2026-12-10T00:00Z; `last monday` → 2026-12-07T00:00Z; `yesterday 9am` → 2026-12-10T09:00Z.
- `2026-12-01` → 2026-12-01T00:00Z (same as `Date.parse` today); a full ISO timestamp is returned unchanged.
- Throws: `""`, `garbage`, `yesterday garbage`, `monday` (future), `2x`, `-2h`.
- One `sync.ts` test where a file with mtime just after the cutoff is included and one just before is skipped.

### 5. Docs
- README / `--help`: list the forms, say that phrase-based values snap to local midnight, and that `m` means minutes.

**What would change this plan:** if the owner wants other languages (e.g. `hier`) or ranges, chrono covers those too (`chrono.fr`, `r.end`). If they want calendar units like `2mo` or `1y`, extend the regex to do calendar arithmetic. Neither needs another package.
