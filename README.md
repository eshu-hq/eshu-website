# Eshu Website (`geteshu.com`)

Static Vite + React marketing site for [Eshu](https://github.com/eshu-hq/eshu),
the self-hosted organizational context graph. Built into `site-dist` and
deployed to Cloudflare Pages at `https://geteshu.com/`.

## Requirements

- Node.js `22.22.2` (pinned in [`.nvmrc`](.nvmrc))
- npm (lockfile-pinned via `npm ci`)

## Local Development & Verification

```bash
npm ci
npm run dev           # local Vite dev server
npm run typecheck     # tsc -b
npm test              # Vitest unit and contract tests
npm run lint          # ESLint flat config
npm run format:check  # Prettier formatting check
npm run build         # production build into site-dist/
```

### Browser Review Gate

Run the Chromium desktop + mobile review against the built `site-dist` bundle:

```bash
npx playwright install chromium   # one-time, if Chromium is missing
npm run site:review
```

Screenshots and `marketing-review.json` are written to the gitignored
`site-review-artifacts/` directory.

## Platform Metadata Snapshot Sync

To keep this repository decoupled from the main `eshu-hq/eshu` monorepo while
preventing count drift between marketing copy and shipped capabilities,
[`src/data/eshu-metadata.snapshot.json`](src/data/eshu-metadata.snapshot.json)
pins the verified platform counts, collector lanes, CLI command families, and
upstream `eshu-hq/eshu` documentation blob paths from a recorded commit SHA.

When upstream counts or linked docs change in `eshu-hq/eshu`:

1. Update `src/data/eshu-metadata.snapshot.json` (including `_sync.upstreamCommit`).
2. Update `src/siteContentFacts.ts`, `src/siteContentLinks.ts`, and `index.html`
   as needed so all copy and metadata stay consistent.
3. Run `npm test`, `npm run build`, and `npm run site:review`.

## Deployment

See [`docs/cloudflare-pages.md`](docs/cloudflare-pages.md) for Cloudflare Pages
settings, Node version requirements, opt-in GitHub Actions deployment, and the
release gate policy.

## License

MIT — see [`LICENSE`](LICENSE).
