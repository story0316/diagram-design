import { describe, expect, it } from "vitest";
import {
  applyPatches,
  bindCsvToBarChart,
  bindCsvToGantt,
  bindCsvToWaterfall,
  CONSULTING_KR_SAMPLE_DECK,
  DeckIRSchema,
  DIAGRAM_KINDS,
  DOMAIN_ICONS,
  ENTERPRISE_17_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
  generateDeckFromBrief,
  MASTER_21_SAMPLE_DECK,
  MASTER_43_SAMPLE_DECK,
  MASTER_45_SAMPLE_DECK,
  parseOoxmlThemeXml,
  planSmartPatch,
  renderDomainIconSvg,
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

  it("validates the 13-, 17-, 21-, 43-, and 45-slide master decks covering all 45 kinds", () => {
    const parsed13 = DeckIRSchema.parse(EXTENDED_13_SAMPLE_DECK);
    expect(parsed13.slides).toHaveLength(13);
    expect(parsed13.master?.companyName).toBe("ACME KOREA DX");
    expect(parsed13.master?.confidentiality).toBe("대외비");

    const parsed17 = DeckIRSchema.parse(ENTERPRISE_17_SAMPLE_DECK);
    expect(parsed17.slides).toHaveLength(17);

    const parsed21 = DeckIRSchema.parse(MASTER_21_SAMPLE_DECK);
    expect(DIAGRAM_KINDS).toHaveLength(45);
    expect(parsed21.slides).toHaveLength(21);
    expect(new Set(parsed21.slides.map((s) => s.kind)).size).toBe(21);

    const parsed43 = DeckIRSchema.parse(MASTER_43_SAMPLE_DECK);
    expect(parsed43.slides).toHaveLength(43);

    const parsed45 = DeckIRSchema.parse(MASTER_45_SAMPLE_DECK);
    expect(parsed45.slides).toHaveLength(45);
    expect(new Set(parsed45.slides.map((s) => s.kind)).size).toBe(45);
  });

  it("generates a multi-slide executive deck from a Korean planning brief with reconciled Waterfall math", () => {
    const res = generateDeckFromBrief(
      "AI 제조 DX 전략\n- 영업이익 1000억 -> 1450억 성장\n- 경쟁 비교 및 보안 리스크 대응\n- 24개월 타임라인",
      { maxSlides: 5 },
    );
    expect(res.mode).toBe("deterministic");
    expect(res.deck.slides).toHaveLength(5);
    const wf = res.deck.slides.find((s) => s.kind === "roadmap-waterfall");
    expect(wf).toBeDefined();
    if (wf && wf.kind === "roadmap-waterfall") {
      expect(wf.data.bars[0].value).toBe(1000);
      expect(wf.data.bars[5].value).toBe(1450);
    }
  });

  it("exposes 32 PPT-safe enterprise domain icons and renders SVG paths", () => {
    expect(DOMAIN_ICONS).toHaveLength(32);
    const svg = renderDomainIconSvg("sec-shield", 10, 20, 18, "#0f2440");
    expect(svg).toContain('data-icon="sec-shield"');
    expect(svg).toContain("#0f2440");
  });

  it("parses corporate OOXML theme1.xml into BrandTokens and SlideMaster", () => {
    const xml = `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Hyundai DX">
      <a:themeElements>
        <a:clrScheme name="Hyundai">
          <a:dk1><a:srgbClr val="111827"/></a:dk1>
          <a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
          <a:dk2><a:srgbClr val="002C5F"/></a:dk2>
          <a:lt2><a:srgbClr val="F4F6F9"/></a:lt2>
          <a:accent1><a:srgbClr val="0057B8"/></a:accent1>
          <a:accent2><a:srgbClr val="C8322B"/></a:accent2>
          <a:accent3><a:srgbClr val="1E7A46"/></a:accent3>
        </a:clrScheme>
        <a:fontScheme name="KR">
          <a:majorFont><a:latin typeface="Calibri"/><a:ea typeface="Pretendard"/></a:majorFont>
          <a:minorFont><a:latin typeface="Calibri"/><a:ea typeface="Pretendard"/></a:minorFont>
        </a:fontScheme>
      </a:themeElements>
    </a:theme>`;
    const res = parseOoxmlThemeXml(xml);
    expect(res.themeName).toBe("Hyundai DX");
    expect(res.tokens.navy).toBe("#002c5f");
    expect(res.tokens.accent).toBe("#0057b8");
    expect(res.master.pptxFontFace).toBe("Pretendard");
    expect(res.palette.length).toBeGreaterThanOrEqual(6);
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

  it("applies patches immutably, updates master & brandLock, and preserves layoutOverrides", () => {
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
        op: "set-brand-lock",
        brandLock: { enabled: true, lockTheme: "consulting-samsung", orgName: "SAMSUNG DX" },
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
    expect(updated.brandLock?.enabled).toBe(true);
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

  it("plans deterministic smart patches including Brand Lock and Phase 3 kinds", () => {
    const plan = planSmartPatch(
      ENTERPRISE_17_SAMPLE_DECK,
      ENTERPRISE_17_SAMPLE_DECK.slides[0].id,
      "테마를 삼성 블루로 바꾸고 대외비 설정, 브랜드 락, 회사명: 현대오토에버, KPI 대시보드 추가",
    );
    const updated = applyPatches(ENTERPRISE_17_SAMPLE_DECK, plan.ops);
    expect(updated.theme).toBe("consulting-samsung");
    expect(updated.master?.confidentiality).toBe("대외비");
    expect(updated.master?.companyName).toBe("현대오토에버");
    expect(updated.brandLock?.enabled).toBe(true);
    expect(updated.slides).toHaveLength(18);
    expect(updated.slides[17].kind).toBe("kpi-dashboard");
  });
});
