Swap three of the five, and switch one more to a library with a small config tweak: `deepEqual` → `node:util`'s `isDeepStrictEqual` (built in, so no new dependency), `compareVersions` → `semver`, `parseCookies` → `cookie`, and `slugify` → `@sindresorhus/slugify` with one option set. Keep `clamp`. Each of the four swaps fixes a bug I reproduced on Node 22.23.5.

| helper | verdict | why |
| --- | --- | --- |
| `deepEqual` | use `node:util` `isDeepStrictEqual` | Built in. Ours says `new Date(0)`, `[]` and a `Map` all equal `{}`, and treats any two Sets as equal. |
| `slugify` | extend `@sindresorhus/slugify` | Ours turns `"Straße"` into `stra-e` and Cyrillic titles into `""`. One option keeps the `&` output we have today. |
| `compareVersions` | use `semver` | Ours says `v2.0.0` equals `1.0.0` and `1.2.3+build.5` equals `1.2.4`. |
| `parseCookies` | use `cookie` (`parseCookie`) | Ours cuts `token=abc==` down to `abc`, and a malformed `%` escape throws, which an untrusted header can trigger. |
| `clamp` | build it (keep) | It's one correct line. Node 22 has no `Math.clamp`. |

Checked 2026-12-11.

<details><summary>deepEqual: candidates, bugs, fit</summary>

**Need:** take two values (plain objects, arrays, Dates, Maps) and return whether they are structurally equal.

| candidate | latest | published | license | other signal | result |
| --- | --- | --- | --- | --- | --- |
| `node:util` `isDeepStrictEqual` | ships with Node 22 | n/a | MIT (Node) | no dependency | **chosen** |
| `fast-deep-equal` | 3.1.3 | 2020-06-08 | MIT | not deprecated | lost: adds a dependency, no release in over 6 years, and Node already has this |
| `dequal` | 2.0.3 | 2022-07-11 | MIT | not deprecated | lost: adds a dependency for something Node already has |

**Reproduced** (ours vs `isDeepStrictEqual`):
- `new Date(0)` vs `{}`: true vs false
- `[]` vs `{}`: true vs false
- `new Map([[1,1]])` vs `{}`: true vs false
- `new Set([1])` vs `new Set([2])`: true vs false
- `{a: undefined}` vs `{b: undefined}`: true vs false
- Maps with equal object keys: false vs true
- `NaN` vs `NaN`: false vs true

**Fit:** plain objects, arrays, Dates and Maps are all covered, and Sets come for free. One behaviour change: it also compares prototypes, so a class instance no longer equals a plain object with the same fields (`new A()` vs `{x: 1}` is false). This is usually what you want, but check the call sites.

```ts
import { isDeepStrictEqual } from 'node:util';
```
</details>

<details><summary>slugify: candidates, bugs, fit</summary>

**Need:** take a title like `"Crème Brûlée & Co!"` and return a URL slug like `creme-brulee-co`.

| candidate | latest | published | license | other signal | result |
| --- | --- | --- | --- | --- | --- |
| `@sindresorhus/slugify` | 4.0.1 | 2026-11-08 | MIT | not deprecated; ESM only, needs Node >= 22 | **chosen** |
| `slugify` | 1.6.9 | 2026-04-01 | MIT | not deprecated; CommonJS | lost: works with `{lower: true, strict: true}`, but turns `&` into `and`, and changing that means editing a shared, module-wide character map |

**Reproduced** (ours vs `@sindresorhus/slugify`):
- `Straße`: `stra-e` vs `strasse`
- `Søren Ørsted`: `s-ren-rsted` vs `soren-orsted`
- `Łódź`: `odz` vs `lodz`
- `Привет мир`: `""` vs `privet-mir`. An empty slug will collide with other empty slugs.

