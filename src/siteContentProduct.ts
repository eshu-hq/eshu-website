import { siteFacts } from "./siteContentFacts";
import {
  auditLogSchemaDocHref,
  correlationPackDocHref,
  rbacDocHref,
  registryHref,
  securityBoundaryDocHref,
} from "./siteContentLinks";
import type {
  CapabilityTab,
  MetricStat,
  PipelineStep,
  PrincipleItem,
  RulePackOverview,
  SurfaceItem,
} from "./siteContentTypes";

/** Machine-verified headline platform counts from siteFacts and surface-inventory.generated.json. */
export const metrics: readonly MetricStat[] = [
  {
    value: String(siteFacts.mcpToolsRegistered),
    label: "Read-only MCP tools",
    detail: `${siteFacts.mcpToolsProductionProfile} in production profile · full, router & core_router`,
  },
  {
    value: String(siteFacts.httpApiRoutes),
    label: "HTTP API routes",
    detail: `${siteFacts.httpApiRoutes} HTTP API operations (${siteFacts.httpApiPaths} paths) served by standalone eshu-api (OpenAPI)`,
  },
  {
    value: String(siteFacts.correlationPipelines),
    label: "Correlation pipelines",
    detail: `Run inside one reducer (graph correlation worker), not ${siteFacts.correlationPipelines} pods`,
  },
  {
    value: String(siteFacts.consoleWorkspaces),
    label: "Console workspaces",
    detail: "Atlas · Services · Repositories · Security · Infra · System",
  },
  {
    value: String(siteFacts.programmingLanguages),
    label: "Programming languages",
    detail: "Plus config, SQL & 9+ IaC formats",
  },
  {
    value: String(siteFacts.optionalStandaloneCollectors),
    label: "Optional collectors",
    detail: `${siteFacts.totalCollectors} total: ${siteFacts.coreCollectors} core Git + ${siteFacts.optionalStandaloneCollectors} optional + ${siteFacts.experimentalCollectors} experimental Cloudflare`,
  },
];

