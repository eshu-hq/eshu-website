import { siteFacts } from "./siteContentFacts";
import type { CommandDemo, DemoNode, HeroTrace, QuickstartTab } from "./siteContentTypes";

/** Six-node layered topology rendered in the interactive 2D hero evidence graph. */
export const demoTrace = {
  service: "checkout-api",
  nodes: [
    {
      id: "code",
      label: "checkout-api",
      detail: `${siteFacts.programmingLanguages} langs · call graph`,
    },
    { id: "supply-chain", label: "go.mod + SBOM", detail: "13+ pkg · 7 registries" },
    { id: "iac", label: "payments-rds.tf", detail: "9+ IaC & GitOps" },
    { id: "cloud", label: "IAM & AWS Sinks", detail: "Secrets · 0.0.0.0/0" },
    { id: "runtime", label: "prod/checkout", detail: "Workloads & Obs" },
    { id: "incidents", label: "PagerDuty & Docs", detail: "Routing · Runbooks" },
  ] satisfies readonly DemoNode[],
};

/** Five real workflows users can click on a single-row bar inside the hero graph card. */
export const heroTraces: readonly HeroTrace[] = [
  {
    id: "blast",
    label: "Pre-change",
    sourceScope: "Git & IaC only (Day 1)",
    question: "What breaks if I modify this shared database module before merging?",
    command: "eshu change plan --repo-id repo:infra --base origin/main",
    truthLabel: "exact · 3 consumers linked",
    freshness: "fresh",
    activeNodeIds: ["code", "iac", "cloud"],
    evidence: [
      "target: terraform/modules/payments-rds/main.tf",
      "consumers: checkout-api, billing-worker, refund-cli",
      "tests: go test ./internal/billing/... ./internal/checkout/...",
      "missing: none (proven from indexed Git & IaC)",
    ],
  },
  {
    id: "cve",
    label: "CVE trace",
    sourceScope: "Git + opt-in supply-chain collectors",
    question: "Which deployed workloads ship this vulnerable package, and is it reachable?",
    command: "mcp: list_supply_chain_impact_findings",
    truthLabel: "derived · 4 hops verified",
    freshness: "fresh",
    activeNodeIds: ["code", "supply-chain", "iac", "runtime"],
    evidence: [
      "manifest: services/checkout/go.mod + go.sum (Git · exact)",
      "reachability: govulncheck -> reachable (handleCheckout)",
      "sbom_digest: sha256:9f4a…c21d (CycloneDX subject match)",
      "deployment: prod/checkout-api (GitOps ArgoCD -> K8s manifest)",
    ],
  },
  {
    id: "exposure",
    label: "Exposure",
    sourceScope: "Git + opt-in AWS collector",
    question: "Can untrusted HTTP input reach a privileged cloud sink?",
    command: "mcp: trace_exposure_path",
    truthLabel: "derived · internet_exposed",
    freshness: "fresh",
    activeNodeIds: ["code", "iac", "cloud", "runtime"],
    evidence: [
      "source: http_handler POST /v1/export (0.0.0.0/0 verified)",
      "call_chain: ExportHandler -> RunBatch -> FetchSecret",
      "sink: SECRETS_IAM_GRANTS_SECRET_READ -> prod/billing-key",
      "missing: none",
    ],
  },
  {
    id: "incident",
    label: "Incident",
    sourceScope: "Git + opt-in PagerDuty/CI/Obs collectors",
    question: "What changed before this PagerDuty alert fired?",
    command: "mcp: get_incident_context",
    truthLabel: "partial · missing slot labeled",
    freshness: "fresh",
    activeNodeIds: ["code", "supply-chain", "runtime", "incidents"],
    evidence: [
      "routing: declared=applied=live (PagerDuty checkout-oncall)",
      "deploy: gh-actions run #4821 -> image sha256:3b8e…710a",
      "observability: Grafana + Tempo service tags correlated",
      "missing: jira_work_item (no linked issue on PR #914)",
    ],
  },
  {
    id: "drift",
    label: "Cloud drift",
    sourceScope: "Git + opt-in AWS & Terraform state",
    question: "Which AWS resources exist outside Terraform, and who owns them?",
    command: "mcp: find_unmanaged_resources",
    truthLabel: "derived · read-only import blocks",
    freshness: "fresh",
    activeNodeIds: ["iac", "cloud"],
    evidence: [
      "unmanaged: aws_s3_bucket.legacy-payment-logs (public block off)",
      "owner_candidate: team-payments (tags + repo module match)",
      "import_plan: ready (read-only HCL import block generated)",
      "mutation: never — Eshu never runs Terraform or edits cloud state",
    ],
  },
];

