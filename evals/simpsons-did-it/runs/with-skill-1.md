**Use `ky`.** It is a thin wrapper over the built-in `fetch` that already retries 429/503 with exponential backoff and honours `Retry-After` (seconds or HTTP-date), which is the part a 20-line loop usually gets wrong. It has no dependencies and requires Node >=22.

**Need:** wrap our existing `fetch` calls to the flaky API so that 429/503 responses are retried, waiting for `Retry-After` when the API sends it and backing off otherwise, before giving up.

<details><summary>Candidates (checked 2026-12-11)</summary>

| package | latest | published | license | open issues | verdict |
| --- | --- | --- | --- | --- | --- |
| `ky` | 2.3.0 | 2026-12-09 | MIT | 0 | **chosen**: wraps `fetch`, reads `Retry-After` and rate-limit headers, backs off and jitters, no deps, `engines.node >=22` |
| `p-retry` | 9.0.0 | 2026-11-02 | MIT | 0 | maintained, but it retries any async function. It doesn't know about HTTP statuses or `Retry-After`, so we would still write that part ourselves |
| `fetch-retry` | 6.0.0 | 2024-03-17 | MIT | 5 | fetch-specific, but there has been no release in over 2.5 years and it does not read `Retry-After` for you (you would write it in `retryDelay`) |
| `exponential-backoff` | 3.1.3 | 2025-10-10 | Apache-2.0 | 4 | generic backoff with no HTTP awareness, so it has the same gap as `p-retry` |
| `async-retry` | 1.3.3 | 2021-08-17 | MIT | 20 | no release since 2021 |

</details>

**Fit** (from the ky 2.3.0 README, using the config below):
- Retries on 429 and 503: covered (both are in the default `retry.statusCodes`).
- Waits for `Retry-After` on 429 and 503: covered (both are in the default `afterStatusCodes`). I add `maxRetryAfter` so that a hostile `Retry-After: 86400` can't park a request for a day.
- Backoff when there is no header: covered. The default is 300 ms × 2^(n-1). I set `backoffLimit` and `jitter: true`.
- Uses the built-in `fetch`: covered. ky calls `globalThis.fetch` under the hood.
- **Gap: non-idempotent methods.** ky does not retry `POST` by default. If our calls are POSTs that are safe to repeat, add `'post'` to `methods`. If they aren't safe to repeat, leave it out.
- **Behaviour change:** ky throws `HTTPError` on non-2xx responses, while raw `fetch` resolves. Call sites that check `res.ok` need a `try/catch` instead. Another option is to pass `throwHttpErrors: false`.

```ts
import ky from 'ky';

export const api = ky.create({
  prefixUrl: process.env.THIRD_PARTY_URL,
  timeout: 10_000,           // per attempt
  retry: {
    limit: 4,
    methods: ['get', 'put', 'head', 'delete'], // add 'post' only if the endpoint is idempotent
    statusCodes: [408, 429, 500, 502, 503, 504],
    afterStatusCodes: [429, 503],
    maxRetryAfter: 60_000,   // cap server-requested waits
    backoffLimit: 10_000,
    jitter: true,
  },
});

const data = await api.get('things/123').json<Thing>();
```

ky 2 is ESM-only (`"type": "module"`). That's fine with `import` in an ESM build. In a CommonJS build you need Node 22.12+ for `require(esm)`.

**What I did not check:** I couldn't get weekly download counts (api.npmjs.org was blocked from here) or repo archived status and last-push dates (GitHub repo API access was refused). The open-issue counts came from GitHub search, and ky's 0 looks low, so treat it loosely. I read ky's README but did not install it in this service or run it against a real 429 with `Retry-After`. I also don't know whether our calls are POSTs.
