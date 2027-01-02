# Contributing to eshu-website

This repository hosts the public marketing site for Eshu at
[https://geteshu.com/](https://geteshu.com/). Keep copy accurate, links public,
and platform counts synchronized with the pinned snapshot.

## Prerequisites

- Node.js `22.22.2` from [`.nvmrc`](.nvmrc)
- npm with the committed `package-lock.json`

## Local workflow

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run lint
npm run format:check
npm run build
npm audit --audit-level=high
```

Before handing off a marketing-site change, also run the browser review gate:

```bash
npx playwright install chromium
npm run site:review
```

## Content rules

- Treat `src/siteContentFacts.ts`, `index.html`, and
  `src/data/eshu-metadata.snapshot.json` as one contract. Update all three when
  a verified count changes.
- Do not claim that bare `eshu-local dead-code` is exact. The default result is
  `derived`. Exact certification requires `--go-typecheck` on pure Go code that
  meets the exactness conditions.
- Prefer `https://docs.geteshu.com/...` for public documentation links.
- Do not add internal doc links (`docs/internal/...`) or named vendor
  comparisons.
- Keep `retraction-lifecycle` as the pack-test cell name. Do not reintroduce
  internal wave labels in public copy.
- Cloudflare Pages is the only deploy surface. Do not add a Worker entry point
  unless that change is explicitly requested.

## Snapshot refresh

When `eshu-hq/eshu` or `eshu-hq/eshu-console` watched files change:

1. Refresh `src/data/eshu-metadata.snapshot.json`, including commit SHAs and
   `_sync.refreshedAt`.
2. Reconcile satellite facts that the snapshot records independently, such as
   `eshu-mcp` tool counts, HTTP API operations and paths, SDK module count, and
   Helm chart version.
3. Update site copy, README, and tests in the same change.
4. Run the verification commands above.

[`.github/workflows/snapshot-freshness.yml`](.github/workflows/snapshot-freshness.yml)
fails closed on watched-file drift.

## Pull requests

- Keep changes scoped to the website.
- Do not weaken tests, skip lint, or bypass `npm audit --audit-level=high`.
- Describe the user-facing copy or count change and the verification commands
  you ran.

## Security

Follow [`SECURITY.md`](SECURITY.md). Do not file public issues for
vulnerabilities.