/** Six interactive capability pillars covering Eshu's full technical breadth. */
export const capabilityTabs: readonly CapabilityTab[] = [
  {
    id: "code",
    label: "Code & Flow",
    headline: "Cross-repo call graphs, data flow, and copy-paste drift detection.",
    summary: `Works on Day 1 from Git alone. Native Go and tree-sitter parsers index ${siteFacts.programmingLanguages} programming languages plus config and IaC formats with symbol resolution, control/data flow, dead-code detection, and parallel-implementation tracking.`,
    highlights: [
      {
        title: `${siteFacts.programmingLanguages} programming languages + config & IaC`,
        tag: "Git only · Day 1",
        description:
          "Go, Python, TypeScript/TSX, JavaScript/JSX, Java, Kotlin, Scala, C, C++, C#, Rust, Ruby, PHP, Swift, Dart, Elixir, Haskell, Perl, Groovy, and SQL — plus Terraform, Helm, Kubernetes, and config formats with per-edge resolution provenance.",
      },
      {
        title: "Trace data & control flow across functions",
        tag: "CFG · PDG · Taint (control-flow, data-flow, and taint analysis)",
        description:
          "Follow how user input and variables move through code using control-flow graphs, program dependence graphs, reaching definitions, and taint paths over /api/v0/code/flow/*.",
      },
      {
        title: "Spot copy-pasted or drifted code",
        tag: "Local profile · 5 families",
        description:
          "Detect parallel or diverging implementations inside a repository across five families (exact, renamed, drifted, wrapper_bypass, and convention_outlier) using structural function fingerprints and MinHash similarity sketches.",
      },
      {
        title: "Dead code, CODEOWNERS & submodule pins",
        tag: "Ownership",
        description:
          "Surface unreachable intra-repo and cross-repo code paths, cyclomatic complexity hotspots, CODEOWNERS ownership edges, and pinned Git submodules.",
      },
    ],
  },
  {
    id: "supply-chain",
    label: "Supply Chain",
    headline: "From CVE advisory to deployed workload — plus CI-ready SARIF & VEX scans.",
    summary:
      "Reconcile advisories, package registries, OCI images, SBOMs, and multi-language reachability using the same truth engine locally, in CI, or in a hosted cluster.",
    highlights: [
      {
        title: "End-to-end CVE & SBOM traceability",
        tag: "Opt-in collectors",
        description:
          "Join CISA KEV, FIRST EPSS, OSV, NVD, and CVE List v5 across 13+ package ecosystems, 7 container registries, and CycloneDX/SPDX/in-toto/SLSA documents bound by subject digest.",
      },
      {
        title: "Multi-language vulnerability reachability",
        tag: "Go supported · Value-flow opt-in",
        description:
          "Go reachability via govulncheck (Supported), value-flow taint reachability for Python, TypeScript, and JavaScript (opt-in via ESHU_EMIT_DATAFLOW), and bounded JVM reachability (preview).",
      },
      {
        title: "CI-ready standalone scanner (SARIF & VEX)",
        tag: "eshu vuln-scan repo",
        description:
          "Run scoped local or CI scans exporting SARIF v2.1.0 and VEX statements with strict non-silent exit codes (0 clean, 3 findings, 4 missing evidence, 5 unsupported) — so missing data never passes as zero findings.",
      },
      {
        title: "Alert reconciliation & air-gapped EOL checks",
        tag: "Zero outbound lookup",
        description:
          "Reconcile GitHub Dependabot alerts against owned evidence and flag end-of-life language runtimes (supported, support-ending, eol, unknown) offline against vendored endoflife.date snapshots.",
      },
    ],
  },
  {
    id: "exposure",
    label: "Code-to-Cloud",
    headline: "Trace untrusted input straight into correlated cloud sinks.",
    summary:
      "Walk from HTTP, RPC, and Lambda handlers across call chains into IAM privileges, secret access paths, internet-exposed endpoints, SQL tables, and shell execution.",
    highlights: [
      {
        title: "Cloud-sink exposure path tracing",
        tag: "trace_exposure_path",
        description:
          "Connect entry points to correlated cloud facts (CAN_PERFORM, CAN_ESCALATE_TO, CAN_ASSUME, secret reads, 0.0.0.0/0 endpoints, SQL tables, shell exec) ranked honestly as internet_exposed, network_reachable, or internal.",
      },
      {
        title: "Secrets & IAM posture intelligence",
        tag: "Default-on",
        description:
          "Surface hardcoded secrets in code, workload-to-secret access paths, IAM trust and privilege-escalation chains, and explicit posture gaps with source citations.",
      },
      {
        title: "AWS cloud posture materialization",
        tag: "30 live AWS services",
        description:
          "Materialize S3 internet exposure and external principal grants, RDS posture, EC2 internet exposure and EBS/KMS posture, security-group CIDR reachability, and SSM host inventory across 30 live-collected AWS services (128 AWS service modules).",
      },
      {
        title: "HashiCorp Vault posture (metadata-only)",
        tag: "Opt-in / Gated",
        description:
          "Inspect Vault mounts, auth methods, and policy bindings to map secret-access paths without ever reading or storing secret values.",
      },
    ],
  },
  {
    id: "iac",
    label: "IaC & Drift",
    headline: "Compare declared IaC, applied Terraform state, and live cloud reality.",
    summary:
      "Parse 9+ IaC and GitOps formats on Day 1, catch unmanaged resources and dead modules, diff environments, and generate read-only migration packets.",
    highlights: [
      {
        title: "9+ IaC & GitOps formats",
        tag: "Git only · Day 1",
        description:
          "Terraform, Terragrunt, Helm, Kubernetes, Kustomize, ArgoCD, Flux, CloudFormation, Crossplane (SATISFIED_BY), Docker Compose, GitLab CI, and Atlantis.",
      },
      {
        title: "Unmanaged resources & Terraform import plans",
        tag: "Read-only",
        description:
          "Find cloud resources absent from Terraform, rank owner candidates from tags/repos/modules, and emit read-only Terraform import blocks with explicit safety refusals.",
      },
      {
        title: "Declared vs. applied vs. live drift",
        tag: "Multi-layer",
        description:
          "Detect Terraform config-vs-state drift, AWS/multi-cloud runtime drift, dead IaC modules no live workload depends on, and staging-vs-production environment differences.",
      },
      {
        title: "Wave-ordered multi-cloud re-platforming",
        tag: "compose_replatforming_plan",
        description:
          "Compose bounded migration packets (e.g., AWS to Azure) ordered into waves with per-item source state, safety gates, and owner candidates. Eshu never mutates cloud state.",
      },
    ],
  },
  {
    id: "ops",
    label: "Incidents & Ops",
    headline: "Bring incident, CI/CD, catalog, and observability context to the same graph.",
    summary:
      "Connect PagerDuty incidents, GitHub Actions/GitLab CI runs, Jira work items, service catalogs, data lineage, and metadata-only observability signals.",
    highlights: [
      {
        title: "Incident context & routing verification",
        tag: "get_incident_context",
        description:
          "Correlate PagerDuty incidents, timelines, and declared/applied/live routing with recent CI/CD builds, merged PRs, container digests, and Jira issues — flagging every missing slot.",
      },
      {
        title: "Metadata-only observability collectors",
        tag: "Zero raw logs/spans",
        description:
          "Correlate Grafana dashboards/rules, Prometheus/Mimir scrape targets, Loki label topology/rules, and Tempo trace services without ever ingesting log lines, metric samples, or spans.",
      },
      {
        title: "Service catalogs & scorecards",
        tag: "Git only · Day 1",
        description:
          "Ingest committed Backstage (catalog-info.yaml), OpsLevel (opslevel.yml), and Cortex (cortex.yaml) descriptors, API links, ownership, and scorecards.",
      },
      {
        title: "SQL & cloud data lineage",
        tag: "Parser-proven",
        description:
          "Trace lineage across SQL files, dbt models, AWS Glue Data Catalog, Athena queries, and Redshift clusters with explicit unresolved references.",
      },
    ],
  },
  {
    id: "ai-docs",
    label: "Doc Truth & AI",
    headline: "Keep organizational docs honest and give coding agents bounded context.",
    summary:
      "Verify Markdown and Confluence claims against live repo truth, save agent context tokens with MCP routing, and export portable proof packets.",
    highlights: [
      {
        title: "Documentation truth verification",
        tag: "eshu docs verify",
        description:
          "Check Markdown and Confluence claims (CLI commands, HTTP routes, ESHU_* env vars, repo paths, container images, Terraform addresses, service deployments) as valid, contradicted, or missing_evidence.",
      },
      {
        title: "Context-saving MCP tool router",
        tag: "full · router · core_router",
        description: `Serve all ${siteFacts.mcpToolsRegistered} tools (${siteFacts.mcpToolsProductionProfile} in production profile) over Streamable HTTP or collapse discovery into find_tool + call_tool + batch_call_tools so Claude Code, Cursor, VS Code, and Codex stay fast and lean.`,
      },
      {
        title: "Pre-change impact & developer plans",
        tag: "eshu change plan",
        description:
          "Run blast-radius analysis on a local git diff and generate a read-only change plan with ordered actions, patch guidance, recommended tests, and bounded next calls.",
      },
      {
        title: "Ask Eshu, evidence packets & semantic search",
        tag: "Opt-in & portable",
        description:
          "Provider-portable Ask Eshu streaming Q&A (default-off), deterministic portable evidence packets (JSON/Markdown/HTML), and optional local-embedder semantic retrieval.",
      },
    ],
  },
];

