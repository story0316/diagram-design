import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONSULTING_KR_SAMPLE_DECK } from "@diagram-design/ir";
import { handleToolCall } from "@diagram-design/mcp-server";

describe("@diagram-design/mcp-server", () => {
  it("lists diagram kinds and themes", async () => {
    const res = (await handleToolCall("list_diagram_types")) as {
      kinds: unknown[];
      themes: unknown[];
    };
    expect(res.kinds).toHaveLength(7);
    expect(res.themes).toHaveLength(7);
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
