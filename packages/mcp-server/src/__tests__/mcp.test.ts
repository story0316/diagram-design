import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONSULTING_KR_SAMPLE_DECK, EXTENDED_13_SAMPLE_DECK } from "@diagram-design/ir";
import { handleToolCall, MCP_TOOL_DEFINITIONS } from "@diagram-design/mcp-server";

describe("@diagram-design/mcp-server", () => {
  it("exposes 8 tools and lists all 13 diagram kinds and 7 themes", async () => {
    expect(MCP_TOOL_DEFINITIONS).toHaveLength(8);
    const res = (await handleToolCall("list_diagram_types")) as {
      kinds: unknown[];
      themes: unknown[];
      extendedDeck: { slideCount: number };
    };
    expect(res.kinds).toHaveLength(13);
    expect(res.themes).toHaveLength(7);
    expect(res.extendedDeck.slideCount).toBe(13);
  });

  it("renders, patches (preserving overrides), validates, and extracts brand kit", async () => {
    const patched = (await handleToolCall("patch_diagram", {
      deck: CONSULTING_KR_SAMPLE_DECK,
      ops: [
        {
          op: "set-layout-override",
          slideId: "slide-07-architecture",
          elementId: "lakehouse",
          override: { dx: 12, dy: 8 },
        },
        { op: "set-theme", theme: "consulting-sk" },
      ],
    })) as { deck: typeof CONSULTING_KR_SAMPLE_DECK; qa: { errorCount: number } };

    expect(patched.deck.theme).toBe("consulting-sk");
    expect(patched.deck.slides[6].layoutOverrides?.lakehouse).toEqual({ dx: 12, dy: 8 });
    expect(patched.qa.errorCount).toBe(0);

    const rendered = (await handleToolCall("render_diagram", {
      deck: patched.deck,
    })) as { slides: Array<{ svg: string }>; html: string };
    expect(rendered.slides).toHaveLength(7);
    expect(rendered.html).toContain("<!DOCTYPE html>");

    const brand = (await handleToolCall("extract_brand_kit", {
      format: "css",
      content: ":root { --brand-primary: #0f62fe; --navy: #0a2540; }",
    })) as { tokens: { accent: string; navy: string } };
    expect(brand.tokens.accent).toBe("#0f62fe");
    expect(brand.tokens.navy).toBe("#0a2540");
  });

  it("handles smart_patch and bind_csv_data tools", async () => {
    const smart = (await handleToolCall("smart_patch", {
      deck: EXTENDED_13_SAMPLE_DECK,
      activeSlideId: EXTENDED_13_SAMPLE_DECK.slides[0].id,
      prompt: "테마를 삼성 블루로 바꾸고 간트 추가",
    })) as { deck: typeof EXTENDED_13_SAMPLE_DECK; qa: { errorCount: number } };
    expect(smart.deck.theme).toBe("consulting-samsung");
    expect(smart.deck.slides).toHaveLength(14);
    expect(smart.qa.errorCount).toBe(0);

    const barSlide = EXTENDED_13_SAMPLE_DECK.slides.find((s) => s.kind === "bar-chart")!;
    const bound = (await handleToolCall("bind_csv_data", {
      deck: EXTENDED_13_SAMPLE_DECK,
      slideId: barSlide.id,
      csv: "label,value,sublabel,focal\nA안,310,기준,false\nB안,480,추천,true",
    })) as { deck: typeof EXTENDED_13_SAMPLE_DECK; qa: { errorCount: number } };
    const updatedBar = bound.deck.slides.find((s) => s.id === barSlide.id)!;
    expect(updatedBar.kind === "bar-chart" && updatedBar.data.items).toHaveLength(2);
    expect(bound.qa.errorCount).toBe(0);
  });

  it("exports pptx, svg, and html to a temp directory", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dd-mcp-test-"));
    try {
      const res = (await handleToolCall("export_deck", {
        deck: CONSULTING_KR_SAMPLE_DECK,
        outDir: tmp,
        baseName: "unit-deck",
        formats: ["pptx", "svg", "html"],
      })) as { files: Array<{ format: string; path: string; bytes: number }> };

      expect(res.files.some((f) => f.format === "pptx" && fs.existsSync(f.path))).toBe(true);
      expect(res.files.filter((f) => f.format === "svg")).toHaveLength(7);
      expect(res.files.some((f) => f.format === "html" && fs.existsSync(f.path))).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
