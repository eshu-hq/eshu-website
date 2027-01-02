# Eshu Website (`geteshu.com`)

Static Vite + React marketing site for [Eshu](https://github.com/eshu-hq/eshu),
the self-hosted organizational context graph. The production build lands in
`site-dist` and is published to Cloudflare Pages at `https://geteshu.com/`.
Public product docs live at `https://docs.geteshu.com/`.

This repository does not run the Eshu platform. It publishes verified marketing
copy, platform counts, and outbound links. Counts come from a pinned snapshot of
`eshu-hq/eshu` plus independently verified satellite releases.

```mermaid
flowchart LR
  Eshu["eshu-hq/eshu<br/>platform counts, REPOSITORIES.md, docs"] -->|pinned snapshot<br/>_sync.upstreamCommit| Snap["src/data/eshu-metadata.snapshot.json"]
  Console["eshu-hq/eshu-console<br/>6 workspaces"] -->|pinned routes<br/>_sync.consoleUpstream.commit| Snap
  Satellites["eshu-mcp, eshu-api, eshu-sdk,<br/>eshu-local, eshu-cli, Helm chart"] -->|verified release counts| Snap
  Snap --> Facts["src/siteContentFacts.ts<br/>site copy and index.html"]
  Facts --> Build["npm run build"]
  Build --> Dist["site-dist/"]
  Dist --> Pages["Cloudflare Pages<br/>https://geteshu.com/"]
  Pages -->|Read the docs| Docs["https://docs.geteshu.com/"]
```

## Requirements

- Node.js `22.22.2` (pinned in [`.nvmrc`](.nvmrc))
- npm, installed from the lockfile with `npm ci`

## Local development and tests

```bash
npm ci
npm run dev           # local Vite dev server
npm run typecheck     # tsc -b
npm test              # Vitest unit and contract tests
npm run lint          # ESLint flat config
npm run format:check  # Prettier formatting check
npm run build         # production build into site-dist/
npm audit --audit-level=high
```

### Browser review gate

```bash
npx playwright install chromium   # one-time, if Chromium is missing
npm run site:review
```

Screenshots and `marketing-review.json` are written to the gitignored
`site-review-artifacts/` directory. Use `npm run site:review -- --no-build` to
reuse an existing `site-dist`.

## Snapshot sync rules

[`src/data/eshu-metadata.snapshot.json`](src/data/eshu-metadata.snapshot.json)
pins verified platform counts, collector lanes, user-facing `eshu-cli` command
families, and remaining GitHub blob paths from a recorded `eshu-hq/eshu` commit
(`_sync.upstreamCommit`) and capture date (`_sync.refreshedAt`). Console
workspaces come from the separately pinned `eshu-hq/eshu-console` commit
(`_sync.consoleUpstream.commit`, `src/appRoutePaths.ts`).

Current pinned facts that marketing copy must keep aligned:

- `eshu-mcp` `v0.4.0+`: 232 registered read-only tools, 228 in the production profile
- HTTP API: 341 operations across 332 paths (`httpApiRoutes` / `httpApiPaths`)
- 41 product repos and 42 active public repos, per `REPOSITORIES.md`
- 13 `eshu-sdk` Go modules
- Helm chart `0.6.4`
- `eshu-local` `v0.1.1+`, `eshu-cli` `v0.3.0+`, `eshu-console` `v0.2.0+`

`eshu-local dead-code` is `derived` by default. It can certify `exact` only with
`--go-typecheck` on pure Go code that meets the exactness conditions.

[`.github/workflows/snapshot-freshness.yml`](.github/workflows/snapshot-freshness.yml)
runs weekly and on `workflow_dispatch`. It fails when watched upstream files
change, a verified blob path disappears, a compare diff hits the 300-file cap,
or a drifted snapshot is older than 30 days.

When upstream counts or linked docs change:

1. Update `src/data/eshu-metadata.snapshot.json`, including both commit pins and
   `_sync.refreshedAt`.
2. Update `src/siteContentFacts.ts`, `src/siteContentLinks.ts`, `index.html`,
   and related copy so every surface stays consistent.
3. Run `npm test`, `npm run build`, and `npm run site:review`.

Public documentation links should use `https://docs.geteshu.com/...`. Keep
GitHub blob links only for repository files that are not published as docs
pages, such as `REPOSITORIES.md`, `SECURITY.md`, and `LICENSE`.

## Deployment

Cloudflare Pages is the only deploy surface. `wrangler.jsonc` sets
`pages_build_output_dir` to `./site-dist`. The Pages project builds with
`npm run build` on Node `22.22.2`. GitHub Actions deploys from `main` only when
`ESHU_CLOUDFLARE_PAGES_ENABLED=true`. See
[`docs/cloudflare-pages.md`](docs/cloudflare-pages.md) for dashboard settings,
secrets, and the release gate.

## Trust and scope

This site is a static marketing surface. It stores no credentials and processes
no user data. Platform facts on the page are copied from the pinned snapshot
and covered by contract tests. When a count or exactness claim cannot be
verified, it must not ship. Report website security issues through
[`SECURITY.md`](SECURITY.md). Report Eshu platform issues in
[`eshu-hq/eshu`](https://github.com/eshu-hq/eshu/security/advisories/new).

## Links

- Product: [https://geteshu.com/](https://geteshu.com/)
- Docs: [https://docs.geteshu.com/](https://docs.geteshu.com/)
- Core repository: [https://github.com/eshu-hq/eshu](https://github.com/eshu-hq/eshu)
- Repository map: [REPOSITORIES.md](https://github.com/eshu-hq/eshu/blob/main/REPOSITORIES.md)
- Contributing: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Changelog: [`CHANGELOG.md`](CHANGELOG.md)
- Third-party notices: [`NOTICE`](NOTICE)

## License

MIT. See [`LICENSE`](LICENSE).
