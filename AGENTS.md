# Eshu Website Agent Rules

`eshu-hq/eshu-website` hosts the standalone marketing website for Eshu
(`https://geteshu.com/`), built with Vite + React into `site-dist` and deployed
to Cloudflare Pages.

## Core Rules

- Never weaken assertions, skip tests, or bypass lint/format/review checks.
- Keep platform facts synchronized across `src/siteContentFacts.ts`,
  `index.html`, and the pinned upstream snapshot in
  `src/data/eshu-metadata.snapshot.json` (recording the verified
  `eshu-hq/eshu` commit SHA in `_sync.upstreamCommit`).
- Never introduce internal doc links (`docs/internal/...`) or named vendor
  comparisons in site copy.
- Cloudflare Pages is the only Cloudflare deploy surface (`wrangler.jsonc`
  declares `pages_build_output_dir: "./site-dist"`). Do not add a Cloudflare
  Worker entry point (`main`) unless explicitly requested.
- Use `rg` and `rg --files` (never `grep` or `find`).

## Verification Before Handback or Push

Run all checks from the repository root after the final edit:

```bash
npm run typecheck
npm test
npm run lint
npm run format:check
npm run build
npm run site:review -- --no-build
```