/** Five-stage facts-first architecture pipeline. */
export const pipeline: readonly PipelineStep[] = [
  {
    step: "01",
    label: `${siteFacts.totalCollectors} read-only collectors`,
    detail: `${siteFacts.coreCollectors} core Git/IaC collector plus ${siteFacts.optionalStandaloneCollectors} optional collectors and ${siteFacts.experimentalCollectors} experimental Cloudflare collector across registries, cloud APIs, CI/CD, incidents, docs, and observability metadata.`,
  },
  {
    step: "02",
    label: "Durable facts in Postgres",
    detail:
      "Versioned, generation-stamped facts, content store, claim queues, and full graph-rebuild recovery state.",
  },
  {
    step: "03",
    label: `${siteFacts.correlationPipelines} correlation pipelines`,
    detail:
      "Idempotent reducer (graph correlation worker) pipelines admit evidence, link cross-source entities, and gate edges on readiness.",
  },
  {
    step: "04",
    label: "Neo4j graph & read models",
    detail:
      "Canonical entity graph and bounded Postgres read models with explicit provenance on every hop.",
  },
  {
    step: "05",
    label: "eshu-api, eshu-mcp, eshu-cli & Console",
    detail:
      "Standalone eshu-api reads Postgres and Neo4j directly; eshu-mcp, eshu-cli, and the Console share one truth-labeled read contract.",
  },
];