/** Interactive command workbench examples covering CLI, MCP, and HTTP API. */
export const commandDemos: readonly CommandDemo[] = [
  {
    id: "demo",
    command: "eshu demo up",
    surface: "CLI",
    summary:
      "Boot a zero-credential Eshu stack seeded with Eshu's synthetic sample organization and wait until indexing settles.",
    output: [
      "Stack: eshu-demo (isolated Compose project, ephemeral auth key)",
      "Readiness: healthy + indexed + queue drained to 0",
      "First answer:",
      "  Q: Which workload does api-svc run in, and which functions handle its routes?",
      "  A: Workload api-svc (service) defined in repo api-svc; 2 HTTP handlers linked",
      "  Truth: basis=hybrid freshness=fresh level=derived profile=production",
    ],
  },
  {
    id: "vuln-scan",
    command: "eshu vuln-scan repo . --export sarif",
    surface: "CLI",
    summary:
      "Run the vulnerability scanner against one repository and export SARIF v2.1.0 (or --export vex) with non-silent readiness exit codes.",
    output: [
      "Readiness: ready_with_findings (exit code 3; missing evidence returns exit code 4)",
      "Schema: SARIF v2.1.0 (with readiness, freshness, and missing_evidence properties)",
      "Finding: CVE-2025-13465 · pkg:npm/example-lib@2.3.4 (affected_exact)",
      "Remediation: first_patched_version=2.3.5 (source=ghsa, confidence=exact)",
      "Evidence: fact-package-lock-4412, fact-advisory-osv-8891",
    ],
  },
  {
    id: "trace",
    command: "eshu trace service checkout-api --env prod",
    surface: "CLI",
    summary:
      "Walk a service from source code through IaC and deployment manifests to runtime, labeling every hop and any missing collector.",
    output: [
      "Service: checkout-api (env: prod)",
      "Truth freshness: fresh · trace_status: partial",
      "  source:     exact   (2 evidence handles -> repo:checkout-service)",
      "  deployment: derived (3 evidence handles -> argocd/prod + helm/checkout)",
      "  runtime:    missing (enable kubernetes_live collector for live pod proof)",
    ],
  },
  {
    id: "change-plan",
    command: "eshu change plan --repo-id repo:payments --base origin/main",
    surface: "CLI",
    summary:
      "Inspect a local git diff against the graph to produce a bounded, read-only developer change plan.",
    output: [
      "Artifact: developer_change_plan.v1 (read-only)",
      "Changed files: 2 modified, 1 renamed (blast radius: 4 downstream callers)",
      "Recommended tests: go test ./internal/billing/... ./internal/checkout/...",
      "Cross-repo impacts: repo:invoice-worker (calls ChargeCustomer)",
      "Freshness: fresh · missing_evidence: none",
    ],
  },
  {
    id: "docs-verify",
    command: "eshu docs verify docs/runbook.md",
    surface: "CLI",
    summary:
      "Check Markdown claims (CLI commands, HTTP routes, env vars, paths, image refs, Terraform blocks) against repo and graph truth.",
    output: [
      "Checked claims: 14 (12 valid, 1 contradicted, 1 missing_evidence)",
      "CONTRADICTED: `GET /api/v0/legacy/status` (not in OpenAPI route catalog)",
      "MISSING_EVIDENCE: container image `ghcr.io/org/api:v1.9` (oci_registry not enabled)",
      "Packet: documentation_evidence_packet emitted with excerpt hash provenance",
    ],
  },
  {
    id: "pack-test",
    command: "eshu pack test packs/example.yaml --fixtures testdata/corpus.yaml",
    surface: "CLI",
    summary:
      "Validate and run the offline six-cell correlation-pack/v1 conformance suite (paired with eshu pack validate and eshu pack diff).",
    output: [
      "Suite: correlation-dsl · 6/6 cells passed (offline, zero containers)",
      "  schema-validation:    PASS (canonical sha256 digest matches YAML/JSON)",
      "  positive-admission:   PASS (LOGS_TO edge + admission_decision; truth clamped)",
      "  negative-suppression: PASS (missing/stale inputs write 0 graph intents)",
      "  ambiguous-abstention: PASS (colliding targets abstain with index_ambiguous)",
      "  determinism:          PASS (order-independent across shuffled fact inputs)",
      "  retraction-lifecycle: PASS (tombstone retracts target edge and properties only)",
    ],
  },
  {
    id: "ask",
    command: "POST /api/v0/ask",
    surface: "HTTP API",
    summary:
      "Opt-in, self-hosted, provider-portable agentic Q&A with SSE streaming, read-only Cypher + SQL sandboxing, and evidence packets.",
    output: [
      "Question: Which services share the prod payments RDS cluster?",
      "Streaming: SSE · sandbox: read-only Cypher + SQL",
      "Answer: 3 services linked (checkout-api, billing-worker, refund-cli)",
      "Evidence packet: investigation_evidence_packet.v2",
      "Default-off guard: disabled until ESHU_ASK_ENABLED=true + provider profile",
    ],
  },
];

