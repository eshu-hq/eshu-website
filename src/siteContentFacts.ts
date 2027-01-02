/**
 * Single source of truth for verified platform counts, canonical URLs, and
 * Open Graph / Twitter Card metadata shared across index.html and the SPA.
 */
export const siteFacts = {
  siteUrl: "https://geteshu.com",
  canonicalUrl: "https://geteshu.com/",
  docsSiteUrl: "https://docs.geteshu.com/",
  siteName: "Eshu",
  socialPreviewPath: "/brand/eshu-social-preview-1200x630.png",
  socialPreviewUrl: "https://geteshu.com/brand/eshu-social-preview-1200x630.png",
  socialPreviewWidth: 1200,
  socialPreviewHeight: 630,
  socialPreviewAlt:
    "Eshu — self-hosted organizational context graph for code, supply chain, cloud, and runtime",
  pageTitle: "Eshu | Self-hosted context graph for code, supply chain, cloud, and runtime",
  metaDescription:
    "Eshu connects source code, packages, container images, SBOMs, Terraform, Kubernetes, cloud posture, and runtime topology into one self-hosted, evidence-backed graph — served via 232 read-only MCP tools (228 in production profile), standalone eshu-api, eshu-cli, and a 6-workspace Console. MIT-licensed.",
  ogTitle: "Eshu | Self-hosted context graph from source code to runtime",
  ogDescription:
    "One queryable, evidence-backed graph across 20 programming languages, 9+ IaC formats, and 23 read-only collectors (1 core Git + 21 optional + 1 experimental Cloudflare). MIT-licensed, self-hosted, zero vendor telemetry.",
  mcpToolsRegistered: 232,
  mcpToolsProductionProfile: 228,
  httpApiRoutes: 341,
  httpApiPaths: 332,
  correlationPipelines: 97,
  consoleWorkspaces: 6,
  programmingLanguages: 20,
  coreCollectors: 1,
  optionalStandaloneCollectors: 21,
  experimentalCollectors: 1,
  totalCollectors: 23,
  productRepos: 41,
  orgRepos: 42,
  verifiedCapabilities: 208,
  cliCommandFamilies: 38,
} as const;
