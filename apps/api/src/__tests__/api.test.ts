import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  CONSULTING_KR_SAMPLE_DECK,
  ENTERPRISE_17_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
} from "@diagram-design/ir";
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

  it("serves health, themes, icons, and 7/13/17 sample-deck endpoints", async () => {
    const h = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    expect(h.ok).toBe(true);

    const t = await fetch(`${baseUrl}/api/themes`).then((r) => r.json());
    expect(t.themes.length).toBe(7);

    const ic = await fetch(`${baseUrl}/api/icons`).then((r) => r.json());
    expect(ic.count).toBe(32);

    const d = await fetch(`${baseUrl}/api/sample-deck`).then((r) => r.json());
    expect(d.slides.length).toBe(7);

    const d13 = await fetch(`${baseUrl}/api/sample-deck-13`).then((r) => r.json());
    expect(d13.slides.length).toBe(13);

    const d17 = await fetch(`${baseUrl}/api/sample-deck-17`).then((r) => r.json());
    expect(d17.slides.length).toBe(17);
  });

  it("handles validate, patch, smart-patch, bind-csv, potx, figma, gitops/diff, brand, and pptx export", async () => {
    const qa = await fetch(`${baseUrl}/api/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ENTERPRISE_17_SAMPLE_DECK),
    }).then((r) => r.json());
    expect(qa.errorCount).toBe(0);
    expect(qa.score).toBe(100);

    const patched = await fetch(`${baseUrl}/api/patch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deck: CONSULTING_KR_SAMPLE_DECK,
        ops: [{ op: "set-theme", theme: "consulting-samsung" }],
      }),
    }).then((r) => r.json());
    expect(patched.deck.theme).toBe("consulting-samsung");

    const smart = await fetch(`${baseUrl}/api/smart-patch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deck: EXTENDED_13_SAMPLE_DECK,
        activeSlideId: EXTENDED_13_SAMPLE_DECK.slides[0].id,
        prompt: "테마를 차콜로 바꾸고 스윔레인 추가",
      }),
    }).then((r) => r.json());
    expect(smart.deck.theme).toBe("consulting-charcoal");
    expect(smart.deck.slides.length).toBe(14);

    const barSlide = EXTENDED_13_SAMPLE_DECK.slides.find((s) => s.kind === "bar-chart")!;
    const csvBound = await fetch(`${baseUrl}/api/bind-csv`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deck: EXTENDED_13_SAMPLE_DECK,
        slideId: barSlide.id,
        csv: "label,value,sublabel,focal\n제조,520,핵심,true\n물류,340,보조,false",
      }),
    }).then((r) => r.json());
    expect(csvBound.qa.errorCount).toBe(0);

    const potx = await fetch(`${baseUrl}/api/theme/potx`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        themeXml: `<a:theme name="ACME"><a:clrScheme name="ACME"><a:dk2><a:srgbClr val="002C5F"/></a:dk2><a:accent1><a:srgbClr val="0057B8"/></a:accent1></a:clrScheme></a:theme>`,
      }),
    }).then((r) => r.json());
    expect(potx.tokens.navy).toBe("#002c5f");

    const figma = await fetch(`${baseUrl}/api/export/figma`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ENTERPRISE_17_SAMPLE_DECK),
    }).then((r) => r.json());
    expect(figma.frames.length).toBe(17);

    const diff = await fetch(`${baseUrl}/api/gitops/diff`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        baseDeck: EXTENDED_13_SAMPLE_DECK,
        headDeck: ENTERPRISE_17_SAMPLE_DECK,
      }),
    }).then((r) => r.json());
    expect(diff.addedSlides).toBe(4);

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
      body: JSON.stringify(ENTERPRISE_17_SAMPLE_DECK),
    });
    expect(pptxRes.status).toBe(200);
    const bytes = new Uint8Array(await pptxRes.arrayBuffer());
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
  });
});