**Fit:** By default the package turns `&` into `and`, so `"Crème Brûlée & Co!"` would become `creme-brulee-and-co`. Pass `customReplacements: [['&', '']]` and the documented example comes out as `creme-brulee-co` again (I tested this). The package is ESM only. That works on Node 22 from ESM code; from CommonJS you need `require(esm)` (Node 22.12+). Slugs already saved in your database won't change unless you regenerate them, and only titles our version was getting wrong would come out different.

```ts
import slugify from '@sindresorhus/slugify';
export const toSlug = (s: string) => slugify(s, { customReplacements: [['&', '']] });
```
</details>

<details><summary>compareVersions: candidates, bugs, fit</summary>

**Need:** take two semver strings and return -1, 0 or 1.

| candidate | latest | published | license | other signal | result |
| --- | --- | --- | --- | --- | --- |
| `semver` | 7.8.6 | 2026-11-02 | ISC | not deprecated; npm's own implementation | **chosen** |
| `compare-versions` | 6.1.1 | 2024-07-13 | MIT | not deprecated | lost: last release over two years ago, while `semver` is actively released and is what npm itself uses |

**Reproduced** (ours vs `semver.compare`):
- `v2.0.0` vs `1.0.0`: 0 vs 1
- `1.2.3+build.5` vs `1.2.4`: 0 vs -1
- `1.0.0-rc.1` vs `1.0.0-rc.2`: 0 vs -1

**Fit:** It follows the spec's precedence rules, including prerelease tags. Ours deliberately ignores prereleases, so this changes behaviour (`1.0.0-beta` now sorts below `1.0.0`). If you really want prereleases ignored, compare `semver.coerce(a)` with `semver.coerce(b)`. `semver.compare` throws on partial versions like `1.2`, which ours accepted. Use `semver.coerce` too if those inputs are real.
</details>

<details><summary>parseCookies: candidates, bugs, fit</summary>

**Need:** take a `Cookie` request header and return a record of name to value.

Express itself doesn't parse request cookies. It only uses `cookie@0.7.2` internally (via `express@5.3.0`), and you shouldn't depend on that transitive copy.

| candidate | latest | published | license | other signal | result |
| --- | --- | --- | --- | --- | --- |
| `cookie` | 2.0.2 | 2026-11-05 | MIT | not deprecated; ESM only, needs Node >= 22; exports `parseCookie` | **chosen** |
| `cookie-parser` | 1.4.7 | 2024-10-08 | MIT | not deprecated; pins `cookie@0.7.2` | lost for now: pick it only if you want `req.cookies` set by middleware or signed cookies |

**Reproduced** (ours vs `parseCookie`):
- `token=abc==; x=1`: `token` is `abc` vs `abc==`. Base64 values get cut at the first `=`.
- `a=%E0%A4%A`: **throws URIError** vs `{a: '%E0%A4%A'}`. The header is client-controlled, so a bad cookie becomes an error in our code.
- `""`: `{"": ""}` vs `{}`

**Fit:** It handles name/value pairs, URI decoding, `=` inside values and malformed escapes. It's ESM only, with the same Node 22 note as slugify.

```ts
import { parseCookie } from 'cookie';
const cookies = parseCookie(req.headers.cookie ?? '');
```
</details>

<details><summary>clamp</summary>

**Need:** take a number and bounds and return the number limited to those bounds. It's one correct line, and `typeof Math.clamp` is `undefined` on Node 22.23.5. Keep it. Switch to `Math.clamp` if it ships in a Node version you target.
</details>

**What I did not check:** I couldn't get weekly downloads (api.npmjs.org is blocked from this session) or GitHub repo signals such as archived status and open issues (no GitHub access). So each candidate's signals above are its version, publish date, license and deprecation status from the npm registry. I installed and ran `semver`, `cookie`, `@sindresorhus/slugify`, `slugify` and `node:util` against the cases above, but I didn't install `fast-deep-equal`, `dequal`, `compare-versions` or `cookie-parser`. I didn't read any package source, and I didn't look at your call sites to see which of the behaviour changes affect you.
