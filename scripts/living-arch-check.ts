#!/usr/bin/env node
/**
 * GitOps Living Architecture CI Verification & Diff Runner
 *
 * Validates all `examples/*.ir.json` decks with `@diagram-design/qa` (including Brand Lock)
 * and optionally compares two IR files (`--base`, `--head`) to output a PR-ready Markdown diff.
 */
import fs from "node:fs";
import path from "node:path";
import { DeckIRSchema } from "../packages/ir/dist/index.js";
import { validateDeck } from "../packages/qa/dist/index.js";
import { diffDeckIr } from "../packages/exporter/dist/index.js";

function getArg(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : undefined;
}

function main(): void {
  const args = process.argv.slice(2);
  const basePath = getArg(args, "--base");
  const headPath = getArg(args, "--head");

  if (basePath && headPath) {
    const baseDeck = DeckIRSchema.parse(JSON.parse(fs.readFileSync(path.resolve(basePath), "utf8")));
    const headDeck = DeckIRSchema.parse(JSON.parse(fs.readFileSync(path.resolve(headPath), "utf8")));
    const diff = diffDeckIr(baseDeck, headDeck);
    const qa = validateDeck(headDeck);
    console.log(diff.markdown);
    console.log(`\n- **Head QA Score**: ${qa.score}/100 (errors=${qa.errorCount}, warnings=${qa.warningCount})`);
    if (qa.errorCount > 0) {
      process.exit(1);
    }
    return;
  }

  const examplesDir = path.resolve("examples");
  const files = fs
    .readdirSync(examplesDir)
    .filter((f) => f.endsWith(".ir.json"))
    .sort();

  let hasErrors = false;
  for (const file of files) {
    const full = path.join(examplesDir, file);
    const deck = DeckIRSchema.parse(JSON.parse(fs.readFileSync(full, "utf8")));
    const qa = validateDeck(deck);
    console.log(`[LIVING-ARCH] ${file}: ${deck.slides.length} slides · QA ${qa.score}/100 (errors=${qa.errorCount}, warnings=${qa.warningCount})`);
    if (qa.errorCount > 0) {
      hasErrors = true;
      for (const f of qa.findings.filter((x) => x.severity === "error")) {
        console.error(`  ERROR [${f.category}] ${f.message}`);
      }
    }
  }
  if (hasErrors) process.exit(1);
}

main();
