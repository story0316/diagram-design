import http, { type IncomingMessage, type ServerResponse } from "node:http";
import {
  applyPatches,
  CONSULTING_KR_SAMPLE_DECK,
  DeckIRSchema,
  PatchOpSchema,
  resolveTheme,
  THEME_LIST,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import {
  extractBrandKitFromCss,
  extractBrandKitFromTokensJson,
  validateDeck,
} from "@diagram-design/qa";
import { exportDeckHtml, exportDeckToPptxBytes } from "@diagram-design/exporter";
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
        sendJson(res, 200, { ok: true, service: "diagram-design-api", version: "3.0.0-alpha.1" });
        return;
      }

      if (method === "GET" && url.pathname === "/api/themes") {
        sendJson(res, 200, { themes: THEME_LIST });
        return;
      }

      if (method === "GET" && url.pathname === "/api/sample-deck") {
        sendJson(res, 200, CONSULTING_KR_SAMPLE_DECK);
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

      if (method === "POST" && url.pathname === "/api/patch") {
        const body = (await readJsonBody(req)) as { deck: unknown; ops: unknown };
        const deck = DeckIRSchema.parse(body.deck);
        const ops = z.array(PatchOpSchema).parse(body.ops);
        const updated = applyPatches(deck, ops);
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

      if (method === "POST" && url.pathname === "/api/export/pptx") {
        const body = await readJsonBody(req);
        const deck = DeckIRSchema.parse(body);
        const bytes = await exportDeckToPptxBytes(deck);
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
