// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { siteContent } from "./siteContent";
import * as siteLinks from "./siteContentLinks";

interface EshuMetadataSnapshot {
  _sync: {
    upstreamRepo: string;
    upstreamCommit: string;
    refreshedAt: string;
    upstreamFiles: string[];
    consoleUpstream: {
      repo: string;
      commit: string;
      files: string[];
    };
    refreshNote: string;
  };
  mcpToolsRegistered: number;
  mcpToolsProductionProfile: number;
  httpApiRoutes: number;
  httpApiPaths: number;
  correlationPipelines: number;
  consoleWorkspaces: number;
  programmingLanguages: number;
  optionalStandaloneCollectors: number;
  experimentalCollectors: number;
  productRepos: number;
  orgRepos: number;
  verifiedCapabilities: number;
  cliCommands: string[];
  collectorLanes: string[];
  verifiedBlobPaths: string[];
}

function readMetadataSnapshot(): EshuMetadataSnapshot {
  return JSON.parse(readRepoFile("src/data/eshu-metadata.snapshot.json")) as EshuMetadataSnapshot;
}

function readRepoFile(relativePath: string): string {
  return readFileSync(resolve(__dirname, "..", relativePath), "utf8");
}

function readPngDimensions(relativePath: string): { width: number; height: number } {
  const buf = readFileSync(resolve(__dirname, "..", relativePath));
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  expect(buf.subarray(0, 8).equals(pngSignature)).toBe(true);
  expect(buf.subarray(12, 16).toString("ascii")).toBe("IHDR");
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe("siteContent", () => {
  it("exposes accurate launch positioning, primary CTAs, and zero internal links", () => {
    expect(siteContent.hero.heading).toContain("organizational knowledge base");
    expect(siteContent.hero.copyCommand).toBe("eshu-local index && eshu-local dead-code");
    expect(siteContent.hero.primaryCta).toEqual({
      label: "Try it locally",
      href: "#try-it",
    });
    expect(siteContent.hero.secondaryCta.label).toBe("Read the docs");
    expect(siteContent.hero.secondaryCta.href).toBe(siteContent.links.docs);
    expect(siteContent.links.docs).toBe("https://docs.geteshu.com/");

    const serialized = JSON.stringify(siteContent);
    expect(serialized).not.toContain("docs/internal/");
    expect(serialized).toContain("eshu-api");
    expect(serialized).toContain("eshu-mcp");
    expect(serialized).toContain("eshu-cli");
  });

  it("blocks stale counts and pre-decoupling phrasing across index.html, siteContent, and PlatformSections", () => {
    const indexHtml = readRepoFile("index.html");
    const platformSections = readRepoFile("src/PlatformSections.tsx");
    const combined = `${indexHtml}\n${JSON.stringify(siteContent)}\n${platformSections}`;

    for (const stale of [
      "173 tools",
      "173 read-only",
      "173 MCP",
      "147 MCP tools",
      "147 tools",
      "230 read-only MCP",
      "230 MCP",
      "226 in production",
      "226 production",
      "228 read-only MCP",
      "224 in production",
      "19 optional",
      "130+ scanners",
      "130+ AWS scanners",
      "Air-gapped & privacy-first friendly",
      "42 Console",
      "42-page Console",
      "42 product & admin pages",
      "47-page Console",
      "47 product & admin pages",
      "47 Console",
      "39 product repos",
      "All 39 Product",
      "40 product repos",
      "All 40 Product",
      "40 org)",
      "46 public org",
      "46 org repos",
      "29 command families",
      "31 repositories",
      "31 Repositories",
      "31-repo",
      "31 org repos",
      "31 microservices",
      "34 product repos",
      "All 34 Product",
      "35 org)",
      "32 command families",
      "37 product repos",
      "All 37 Product",
      "38 org)",
      "31 command families",
      "24 collectors",
      "24 read-only collector",
      "22 languages",
      "22 langs",
      "22 source languages",
      "One core stack",
    ]) {
      expect(combined, `stale reference found: ${stale}`).not.toContain(stale);
    }

    const collectStrings = (value: unknown): string[] => {
      if (typeof value === "string") return [value];
      if (Array.isArray(value)) return value.flatMap(collectStrings);
      if (value && typeof value === "object") {
        return Object.values(value).flatMap(collectStrings);
      }
      return [];
    };
    const normalized =
      `${indexHtml}\n${collectStrings(siteContent).join("\n")}\n${platformSections}`.normalize(
        "NFC",
      );
    for (const pattern of [
      /golden[\s_-]+corpus/iu,
      /(?<![\p{L}\p{N}])b-(?:7|12)(?![\p{L}\p{N}])/iu,
      /(?<![\p{L}\p{N}])if[áa](?![\p{L}\p{N}])/iu,
      /(?<![\p{L}\p{N}])od[ùu](?![\p{L}\p{N}])/iu,
    ]) {
      expect(normalized, `legacy code pattern matched: ${pattern}`).not.toMatch(pattern);
    }
  });

  it("does not include named vendor comparisons", () => {
    const serialized = JSON.stringify(siteContent);
    for (const vendor of [
      "Snyk",
      "Wiz",
      "Sourcegraph",
      "Firefly",
      "Morpheus",
      "Firehydrant",
      "incident.io",
    ]) {
      expect(serialized).not.toContain(vendor);
    }
  });

  it("matches single-source-of-truth facts against the pinned eshu metadata snapshot and index.html metadata", () => {
    const { facts } = siteContent;
    const metricsByLabel = Object.fromEntries(siteContent.metrics.map((m) => [m.label, m.value]));
    const snapshot = readMetadataSnapshot();

    expect(snapshot._sync.upstreamRepo).toBe("eshu-hq/eshu");
    expect(snapshot._sync.upstreamCommit).toMatch(/^[0-9a-f]{40}$/);
    expect(snapshot._sync.refreshedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(snapshot._sync.refreshNote).not.toContain("post-Wave-3");
    expect(snapshot._sync.refreshNote).not.toContain("Helm chart 0.6.0");
    expect(snapshot._sync.refreshNote).toContain("Helm chart 0.6.4");
    expect(snapshot._sync.refreshNote).toContain("helm-eshu-v0.6.4");
    const pinPrefix = snapshot._sync.upstreamCommit.slice(0, 8);
    expect(snapshot._sync.refreshNote).not.toMatch(
      new RegExp(`${pinPrefix}[^)]*Helm chart 0\\.6\\.4`),
    );
    expect(new Date(`${snapshot._sync.refreshedAt}T00:00:00Z`).toISOString().slice(0, 10)).toBe(
      snapshot._sync.refreshedAt,
    );
    expect(snapshot._sync.upstreamFiles.length).toBeGreaterThan(0);
    expect(snapshot._sync.consoleUpstream.repo).toMatch(/^[^/]+\/[^/]+$/);
    expect(snapshot._sync.consoleUpstream.repo).toBe("eshu-hq/eshu-console");
    expect(snapshot._sync.consoleUpstream.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(snapshot._sync.consoleUpstream.files.length).toBeGreaterThan(0);
    expect(snapshot._sync.consoleUpstream.files).toContain("src/appRoutePaths.ts");

    const inventoryCollectorLanes = [...snapshot.collectorLanes].sort();

    expect(facts.mcpToolsRegistered).toBe(snapshot.mcpToolsRegistered);
    expect(facts.mcpToolsRegistered).toBe(232);
    expect(facts.mcpToolsProductionProfile).toBe(snapshot.mcpToolsProductionProfile);
    expect(facts.mcpToolsProductionProfile).toBe(228);

    expect(facts.httpApiRoutes).toBe(snapshot.httpApiRoutes);
    expect(facts.httpApiRoutes).toBe(341);
    expect(facts.httpApiPaths).toBe(snapshot.httpApiPaths);
    expect(facts.httpApiPaths).toBe(332);
    expect(facts.correlationPipelines).toBe(snapshot.correlationPipelines);
    expect(facts.consoleWorkspaces).toBe(snapshot.consoleWorkspaces);
    expect(facts.consoleWorkspaces).toBe(6);
    const serializedContent = JSON.stringify(siteContent);
    for (const workspace of [
      "Atlas (/)",
      "Services (/services)",
      "Repositories (/repositories)",
      "Security (/security)",
      "Infra (/infra)",
      "System (/system)",
    ]) {
      expect(serializedContent, `missing v2 Console workspace: ${workspace}`).toContain(workspace);
    }
    expect(facts.programmingLanguages).toBe(snapshot.programmingLanguages);
    expect(facts.optionalStandaloneCollectors).toBe(snapshot.optionalStandaloneCollectors);
    expect(facts.experimentalCollectors).toBe(snapshot.experimentalCollectors);
    expect(facts.totalCollectors).toBe(
      facts.coreCollectors + facts.optionalStandaloneCollectors + facts.experimentalCollectors,
    );
    expect(facts.totalCollectors).toBe(23);
    expect(facts.productRepos).toBe(snapshot.productRepos);
    expect(facts.productRepos).toBe(41);
    expect(facts.orgRepos).toBe(snapshot.orgRepos);
    expect(facts.orgRepos).toBe(42);
    expect(facts.verifiedCapabilities).toBe(snapshot.verifiedCapabilities);
    expect(facts.cliCommandFamilies).toBe(snapshot.cliCommands.length);
    for (const internalCommand of [
      "skillgen",
      "parser-admission-doc",
      "proof-of-value",
      "search-bench",
      "audit-preflight",
      "collector-synth-zero",
      "capability-inventory",
      "docs-cli-env-refs",
      "fact-envelope-adapter",
      "fact-kind-registry",
      "factschema-diff",
      "payload-usage-manifest",
      "tagged-vet-cache",
      "token-diff",
    ]) {
      expect(snapshot.cliCommands).not.toContain(internalCommand);
    }
    for (const command of snapshot.cliCommands) {
      expect(command, `internal mock binary in cliCommands: ${command}`).not.toMatch(/^mock-/);
      expect(command, `internal gate binary in cliCommands: ${command}`).not.toMatch(/-gate$/);
    }
    expect(snapshot.cliCommands).not.toContain("tagged-vet-cache");

    expect(metricsByLabel["Read-only MCP tools"]).toBe(String(facts.mcpToolsRegistered));
    expect(metricsByLabel["HTTP API routes"]).toBe(String(facts.httpApiRoutes));
    expect(metricsByLabel["Correlation pipelines"]).toBe(String(facts.correlationPipelines));
    expect(metricsByLabel["Console workspaces"]).toBe(String(facts.consoleWorkspaces));
    expect(metricsByLabel["Programming languages"]).toBe(String(facts.programmingLanguages));
    expect(metricsByLabel["Optional collectors"]).toBe(String(facts.optionalStandaloneCollectors));

    expect(siteContent.readinessLegend).toHaveLength(4);
    expect(siteContent.collectors.map((c) => c.lane).sort()).toEqual(inventoryCollectorLanes);
    const cloudflare = siteContent.collectors.find((c) => c.lane === "cloudflare");
    expect(cloudflare).toMatchObject({
      category: "Cloud & IaC",
      lane: "cloudflare",
      readiness: "gated",
    });
    expect(siteContent.collectors.find((c) => c.lane === "document_import")).toMatchObject({
      category: "Delivery & Docs",
      lane: "document_import",
      readiness: "gated",
    });
    expect(siteContent.collectors.find((c) => c.lane === "media_import")).toMatchObject({
      category: "Delivery & Docs",
      lane: "media_import",
      readiness: "gated",
    });

    const indexHtml = readRepoFile("index.html");
    const normalizedHtml = indexHtml.replace(/\s+/g, " ");
    expect(normalizedHtml).toContain(`<title>${facts.pageTitle}</title>`);
    expect(normalizedHtml).toContain(`name="description" content="${facts.metaDescription}"`);
    expect(normalizedHtml).toContain(`<link rel="canonical" href="${facts.canonicalUrl}" />`);
    expect(normalizedHtml).toContain('<meta property="og:type" content="website" />');
    expect(normalizedHtml).toContain(`<meta property="og:url" content="${facts.canonicalUrl}" />`);
    expect(normalizedHtml).toContain(
      `<meta property="og:site_name" content="${facts.siteName}" />`,
    );
    expect(normalizedHtml).toContain(`<meta property="og:title" content="${facts.ogTitle}" />`);
    expect(normalizedHtml).toContain(
      `<meta property="og:description" content="${facts.ogDescription}" />`,
    );
    expect(normalizedHtml).toContain(
      `<meta property="og:image" content="${facts.socialPreviewUrl}" />`,
    );
    expect(normalizedHtml).toContain(
      `<meta property="og:image:width" content="${facts.socialPreviewWidth}" />`,
    );
    expect(normalizedHtml).toContain(
      `<meta property="og:image:height" content="${facts.socialPreviewHeight}" />`,
    );
    expect(normalizedHtml).toContain(
      `<meta property="og:image:alt" content="${facts.socialPreviewAlt}" />`,
    );
    expect(normalizedHtml).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(normalizedHtml).toContain(`<meta name="twitter:title" content="${facts.ogTitle}" />`);
    expect(normalizedHtml).toContain(
      `<meta name="twitter:description" content="${facts.ogDescription}" />`,
    );
    expect(normalizedHtml).toContain(
      `<meta name="twitter:image" content="${facts.socialPreviewUrl}" />`,
    );
    expect(normalizedHtml).toContain('<link rel="icon" href="/favicon.ico"');
  });

  it("ships crawlable robots.txt, sitemap.xml, favicon.ico, and exact 1200x630 social preview PNG", () => {
    const { facts } = siteContent;
    const robots = readRepoFile("public/robots.txt");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain(`Sitemap: ${facts.siteUrl}/sitemap.xml`);

    const sitemap = readRepoFile("public/sitemap.xml");
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(sitemap).toContain(`<loc>${facts.canonicalUrl}</loc>`);
    // Sitemaps must stay single-host per sitemaps.org, so the separate
    // docs.geteshu.com host stays out of this site's sitemap.
    expect(sitemap).not.toContain(facts.docsSiteUrl);

    const favicon = readFileSync(resolve(__dirname, "..", "public/favicon.ico"));
    expect(favicon.subarray(0, 4).equals(Buffer.from([0x00, 0x00, 0x01, 0x00]))).toBe(true);

    const dimensions = readPngDimensions("public/brand/eshu-social-preview-1200x630.png");
    expect(dimensions).toEqual({
      width: facts.socialPreviewWidth,
      height: facts.socialPreviewHeight,
    });
  });

  it("includes organizational roles, rollout phases, Day-2 ops facts, and valid hero traces", () => {
    expect(siteContent.roleScenarios.map((r) => r.role)).toEqual([
      "Support & Sysadmin",
      "Software Engineer",
      "SecOps & AppSec",
      "SRE & On-Call",
      "Platform Engineer",
      "CTO & VP Engineering",
    ]);
    expect(siteContent.rolloutPhases.map((p) => p.phase)).toEqual(["Day 1", "Week 1", "Month 1"]);
    expect(siteContent.opsFacts).toHaveLength(4);

    const validNodeIds = new Set(siteContent.demoTrace.nodes.map((n) => n.id));
    for (const trace of siteContent.heroTraces) {
      expect(trace.sourceScope.length).toBeGreaterThan(0);
      for (const id of trace.activeNodeIds) {
        expect(validNodeIds.has(id)).toBe(true);
      }
    }
  });

  it("covers all six capability pillars, five surfaces, and quickstart prerequisites", () => {
    expect(siteContent.capabilityTabs).toHaveLength(6);
    expect(siteContent.surfaces.map((s) => s.title)).toEqual([
      "MCP Server",
      "Self-Hosted Console",
      "CLI",
      "HTTP API",
      "Go Collector SDK & Host",
    ]);
    for (const tab of siteContent.quickstartTabs) {
      expect(tab.prerequisites.length).toBeGreaterThan(0);
    }
    const localTab = siteContent.quickstartTabs[0];
    expect(localTab.id).toBe("local");
    expect(localTab.prerequisites).toBe(
      "Requires a local git repository (macOS or Linux; no Docker, Postgres, or Neo4j required)",
    );
    const localCommands = localTab.commands.join("\n");
    expect(localCommands).toContain("eshu-local index");
    expect(localCommands).toContain("eshu-local dead-code");
    expect(localCommands).toContain("eshu-local mcp");

    const demoCommands = siteContent.quickstartTabs[1].commands.join("\n");
    expect(demoCommands).toContain("scripts/install.sh");
    expect(demoCommands).toContain("eshu-deploy");
    expect(demoCommands).toContain("eshu demo up");

    const deployTab = siteContent.quickstartTabs[2];
    expect(deployTab.prerequisites).toContain("eshu-cli");
    const deployCommands = deployTab.commands.join("\n");
    expect(deployCommands).toContain("eshu-deploy");
    expect(deployCommands).toContain("ESHU_API_KEY");
    expect(deployCommands).toContain("docker compose -f compose/docker-compose.yaml up -d");

    const mcpTab = siteContent.quickstartTabs[3];
    expect(mcpTab.prerequisites).toContain("eshu-local");
    expect(mcpTab.prerequisites).not.toContain("core eshu");
    const mcpCommands = mcpTab.commands.join("\n");
    expect(mcpCommands).toContain(
      "eshu mcp setup --hosted --platform claude --auth shared-key --write",
    );
    expect(mcpCommands).toContain("eshu-local hooks install");
    expect(mcpCommands).toContain("eshu-local hooks snippet");
    expect(mcpCommands).not.toContain("requires core eshu");
    expect(mcpCommands).not.toContain("eshu local mcp --worktree");
    expect(mcpCommands).toContain("ESHU_MCP_TOOL_SURFACE=router");
    expect(mcpCommands).not.toContain("export ESHU_MCP_TOOL_SURFACE=router");
    expect(mcpCommands).not.toContain("install-local-binaries.sh");
  });

  it("enforces pre-launch messaging guardrails (0.x maturity, no raw GA tags, verified AWS scope, security links)", () => {
    expect(siteContent.hero.footnote).toMatch(/0\.x.*pre-1\.0/i);

    for (const tab of siteContent.capabilityTabs) {
      for (const highlight of tab.highlights) {
        expect(highlight.tag ?? "").not.toMatch(/\bGA\b/);
        expect(highlight.description).not.toMatch(/\bGA\b/);
      }
    }

    const serialized = JSON.stringify(siteContent);
    expect(serialized).toContain("30 live AWS services");
    expect(serialized).toContain("128");
    expect(serialized).toContain("Offline-capable & zero vendor telemetry");
    expect(serialized).toContain("https://docs.geteshu.com/operate/security-and-data-boundary/");
    expect(serialized).toContain("https://docs.geteshu.com/operate/rbac-and-permissions/");
    expect(serialized).toContain("https://docs.geteshu.com/operate/audit-log-schema/");
    expect(serialized).toContain("correlation-pack/v1");
    expect(serialized).toContain("eshu pack validate");
    expect(serialized).toContain("eshu pack test");
    expect(serialized).toContain("eshu pack diff");
    expect(serialized).toContain("eshu-registry");
    expect(siteContent.rulePackOverview.pillars).toHaveLength(3);

    const packTestDemo = siteContent.commandDemos.find((demo) => demo.id === "pack-test");
    expect(packTestDemo).toBeDefined();
    const packTestOutput = (packTestDemo?.output ?? []).join("\n");
    expect(packTestOutput).toContain("retraction-lifecycle:");
    expect(packTestOutput).not.toMatch(/\bretraction:/);

    const sdkSurface = siteContent.surfaces.find((s) => s.title === "Go Collector SDK & Host");
    expect(sdkSurface).toBeDefined();
    const sdkBullets = (sdkSurface?.bullets ?? []).join("\n");
    expect(sdkBullets).toContain("eshu component API reads in eshu-cli");
    expect(sdkBullets).toContain("eshu-admin component (init, verify, install, grant)");
    expect(sdkBullets).not.toContain("eshu component (init,");
    expect(sdkBullets).toContain("13 eshu-sdk Go modules");
  });

  it("guards prelaunch ground truth: dead-code exactness, MCP/API/repo/SDK counts, docs links, and no post-Wave-3 wording", () => {
    const indexHtml = readRepoFile("index.html");
    const readme = readRepoFile("README.md");
    const platformSections = readRepoFile("src/PlatformSections.tsx");
    const serialized = JSON.stringify(siteContent);
    const publicCopy = `${indexHtml}\n${serialized}\n${platformSections}\n${readme}`;

    expect(publicCopy).not.toContain("post-Wave-3");
    expect(readRepoFile("src/data/eshu-metadata.snapshot.json")).not.toContain("post-Wave-3");

    const localTab = siteContent.quickstartTabs[0];
    const localCopy = `${localTab.description}\n${localTab.commands.join("\n")}\n${localTab.note}`;
    expect(localCopy).toMatch(/derived/i);
    expect(localCopy).toContain("--go-typecheck");
    expect(localCopy).not.toMatch(/query exact dead code/i);
    expect(siteContent.rolloutPhases[0]?.unlocks.join("\n")).not.toMatch(/exact dead-code/i);
    expect(siteContent.rolloutPhases[0]?.unlocks.join("\n")).toMatch(/derived/i);
    expect(siteContent.rolloutPhases[0]?.unlocks.join("\n")).toContain("--go-typecheck");

    expect(serialized).toContain("232");
    expect(serialized).toContain("228");
    expect(indexHtml).toContain("232 read-only MCP tools (228 in production profile)");
    expect(serialized).toContain("341 HTTP API operations (332 paths)");
    expect(serialized).toContain("41 product repos");
    expect(serialized).toContain("42 active public");
    expect(platformSections).toContain("siteContent.facts.productRepos");
    expect(platformSections).toContain("siteContent.facts.orgRepos");
    expect(platformSections.replace(/\s+/g, " ")).toContain("active public repos");
    expect(platformSections).not.toContain("public org");
    expect(readme).toContain("41 product repos");
    expect(readme).toContain("42 active public");

    const sdkSurface = siteContent.surfaces.find((s) => s.title === "Go Collector SDK & Host");
    const sdkBullets = (sdkSurface?.bullets ?? []).join("\n");
    for (const moduleName of [
      "apicontract",
      "collector",
      "collectorpack",
      "factschema",
      "otel",
      "parsercontract",
      "reducer",
      "registry",
      "rulepack",
      "runtimecontract",
      "terraformschema",
      "wirecontract",
      "workflowv1",
    ]) {
      expect(sdkBullets, `missing SDK module ${moduleName}`).toContain(moduleName);
    }

    expect(serialized).toContain("graph correlation worker");
    expect(serialized).toContain("control-flow, data-flow, and taint analysis");
    expect(platformSections.replace(/\s+/g, " ")).toContain("graph correlation worker");

    const docsHrefs = [
      siteContent.links.docs,
      siteLinks.demoDocHref,
      siteLinks.firstRunDocHref,
      siteLinks.mcpDocHref,
      siteLinks.architectureDocHref,
      siteLinks.readinessDocHref,
      siteLinks.telemetryDocHref,
      siteLinks.supplyChainDemoHref,
      siteLinks.replatformingDemoHref,
      siteLinks.securityBoundaryDocHref,
      siteLinks.rbacDocHref,
      siteLinks.auditLogSchemaDocHref,
      siteLinks.correlationPackDocHref,
    ];
    for (const href of docsHrefs) {
      expect(href.startsWith("https://docs.geteshu.com/"), href).toBe(true);
    }
    expect(siteLinks.demoDocHref).toBe(
      "https://docs.geteshu.com/getting-started/first-five-questions/",
    );
    expect(siteLinks.firstRunDocHref).toBe(
      "https://docs.geteshu.com/getting-started/first-successful-run/",
    );
    expect(siteLinks.mcpDocHref).toBe("https://docs.geteshu.com/mcp/");
    expect(siteLinks.architectureDocHref).toBe("https://docs.geteshu.com/architecture/");
    expect(siteLinks.readinessDocHref).toBe(
      "https://docs.geteshu.com/reference/collector-reducer-readiness/",
    );
    expect(siteLinks.telemetryDocHref).toBe("https://docs.geteshu.com/reference/telemetry/");
    expect(siteLinks.supplyChainDemoHref).toBe(
      "https://docs.geteshu.com/supply-chain-traceability/",
    );
    expect(siteLinks.replatformingDemoHref).toBe(
      "https://docs.geteshu.com/guides/replatforming-runbook/",
    );
  });

  it("tracks every upstream eshu-hq/eshu blob link in siteContentLinks against the pinned metadata snapshot", () => {
    const snapshot = readMetadataSnapshot();
    const verifiedPaths = new Set(snapshot.verifiedBlobPaths);
    const prefix = "https://github.com/eshu-hq/eshu/blob/main/";
    const blobLinks = Object.entries(siteLinks).filter(
      ([, href]) => typeof href === "string" && href.startsWith(prefix),
    );
    expect(blobLinks.length).toBeGreaterThan(0);
    for (const [name, href] of blobLinks) {
      const relPath = href.slice(prefix.length).split("#")[0];
      expect(verifiedPaths.has(relPath), `${name} -> ${relPath}`).toBe(true);
    }
  });
});
