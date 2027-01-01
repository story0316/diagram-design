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

    const d21 = await fetch(`${baseUrl}/api/sample-deck-21`).then((r) => r.json());
    expect(d21.slides.length).toBe(21);
  });

  it("handles validate, autofix, storyline, repo-to-ir, patch, smart-patch, bind-csv, potx, figma, diff, brand, and nativeCharts pptx", async () => {
    const qa = await fetch(`${baseUrl}/api/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ENTERPRISE_17_SAMPLE_DECK),
    }).then((r) => r.json());
    expect(qa.errorCount).toBe(0);
    expect(qa.score).toBe(100);

    const broken = JSON.parse(JSON.stringify(EXTENDED_13_SAMPLE_DECK));
    broken.slides[2].data.bars[5].value = 8888;
    const autoFixed = await fetch(`${baseUrl}/api/qa/autofix`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(broken),
    }).then((r) => r.json());
    expect(autoFixed.afterQa.errorCount).toBe(0);

    const story = await fetch(`${baseUrl}/api/storyline`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brief: "AI 플랫폼 도입 전략\n- 영업이익 1200억 -> 1600억\n- 리스크 대응 및 비교표",
        maxSlides: 4,
      }),
    }).then((r) => r.json());
    expect(story.deck.slides.length).toBe(4);
    expect(story.qa.errorCount).toBe(0);

    const repoArch = await fetch(`${baseUrl}/api/gitops/repo-to-ir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        repoName: "demo-repo",
        packages: [
          { name: "@demo/web", path: "apps/web", dependencies: ["@demo/core"] },
          { name: "@demo/core", path: "packages/core", dependencies: [] },
        ],
      }),
    }).then((r) => r.json());
    expect(repoArch.deck.slides.length).toBe(1);
    expect(repoArch.qa.errorCount).toBe(0);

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

    const pptxRes = await fetch(`${baseUrl}/api/export/pptx?nativeCharts=true`, {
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
