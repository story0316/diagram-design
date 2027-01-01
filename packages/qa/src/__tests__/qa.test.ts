import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyPatches,
  CONSULTING_KR_SAMPLE_DECK,
  ENTERPRISE_17_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
  MASTER_21_SAMPLE_DECK,
  resolveTheme,
} from "@diagram-design/ir";
import {
  autoFixDeck,
  contrastRatio,
  extractBrandKitFromCss,
  extractBrandKitFromTokensJson,
  remediateContrast,
  validateDeck,
  validateSlide,
} from "@diagram-design/qa";

describe("@diagram-design/qa", () => {
  it("passes canonical 7-slide Korean consulting deck with 0 errors and high score", () => {
    const report = validateDeck(CONSULTING_KR_SAMPLE_DECK);
    expect(report.errorCount).toBe(0);
    expect(report.score).toBeGreaterThanOrEqual(95);
  });

  it("passes 13-, 17-, and 21-slide master decks with 0 errors and 100 score", () => {
    const r13 = validateDeck(EXTENDED_13_SAMPLE_DECK);
    expect(r13.errorCount).toBe(0);
    expect(r13.score).toBe(100);

    const r17 = validateDeck(ENTERPRISE_17_SAMPLE_DECK);
    expect(r17.errorCount).toBe(0);
    expect(r17.score).toBe(100);

    const r21 = validateDeck(MASTER_21_SAMPLE_DECK);
    expect(r21.errorCount).toBe(0);
    expect(r21.score).toBe(100);
  });

  it("enforces Brand Lock governance and auto-fixes Brand Lock + Waterfall + overlap errors to 100/100", () => {
    const broken = JSON.parse(JSON.stringify(MASTER_21_SAMPLE_DECK));
    broken.brandLock = { enabled: true, lockTheme: "consulting-kr", orgName: "ACME CI" };
    broken.theme = "consulting-sk";
    broken.customTokens = { accent: "#ff00aa" };
    broken.slides[2].data.bars[5].value = 9999; // broken waterfall total
    broken.slides[6].layoutOverrides = { erp: { dx: 0, dy: 148 } }; // overlapping node

    const before = validateDeck(broken);
    expect(before.errorCount).toBeGreaterThanOrEqual(3);
    expect(before.findings.some((f) => f.id === "brand-lock-theme-drift")).toBe(true);
    expect(before.findings.some((f) => f.id === "brand-lock-color-accent")).toBe(true);

    const fixed = autoFixDeck(broken);
    expect(fixed.appliedFixes.length).toBeGreaterThanOrEqual(4);
    expect(fixed.afterQa.errorCount).toBe(0);
    expect(fixed.afterQa.score).toBe(100);
  });

  it("catches Waterfall sum mismatch as an error", () => {
    const slide = JSON.parse(JSON.stringify(CONSULTING_KR_SAMPLE_DECK.slides[2]));
    slide.data.bars[5].value = 1500;
    const report = validateSlide(slide, resolveTheme("consulting-kr"));
    expect(report.findings.some((f) => f.category === "math" && f.severity === "error")).toBe(true);
  });

  it("catches Gantt out-of-bounds and Funnel non-monotonic stage warnings", () => {
    const gantt = JSON.parse(
      JSON.stringify(EXTENDED_13_SAMPLE_DECK.slides.find((s) => s.kind === "gantt")),
    );
    gantt.data.tasks[0].start = 5;
    gantt.data.tasks[0].duration = 4;
    const gReport = validateSlide(gantt, resolveTheme("consulting-kr"));
    expect(gReport.findings.some((f) => f.category === "math" && f.severity === "warning")).toBe(true);

    const funnel = JSON.parse(
      JSON.stringify(ENTERPRISE_17_SAMPLE_DECK.slides.find((s) => s.kind === "funnel")),
    );
    funnel.data.stages[2].value = 9999; // larger than previous stage
    const fReport = validateSlide(funnel, resolveTheme("consulting-kr"));
    expect(fReport.findings.some((f) => f.id.includes("funnel-monotonic"))).toBe(true);
  });

  it("catches overlapping architecture nodes as geometry error", () => {
    const arch = JSON.parse(JSON.stringify(CONSULTING_KR_SAMPLE_DECK.slides[6]));
    arch.layoutOverrides = { erp: { dx: 0, dy: 148 } };
    const report = validateSlide(arch, resolveTheme("consulting-kr"));
    expect(report.findings.some((f) => f.id.includes("overlap"))).toBe(true);
  });

  it("detects and remediates low-contrast color tokens to >= 4.5:1", () => {
    expect(contrastRatio("#99aabb", "#ffffff")).toBeLessThan(4.5);
    const fixed = remediateContrast("#99aabb", "#ffffff", 4.5);
    expect(contrastRatio(fixed, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });

  it("extracts brand kit from sample CSS and Figma tokens JSON", () => {
    const root = path.resolve(process.cwd());
    const cssText = fs.readFileSync(path.join(root, "examples/brand-kits/sample-brand.css"), "utf8");
    const jsonText = fs.readFileSync(path.join(root, "examples/brand-kits/sample-figma-tokens.json"), "utf8");

    const fromCss = extractBrandKitFromCss(cssText);
    expect(fromCss.tokens.navy).toBe("#0a2540");
    expect(fromCss.tokens.accent).toBe("#0f62fe");
    expect(fromCss.mappings.length).toBeGreaterThanOrEqual(5);

    const fromJson = extractBrandKitFromTokensJson(jsonText);
    expect(fromJson.tokens.navy).toBe("#14213d");
    expect(fromJson.tokens.accent).toBeDefined();
    expect(contrastRatio("#ffffff", fromJson.tokens.accent!)).toBeGreaterThanOrEqual(4.5);
  });
});
