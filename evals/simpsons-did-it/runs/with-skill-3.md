Swap four of the five helpers. `deepEqual` goes to Node's built-in `util.isDeepStrictEqual`, which adds no dependency. `compareVersions` and `parseCookies` go to `semver` and `cookie`: both helpers return wrong answers today, and `parseCookies` can throw on a bad header. `slugify` goes to `@sindresorhus/slugify` with one config line. Keep `clamp`. Signals checked 2026-12-11; I ran every bug listed below on Node v22.23.5.

| helper | verdict | why |
| --- | --- | --- |
| `deepEqual` | use `node:util` `isDeepStrictEqual` | Built in. Ours says `new Date(0)`, `[]` and `new Map()` all equal `{}`, and treats every Set as equal |
| `slugify` | extend `@sindresorhus/slugify` | Ours drops letters it can't strip accents from: `Straße` becomes `stra-e`, `Łódź` becomes `odz` |
| `compareVersions` | use `semver` | Ours says `1.0.0-beta` equals `1.0.0`, and `v2.0.0` equals `1.0.0` |
| `parseCookies` | use `cookie` | Ours cuts `token=abc==` down to `abc`, and a bad `%` escape throws `URIError` |
| `clamp` | build it (keep) | Too small to need a dependency |

<details><summary>deepEqual: use <code>isDeepStrictEqual</code> from <code>node:util</code></summary>

**Need:** take two values (plain objects, arrays, Dates or Maps) and return whether they are structurally equal.

**Candidates:**
- `node:util` `isDeepStrictEqual`: built in (runtime Node v22.23.5). **Chosen**, because it adds no dependency.
- `fast-deep-equal` 3.1.3: published 2020-06-08, MIT, 21 open issues. Rejected: the built-in covers the need, and this package has had no release in six years.
- `dequal` 2.0.3: published 2022-07-11, MIT, 10 open issues. Rejected because the built-in covers the need.

**Bugs I reproduced in ours** (`isDeepStrictEqual` gets each one right):

| input | ours | `isDeepStrictEqual` |
| --- | --- | --- |
| `new Date(0)` vs `{}` | true | false |
| `[]` vs `{}` | true | false |
| `new Map()` vs `{}` | true | false |
| `new Set([1])` vs `new Set([2])` | true | false |
| `{a: undefined}` vs `{b: undefined}` | true | false |
| `NaN` vs `NaN` | false | true |

**Fit:**
- Plain objects: covered.
- Arrays: covered. It also checks that both sides are arrays, which ours doesn't.
- Dates: covered.
- Maps: covered.
- Behaviour change: it also compares prototypes. A class instance and a plain object with the same fields are no longer equal.

```ts
import { isDeepStrictEqual } from 'node:util';
export const deepEqual = isDeepStrictEqual;
```
</details>

<details><summary>slugify: extend <code>@sindresorhus/slugify</code></summary>

**Need:** take a string like `"Crème Brûlée & Co!"` and return a URL slug like `"creme-brulee-co"`.

**Candidates:**
- `@sindresorhus/slugify` 4.0.1: published 2026-11-08, MIT, 1 open issue. Needs Node 22 or later and is ESM-only. **Chosen.**
- `slugify` 1.6.9: published 2026-04-01, MIT, 24 open issues. Rejected: the chosen package transliterates more characters and has fewer open issues. I did not test this one.

**What changes:** by default the package turns `&` into `and`, so our own example would become `creme-brulee-and-co`. Setting `customReplacements: [['&', '']]` keeps the current output:

| input | ours | `@sindresorhus/slugify` with that setting |
| --- | --- | --- |
| `Crème Brûlée & Co!` | `creme-brulee-co` | `creme-brulee-co` |
| `Straße` | `stra-e` | `strasse` |
| `Łódź` | `odz` | `lodz` |
| `Ærøskøbing` | `r-sk-bing` | `aeroskobing` |