/** All five public interfaces into Eshu. */
export const surfaces: readonly SurfaceItem[] = [
  {
    title: "MCP Server",
    metric: `${siteFacts.mcpToolsRegistered} read-only tools (${siteFacts.mcpToolsProductionProfile} prod)`,
    description:
      "Standalone eshu-mcp gives AI coding assistants verified organizational context over Streamable HTTP (POST /mcp) or local stdio with built-in context-budget controls.",
    bullets: [
      "Tool surface modes: full, router (find_tool/call_tool/batch_call_tools), and core_router",
      "Single-copy structured result shape for Claude Code and Codex",
      "Works with Claude Code, Cursor, VS Code, Codex, Antigravity, and any MCP client",
    ],
  },
  {
    title: "Self-Hosted Console",
    metric: `${siteFacts.consoleWorkspaces} workspaces`,
    description:
      "Read-only v2 web UI organized into six workspaces for visual graph exploration, security triage, operations, and built-in enterprise governance — all MIT.",
    bullets: [
      "Atlas (/), Services (/services) & Repositories (/repositories) for graph, service, and code exploration",
      "Security (/security), Infra (/infra) & System (/system) for findings, cloud/IaC drift, and operations",
      "Built-in OIDC, SAML, GitHub SSO, TOTP MFA, RBAC roles, scoped tokens & audit logs",
    ],
    docLinks: [
      { label: "Security & data boundary", href: securityBoundaryDocHref },
      { label: "RBAC & permissions", href: rbacDocHref },
      { label: "Audit log schema", href: auditLogSchemaDocHref },
    ],
  },
  {
    title: "CLI",
    metric: `${siteFacts.cliCommandFamilies} command families`,
    description:
      "Standalone eshu-cli owns user queries and client setup (eshu mcp setup) against eshu-api, while core eshu-admin handles Postgres operator work.",
    bullets: [
      "eshu-cli: eshu mcp setup, repository & service queries, and API reads",
      "User-facing families from list, find, and trace to docs, vuln-scan, and demo",
      "Portable JSON/Markdown/HTML evidence packets, operator digests & redacted bundles",
    ],
  },
  {
    title: "HTTP API",
    metric: `${siteFacts.httpApiRoutes} HTTP API operations (${siteFacts.httpApiPaths} paths)`,
    description:
      "Standalone eshu-api reads Neo4j and Postgres directly, serving the same bounded query model and authorization passthrough under /api/v0 and /api/v1.",
    bullets: [
      "Canonical { data, truth, error } envelopes with explicit freshness and omissions",
      "Code-flow endpoints (CFG, PDG, reaching-def, taint-path: control-flow, data-flow, and taint analysis) and Ask Eshu streaming",
      "OpenAPI specification served directly at /api/v0/openapi.json",
    ],
  },
  {
    title: "Go Collector SDK & Host",
    metric: `${siteFacts.productRepos} product repos (${siteFacts.orgRepos} active public)`,
    description:
      "Extend Eshu with out-of-tree Go collectors, declarative correlation-pack/v1 rule packs, and the community registry — enforced with fail-closed grants and offline signature checks.",
    bullets: [
      "13 eshu-sdk Go modules (apicontract, collector, collectorpack, factschema, otel, parsercontract, reducer, registry, rulepack, runtimecontract, terraformschema, wirecontract, workflowv1)",
      "eshu pack (validate, test, diff) & eshu component API reads in eshu-cli; core eshu-admin component (init, verify, install, grant)",
      "eshu-extension-host, signed webhook intake (eshu-webhook) & eshu-registry",
    ],
    docLinks: [
      { label: "Correlation pack authoring", href: correlationPackDocHref },
      { label: "Community registry", href: registryHref },
    ],
  },
];

