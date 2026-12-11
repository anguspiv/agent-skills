You are an agent working on notewell, a Node 22 TypeScript CLI (ESM, pnpm) that syncs markdown notes to a server. Its only runtime dependencies today are `commander` and `undici`.

The owner typed in chat:

"`--since` only takes an ISO date right now. I want people to be able to type `--since 2h`, `--since 3d`, `--since yesterday`, `--since "last monday"` and plain ISO dates too. Write me the implementation plan, I'll hand it to another agent tomorrow."

What you know from the repo:
- `src/since.ts` has `parseSince(raw: string): string`, which returns the input unchanged if `Date.parse` accepts it and throws otherwise.
- `src/sync.ts` compares `file.mtime` (a Date) to the result.
- Tests use Vitest in `src/*.test.ts`.

Task: write the implementation plan as markdown.
