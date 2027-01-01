#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DeckIRSchema, resolveTheme, ThemeIdSchema } from "@diagram-design/ir";
import {
  exportDeckHtml,
  exportDeckToFigmaHandoff,
  exportDeckToPptxBytes,
  exportSlideSvg,
} from "./index.js";

function getArg(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : undefined;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const inputPath = getArg(args, "--input");
  const outDirPath = getArg(args, "--out-dir") ?? "./exports/platform";
  const formatsRaw = getArg(args, "--formats") ?? "pptx,svg,html";
  const themeOverride = getArg(args, "--theme");
  const nativeCharts = args.includes("--native-charts");

  if (!inputPath) {
    console.error("Usage: cli.ts --input <deck.ir.json> [--out-dir <dir>] [--formats pptx,svg,html,figma] [--theme <id>] [--native-charts]");
    process.exit(2);
  }

  const resolvedIn = path.resolve(inputPath);
  const raw = JSON.parse(fs.readFileSync(resolvedIn, "utf8"));
  const deck = DeckIRSchema.parse(raw);
  if (themeOverride) {
    deck.theme = ThemeIdSchema.parse(themeOverride);
  }

  const outDir = path.resolve(outDirPath);
  fs.mkdirSync(outDir, { recursive: true });
  const base = path.basename(resolvedIn).replace(/\.ir\.json$|\.json$/i, "");
  const formats = new Set(formatsRaw.split(",").map((f) => f.trim().toLowerCase()));
  const tokens = resolveTheme(deck.theme, deck.customTokens);

  if (formats.has("pptx")) {
    const bytes = await exportDeckToPptxBytes(deck, { nativeCharts });
    const dest = path.join(outDir, `${base}.pptx`);
    fs.writeFileSync(dest, bytes);
    console.log(`[PPTX] ${dest} (${bytes.byteLength} bytes, ${deck.slides.length} slides${nativeCharts ? ", native-charts" : ""})`);
  }

  if (formats.has("svg")) {
    deck.slides.forEach((s) => {
      const svg = exportSlideSvg(s, tokens, { figmaGrouped: true });
      const dest = path.join(outDir, `${s.id}.svg`);
      fs.writeFileSync(dest, svg, "utf8");
      console.log(`[SVG]  ${dest} (${Buffer.byteLength(svg)} bytes)`);
    });
  }

  if (formats.has("html")) {
    const html = exportDeckHtml(deck);
    const dest = path.join(outDir, `${base}.html`);
    fs.writeFileSync(dest, html, "utf8");
    console.log(`[HTML] ${dest} (${Buffer.byteLength(html)} bytes)`);
  }

  if (formats.has("figma")) {
    const payload = JSON.stringify(exportDeckToFigmaHandoff(deck), null, 2);
    const dest = path.join(outDir, `${base}.figma.json`);
    fs.writeFileSync(dest, payload, "utf8");
    console.log(`[FIGMA] ${dest} (${Buffer.byteLength(payload)} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
