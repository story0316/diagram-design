import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CONSULTING_KR_SAMPLE_DECK } from "@diagram-design/ir";
import { createApiServer } from "../server.js";

describe("@diagram-design/api", () => {
  const server = createApiServer();
  let baseUrl = "";

  beforeAll(
    () =>
      new Promise<void>((resolve) => {
        server.listen(0, "127.0.0.1", () => {
          const addr = server.address() as AddressInfo;
          baseUrl = `http://127.0.0.1:${addr.port}`;
          resolve();
        });
      }),
  );

  afterAll(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  );

  it("serves health, themes, and sample-deck endpoints", async () => {
    const h = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    expect(h.ok).toBe(true);

    const t = await fetch(`${baseUrl}/api/themes`).then((r) => r.json());
    expect(t.themes.length).toBe(7);

    const d = await fetch(`${baseUrl}/api/sample-deck`).then((r) => r.json());
    expect(d.slides.length).toBe(7);
  });

  it("handles render, validate, patch, brand extract, and pptx binary export", async () => {
    const qa = await fetch(`${baseUrl}/api/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(CONSULTING_KR_SAMPLE_DECK),
    }).then((r) => r.json());
    expect(qa.errorCount).toBe(0);

    const patched = await fetch(`${baseUrl}/api/patch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deck: CONSULTING_KR_SAMPLE_DECK,
        ops: [{ op: "set-theme", theme: "consulting-samsung" }],
      }),
    }).then((r) => r.json());
    expect(patched.deck.theme).toBe("consulting-samsung");

    const brand = await fetch(`${baseUrl}/api/brand/extract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        format: "css",
        content: ":root { --primary: #1d5bbf; --navy: #0f2440; }",
      }),
    }).then((r) => r.json());
    expect(brand.tokens.accent).toBe("#1d5bbf");

    const pptxRes = await fetch(`${baseUrl}/api/export/pptx`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(CONSULTING_KR_SAMPLE_DECK),
    });
    expect(pptxRes.status).toBe(200);
    const bytes = new Uint8Array(await pptxRes.arrayBuffer());
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
  });
});