/** Four accurate, verified quickstart paths from 60-second zero-Docker local mode to org-scale Postgres + Neo4j. */
export const quickstartTabs: readonly QuickstartTab[] = [
  {
    id: "local",
    label: "1. 60-second local mode (eshu-local)",
    badge: "Zero Docker · 60 seconds",
    prerequisites:
      "Requires a local git repository (macOS or Linux; no Docker, Postgres, or Neo4j required)",
    description:
      "Download the eshu-local (v0.1.1+) release binary (or build from source), index any git repository into an embedded SQLite code graph in seconds, list dead-code candidates from the CLI (derived by default; --go-typecheck can certify exact results on pure Go code that meets the exactness conditions), and serve stdio MCP to your coding agent.",
    commands: [
      "# Download the eshu-local release binary from https://github.com/eshu-hq/eshu-local/releases",
      "# Then run from inside any local git repository:",
      "eshu-local index                      # Index this worktree into local SQLite",
      "eshu-local dead-code                  # List dead-code candidates (derived by default)",
      "# Optional exact certification on qualifying pure Go code:",
      "# eshu-local dead-code --go-typecheck",
      "eshu-local mcp                        # Serve the graph to coding agents over stdio MCP",
      "# Optional: keep the index fresh on commit/checkout & print MCP config snippet:",
      "eshu-local hooks install && eshu-local hooks snippet --client claude",
    ],
    note: "Runs completely offline on embedded SQLite with zero containers or background daemons. Ready for cross-repo, IaC, cloud, and team queries? Step up to the org-scale Postgres + Neo4j stack in tabs 2 and 3.",
  },
  {
    id: "demo",
    label: "2. Org-scale demo (Docker)",
    badge: "Zero credentials",
    prerequisites:
      "Requires Docker with Compose v2 and curl (downloads prebuilt eshu-cli, no Go toolchain needed)",
    description:
      "Spin up an isolated synthetic organization seeded with sample repositories, infrastructure, and security fixtures on the full stack. No cloud keys, Git tokens, or external credentials required.",
    commands: [
      "curl -fsSL https://raw.githubusercontent.com/eshu-hq/eshu/main/scripts/install.sh | ESHU_VERSION=v0.3.0 sh",
      'export PATH="$HOME/.local/bin:$PATH"',
      "git clone https://github.com/eshu-hq/eshu.git",
      "git clone https://github.com/eshu-hq/eshu-deploy.git",
      'export ESHU_REPO_ROOT="$PWD/eshu"',
      "cd eshu-deploy && eshu demo up",
      "# Inspect answers, then clean up containers and volumes:",
      "eshu demo down",
    ],
    note: "Waits until health, indexing, and queue drain all finish before printing your first truth-labeled answer.",
  },
  {
    id: "deploy",
    label: "3. Full stack (eshu-deploy)",
    badge: "Postgres + Neo4j · Compose & Helm",
    prerequisites:
      "Requires Docker Compose or Kubernetes + Helm, plus standalone eshu-cli (v0.3.0+) for eshu first-run (pulls prebuilt GHCR images pinned in eshu-deploy, no Go toolchain needed)",
    description: `Step up from single-repo local mode to the org-scale stack: standalone eshu-api, standalone eshu-mcp (v0.4.0+), core intake & reducer (graph correlation worker), the ${siteFacts.consoleWorkspaces}-workspace Console UI (eshu-console v0.2.0+), Postgres, and Neo4j.`,
    commands: [
      "git clone https://github.com/eshu-hq/eshu-deploy.git && cd eshu-deploy",
      'export ESHU_FILESYSTEM_HOST_ROOT="$HOME/src/my-repos"',
      'export ESHU_API_KEY="$(openssl rand -hex 24)"',
      "docker compose -f compose/docker-compose.yaml up -d",
      "curl -fsS http://localhost:8080/health && curl -fsS http://localhost:8081/healthz",
      "eshu first-run",
    ],
    note: "Neo4j is the sole supported deployed graph backend. Start with Git repositories alone; all external collectors stay off until you opt in via ESHU_COLLECTOR_INSTANCES_JSON.",
  },
  {
    id: "mcp",
    label: "4. Connect MCP (hosted or local)",
    badge: "Claude · Cursor · VS Code · Codex",
    prerequisites:
      "Requires standalone eshu-cli (v0.3.0+) for hosted MCP setup, or standalone eshu-local (v0.1.1+) for zero-Docker local SQLite stdio",
    description:
      "Write a client config for a running Compose or hosted Postgres + Neo4j stack over Streamable HTTP, or wire a single checkout over zero-Docker local SQLite stdio via standalone eshu-local.",
    commands: [
      "# Connect to a running Docker Compose or hosted Eshu stack (Streamable HTTP):",
      "eshu mcp setup --hosted --platform claude --auth shared-key --write    # or cursor, vscode, codex",
      "# Or wire zero-Docker local SQLite stdio MCP for one repo via standalone eshu-local (v0.1.1+):",
      "eshu-local hooks install && eshu-local hooks snippet --client claude",
      `# Optional: set ESHU_MCP_TOOL_SURFACE=router on the MCP server to collapse ${siteFacts.mcpToolsRegistered} tools to find_tool + call_tool + batch_call_tools`,
      '# Open your repo, restart your IDE, and ask: "Use Eshu to trace this service"',
    ],
    note: "Compose and hosted deployments serve Streamable HTTP at POST /mcp with shared-key, scoped-token, or OIDC auth. Standalone eshu-local (v0.1.1+) provides local SQLite stdio directly on one checkout without Docker or Neo4j.",
  },
];
