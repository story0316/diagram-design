#!/usr/bin/env node
/**
 * Codebase -> Living Architecture IR Auto-Scanner
 *
 * Scans `apps/*` and `packages/*` package.json manifests inside this repository,
 * compiles a layered 4px-grid Architecture DeckIR via `buildArchitectureFromManifests`,
 * audits it with `@diagram-design/qa`, and writes `examples/living-architecture.ir.json`.
 */
import fs from "node:fs";
import path from "node:path";
import { buildArchitectureFromManifests, type RepoPackageManifest } from "../packages/exporter/dist/index.js";
import { validateDeck } from "../packages/qa/dist/index.js";

function scanDir(rootDir: string, folder: "apps" | "packages"): RepoPackageManifest[] {
  const base = path.join(rootDir, folder);
  if (!fs.existsSync(base)) return [];
  const entries = fs.readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory());
  const out: RepoPackageManifest[] = [];
  for (const ent of entries) {
    const pkgPath = path.join(base, ent.name, "package.json");
    if (!fs.existsSync(pkgPath)) continue;
    const raw = JSON.parse(fs.readFileSync(pkgPath, "utf8")) as {
      name?: string;
      description?: string;
      dependencies?: Record<string, string>;
    };
    const deps = Object.keys(raw.dependencies ?? {}).filter((d) => d.startsWith("@diagram-design/"));
    out.push({
      name: raw.name ?? ent.name,
      path: `${folder}/${ent.name}`,
      layer: folder === "apps" ? "app" : ent.name === "mcp-server" ? "service" : "package",
      description: raw.description,
      dependencies: deps,
    });
  }
  return out;
}

function main(): void {
  const rootDir = process.cwd();
  const outPath = path.resolve(rootDir, "examples/living-architecture.ir.json");
  const checkOnly = process.argv.includes("--check");

  const manifests = [
    ...scanDir(rootDir, "apps"),
    ...scanDir(rootDir, "packages"),
  ];

  const { deck } = buildArchitectureFromManifests({
    repoName: "diagram-design",
    branch: "main",
    packages: manifests,
  });

  const qa = validateDeck(deck);
  const serialized = JSON.stringify(deck, null, 2) + "\n";

  if (checkOnly) {
    if (!fs.existsSync(outPath)) {
      console.error(`[REPO-TO-IR] Missing ${outPath}. Run scripts/repo-to-ir.ts to generate.`);
      process.exit(1);
    }
    const existing = fs.readFileSync(outPath, "utf8");
    if (existing !== serialized) {
      console.error(`[REPO-TO-IR] Drift detected in ${outPath}. Run scripts/repo-to-ir.ts to update.`);
      process.exit(1);
    }
    console.log(`[REPO-TO-IR] In sync (${manifests.length} modules · QA ${qa.score}/100)`);
    return;
  }

  fs.writeFileSync(outPath, serialized, "utf8");
  console.log(`[REPO-TO-IR] Wrote ${outPath} (${manifests.length} modules · QA ${qa.score}/100, errors=${qa.errorCount})`);
  if (qa.errorCount > 0) process.exit(1);
}

main();
