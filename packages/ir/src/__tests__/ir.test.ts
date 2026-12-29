import { describe, expect, it } from "vitest";
import {
  applyPatches,
  bindCsvToBarChart,
  bindCsvToGantt,
  bindCsvToWaterfall,
  CONSULTING_KR_SAMPLE_DECK,
  DeckIRSchema,
  DIAGRAM_KINDS,
  EXTENDED_13_SAMPLE_DECK,
  planSmartPatch,
  resolveTheme,
  THEME_LIST,
} from "@diagram-design/ir";

describe("@diagram-design/ir", () => {
  it("validates the canonical 7-slide Korean consulting deck", () => {
    const parsed = DeckIRSchema.parse(CONSULTING_KR_SAMPLE_DECK);
    expect(parsed.slides).toHaveLength(7);
    expect(new Set(parsed.slides.map((s) => s.kind)).size).toBe(7);
    expect(THEME_LIST.length).toBe(7);
  });

  it("validates the extended 13-slide deck covering all 13 diagram kinds and SlideMaster", () => {
    const parsed = DeckIRSchema.parse(EXTENDED_13_SAMPLE_DECK);
    expect(DIAGRAM_KINDS).toHaveLength(13);
    expect(parsed.slides).toHaveLength(13);
    expect(new Set(parsed.slides.map((s) => s.kind)).size).toBe(13);
    expect(parsed.master?.companyName).toBe("ACME KOREA DX");
    expect(parsed.master?.confidentiality).toBe("대외비");
  });

  it("rejects invalid hex tokens in themes", () => {
    expect(() =>
      DeckIRSchema.parse({
        ...CONSULTING_KR_SAMPLE_DECK,
        customTokens: { accent: "not-a-color" },
      }),
    ).toThrow();
  });

  it("resolves themes with custom token overrides", () => {
    const merged = resolveTheme("consulting-kr", { accent: "#0052cc" });
    expect(merged.accent).toBe("#0052cc");
    expect(merged.navy).toBe("#0f2440");
  });

  it("applies patches immutably, updates master, and preserves layoutOverrides", () => {
    const withOverride = applyPatches(CONSULTING_KR_SAMPLE_DECK, [
      {
        op: "set-layout-override",
        slideId: "slide-07-architecture",
        elementId: "lakehouse",
        override: { dx: 16, dy: -8 },
      },
    ]);

    const updated = applyPatches(withOverride, [
      {
        op: "set-theme",
        theme: "consulting-samsung",
      },
      {
        op: "set-master",
        master: { companyName: "SAMSUNG DX", confidentiality: "CONFIDENTIAL" },
      },
      {
        op: "update-chrome",
        slideId: "slide-07-architecture",
        chrome: { actionTitle: "수정된 아키텍처 타이틀" },
      },
      {
        op: "replace-slide",
        slideId: "slide-07-architecture",
        slide: {
          ...withOverride.slides[6],
          layoutOverrides: undefined,
        },
      },
    ]);

    expect(updated.theme).toBe("consulting-samsung");
    expect(updated.master?.companyName).toBe("SAMSUNG DX");
    expect(updated.master?.confidentiality).toBe("CONFIDENTIAL");
    expect(CONSULTING_KR_SAMPLE_DECK.theme).toBe("consulting-kr");
    expect(updated.slides[6].layoutOverrides?.lakehouse).toEqual({
      dx: 16,
      dy: -8,
    });
    expect(updated.slides[6].chrome?.actionTitle).not.toBe("");
  });

  it("supports add, reorder, and remove slide ops", () => {
    const added = applyPatches(CONSULTING_KR_SAMPLE_DECK, [
      {
        op: "add-slide",
        index: 0,
        slide: {
          ...CONSULTING_KR_SAMPLE_DECK.slides[0],
          id: "slide-cover-extra",
        },
      },
    ]);
    expect(added.slides).toHaveLength(8);
    expect(added.slides[0].id).toBe("slide-cover-extra");

    const removed = applyPatches(added, [
      { op: "remove-slide", slideId: "slide-cover-extra" },
    ]);
    expect(removed.slides).toHaveLength(7);

    const reversedIds = [...removed.slides].reverse().map((s) => s.id);
    const reordered = applyPatches(removed, [
      { op: "reorder-slides", order: reversedIds },
    ]);
    expect(reordered.slides[0].id).toBe(reversedIds[0]);
  });

  it("binds CSV/TSV to bar-chart, gantt, and auto-reconciles waterfall totals", () => {
    const barSlide = EXTENDED_13_SAMPLE_DECK.slides.find((s) => s.kind === "bar-chart");
    if (!barSlide || barSlide.kind !== "bar-chart") throw new Error("missing bar-chart");
    const boundBar = bindCsvToBarChart(
      "label,value,sublabel,focal\nAI 자동화,420,연간 절감,true\n클라우드,280,인프라,false\n보안,150,거버넌스,false",
      barSlide.data,
    );
    expect(boundBar.items).toHaveLength(3);
    expect(boundBar.items[0].value).toBe(420);
    expect(boundBar.items[0].focal).toBe(true);

    const wfSlide = EXTENDED_13_SAMPLE_DECK.slides.find((s) => s.kind === "roadmap-waterfall");
    if (!wfSlide || wfSlide.kind !== "roadmap-waterfall") throw new Error("missing waterfall");
    const boundWf = bindCsvToWaterfall(
      "label,sublabel,value,kind\nFY25,기준,1000,base\n신규매출,AI,+300,positive\n투자비용,CAPEX,-120,negative\nFY28,목표,9999,total",
      wfSlide.data,
    );
    expect(boundWf.bars[3].value).toBe(1180);

    const ganttSlide = EXTENDED_13_SAMPLE_DECK.slides.find((s) => s.kind === "gantt");
    if (!ganttSlide || ganttSlide.kind !== "gantt") throw new Error("missing gantt");
    const boundGantt = bindCsvToGantt(
      "group,name,start,duration,tone,milestone\n인프라,코어 전환,0,2,navy,false\n데이터,AI 오픈,2,2,positive,true",
      ganttSlide.data,
    );
    expect(boundGantt.tasks).toHaveLength(2);
    expect(boundGantt.tasks[1].milestone).toBe(true);
  });

  it("plans deterministic smart patches from Korean natural language commands", () => {
    const plan = planSmartPatch(
      EXTENDED_13_SAMPLE_DECK,
      EXTENDED_13_SAMPLE_DECK.slides[0].id,
      "테마를 삼성 블루로 바꾸고 대외비 설정, 회사명: 현대오토에버, 플라이휠 추가",
    );
    const updated = applyPatches(EXTENDED_13_SAMPLE_DECK, plan.ops);
    expect(updated.theme).toBe("consulting-samsung");
    expect(updated.master?.confidentiality).toBe("대외비");
    expect(updated.master?.companyName).toBe("현대오토에버");
    expect(updated.slides).toHaveLength(14);
    expect(updated.slides[13].kind).toBe("loop");
  });
});
