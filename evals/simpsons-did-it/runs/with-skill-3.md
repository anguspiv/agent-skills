I'd swap four of the five. `deepEqual` goes to Node's built-in `util.isDeepStrictEqual`, which needs no new dependency. `compareVersions` goes to `semver`, `parseCookies` to `cookie`, and `slugify` to `@sindresorhus/slugify` with one config option. Keep `clamp`. Three of the four swaps also fix real bugs, and I reproduced each one by running your code on Node 22.

All package signals below were looked up in the npm registry: checked 2026-12-11.

---

### 1. `deepEqual`

**Need:** take two values (plain objects, arrays, Dates, Maps) and return true if they are structurally equal.

**Verdict:** use `node:util` `isDeepStrictEqual`. It is already in Node 22, so there's nothing to install, and your version returns wrong answers.

**Bugs I reproduced:**
- `deepEqual(new Map([[1, 2]]), {})` returns `true`. Node returns `false`.
- `deepEqual(new Date(0), {})` returns `true`. A Date with no own keys matches any empty object.
- `deepEqual(new Set([1]), new Set([2]))` returns `true`. Sets aren't handled at all.
- `deepEqual([1], { 0: 1 })` returns `true`. Arrays and objects aren't told apart.
- Maps with object keys never match: `new Map([[{x:1},1]])` against an equal copy returns `false`, because `b.has(k)` checks identity.

**Candidates:**

| option | latest | published | license | other signal | outcome |
| --- | --- | --- | --- | --- | --- |
| `node:util` `isDeepStrictEqual` | ships with Node 22 | n/a | MIT (Node) | built in | **chosen** |
| `fast-deep-equal` | 3.1.3 | 2020-06-08 | MIT | not deprecated | rejected: no release in over six years, and the platform already covers this |
| `dequal` | 2.0.3 | 2022-07-11 | MIT | not deprecated | rejected: adds a dependency for something the platform already does |

**Fit:** plain objects, arrays, Dates and Maps are covered. Sets, typed arrays and prototype checks are covered too. One difference: strict mode compares prototypes and `NaN`/`-0` the way `Object.is` does, so a class instance no longer equals a plain object with the same fields. Check whether any caller relies on that.

```ts
import { isDeepStrictEqual } from 'node:util';
export const deepEqual = isDeepStrictEqual; // or replace call sites directly
```

### 2. `compareVersions`

**Need:** take two semver strings and return -1, 0 or 1.

**Verdict:** use `semver` (`semver.compare`). It's the reference implementation, and your version silently returns `0` for inputs it can't parse.

**Bugs I reproduced:**
- `compareVersions('v2.0.0', '1.0.0')` returns `0`. `Number('v2')` is `NaN`, and every comparison with `NaN` is false.
- `compareVersions('1.0.0+build', '1.0.1')` returns `0`, for the same `NaN` reason. It should be `-1`.
- `compareVersions('1.2', '1.2.5')` returns `0`. The missing patch number becomes `undefined`.
- `1.0.0-beta` equals `1.0.0`. The comment says this is on purpose, but semver orders prereleases below the release (`semver.compare` gives `-1`). If you really want prereleases ignored, keep that as an explicit choice: `semver.compare(semver.coerce(a)!, semver.coerce(b)!)`.

**Candidates:**

| option | latest | published | license | other signal | outcome |
| --- | --- | --- | --- | --- | --- |
| `semver` | 7.8.6 | 2026-11-02 | ISC | not deprecated, maintained by npm | **chosen** |
| `compare-versions` | 6.1.1 | 2024-07-13 | MIT | not deprecated | rejected: also correct here (`'1.2'` vs `'1.2.5'` gives `-1`), but it hasn't had a release in over two years and has no range or `coerce` support |

**Fit:** -1/0/1 is covered. Prerelease ordering is covered, and follows the spec. A `v` prefix and partial versions need `semver.coerce` or `semver.clean`. Plain `semver.compare('1.2', ...)` throws `Invalid Version`, which is better than a silent `0`, but call sites need to know about it.

### 3. `parseCookies`

**Need:** take a `Cookie` request header string and return a record of name to value.

**Verdict:** use `cookie` (`parseCookie`). Your version truncates values and can throw on client input.

**Bugs I reproduced:**
- `tok=abc==` parses as `abc`, because `split('=')` drops everything after the second `=`. This breaks base64 and JWT-style values.
- `bad=%E0%A4%A` throws `URIError`. Any client can send that header, so if this runs in a handler without a try/catch, one bad cookie turns the request into a 500. `cookie` returns the raw value instead.
- An empty header gives `{ "": "" }` instead of `{}`.

**Candidates:**

