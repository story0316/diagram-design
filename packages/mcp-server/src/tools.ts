import fs from "node:fs";
import path from "node:path";
import {
  applyPatches,
  bindCsvToBarChart,
  bindCsvToGantt,
  bindCsvToWaterfall,
  CONSULTING_KR_SAMPLE_DECK,
  DeckIRSchema,
  decodeBase64ToBytes,
  DIAGRAM_KINDS,
  DOMAIN_ICONS,
  ENTERPRISE_17_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
  extractThemeFromPotxBytes,
  generateDeckWithGeminiFallback,
  MASTER_21_SAMPLE_DECK,
  parseOoxmlThemeXml,
  PatchOpSchema,
  planSmartPatch,
  resolveTheme,
  SlideSpecSchema,
  THEME_LIST,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import {
  autoFixDeck,
  extractBrandKitFromCss,
  extractBrandKitFromTokensJson,
  validateDeck,
  validateSlide,
} from "@diagram-design/qa";
import {
  buildArchitectureFromManifests,
  diffDeckIr,
  exportDeckHtml,
  exportDeckToFigmaHandoff,
  exportDeckToPptxBytes,
  exportSlideHtml,
  exportSlideSvg,
} from "@diagram-design/exporter";
import { z } from "zod";

export const MCP_TOOL_DEFINITIONS = [
  {
    name: "list_diagram_types",
    description:
      "List all 21 supported IR diagram kinds, 32 enterprise domain icons, built-in themes/Corporate CI presets, and sample deck metadata.",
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
      "Run WCAG AA contrast, Brand Lock governance, geometric collision/overflow/4px-grid, and consulting math reconciliation QA.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
      },
      required: ["deck"],
    },
  },
  {
    name: "auto_fix_diagram",
    description:
      "Automatically remediate Brand Lock drift, WCAG AA contrast, Waterfall/Harvey/Funnel/Gantt math, 4px grid alignment, and overlapping nodes.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
      },
      required: ["deck"],
    },
  },
  {
    name: "generate_storyline",
    description:
      "Compile a Korean/English executive brief or meeting memo into a validated multi-slide DeckIR (optionally enhanced via Gemini Helium).",
    inputSchema: {
      type: "object",
      properties: {
        brief: { type: "string" },
        theme: { type: "string" },
        companyName: { type: "string" },
        maxSlides: { type: "number" },
      },
      required: ["brief"],
    },
  },
  {
    name: "generate_repo_architecture",
    description:
      "Compile repository package/service manifests into a layered 4px-grid Living Architecture DeckIR.",
    inputSchema: {
      type: "object",
      properties: {
        repoName: { type: "string" },
        branch: { type: "string" },
        packages: { type: "array", items: { type: "object" } },
      },
      required: ["repoName", "packages"],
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
    name: "extract_potx_theme",
    description:
      "Extract corporate colors, fonts, and SlideMaster settings from OOXML theme1.xml or base64-encoded .potx/.pptx archive.",
    inputSchema: {
      type: "object",
      properties: {
        themeXml: { type: "string", description: "Raw OOXML ppt/theme/theme1.xml content" },
        potxBase64: { type: "string", description: "Base64-encoded .potx or .pptx binary" },
      },
    },
  },
  {
    name: "export_figma_handoff",
    description:
      "Compile a DeckIR into a Figma Plugin Handoff JSON payload (Figma Variables collection + 16:9 frames + PPT-safe vector stages).",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
      },
      required: ["deck"],
    },
  },
  {
    name: "diff_living_architecture",
    description:
      "Compute a semantic GitOps Living Architecture diff between base and head DeckIR snapshots and return Markdown PR report.",
    inputSchema: {
      type: "object",
      properties: {
        baseDeck: { type: "object" },
        headDeck: { type: "object" },
      },
      required: ["baseDeck", "headDeck"],
    },
  },
  {
    name: "export_deck",
    description:
      "Write a DeckIR to native editable .pptx (with optional native OOXML charts), PPT-safe .svg, standalone .html, and/or .figma.json inside outDir.",
    inputSchema: {
      type: "object",
      properties: {
        deck: { type: "object" },
        outDir: { type: "string" },
        baseName: { type: "string" },
        nativeCharts: { type: "boolean" },
        formats: {
          type: "array",
          items: { type: "string", enum: ["pptx", "svg", "html", "figma"] },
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
        icons: DOMAIN_ICONS.map((ic) => ({ id: ic.id, label: ic.label, category: ic.category })),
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
        enterpriseDeck: {
          title: ENTERPRISE_17_SAMPLE_DECK.title,
          slideCount: ENTERPRISE_17_SAMPLE_DECK.slides.length,
          slideIds: ENTERPRISE_17_SAMPLE_DECK.slides.map((s) => s.id),
        },
        masterDeck: {
          title: MASTER_21_SAMPLE_DECK.title,
          slideCount: MASTER_21_SAMPLE_DECK.slides.length,
          slideIds: MASTER_21_SAMPLE_DECK.slides.map((s) => s.id),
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

    case "auto_fix_diagram": {
      const deck = DeckIRSchema.parse(args.deck);
      return autoFixDeck(deck);
    }

    case "generate_storyline": {
      const brief = z.string().min(1).parse(args.brief);
      const res = await generateDeckWithGeminiFallback(brief, {
        companyName: typeof args.companyName === "string" ? args.companyName : undefined,
        maxSlides: typeof args.maxSlides === "number" ? args.maxSlides : undefined,
        geminiApiKey: process.env.GEMINI_API_KEY,
      });
      const repaired = autoFixDeck(res.deck);
      return { ...res, deck: repaired.deck, qa: repaired.afterQa };
    }

    case "generate_repo_architecture": {
      const repoName = z.string().min(1).parse(args.repoName);
      const packages = z
        .array(
          z.object({
            name: z.string().min(1),
            path: z.string().min(1),
            layer: z.enum(["app", "service", "package", "infra"]).optional(),
            description: z.string().optional(),
            dependencies: z.array(z.string()).default([]),
          }),
        )
        .min(1)
        .parse(args.packages);
      const built = buildArchitectureFromManifests({
        repoName,
        branch: typeof args.branch === "string" ? args.branch : undefined,
        packages,
      });
      return { ...built, qa: validateDeck(built.deck) };
    }

    case "extract_brand_kit": {
      const format = z.enum(["css", "json"]).parse(args.format);
      const content = z.string().min(1).parse(args.content);
      return format === "css"
        ? extractBrandKitFromCss(content)
        : extractBrandKitFromTokensJson(content);
    }

    case "extract_potx_theme": {
      if (typeof args.themeXml === "string" && args.themeXml.trim()) {
        return parseOoxmlThemeXml(args.themeXml);
      }
      if (typeof args.potxBase64 === "string" && args.potxBase64.trim()) {
        return extractThemeFromPotxBytes(decodeBase64ToBytes(args.potxBase64));
      }
      throw new Error("Either 'themeXml' or 'potxBase64' must be provided");
    }

    case "export_figma_handoff": {
      const deck = DeckIRSchema.parse(args.deck);
      return exportDeckToFigmaHandoff(deck);
    }

    case "diff_living_architecture": {
      const baseDeck = DeckIRSchema.parse(args.baseDeck);
      const headDeck = DeckIRSchema.parse(args.headDeck);
      return diffDeckIr(baseDeck, headDeck);
    }

    case "export_deck": {
      const deck = DeckIRSchema.parse(args.deck);
      const outDir = path.resolve(z.string().min(1).parse(args.outDir));
      const baseName = z.string().default("diagram-deck").parse(args.baseName);
      const nativeCharts = Boolean(args.nativeCharts);
      const formats = z
        .array(z.enum(["pptx", "svg", "html", "figma"]))
        .default(["pptx", "svg", "html"])
        .parse(args.formats);

      fs.mkdirSync(outDir, { recursive: true });
      const tokens = resolveTheme(deck.theme, deck.customTokens);
      const written: Array<{ format: string; path: string; bytes: number }> = [];

      if (formats.includes("pptx")) {
        const bytes = await exportDeckToPptxBytes(deck, { nativeCharts });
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
      if (formats.includes("figma")) {
        const figmaJson = JSON.stringify(exportDeckToFigmaHandoff(deck), null, 2);
        const dest = path.join(outDir, `${baseName}.figma.json`);
        fs.writeFileSync(dest, figmaJson, "utf8");
        written.push({ format: "figma", path: dest, bytes: Buffer.byteLength(figmaJson) });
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
