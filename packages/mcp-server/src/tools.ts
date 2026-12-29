import fs from "node:fs";
import path from "node:path";
import {
  applyPatches,
  bindCsvToBarChart,
  bindCsvToGantt,
  bindCsvToWaterfall,
  CONSULTING_KR_SAMPLE_DECK,
  DeckIRSchema,
  DIAGRAM_KINDS,
  EXTENDED_13_SAMPLE_DECK,
  PatchOpSchema,
  planSmartPatch,
  resolveTheme,
  SlideSpecSchema,
  THEME_LIST,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import {
  extractBrandKitFromCss,
  extractBrandKitFromTokensJson,
  validateDeck,
  validateSlide,
} from "@diagram-design/qa";
import {
  exportDeckHtml,
  exportDeckToPptxBytes,
  exportSlideHtml,
  exportSlideSvg,
} from "@diagram-design/exporter";
import { z } from "zod";

export const MCP_TOOL_DEFINITIONS = [
  {
    name: "list_diagram_types",
    description:
      "List all 13 supported IR diagram kinds, built-in themes/Corporate CI presets, and sample deck metadata.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "render_diagram",
    description:
      "Validate a DeckIR or SlideSpec JSON and compile deterministic SVG, standalone HTML, and QA report.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object", description: "Full DeckIR JSON object" },
        slide: { type: "object", description: "Single SlideSpec JSON object" },
        theme: { type: "string", description: "Optional theme id override" },
      },
    },
  },
  {
    name: "patch_diagram",
    description:
      "Apply PatchOp[] mutations to a DeckIR immutably (preserving layoutOverrides) and return updated IR + QA.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
        ops: { type: "array", items: { type: "object" } },
      },
      required: ["deck", "ops"],
    },
  },
  {
    name: "smart_patch",
    description:
      "Convert a natural-language Korean/English command into validated PatchOp[] mutations and apply them to a DeckIR.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
        activeSlideId: { type: "string" },
        prompt: { type: "string" },
      },
      required: ["deck", "prompt"],
    },
  },
  {
    name: "bind_csv_data",
    description:
      "Parse CSV/TSV text and bind rows directly into a bar-chart, roadmap-waterfall, or gantt slide.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
        slideId: { type: "string" },
        csv: { type: "string" },
      },
      required: ["deck", "slideId", "csv"],
    },
  },
  {
    name: "validate_diagram",
    description:
      "Run WCAG AA contrast, geometric collision/overflow/4px-grid, and consulting math reconciliation QA.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
      },
      required: ["deck"],
    },
  },
  {
    name: "extract_brand_kit",
    description:
      "Extract BrandTokens from CSS custom properties or Figma Variables / Style Dictionary JSON with automatic WCAG AA remediation.",
    inputSchema: {
      type: "object",
      properties: {
        format: { type: "string", enum: ["css", "json"] },
        content: { type: "string" },
      },
      required: ["format", "content"],
    },
  },
  {
    name: "export_deck",
    description:
      "Write a DeckIR to native editable .pptx, PPT-safe .svg, and/or standalone .html inside outDir.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
        outDir: { type: "string" },
        baseName: { type: "string" },
        formats: {
          type: "array",
          items: { type: "string", enum: ["pptx", "svg", "html"] },
        },
      },
      required: ["deck", "outDir"],
    },
  },
] as const;

