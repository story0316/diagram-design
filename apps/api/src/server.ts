import http, { type IncomingMessage, type ServerResponse } from "node:http";
import {
  applyPatches,
  bindCsvToBarChart,
  bindCsvToGantt,
  bindCsvToWaterfall,
  CONSULTING_KR_SAMPLE_DECK,
  DeckIRSchema,
  decodeBase64ToBytes,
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
  THEME_LIST,
  ThemeIdSchema,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import {
  autoFixDeck,
  extractBrandKitFromCss,
  extractBrandKitFromTokensJson,
  validateDeck,
} from "@diagram-design/qa";
import {
  buildArchitectureFromManifests,
  diffDeckIr,
  exportDeckHtml,
  exportDeckToFigmaHandoff,
  exportDeckToPptxBytes,
  type RepoPackageManifest,
} from "@diagram-design/exporter";
import { z } from "zod";

function setCors(res: ServerResponse): void {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  setCors(res);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

export function createApiServer(): http.Server {
  return http.createServer(async (req, res) => {
    const method = req.method ?? "GET";
    const url = new URL(req.url ?? "/", "http://127.0.0.1");

    if (method === "OPTIONS") {
      setCors(res);
      res.statusCode = 204;
      res.end();
      return;
    }

    try {
      if (method === "GET" && url.pathname === "/api/health") {
        sendJson(res, 200, { ok: true, service: "diagram-design-api", version: "3.0.0-alpha.4" });
        return;
      }

      if (method === "GET" && url.pathname === "/api/themes") {
        sendJson(res, 200, { themes: THEME_LIST });
        return;
      }

      if (method === "GET" && url.pathname === "/api/icons") {
        sendJson(res, 200, { count: DOMAIN_ICONS.length, icons: DOMAIN_ICONS });
        return;
      }

      if (method === "GET" && url.pathname === "/api/sample-deck") {
        sendJson(res, 200, CONSULTING_KR_SAMPLE_DECK);
        return;
      }

      if (method === "GET" && url.pathname === "/api/sample-deck-13") {
        sendJson(res, 200, EXTENDED_13_SAMPLE_DECK);
        return;
      }

      if (method === "GET" && url.pathname === "/api/sample-deck-17") {
        sendJson(res, 200, ENTERPRISE_17_SAMPLE_DECK);
        return;
      }

      if (method === "GET" && url.pathname === "/api/sample-deck-21") {
        sendJson(res, 200, MASTER_21_SAMPLE_DECK);
        return;
      }

      if (method === "POST" && url.pathname === "/api/render") {
        const body = await readJsonBody(req);
        const deck = DeckIRSchema.parse(body);
        const tokens = resolveTheme(deck.theme, deck.customTokens);
        sendJson(res, 200, {
          slides: deck.slides.map((s) => ({
            id: s.id,
            kind: s.kind,
            svg: renderSlideSvg(s, tokens).svg,
          })),
          html: exportDeckHtml(deck),
          qa: validateDeck(deck),
        });
        return;
      }

      if (method === "POST" && url.pathname === "/api/validate") {
        const body = await readJsonBody(req);
        const deck = DeckIRSchema.parse(body);
        sendJson(res, 200, validateDeck(deck));
        return;
      }

      if (method === "POST" && url.pathname === "/api/qa/autofix") {
        const body = await readJsonBody(req);
        const deck = DeckIRSchema.parse(body);
        sendJson(res, 200, autoFixDeck(deck));
        return;
      }

      if (method === "POST" && url.pathname === "/api/storyline") {
        const body = (await readJsonBody(req)) as {
          brief: string;
          theme?: string;
          companyName?: string;
          maxSlides?: number;
        };
        const brief = z.string().min(1).parse(body.brief);
        const theme = body.theme ? ThemeIdSchema.parse(body.theme) : undefined;
        const result = await generateDeckWithGeminiFallback(brief, {
          theme,
          companyName: body.companyName,
          maxSlides: body.maxSlides,
          geminiApiKey: process.env.GEMINI_API_KEY,
        });
        const repaired = autoFixDeck(result.deck);
        sendJson(res, 200, {
          ...result,
          deck: repaired.deck,
          qa: repaired.afterQa,
        });
        return;
      }

      if (method === "POST" && url.pathname === "/api/patch") {
        const body = (await readJsonBody(req)) as { deck: unknown; ops: unknown };
        const deck = DeckIRSchema.parse(body.deck);
        const ops = z.array(PatchOpSchema).parse(body.ops);
        const updated = applyPatches(deck, ops);
        sendJson(res, 200, { deck: updated, qa: validateDeck(updated) });
        return;
      }

      if (method === "POST" && url.pathname === "/api/smart-patch") {
        const body = (await readJsonBody(req)) as {
          deck: unknown;
          activeSlideId?: string;
          prompt: string;
        };
        const deck = DeckIRSchema.parse(body.deck);
        const prompt = z.string().min(1).parse(body.prompt);
        const activeSlideId = body.activeSlideId || deck.slides[0].id;
        const plan = planSmartPatch(deck, activeSlideId, prompt);
        const updated = applyPatches(deck, plan.ops);
        sendJson(res, 200, { plan, deck: updated, qa: validateDeck(updated) });
        return;
      }

      if (method === "POST" && url.pathname === "/api/bind-csv") {
        const body = (await readJsonBody(req)) as {
          deck: unknown;
          slideId: string;
          csv: string;
        };
        const deck = DeckIRSchema.parse(body.deck);
        const slideId = z.string().min(1).parse(body.slideId);
        const csv = z.string().min(1).parse(body.csv);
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
          throw new Error(`Unsupported slide kind for CSV binding: ${target.kind}`);
        }
        const updated = applyPatches(deck, [
          { op: "replace-slide", slideId, slide: nextSlide },
        ]);
        sendJson(res, 200, { deck: updated, qa: validateDeck(updated) });
        return;
      }

      if (method === "POST" && url.pathname === "/api/brand/extract") {
        const body = z
          .object({ format: z.enum(["css", "json"]), content: z.string().min(1) })
          .parse(await readJsonBody(req));
        const result =
          body.format === "css"
            ? extractBrandKitFromCss(body.content)
            : extractBrandKitFromTokensJson(body.content);
        sendJson(res, 200, result);
        return;
      }

      if (method === "POST" && url.pathname === "/api/theme/potx") {
        const body = (await readJsonBody(req)) as {
          themeXml?: string;
          potxBase64?: string;
        };
        if (body.themeXml) {
          sendJson(res, 200, parseOoxmlThemeXml(body.themeXml));
          return;
        }
        if (body.potxBase64) {
          const extracted = await extractThemeFromPotxBytes(decodeBase64ToBytes(body.potxBase64));
          sendJson(res, 200, extracted);
          return;
        }
        throw new Error("Either 'themeXml' or 'potxBase64' must be provided");
      }

      if (method === "POST" && url.pathname === "/api/export/figma") {
        const body = await readJsonBody(req);
        const deck = DeckIRSchema.parse(body);
        sendJson(res, 200, exportDeckToFigmaHandoff(deck));
        return;
      }

      if (method === "POST" && url.pathname === "/api/gitops/diff") {
        const body = (await readJsonBody(req)) as {
          baseDeck: unknown;
          headDeck: unknown;
        };
        const baseDeck = DeckIRSchema.parse(body.baseDeck);
        const headDeck = DeckIRSchema.parse(body.headDeck);
        sendJson(res, 200, diffDeckIr(baseDeck, headDeck));
        return;
      }

      if (method === "POST" && url.pathname === "/api/gitops/repo-to-ir") {
        const body = (await readJsonBody(req)) as {
          repoName: string;
          branch?: string;
          packages: RepoPackageManifest[];
        };
        const repoName = z.string().min(1).parse(body.repoName);
        if (!Array.isArray(body.packages) || body.packages.length === 0) {
          throw new Error("packages array is required");
        }
        const built = buildArchitectureFromManifests({
          repoName,
          branch: body.branch,
          packages: body.packages,
        });
        sendJson(res, 200, { ...built, qa: validateDeck(built.deck) });
        return;
      }

      if (method === "POST" && url.pathname === "/api/export/pptx") {
        const body = await readJsonBody(req);
        const deck = DeckIRSchema.parse(body);
        const nativeCharts = url.searchParams.get("nativeCharts") === "true";
        const bytes = await exportDeckToPptxBytes(deck, { nativeCharts });
        setCors(res);
        res.statusCode = 200;
        res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        );
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="diagram-design-deck.pptx"',
        );
        res.end(Buffer.from(bytes));
        return;
      }

      sendJson(res, 404, { error: "Not found", path: url.pathname });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      sendJson(res, 400, { error: message });
    }
  });
}
