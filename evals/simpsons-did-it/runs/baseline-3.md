I went through `src/utils.ts` and ran each function against edge cases. Short version: replace three of them, keep two. Two of the three replacements fix real bugs, not just upkeep.

| Function | Verdict | Replace with |
|---|---|---|
| `parseCookies` | **Replace now** (it can crash a request) | `cookie-parser` middleware, or `cookie` |
| `compareVersions` | **Replace** (gives wrong answers) | `semver` |
| `deepEqual` | **Replace, no new dependency** | `isDeepStrictEqual` from `node:util` |
| `slugify` | Keep, unless you need non-Latin or non-ASCII text | `@sindresorhus/slugify` if you do |
| `clamp` | Keep | — |

### 1. `parseCookies`: replace first
The `Cookie` header comes from the client, and this function mishandles it in ways that matter:
- **A malformed `%` escape throws.** `a=%E0%A4%A` throws a `URIError` from `decodeURIComponent`, so any client can turn a request into a 500.
- **Values containing `=` get cut short.** `tok=abc==` parses as `"abc"`. Base64 tokens and JWT-ish values lose their padding.
- An empty header returns `{ "": "" }`.
- Duplicate names: the last one wins. Browsers send the most specific cookie first, and the `cookie` package keeps the first one.

You're on Express, so the usual fix is `cookie-parser` (`app.use(cookieParser())`, then read `req.cookies`). It also gives you signed cookies if you want them later. If you just need the function, use the `cookie` package. I checked `cookie@2.0.2`: it parses all the cases above correctly and returns the raw value instead of throwing on a bad escape. One thing to know: `cookie@2` is ESM-only, needs Node ≥22, and renamed `parse` to `parseCookie`. If your build is CommonJS, use `cookie@1.x` (`cookie.parse`). Express 5 already pulls in `cookie@0.7` itself, but declare your own dependency rather than relying on that.

### 2. `compareVersions`: replace with `semver`
These return wrong results today:
- `compareVersions('1.2', '1.2.1')` → `0` (should be -1)
- `compareVersions('v2.0.0', 'v1.0.0')` → `0`, because `Number('v2')` is `NaN`
- `compareVersions('1.0.0+build.5', '1.0.1')` → `0`
- `1.0.0-alpha` vs `1.0.0` → `0`. The comment says this is on purpose, but it's not semver ordering.

`semver` (7.8.x, no dependencies, the one npm itself uses) gets all of these right through `semver.compare(a, b)`. Behaviour changes to check at the call sites:
- `semver.compare` **throws** on invalid input such as `'1.2'`. If callers can pass loose strings, run them through `semver.coerce()` first, or validate with `semver.valid()`.
- Prereleases now sort before their release. If you really do want them ignored, compare `semver.coerce(x)` values.

### 3. `deepEqual`: use `util.isDeepStrictEqual` (built into Node)
This one reports things as equal when they aren't:
- `deepEqual(new Date(0), {})` → `true`
- `deepEqual(new Map([[1, 2]]), {})` → `true`
- `deepEqual(new Set([1]), new Set([2]))` → `true` (Sets aren't handled at all)
- `deepEqual([1], { 0: 1 })` → `true`
- `deepEqual({ a: undefined }, { b: undefined })` → `true`

`import { isDeepStrictEqual } from 'node:util'` gets every one of these right, handles Sets, typed arrays and cycles, and costs nothing to install. Differences to check:
- It compares prototypes, so a class instance won't equal a plain object with the same fields.
- `NaN` equals `NaN`.
- `0` and `-0` are not equal.

If any caller depends on the looser behaviour, they'll show up here. If you'd rather have a small npm package, `dequal` and `fast-deep-equal` exist, but I don't see a reason to add one.

### 4. `slugify`: keep it for now
It does what the comment says for Latin text with accents. Its limits:
- `"Straße"` → `"stra-e"`, `"Smørrebrød"` → `"sm-rrebr-d"`, `"Łódź"` → `"odz"`. These letters don't decompose, so they get dropped.
- Cyrillic, CJK and other non-Latin text comes out as **an empty string**.

If slugs come from user-entered titles in those languages, switch to `@sindresorhus/slugify`, which transliterates them. Note that its v4 is ESM-only and needs Node ≥22. `slugify` (simov) is a CommonJS option. **Caution:** if slugs are stored or used in public URLs, switching libraries changes the output for some existing titles. Only generate new slugs with it, or add redirects. If your inputs are English/Western-European, the current 6 lines are fine.

### 5. `clamp`: keep
It's one line, correct, and not worth a dependency.

### Suggested order
1. `parseCookies` → `cookie-parser`, since it's a user-triggerable crash.
2. `compareVersions` → `semver`.
3. `deepEqual` → `node:util`.

Each is a small PR. Before swapping, add a couple of tests with the edge cases above, so the behaviour changes are deliberate. I haven't touched the code yet. Want me to make these changes?
