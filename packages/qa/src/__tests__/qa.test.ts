import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CONSULTING_KR_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
  resolveTheme,
} from "@diagram-design/ir";
import {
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

  it("passes extended 13-slide deck with 0 errors and >= 95 score", () => {
    const report = validateDeck(EXTENDED_13_SAMPLE_DECK);
    expect(report.errorCount).toBe(0);
    expect(report.score).toBeGreaterThanOrEqual(95);
  });

  it("catches Waterfall sum mismatch as an error", () => {
    const slide = JSON.parse(JSON.stringify(CONSULTING_KR_SAMPLE_DECK.slides[2]));
    slide.data.bars[5].value = 1500; // intentionally broken (should be 1440)
    const report = validateSlide(slide, resolveTheme("consulting-kr"));
    expect(report.findings.some((f) => f.category === "math" && f.severity === "error")).toBe(true);
  });

  it("catches Gantt task exceeding timeline horizon as a warning", () => {
    const gantt = JSON.parse(
      JSON.stringify(EXTENDED_13_SAMPLE_DECK.slides.find((s) => s.kind === "gantt")),
    );
    gantt.data.tasks[0].start = 5;
    gantt.data.tasks[0].duration = 4; // exceeds periods.length
    const report = validateSlide(gantt, resolveTheme("consulting-kr"));
    expect(report.findings.some((f) => f.category === "math" && f.severity === "warning")).toBe(
      true,
    );
  });

  it("catches overlapping architecture nodes as geometry error", () => {
    const arch = JSON.parse(JSON.stringify(CONSULTING_KR_SAMPLE_DECK.slides[6]));
    arch.layoutOverrides = { erp: { dx: 0, dy: 148 } }; // push ERP onto MES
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