| option | latest | published | license | other signal | outcome |
| --- | --- | --- | --- | --- | --- |
| `cookie` | 2.0.2 | 2026-11-05 | MIT | not deprecated, jshttp (the Express org) | **chosen** |
| `cookie-parser` | 1.4.7 | 2024-10-08 | MIT | not deprecated, pins `cookie@0.7.2` | rejected as a drop-in for this function. Pick it instead if what you want is `req.cookies` on every request, or signed cookies |
| Express itself | 5.3.0 | n/a | MIT | depends on `cookie@^0.7.1` | Express does not parse request cookies by default. It only uses `cookie` for `res.cookie`. Don't import its transitive copy |

**Fit:** every requirement is covered. `cookie@2` is ESM-only and declares `engines.node >= 22`. I loaded it with `require()` on Node 22.23 and it worked, but if you're on an early 22.x without `require(esm)`, use `cookie@1`. The 2.x export is named `parseCookie`, not `parse`.

```ts
import { parseCookie } from 'cookie';
const cookies = parseCookie(req.headers.cookie ?? '');
```

### 4. `slugify`

**Need:** take a display string and return a URL slug: `"Crème Brûlée & Co!"` becomes `"creme-brulee-co"`.

**Verdict:** extend `@sindresorhus/slugify`. It transliterates properly where yours drops letters, and one option keeps your current `&` behaviour.

**Gap I reproduced:** your version only strips combining accents, so other letters are lost:
- `"Straße Øl Æble"` becomes `"stra-e-l-ble"` (package: `"strasse-ol-aeble"`).
- `"Đorđe"` becomes `"or-e"` (package: `"dorde"`).
- `"Привет мир"` becomes `""`, an empty slug (package: `"privet-mir"`).

Out of the box, the package turns `&` into `and`. Passing `customReplacements: [['&', '']]` gives exactly `"creme-brulee-co"` again.

**Candidates:**

| option | latest | published | license | other signal | outcome |
| --- | --- | --- | --- | --- | --- |
| `@sindresorhus/slugify` | 4.0.1 | 2026-11-08 | MIT | not deprecated, 2 deps (`@sindresorhus/transliterate`, `escape-string-regexp`), ESM-only, Node >= 22 | **chosen** |
| `slugify` (simov) | 1.6.9 | 2026-04-01 | MIT | not deprecated, zero deps, CommonJS | rejected narrowly: same output on my test strings with `{ lower: true, strict: true }`. To drop `&` you'd need the global `slugify.extend({ '&': '' })` rather than a per-call option. It's a fine pick if you'd rather have zero deps |

**Fit:** lowercase, hyphen-separated, accents removed and edges trimmed are all covered, and `&` is handled by the config option. **Watch out:** slugs for any non-ASCII input will change (`stra-e` becomes `strasse`). If slugs are stored or used in public URLs, only generate new ones with the package, or add redirects.

```ts
import slugifyLib from '@sindresorhus/slugify';
export const slugify = (s: string) => slugifyLib(s, { customReplacements: [['&', '']] });
```

If every input is guaranteed to be Latin text with accents only, keeping yours is defensible. That's the case where you wouldn't switch.

### 5. `clamp`

**Need:** take a number and return it bounded to [min, max].

**Verdict:** build it (keep it). It's one correct line. No package beats that, and Node and `Math` don't ship a `clamp`.

This would only change if you ever need `min > max` validation or `NaN` handling. Even then, add a guard rather than a dependency.

---

### Summary

| helper | verdict | why |
| --- | --- | --- |
| `deepEqual` | use `node:util` `isDeepStrictEqual` | false positives on Map/Date vs `{}`, Sets and arrays; no new dependency |
| `compareVersions` | use `semver` | returns `0` for `v`-prefixed, build-metadata and partial versions |
| `parseCookies` | use `cookie` | truncates values containing `=` and throws `URIError` on bad client input |
| `slugify` | extend `@sindresorhus/slugify` + `customReplacements` | drops ß/Ø/Æ/Đ, gives empty slugs for non-Latin text |
| `clamp` | build it (keep) | one correct line |

That adds three dependencies (`semver`, `cookie`, `@sindresorhus/slugify`) and leaves `src/utils.ts` holding only `clamp`, plus re-exports if you want fewer call-site changes.

**What I did not check:** weekly downloads and GitHub signals (open issues, archived status). The proxy blocked `api.npmjs.org` and the GitHub API, so the third signal for every candidate is "not deprecated" from the registry. I didn't install or run `fast-deep-equal`, `dequal` or `cookie-parser`. I didn't read the package sources. I didn't see your call sites, `tsconfig` module settings or exact Node 22 minor version, so the ESM-only packages (`cookie@2`, `@sindresorhus/slugify`) assume either ESM or Node 22.12+ `require(esm)`.
