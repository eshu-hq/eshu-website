# Eshu Cloudflare Pages (`geteshu.com`)

This repository publishes the **Eshu product marketing site (`geteshu.com`)**, a
static Vite React site built into `site-dist` and served by Cloudflare Pages.

> The documentation site (`docs.geteshu.com`) is published separately from
> [`eshu-hq/eshu`](https://github.com/eshu-hq/eshu).

## Local Commands

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run lint
npm run format:check
npm run build
```

## Browser Review Gate

Before shipping a marketing-site change, run the browser review gate (also
executed automatically in CI by `.github/workflows/ci.yml`
`marketing-review`, uploading `marketing-site-review` screenshots and JSON
report). It is a repeatable Playwright check of the built marketing site
(`site-dist`).

The gate does not require Node's native TypeScript loader; it transforms the
unit-tested evaluator through Vite before running the browser checks.

```bash
npx playwright install chromium   # one-time, if Chromium is missing
npm run site:review
```

`npm run site:review` runs `scripts/marketing-review.mjs`, which:

- builds the site (`npm run build` -> `site-dist`),
- serves the static build with `vite preview` (the same static path Cloudflare
  Pages serves — no Workers-only behavior is exercised),
- loads the site in Chromium at a desktop (1440x900) AND a mobile (390x844)
  viewport,
- verifies primary routes (anchor sections), nav links, CTAs, external links,
  and the Ask Eshu / first-run positioning do not regress,
- runs basic accessibility (image alt text, single `<h1>`) and performance
  (DOMContentLoaded budget) checks,
- captures desktop + mobile screenshots, and
- exits non-zero on any failed check.

Flags:

- `npm run site:review -- --no-build` reuses an existing `site-dist`.
- `npm run site:review -- --keep-build` keeps `site-dist` after the run.

Artifacts (screenshots plus a `marketing-review.json` summary) are written to
`site-review-artifacts/`, which is gitignored. Do not commit those binaries.

The pass/fail logic lives in `src/marketingReview.ts` and is unit-tested by
`src/marketingReview.test.ts` (run under `npm test`), so the regression contract
is verified without a browser; the script proves the rendered page honors it.

## Cloudflare Pages Settings (`geteshu.com`)

Use these settings when creating or checking the Pages project:

| Setting | Value |
| --- | --- |
| Framework preset | Vite React |
| Build command | `npm run build` |
| Build output directory | `site-dist` |
| Node version | `22.22.2` (pinned via `.nvmrc`) |
| Custom domain | `geteshu.com` |

### Node version

The toolchain requires Node `>=22.22.2` (or `>=24.15.0` / `>=26`) because
`jsdom@31` declares `^22.22.2 || ^24.15.0 || >=26.0.0` (above Vite 8's
`>=20.19` / `>=22.12` floor). The repo pins `22.22.2` in `.nvmrc`, which
Cloudflare Pages reads to select the build Node version. Without this pin, a
Pages project still on an older default build image (e.g. Node 18.17.1) would
run `npm run build` under an unsupported Node and fail. If a project sets `NODE_VERSION`
explicitly in the Pages dashboard, keep it `>= 22.22.2`.

The Pages output directory is also declared in `wrangler.jsonc`:

```jsonc
{
  "pages_build_output_dir": "./site-dist"
}
```

### Opt-in GitHub Actions Deploy

`.github/workflows/ci.yml` includes an opt-in `deploy-cloudflare-pages` job on
pushes to `main` (and `workflow_dispatch` on `main`) when enabled via repository
settings:

| GitHub setting | Kind | Purpose |
| --- | --- | --- |
| `ESHU_CLOUDFLARE_PAGES_ENABLED` | Repository variable | Set to `true` to enable GitHub Actions deployment to Cloudflare Pages. |
| `CLOUDFLARE_API_TOKEN` | Repository secret | Cloudflare API token with **Cloudflare Pages: Edit** permission. |
| `CLOUDFLARE_ACCOUNT_ID` | Repository secret | Cloudflare account ID owning the `eshu` Pages project. |

## Release Gate

Cloudflare Pages is the only Cloudflare deploy surface for this repository.
Workers Builds are not a release gate for Eshu.

Cloudflare's GitHub App is shared by Workers and Pages, and connected Workers
can emit `Workers Builds: <name>` check runs for commits and pull requests. If a
`Workers Builds: eshu` check appears on this repository, treat it as a
Cloudflare-side integration issue unless a future change intentionally adds a
Worker source and release gate.

Expected release signals:

- repo-owned GitHub Actions pass
- the Cloudflare Pages deployment/check passes when Pages is enabled
- no Cloudflare Workers build is required for Eshu release readiness

To fix recurring Workers build noise, inspect the Cloudflare Workers service
named `eshu` and disconnect, disable, or narrow its Git integration so it no
longer builds this repository. Do not add a dummy Worker just to make the
external check green; that would create a deployment surface Eshu does not
currently use.
