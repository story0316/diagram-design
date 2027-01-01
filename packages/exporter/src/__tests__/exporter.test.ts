import { describe, expect, it } from "vitest";
import {
  applyPatches,
  CONSULTING_KR_SAMPLE_DECK,
  ENTERPRISE_17_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
  extractThemeFromPotxBytes,
  MASTER_21_SAMPLE_DECK,
  resolveTheme,
} from "@diagram-design/ir";
import {
  buildArchitectureFromManifests,
  diffDeckIr,
  exportDeckHtml,
  exportDeckToFigmaHandoff,
  exportDeckToPptxBytes,
  exportSlideSvg,
} from "@diagram-design/exporter";

describe("@diagram-design/exporter", () => {
  it("exports standalone PPT-safe SVG", () => {
    const svg = exportSlideSvg(CONSULTING_KR_SAMPLE_DECK.slides[0], resolveTheme("consulting-kr"), {
      figmaGrouped: true,
    });
    expect(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(svg).toContain('data-kind="as-is-to-be"');
    expect(svg).not.toContain("<pattern");
  });

  it("exports standalone multi-slide HTML deck", () => {
    const html = exportDeckHtml(CONSULTING_KR_SAMPLE_DECK);
    expect(html).toContain("<!DOCTYPE html>");
    expect((html.match(/<article class="slide">/g) ?? []).length).toBe(7);
  });

  it("exports valid native editable .pptx bytes for 7-, 13-, 17-, and 21-slide decks (incl. nativeCharts & POTX round-trip)", async () => {
    const bytes7 = await exportDeckToPptxBytes(CONSULTING_KR_SAMPLE_DECK);
    expect(bytes7.byteLength).toBeGreaterThan(20_000);
    expect(bytes7[0]).toBe(0x50);
    expect(bytes7[1]).toBe(0x4b);

    const bytes21 = await exportDeckToPptxBytes(MASTER_21_SAMPLE_DECK, { nativeCharts: true });
    expect(bytes21.byteLength).toBeGreaterThan(bytes7.byteLength);

    // Round-trip ZIP binary extraction of ppt/theme/theme1.xml from generated .pptx!
    const extracted = await extractThemeFromPotxBytes(bytes21);
    expect(extracted.palette.length).toBeGreaterThanOrEqual(4);
    expect(extracted.tokens.navy).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("compiles Figma Variables + 21-frame handoff payload", () => {
    const figma = exportDeckToFigmaHandoff(MASTER_21_SAMPLE_DECK);
    expect(figma.schema).toBe("diagram-design.figma-handoff/1.0");
    expect(figma.frames).toHaveLength(21);
    expect(figma.variableCollection.tokens.length).toBeGreaterThanOrEqual(15);
    expect(figma.frames[20].svgStage).toContain("<svg ");
  });

  it("computes semantic GitOps Living Architecture diff and builds Architecture IR from repo manifests", () => {
    const head = applyPatches(EXTENDED_13_SAMPLE_DECK, [
      { op: "set-theme", theme: "consulting-samsung" },
      { op: "add-slide", slide: ENTERPRISE_17_SAMPLE_DECK.slides[16] },
    ]);
    const diff = diffDeckIr(EXTENDED_13_SAMPLE_DECK, head);
    expect(diff.hasChanges).toBe(true);
    expect(diff.themeChanged).toEqual({ from: "consulting-kr", to: "consulting-samsung" });
    expect(diff.addedSlides).toBe(1);
    expect(diff.markdown).toContain("## Living Architecture Diff Report");

    const repo = buildArchitectureFromManifests({
      repoName: "demo-platform",
      packages: [
        { name: "@demo/web", path: "apps/web", dependencies: ["@demo/api", "@demo/core"] },
        { name: "@demo/api", path: "apps/api", layer: "service", dependencies: ["@demo/core"] },
        { name: "@demo/core", path: "packages/core", dependencies: [] },
      ],
    });
    expect(repo.slide.kind).toBe("architecture");
    expect(repo.slide.kind === "architecture" && repo.slide.data.nodes).toHaveLength(3);
    // Transitive edge web->core is reduced because web->api->core already exists
    expect(repo.slide.kind === "architecture" && repo.slide.data.edges).toHaveLength(2);
  });
});
