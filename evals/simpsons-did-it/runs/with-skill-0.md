# Plan: accept relative and natural-language values for `--since`

## Should we build this ourselves?

**Need:** `--since` takes a string the user typed (`2h`, `3d`, `yesterday`, `"last monday"`, or an ISO date) and gives back a point in time that `sync.ts` can compare with `file.mtime`.

**Verdict: extend chrono-node.** Use `chrono-node` (its English-only entry, `chrono-node/en`) for `yesterday` and `last monday`. Keep the existing `Date.parse` path for ISO dates. Add a small regex for compact durations like `2h` and `3d`, because chrono-node returns nothing for them (tested below).

### Candidates (checked 2026-12-11)

| package | latest | published | license | other signal | outcome |
| --- | --- | --- | --- | --- | --- |
| platform: `Date.parse` / `Intl` | Node 22 | n/a | n/a | already in use | **keep** for ISO input. Nothing built in parses relative or natural-language dates. |
| `chrono-node` | 2.10.3 | 2026-10-12 | MIT | not deprecated, no runtime deps, ships types and ESM, has an `./en` subpath | **chosen** for words. Handles `yesterday`, `last monday`, `2 hours ago`, `3 days ago`. Returns `null` for `2h`, `3d`, `90m` and `1w`. |
| `parse-duration` | 2.1.11 | 2026-10-29 | MIT | not deprecated, no deps, ESM | rejected. It parses `2h` and `3d` correctly, but it also turns `2026-12-01` into `2026.012001` ms with no error. The four units we need fit in a regex of about 5 lines, so a new dependency doesn't pay for itself. Switch to it if users want compound durations like `1h30m`. |
| `ms` | 2.1.3 | 2020-12-08 | MIT | not deprecated. v3 has been beta only (`3.0.0-beta.2`) | rejected: the stable release hasn't changed since 2020, and it parses durations only, not words. |
| `timestring` | 7.0.0 | 2023-04-27 | MIT | not deprecated | rejected: no release in over 3 years, and durations only. |
| `sugar` | 2.0.6 | 2022-06-27 (registry `time.modified`) | MIT | not deprecated | rejected: no update since 2022, and it extends native prototypes. Too heavy for a CLI with only two dependencies. |
| `date-fns` | 4.4.0 | 2026-05-29 (registry `time.modified`) | MIT | not deprecated | rejected: it has date maths but no natural-language parser, so it covers none of the four new forms. |

### Fit

| requirement | covered by |
| --- | --- |
| `--since 2h`, `--since 3d` | our duration regex (chrono-node: no) |
| `--since yesterday` | chrono-node. We truncate to the start of the day (see decision 2). |
| `--since "last monday"` | chrono-node. We truncate to the start of the day. |
| plain ISO dates | existing `Date.parse`, checked first so behaviour doesn't change |
| bad input fails loudly | our code: reject `null`, partial matches and future dates |

The gap that "extend" has to close is the duration regex plus three guards around chrono-node. These are things I saw it do in my test:
- It finds dates inside other text: `"foo yesterday bar"` matches `yesterday` at index 4. Accept only when the matched text is the whole input.
- It accepts future phrases like `in 3 days` and `tomorrow`. Reject anything after now.
- It returns date-only input at the reference time of day: `yesterday` became `2026-12-10T12:00Z` with a reference of noon, and `2026-12-01` became 12:00. That's why ISO stays on `Date.parse`.

### What I did not check

I could not check weekly downloads or GitHub repo health (archived status, open issues, last push): `api.npmjs.org` and the GitHub API were both blocked from this session. I did not read the chrono-node source or test non-English input. Repo history (`git log`) was not available to me. Timezone and DST behaviour of the start-of-day truncation is not yet tested.

---

## Implementation plan

### Decisions already made (change these before starting if you disagree)

1. **Return type.** `parseSince` returns a `Date` instead of a `string`. `sync.ts` already compares against a `Date` (`file.mtime`), so this removes a round trip through a string.
2. **Day words mean start of day, local time.** When chrono-node isn't certain of the hour (`result.start.isCertain('hour') === false`, which is the case for `yesterday` and `last monday`), set the time to 00:00:00.000 local. So `--since yesterday` means "since yesterday began", not "since this time yesterday".
3. **Duration units:** `m` (minutes), `h`, `d`, `w`. Integers only. The value is case-insensitive, and whitespace between the number and the unit is allowed (`2 h`). `m` means minutes. There is no months unit.
4. **Nothing in the future.** Any result after now is an error.
5. **"Now" can be injected.** `parseSince(raw, now = new Date())` takes a second parameter so tests are deterministic.

