# Eshu Website (`geteshu.com`)

Static Vite + React marketing site for [Eshu](https://github.com/eshu-hq/eshu),
the self-hosted organizational context graph. Built into `site-dist` and
deployed to Cloudflare Pages at `https://geteshu.com/`.

```mermaid
flowchart LR
  Eshu["eshu-hq/eshu<br/>platform counts & docs"] -->|pinned snapshot<br/>_sync.upstreamCommit| Snap["src/data/eshu-metadata.snapshot.json"]
  Console["eshu-hq/eshu-console<br/>6 workspaces: Atlas, Services,<br/>Repositories, Security, Infra, System"] -->|pinned routes<br/>_sync.consoleUpstream.commit| Snap
  Cli["eshu-hq/eshu-cli<br/>user-facing CLI families"] --> Snap
  Snap --> Facts["src/siteContentFacts.ts<br/>+ site copy & index.html"]
  Facts --> Build["npm run build<br/>Vite + React"]
  Build --> Dist["site-dist/"]
  Dist --> Pages["Cloudflare Pages<br/>https://geteshu.com/"]
  Pages -->|Read the docs| Docs["https://docs.geteshu.com/"]
```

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

To keep this repository decoupled from the `eshu-hq/eshu` core repository while
preventing count drift between marketing copy and shipped capabilities,
[`src/data/eshu-metadata.snapshot.json`](src/data/eshu-metadata.snapshot.json)
pins the verified platform counts, collector lanes, user-facing `eshu-cli`
command families, and upstream `eshu-hq/eshu` documentation blob paths from a
recorded commit SHA (`_sync.upstreamCommit`) and capture date
(`_sync.refreshedAt`). The v2 Console workspace count (6: Atlas, Services,
Repositories, Security, Infra, System) comes from the separately pinned
`eshu-hq/eshu-console` commit (`_sync.consoleUpstream.commit`, route source
`src/appRoutePaths.ts`). Repository counts follow `REPOSITORIES.md`
(40 product repos) and the live public `eshu-hq` org count (46).

### Automated Freshness Check

[`.github/workflows/snapshot-freshness.yml`](.github/workflows/snapshot-freshness.yml)
runs weekly on Mondays at 14:00 UTC (and on manual `workflow_dispatch`) with
read-only permissions to prevent a stale pin from staying green silently. It
compares `_sync.upstreamCommit` against `eshu-hq/eshu` `main` HEAD via the
GitHub API, reports the age since `_sync.refreshedAt`, and inspects the compare
diff for changes to `REPOSITORIES.md`, `specs/surface-inventory.v1.yaml`,
`README.md`, `_sync.upstreamFiles`, and `verifiedBlobPaths`. It also compares
`_sync.consoleUpstream.commit` against `eshu-hq/eshu-console` `main` HEAD and
inspects that compare diff for changes to `_sync.consoleUpstream.files`. The
workflow warns when upstream `main` moves without touching watched files and
fails when a watched file changes, a verified blob path is removed or renamed,
a compare diff hits the 300-file cap, or a drifted snapshot exceeds 30 days
since `_sync.refreshedAt`.

When upstream counts or linked docs change in `eshu-hq/eshu` or console routes
change in `eshu-hq/eshu-console`:

1. Update `src/data/eshu-metadata.snapshot.json` (including
   `_sync.upstreamCommit`, `_sync.consoleUpstream.commit`, and
   `_sync.refreshedAt`).
2. Update `src/siteContentFacts.ts`, `src/siteContentLinks.ts`, and `index.html`
   as needed so all copy and metadata stay consistent.
3. Run `npm test`, `npm run build`, and `npm run site:review`.

## Deployment

See [`docs/cloudflare-pages.md`](docs/cloudflare-pages.md) for Cloudflare Pages
settings, Node version requirements, opt-in GitHub Actions deployment, and the
release gate policy.

## License

MIT — see [`LICENSE`](LICENSE).
