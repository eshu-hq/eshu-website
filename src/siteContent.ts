import { collectorCategories, collectors, readinessLegend } from "./siteContentCollectors";
import { commandDemos, demoTrace, heroTraces, quickstartTabs } from "./siteContentDemos";
import { siteFacts } from "./siteContentFacts";
import {
  architectureDocHref,
  auditLogSchemaDocHref,
  demoDocHref,
  deployHref,
  docsHref,
  firstRunDocHref,
  githubHref,
  licenseHref,
  localHref,
  mcpDocHref,
  orgHref,
  rbacDocHref,
  readinessDocHref,
  replatformingDemoHref,
  repositoriesHref,
  securityBoundaryDocHref,
  securityHref,
  supplyChainDemoHref,
  telemetryDocHref,
} from "./siteContentLinks";
import { capabilityTabs, metrics, pipeline, principles, surfaces } from "./siteContentProduct";
import { opsFacts, roleScenarios, rolloutPhases } from "./siteContentRoles";
import type { FooterGroup, NavItem } from "./siteContentTypes";

export type {
  CapabilityHighlight,
  CapabilityTab,
  CollectorCategory,
  CollectorItem,
  CollectorReadiness,
  CommandDemo,
  DemoNode,
  FooterGroup,
  HeroTrace,
  MetricStat,
  NavItem,
  OpsFact,
  PipelineStep,
  PrincipleItem,
  QuickstartTab,
  ReadinessLegendItem,
  RoleScenario,
  RolloutPhase,
  SurfaceItem,
} from "./siteContentTypes";

/** Complete, machine-aligned launch content assembled from focused modules. */
export const siteContent = {
  facts: siteFacts,
  nav: [
    { label: "By role", href: "#roles" },
    { label: "Capabilities", href: "#capabilities" },
    { label: "Collectors", href: "#collectors" },
    { label: "Deploy", href: "#deploy" },
    { label: "Workbench", href: "#workbench" },
    { label: "Try it", href: "#try-it" },
    { label: "Docs", href: docsHref },
  ] satisfies readonly NavItem[],
  links: {
    github: githubHref,
    org: orgHref,
    deploy: deployHref,
    local: localHref,
    docs: docsHref,
    repositories: repositoriesHref,
    readiness: readinessDocHref,
    telemetry: telemetryDocHref,
    securityBoundary: securityBoundaryDocHref,
    rbac: rbacDocHref,
    auditLogSchema: auditLogSchemaDocHref,
  },
  hero: {
    eyebrow: "MIT-licensed · Self-hosted · Zero vendor telemetry",
    heading: "Your organizational knowledge base, backed by evidence.",
    description:
      "Eshu links your repositories, dependencies, SBOMs, Terraform, cloud accounts, and incidents into a self-hosted graph. Engineers, security teams, and AI assistants query the same facts with source citations attached. When evidence is missing, Eshu says so.",
    copyCommand: "eshu-local index && eshu-local dead-code",
    primaryCta: { label: "Try it locally", href: "#try-it" },
    secondaryCta: { label: "Read the docs", href: docsHref },
    footnote:
      "Early 0.x software (pre-1.0; pin versions) · 60-second zero-Docker local mode via eshu-local · Scales to org-wide Postgres + Neo4j via eshu-deploy",
  },
  metrics,
  demoTrace,
  heroTraces,
  roleScenarios,
  capabilityTabs,
  collectorCategories,
  readinessLegend,
  collectors,
  rolloutPhases,
  opsFacts,
  pipeline,
  commandDemos,
  surfaces,
  principles,
  quickstartTabs,
  closing: {
    heading: "Run your org's evidence graph on your own infrastructure.",
    description:
      "Start in 60 seconds with zero-Docker eshu-local on one repository, step up to the org-scale Postgres + Neo4j stack via eshu-deploy, connect coding assistants over MCP, and opt into read-only security, cloud, and operations collectors at your own pace.",
  },
  footer: [
    {
      heading: "Documentation",
      links: [
        { label: "Public Docs", href: docsHref },
        { label: "Demo Mode", href: demoDocHref },
        { label: "First Successful Run", href: firstRunDocHref },
        { label: "Connect MCP", href: mcpDocHref },
        { label: "Architecture", href: architectureDocHref },
        { label: "Security & Data Boundary", href: securityBoundaryDocHref },
        { label: "RBAC & Permissions", href: rbacDocHref },
        { label: "Audit Log Schema", href: auditLogSchemaDocHref },
        { label: "Telemetry Reference", href: telemetryDocHref },
      ],
    },
    {
      heading: "Runbooks & Proof",
      links: [
        { label: "Collector & Reducer Readiness", href: readinessDocHref },
        { label: "Supply-Chain Demo Runbook", href: supplyChainDemoHref },
        { label: "AWS → Azure Re-Platforming Demo", href: replatformingDemoHref },
        { label: "Local Mode (eshu-local)", href: localHref },
        { label: "Deployment (eshu-deploy)", href: deployHref },
      ],
    },
    {
      heading: "Open Source",
      links: [
        { label: "eshu-hq/eshu", href: githubHref },
        { label: `All ${siteFacts.productRepos} Product Repositories`, href: repositoriesHref },
        { label: "GitHub Organization", href: orgHref },
        { label: "Security Policy", href: securityHref },
        { label: "MIT License", href: licenseHref },
      ],
    },
  ] satisfies readonly FooterGroup[],
} as const;