/** Public overview of declarative correlation-pack/v1 rule packs, eshu pack, and eshu-registry. */
export const rulePackOverview: RulePackOverview = {
  kicker: "Declarative extensibility · correlation-pack/v1",
  heading: "Extend correlation with YAML rule packs — no Go required",
  summary:
    "Write bounded correlation-pack/v1 YAML or JSON rule packs to link facts into nodes, edges, or prefixed properties without touching Eshu core. Every pack runs in process under hard limits, routes decisions through core admission, retracts cleanly on tombstones, and loads via ESHU_RULE_PACK_DIR with pinned sha256 digests.",
  pillars: [
    {
      tag: "Author · JSON Schema",
      title: "Bounded correlation-pack/v1 documents",
      command: "api_version: correlation-pack/v1",
      description:
        "Declare inputs, indexes, rules, hard limits, outputs, and retraction keys with editor autocompletion from the committed JSON Schemas and a digest-pinned manifest.yaml.",
    },
    {
      tag: "Verify · eshu pack",
      title: "Offline validate, test, and diff",
      command: "eshu pack validate · test · diff",
      description:
        "Check schema bounds and manifest grants with eshu pack validate, prove all six conformance cells offline with eshu pack test, and preview intent changes with eshu pack diff.",
    },
    {
      tag: "Discover · eshu-registry",
      title: "Sharded community extension index",
      command: "eshu registry search · verify",
      description:
        "Browse and verify community collectors, rule packs, and reducers in the metadata-only eshu-hq/eshu-registry index with offline signature and compatibility checks.",
    },
  ],
  links: [
    { label: "Correlation pack authoring guide", href: correlationPackDocHref },
    { label: "Explore eshu-registry", href: registryHref },
  ],
};

/** Calm, evidence-first principles with zero vendor comparisons. */
export const principles: readonly PrincipleItem[] = [
  {
    title: "Evidence on every hop",
    description:
      "Every graph edge and query response keeps the source file, digest, lockfile, or collector fact behind it — so engineers, auditors, and assistants can verify why two records are linked.",
  },
  {
    title: "Refusal over guessing",
    description:
      "Every answer carries a truth label, freshness state, and explicit missing-evidence slots. When a required bridge or collector is absent, Eshu says so instead of fabricating a clean result.",
  },
  {
    title: "Strictly scoped, read-only & privacy-first",
    description:
      "Collectors stay off until you opt in, never mutate your systems, redact Terraform state secrets, and collect metadata only from Vault, Loki, Tempo, and Prometheus — while query endpoints reject unscoped whole-graph dumps.",
  },
  {
    title: "MIT-licensed & self-hosted",
    description: `Run locally on a laptop or deploy to Kubernetes via eshu-deploy with zero outbound vendor telemetry. Enterprise SSO, RBAC, audit logs, and all ${siteFacts.verifiedCapabilities} verified capabilities ship in open source.`,
    docLink: { label: "Security & data boundary", href: securityBoundaryDocHref },
  },
];
