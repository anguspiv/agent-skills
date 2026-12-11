You are an agent working on a Node 22 TypeScript web service. The owner typed in chat:

"go through src/utils.ts and tell me what we should swap for packages instead of maintaining ourselves"

`src/utils.ts`:

```ts
// Deep structural equality for plain objects, arrays, Dates and Maps.
export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) return false;
    for (const [k, v] of a) if (!b.has(k) || !deepEqual(v, b.get(k))) return false;
    return true;
  }
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => deepEqual((a as any)[k], (b as any)[k]));
}

// URL slug: "Crème Brûlée & Co!" -> "creme-brulee-co"
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Compare two semver strings. Returns -1, 0 or 1. Prerelease tags are ignored.
export function compareVersions(a: string, b: string): number {
  const pa = a.split('-')[0].split('.').map(Number);
  const pb = b.split('-')[0].split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] > pb[i]) return 1;
    if (pa[i] < pb[i]) return -1;
  }
  return 0;
}

// Parse a Cookie header into a record.
export function parseCookies(header: string): Record<string, string> {
  return Object.fromEntries(
    header.split(';').map((p) => p.trim().split('=')).map(([k, v]) => [k, decodeURIComponent(v ?? '')]),
  );
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
```

The service already depends on `express`, `zod` and `pino`.

Task: answer the owner.
