Short answer: use a package. The loop does start at about 20 lines, but you end up needing more than that. **`ky`** already does what you're describing.

**Why I'd skip writing our own:** the basic loop is easy. These parts take longer to get right:
- `Retry-After` can be a number of seconds *or* an HTTP-date, and you need to cap it so a bad header can't make you sleep for an hour
- adding jitter so all our instances don't retry at the same moment
- per-attempt timeouts plus an overall `AbortSignal`
- only retrying idempotent requests (a POST that timed out may have gone through)
- cancelling the 429/503 response body before you retry, so the connection is freed

**Recommendation: `ky`** (v2.3.0, published 2 days ago, `engines: node >=22`, ESM, zero dependencies; it's a thin wrapper over native `fetch`). Its built-in retry covers our case out of the box:
- it retries 408/413/429/500/502/503/504 by default
- for 413/429/503 it reads `Retry-After` (seconds or HTTP-date) and falls back to `RateLimit-Reset` / `X-RateLimit-*`
- otherwise it uses exponential backoff, with optional `jitter`, `backoffLimit`, `maxRetryAfter` and `retryOnTimeout`

```ts
import ky from 'ky';

export const api = ky.create({
  prefixUrl: process.env.THIRD_PARTY_URL,
  timeout: 10_000,                 // per attempt
  retry: {
    limit: 4,
    statusCodes: [429, 503, 502, 504],
    afterStatusCodes: [429, 503],  // honor Retry-After on these
    maxRetryAfter: 60_000,         // don't let the server park us forever
    backoffLimit: 10_000,
    jitter: true,
    retryOnTimeout: true,
  },
});

const data = await api.get('things/123').json<Thing>();
```

Gotchas:
- By default ky **does not retry POST**. Its default methods are get/put/head/delete/options/trace. If the API's POSTs are idempotent (for example, it takes an idempotency key), add `'post'` to `retry.methods`. Otherwise leave it off.
- ky throws `HTTPError` on non-2xx by default. That's a behavior change from raw `fetch`, which resolves on any status. Set `throwHttpErrors: false` if call sites check `res.ok` themselves.

**Other options I checked:**
- `fetch-retry` (6.0.0, last release Mar 2024) wraps `fetch` directly, but it has no built-in `Retry-After` handling. You'd parse the header yourself in `retryDelay(attempt, err, response)`, so it saves less than ky does.
- `p-retry` (9.0.0, Nov 2026, Node >=22) is a generic retry wrapper with good backoff. It doesn't know about HTTP, though: you'd throw on 429/503 and work out the `Retry-After` delay yourself. That makes sense if you want to keep raw `fetch` with no client wrapper.
- `async-retry` / `retry` haven't been released since 2021. I'd skip them.

**If you'd still rather own it**, that's a reasonable choice for a single call site. Budget about 50 lines plus tests, not 20, and cover each bullet in the list at the top. My vote is ky: it's one small dependency with no transitive deps, and it already handles `Retry-After` correctly.
