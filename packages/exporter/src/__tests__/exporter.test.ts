import { describe, expect, it } from "vitest";
import {
  CONSULTING_KR_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
  resolveTheme,
} from "@diagram-design/ir";
import { exportDeckHtml, exportDeckToPptxBytes, exportSlideSvg } from "@diagram-design/exporter";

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

  it("exports valid native editable .pptx bytes (ZIP PK header) for 7-slide and 13-slide decks", async () => {
    const bytes7 = await exportDeckToPptxBytes(CONSULTING_KR_SAMPLE_DECK);
    expect(bytes7.byteLength).toBeGreaterThan(20_000);
    expect(bytes7[0]).toBe(0x50);
    expect(bytes7[1]).toBe(0x4b);
    expect(bytes7[2]).toBe(0x03);
    expect(bytes7[3]).toBe(0x04);

    const bytes13 = await exportDeckToPptxBytes(EXTENDED_13_SAMPLE_DECK);
    expect(bytes13.byteLength).toBeGreaterThan(bytes7.byteLength);
    expect(bytes13[0]).toBe(0x50);
    expect(bytes13[1]).toBe(0x4b);
  });
});
