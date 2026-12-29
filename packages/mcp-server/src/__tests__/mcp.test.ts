import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CONSULTING_KR_SAMPLE_DECK,
  ENTERPRISE_17_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
} from "@diagram-design/ir";
import { handleToolCall, MCP_TOOL_DEFINITIONS } from "@diagram-design/mcp-server";

describe("@diagram-design/mcp-server", () => {
  it("exposes 11 tools and lists all 17 diagram kinds, 32 icons, and 7 themes", async () => {
    expect(MCP_TOOL_DEFINITIONS).toHaveLength(11);
    const res = (await handleToolCall("list_diagram_types")) as {
      kinds: unknown[];
      icons: unknown[];
      themes: unknown[];
      extendedDeck: { slideCount: number };
      enterpriseDeck: { slideCount: number };
    };
    expect(res.kinds).toHaveLength(17);
    expect(res.icons).toHaveLength(32);
    expect(res.themes).toHaveLength(7);
    expect(res.extendedDeck.slideCount).toBe(13);
    expect(res.enterpriseDeck.slideCount).toBe(17);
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

  it("handles smart_patch, bind_csv_data, extract_potx_theme, export_figma_handoff, and diff_living_architecture", async () => {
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

    const potx = (await handleToolCall("extract_potx_theme", {
      themeXml: `<a:theme name="K-Corp"><a:clrScheme name="K"><a:dk2><a:srgbClr val="112233"/></a:dk2><a:accent1><a:srgbClr val="0044CC"/></a:accent1></a:clrScheme></a:theme>`,
    })) as { tokens: { navy: string; accent: string } };
    expect(potx.tokens.navy).toBe("#112233");
    expect(potx.tokens.accent).toBe("#0044cc");

    const figma = (await handleToolCall("export_figma_handoff", {
      deck: ENTERPRISE_17_SAMPLE_DECK,
    })) as { frames: unknown[] };
    expect(figma.frames).toHaveLength(17);

    const diff = (await handleToolCall("diff_living_architecture", {
      baseDeck: EXTENDED_13_SAMPLE_DECK,
      headDeck: ENTERPRISE_17_SAMPLE_DECK,
    })) as { addedSlides: number; markdown: string };
    expect(diff.addedSlides).toBe(4);
    expect(diff.markdown).toContain("slide-17-kpi-dashboard");
  });

  it("exports pptx, svg, html, and figma to a temp directory", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dd-mcp-test-"));
    try {
      const res = (await handleToolCall("export_deck", {
        deck: CONSULTING_KR_SAMPLE_DECK,
        outDir: tmp,
        baseName: "unit-deck",
        formats: ["pptx", "svg", "html", "figma"],
      })) as { files: Array<{ format: string; path: string; bytes: number }> };

      expect(res.files.some((f) => f.format === "pptx" && fs.existsSync(f.path))).toBe(true);
      expect(res.files.filter((f) => f.format === "svg")).toHaveLength(7);
      expect(res.files.some((f) => f.format === "html" && fs.existsSync(f.path))).toBe(true);
      expect(res.files.some((f) => f.format === "figma" && fs.existsSync(f.path))).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