### Step 1: dependency

- `pnpm add chrono-node@^2.10.3`
- Import from `chrono-node/en`, not the root, so the bundle doesn't pull in every locale. The package's unpacked size is about 3.1 MB across all locales.

### Step 2: rewrite `src/since.ts`

```ts
import * as chrono from 'chrono-node/en';

const DURATION = /^(\d+)\s*([mhdw])$/i;
const UNIT_MS = { m: 60_000, h: 3_600_000, d: 86_400_000, w: 604_800_000 } as const;

export function parseSince(raw: string, now: Date = new Date()): Date {
  const input = raw.trim();
  if (!input) throw new Error('--since needs a value');

  // 1. Compact duration: 2h, 3d, 90m, 1w
  const d = DURATION.exec(input);
  if (d) return new Date(now.getTime() - Number(d[1]) * UNIT_MS[d[2].toLowerCase() as keyof typeof UNIT_MS]);

  // 2. ISO / anything Date.parse already accepted (existing behaviour)
  const iso = Date.parse(input);
  if (!Number.isNaN(iso)) return checkPast(new Date(iso), now, raw);

  // 3. Natural language via chrono-node; whole-string match only
  const [r] = chrono.parse(input, now);
  if (!r || r.index !== 0 || r.text.length !== input.length) {
    throw new Error(`Could not understand --since "${raw}". Try 2h, 3d, yesterday, "last monday" or an ISO date.`);
  }
  const date = r.start.date();
  if (!r.start.isCertain('hour')) date.setHours(0, 0, 0, 0);
  return checkPast(date, now, raw);
}
```

`checkPast` throws `--since "<raw>" is in the future` when `date > now`. The duration branch never produces a future date, so it doesn't call `checkPast`.

Order matters. Durations come first because `Date.parse` doesn't accept `2h`, but keeping them separate makes the intent clear. `Date.parse` runs before chrono-node so that ISO dates keep today's exact semantics: date-only means UTC midnight, not chrono-node's noon.

### Step 3: update `src/sync.ts`

- Use the `Date` directly: `file.mtime >= since` (or compare `getTime()`), and remove any `new Date(result)` wrapping.
- Find every other caller of `parseSince` (`grep -rn parseSince src`) and update it to expect a `Date`.

### Step 4: CLI help text

Update the commander option description, for example: `--since <when>  only sync notes changed since <when>: 2h, 3d, 1w, yesterday, "last monday", or an ISO date`.

### Step 5: tests in `src/since.test.ts` (Vitest)

Use a fixed `now`, such as `new Date('2026-12-11T12:00:00')` (local time), and pass it explicitly. Don't use fake timers.

| input | expected |
| --- | --- |
| `2h` | now minus 2 h |
| `3d`, `1w`, `90m`, `2 H` | now minus the matching duration |
| `yesterday` | 2026-12-10 00:00 local |
| `last monday` | 2026-12-07 00:00 local |
| `2 hours ago` | now minus 2 h (hour is certain, so no truncation) |
| `2026-12-01` | same as `new Date(Date.parse('2026-12-01'))` (unchanged behaviour) |
| `2026-12-01T08:00:00Z` | that instant |
| `garbage`, `""`, `"   "` | throws, and the message lists the accepted forms |
| `foo yesterday bar` | throws (partial match) |
| `tomorrow`, `in 3 days`, `2099-01-01` | throws (future) |
| `0h` | equals now (allowed) |

Also add one `sync.ts` test confirming that a file with `mtime` just after the `since` date is included and one just before is excluded.

### Step 6: verify

- `pnpm test`, `pnpm tsc --noEmit`, and `pnpm build`
- Smoke test: `node dist/cli.js sync --since yesterday --dry-run` (or the equivalent command) prints the resolved timestamp, if a dry run or verbose mode exists. Consider logging the resolved ISO time at verbose level so users can see what `last monday` meant.

### What would change this plan

- If users want compound durations (`1h30m`) or months/years units, replace the regex with `parse-duration`. Keep the ISO check before it, because it misreads dates.
- If adding chrono-node's install size is unacceptable, the fallback is to hand-roll `yesterday`, `today` and `last <weekday>` with about 20 lines of `Date` maths. That loses `2 hours ago`, `last week` and other forms that chrono-node handles for free.