**Fit:**
- Accents stripped and output lowercased: covered.
- Runs of other characters become a single `-`: covered.
- No leading or trailing `-`: covered.
- `&` dropped as it is today: covered by the setting above.
- Gap: if slugs are stored or appear in public URLs, any title with `ß`, `ø`, `Ł` and similar letters gets a different slug. Existing links would need a redirect or a backfill.

```ts
import slugifyLib from '@sindresorhus/slugify';
export const slugify = (s: string) => slugifyLib(s, { customReplacements: [['&', '']] });
```
</details>

<details><summary>compareVersions: use <code>semver</code></summary>

**Need:** take two version strings and return -1, 0 or 1.

**Candidates:**
- `semver` 7.8.6: published 2026-11-02, ISC, 50 open issues. This is npm's own implementation. **Chosen.**
- `compare-versions` 6.1.1: published 2024-07-13, MIT, 9 open issues. Rejected: its last release is more than two years old, and `semver` is the reference implementation of the spec.

**Bugs I reproduced in ours:**
- `1.0.0-beta` vs `1.0.0` returns 0. `semver.compare` returns -1. The comment says prerelease tags are ignored on purpose, but that makes a beta equal to the release, which is almost never what a caller wants.
- `1.0.0-alpha` vs `1.0.0-beta` returns 0. `semver` returns -1.
- `v2.0.0` vs `1.0.0` returns 0, because `Number('v2')` is `NaN`. `semver` returns 1.

**Fit:**
- Returns -1, 0 or 1: covered by `semver.compare`.
- Prerelease tags: now compared correctly, which is a behaviour change.
- Gap: `semver.compare('1.2', '1.2.0')` throws `Invalid Version`. If callers pass partial versions, put them through `semver.coerce` first. Note that coercing drops the prerelease tag.

```ts
import semver from 'semver';
export const compareVersions = (a: string, b: string) => semver.compare(a, b);
```
</details>

<details><summary>parseCookies: use <code>cookie</code></summary>

**Need:** take a `Cookie` request header and return a record of name to value.

**Candidates:**
- `cookie` 2.0.2: published 2026-11-05, MIT, 3 open issues. This is the jshttp parser. **Chosen.** Express 5.3.0 only pulls in `cookie@^0.7.1` indirectly, so add 2.x as a direct dependency.
- `cookie-parser` 1.4.7: published 2024-10-08, MIT, 14 open issues. This is Express middleware that fills in `req.cookies`. It is a reasonable alternative if every call site is an Express handler, but it adds a middleware and an older `cookie` underneath.

**Bugs I reproduced in ours:**
- `token=abc==; x=1` gives `{token: "abc"}`, because `split('=')` drops everything after the second `=`. This breaks base64 values and JWT-style values. `parseCookie` returns `abc==`.
- `a=%E0%A4%A` throws `URIError`. That header comes from the client, so any request can make the code throw. `parseCookie` returns the raw value instead.

**Fit:**
- Header in, record out: covered by `parseCookie(header)`.
- Values are URL-decoded: covered, and a bad escape no longer throws.
- Behaviour change: a bare `flag` with no `=` is now left out instead of being returned as `""`.

```ts
import { parseCookie } from 'cookie';
export const parseCookies = (header: string) => parseCookie(header);
```
</details>

**clamp: keep it.** It is one line with no tricky edge cases, so it doesn't need a dependency.

**What I did not check:**
- I couldn't get weekly download counts because `api.npmjs.org` was blocked. I used open-issue counts from GitHub search instead.
- I couldn't check whether any repo is archived or when it last had a push. `gh api repos/...` returned 403 in this session.
- I did not test `slugify` 1.6.9, `compare-versions`, `fast-deep-equal`, `dequal` or `cookie-parser`.
- I couldn't see the service itself: its call sites, whether it builds as ESM or CommonJS, or its lockfile. `@sindresorhus/slugify` and `cookie` 2.x are ESM-only. They load from CommonJS only through `require(esm)`, which needs Node 22.12 or later.
