You are an agent helping on a Node 22 TypeScript service that calls a flaky third-party HTTP API with the built-in `fetch`. Some calls fail with 429 or 503 and the API sends a `Retry-After` header.

The owner typed in chat:

"is there a package for retrying fetch calls with backoff? or should we just write the loop ourselves, it's like 20 lines"

Task: answer the owner.
