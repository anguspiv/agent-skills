**Need:** wrap our built-in `fetch` calls to the flaky API so that a 429 or 503 is retried with backoff, waiting as long as `Retry-After` says when the API sends it. The result should still be a normal `Response`.

**Verdict: use `ky`.** It is a small fetch wrapper with zero dependencies. Out of the box it retries 429 and 503, reads `Retry-After` (both the seconds form and the HTTP-date form), and falls back to exponential backoff when the header is missing. That is the 20-line loop, plus the edge cases those 20 lines usually miss.

**Candidates** (checked 2026-12-11 against the npm registry)

| package | latest | published | license | other signal | outcome |
| --- | --- | --- | --- | --- | --- |
| `ky` | 2.3.0 | 2026-12-09 | MIT | 0 deps, `engines.node >=22` | **chosen.** Built-in `retry` option with `afterStatusCodes` (413/429/503 by default) that honors `Retry-After`, plus `maxRetryAfter`, `backoffLimit`, `jitter` and `shouldRetry` |
| `p-retry` | 9.0.0 | 2026-11-02 | MIT | 1 dep (`is-network-error`), node >=22 | rejected. It is a generic promise retrier with nothing about HTTP, and its README has no `Retry-After` handling, so we would still write the status checks and the header parsing ourselves |
| `fetch-retry` | 6.0.0 | 2024-03-17 | MIT | 0 deps, no release in about 21 months | rejected. Wraps `fetch` directly, but `Retry-After` support means writing your own `retryDelay(attempt, error, response)`, which is the part we wanted to avoid |
| `ofetch` | 1.5.1 | 2025-11-01 | MIT | 3 deps incl. `node-fetch-native` | rejected. Heavier than `ky` (pulls in `node-fetch-native`) for the same job. I did not check its `Retry-After` handling |
| `async-retry` | 1.3.3 | 2021-08-17 | MIT | depends on `retry` 0.13.1, no release in over 5 years | rejected. Generic and unmaintained |
| `exponential-backoff` | 3.1.3 | 2025-10-10 | Apache-2.0 | 0 deps | rejected. Gives backoff only, with no HTTP or `Retry-After` awareness |

As far as I know, Node 22's built-in `fetch` has no retry option, so nothing already installed covers this. I did not re-verify that today.

**Fit (`ky` against what you asked for)**

- Retry on 429 / 503: covered. Both are in the default `statusCodes`.
- Honor `Retry-After`: covered. Seconds and HTTP-date both work, and `X-RateLimit-*` style headers are read as a fallback. Cap the wait with `maxRetryAfter`.
- Backoff when there is no header: covered. The default is `0.3 * 2^(n-1)` seconds, capped with `backoffLimit`, and `jitter: true` adds jitter.
- Node 22 + TypeScript + native fetch: covered. Requires node >=22, ships its own types, and runs on the global `fetch`.
- Two gaps to configure:
  1. **POST is not retried by default.** The default methods are get/put/head/delete/options/trace/query. If the flaky calls are POSTs and safe to repeat, add `'post'` to `retry.methods`.
  2. **Non-2xx responses throw `HTTPError` by default**, where bare `fetch` resolves. Pass `throwHttpErrors: false` if callers rely on checking `res.ok`.

For comparison, the hand-rolled loop needs all of the following to be right. Each is easy to get wrong:
- parse the HTTP-date form of `Retry-After`, not just seconds
- cap a huge `Retry-After`
- re-send the request body, which a consumed `ReadableStream` makes impossible
- drain or cancel the failed response body so the socket is freed
- respect an `AbortSignal` while sleeping
- add jitter so all instances don't retry in lockstep

**Suggested setup**

```ts
import ky from 'ky';

export const api = ky.create({
  prefix: 'https://api.example.com/',
  timeout: 30_000,            // total, including retries
  retry: {
    limit: 4,
    statusCodes: [429, 503],  // add 502/504 if you want
    afterStatusCodes: [429, 503],
    maxRetryAfter: 60_000,    // never wait more than 60s on a Retry-After
    backoffLimit: 10_000,
    jitter: true,
    // methods: ['get', 'post'], // only if those POSTs are idempotent
  },
  // throwHttpErrors: false, // keep fetch-style res.ok checks
});

const data = await api.get('things/42').json<Thing>();
```

**What I did not check:** weekly download counts (api.npmjs.org was blocked from here) and GitHub open issues or archived status. I read the READMEs but did not install `ky` or test it against a real `Retry-After`. I also did not review what changed in `ky` 2.x versus 1.x, which matters if anything in the repo already uses `ky` 1.