export async function handleToolCall(
  name: string,
  args: Record<string, unknown> = {},
): Promise<unknown> {
  switch (name) {
    case "list_diagram_types": {
      return {
        kinds: DIAGRAM_KINDS,
        themes: THEME_LIST.map((t) => ({
          id: t.id,
          label: t.label,
          category: t.category,
        })),
        sampleDeck: {
          title: CONSULTING_KR_SAMPLE_DECK.title,
          slideCount: CONSULTING_KR_SAMPLE_DECK.slides.length,
          slideIds: CONSULTING_KR_SAMPLE_DECK.slides.map((s) => s.id),
        },
        extendedDeck: {
          title: EXTENDED_13_SAMPLE_DECK.title,
          slideCount: EXTENDED_13_SAMPLE_DECK.slides.length,
          slideIds: EXTENDED_13_SAMPLE_DECK.slides.map((s) => s.id),
        },
      };
    }

    case "render_diagram": {
      if (args.deck) {
        const deck = DeckIRSchema.parse(args.deck);
        const tokens = resolveTheme(deck.theme, deck.customTokens);
        const qa = validateDeck(deck);
        return {
          title: deck.title,
          slideCount: deck.slides.length,
          slides: deck.slides.map((s) => ({
            id: s.id,
            kind: s.kind,
            svg: renderSlideSvg(s, tokens).svg,
          })),
          html: exportDeckHtml(deck),
          qa,
        };
      }
      if (args.slide) {
        const slide = SlideSpecSchema.parse(args.slide);
        const themeId =
          typeof args.theme === "string"
            ? (args.theme as keyof typeof THEME_LIST[number] & "consulting-kr")
            : "consulting-kr";
        const tokens = resolveTheme(themeId as "consulting-kr");
        return {
          id: slide.id,
          kind: slide.kind,
          svg: renderSlideSvg(slide, tokens).svg,
          html: exportSlideHtml(slide, tokens),
          qa: validateSlide(slide, tokens),
        };
      }
      throw new Error("Either 'deck' or 'slide' must be provided");
    }

    case "patch_diagram": {
      const deck = DeckIRSchema.parse(args.deck);
      const ops = z.array(PatchOpSchema).parse(args.ops);
      const updated = applyPatches(deck, ops);
      const qa = validateDeck(updated);
      return { deck: updated, qa };
    }

    case "smart_patch": {
      const deck = DeckIRSchema.parse(args.deck);
      const prompt = z.string().min(1).parse(args.prompt);
      const activeSlideId =
        typeof args.activeSlideId === "string" && args.activeSlideId
          ? args.activeSlideId
          : deck.slides[0].id;
      const plan = planSmartPatch(deck, activeSlideId, prompt);
      const updated = applyPatches(deck, plan.ops);
      return { plan, deck: updated, qa: validateDeck(updated) };
    }

    case "bind_csv_data": {
      const deck = DeckIRSchema.parse(args.deck);
      const slideId = z.string().min(1).parse(args.slideId);
      const csv = z.string().min(1).parse(args.csv);
      const target = deck.slides.find((s) => s.id === slideId);
      if (!target) throw new Error(`Slide not found: ${slideId}`);

      let nextSlide = target;
      if (target.kind === "bar-chart") {
        nextSlide = { ...target, data: bindCsvToBarChart(csv, target.data) };
      } else if (target.kind === "roadmap-waterfall") {
        nextSlide = { ...target, data: bindCsvToWaterfall(csv, target.data) };
      } else if (target.kind === "gantt") {
        nextSlide = { ...target, data: bindCsvToGantt(csv, target.data) };
      } else {
        throw new Error(`CSV binding is supported on bar-chart, roadmap-waterfall, and gantt (got ${target.kind})`);
      }

      const updated = applyPatches(deck, [
        { op: "replace-slide", slideId, slide: nextSlide },
      ]);
      return { deck: updated, qa: validateDeck(updated) };
    }

    case "validate_diagram": {
      const deck = DeckIRSchema.parse(args.deck);
      return validateDeck(deck);
    }

    case "extract_brand_kit": {
      const format = z.enum(["css", "json"]).parse(args.format);
      const content = z.string().min(1).parse(args.content);
      return format === "css"
        ? extractBrandKitFromCss(content)
        : extractBrandKitFromTokensJson(content);
    }

    case "export_deck": {
      const deck = DeckIRSchema.parse(args.deck);
      const outDir = path.resolve(z.string().min(1).parse(args.outDir));
      const baseName = z.string().default("diagram-deck").parse(args.baseName);
      const formats = z
        .array(z.enum(["pptx", "svg", "html"]))
        .default(["pptx", "svg", "html"])
        .parse(args.formats);

      fs.mkdirSync(outDir, { recursive: true });
      const tokens = resolveTheme(deck.theme, deck.customTokens);
      const written: Array<{ format: string; path: string; bytes: number }> = [];

      if (formats.includes("pptx")) {
        const bytes = await exportDeckToPptxBytes(deck);
        const dest = path.join(outDir, `${baseName}.pptx`);
        fs.writeFileSync(dest, bytes);
        written.push({ format: "pptx", path: dest, bytes: bytes.byteLength });
      }
      if (formats.includes("svg")) {
        for (const s of deck.slides) {
          const svg = exportSlideSvg(s, tokens, { figmaGrouped: true });
          const dest = path.join(outDir, `${s.id}.svg`);
          fs.writeFileSync(dest, svg, "utf8");
          written.push({ format: "svg", path: dest, bytes: Buffer.byteLength(svg) });
        }
      }
      if (formats.includes("html")) {
        const html = exportDeckHtml(deck);
        const dest = path.join(outDir, `${baseName}.html`);
        fs.writeFileSync(dest, html, "utf8");
        written.push({ format: "html", path: dest, bytes: Buffer.byteLength(html) });
      }

      return {
        outDir,
        qa: validateDeck(deck),
        files: written,
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
