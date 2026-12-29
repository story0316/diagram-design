import { describe, expect, it } from "vitest";
import {
  CONSULTING_KR_SAMPLE_DECK,
  ENTERPRISE_17_SAMPLE_DECK,
  resolveTheme,
} from "@diagram-design/ir";
import {
  computeHarveyTotals,
  measureTextWidth,
  orthogonalPath,
  renderDeckHtml,
  renderSlideSvg,
  wrapKoreanText,
} from "@diagram-design/layout";

describe("@diagram-design/layout", () => {
  const tokens = resolveTheme("consulting-kr");

  it("renders valid SVG with zero NaN coordinates for all 17 diagram kinds", () => {
    for (const slide of ENTERPRISE_17_SAMPLE_DECK.slides) {
      const res = renderSlideSvg(slide, tokens);
      expect(res.svg.startsWith("<svg ")).toBe(true);
      expect(res.svg).not.toContain("NaN");
      expect(res.svg).not.toContain("undefined");
      expect(res.viewBox).toEqual({ w: 1200, h: 440 });
    }
  });

  it("measures Korean Hangul wider than ASCII Latin and wraps keep-all", () => {
    const ko = measureTextWidth("가나다라", 12);
    const en = measureTextWidth("abcd", 12);
    expect(ko).toBeGreaterThan(en);

    const lines = wrapKoreanText("전사 통합 데이터 플랫폼 구축 전략 보고서", 120, 12);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join(" ")).toBe("전사 통합 데이터 플랫폼 구축 전략 보고서");
  });

  it("produces orthogonal right-angle paths without diagonals", () => {
    const route = orthogonalPath(100, 100, 260, 220, 8, "mid-x");
    expect(route.d).toContain("Q ");
    for (const seg of route.segments) {
      const isAxisAligned = seg.x1 === seg.x2 || seg.y1 === seg.y2;
      expect(isAxisAligned).toBe(true);
    }
  });

  it("applies layoutOverrides and re-routes architecture edges dynamically", () => {
    const arch = CONSULTING_KR_SAMPLE_DECK.slides[6];
    const base = renderSlideSvg(arch, tokens);
    const moved = renderSlideSvg(
      {
        ...arch,
        layoutOverrides: { lakehouse: { dx: 0, dy: 40 } },
      },
      tokens,
    );
    const baseBox = base.bboxes.find((b) => b.id === "lakehouse")!;
    const movedBox = moved.bboxes.find((b) => b.id === "lakehouse")!;
    expect(movedBox.y - baseBox.y).toBe(40);
    expect(moved.svg).not.toBe(base.svg);
  });

  it("computes exact Harvey Ball weighted averages (3.3 / 4.5 / 4.1)", () => {
    const harvey = CONSULTING_KR_SAMPLE_DECK.slides[5];
    if (harvey.kind !== "harvey-matrix") throw new Error("expected harvey-matrix");
    const totals = computeHarveyTotals(harvey.data);
    expect(totals.map((t) => t.weightedScore)).toEqual([3.3, 4.5, 4.1]);
  });

  it("compiles a full 17-slide HTML deck including SlideMaster confidentiality badge", () => {
    const html = renderDeckHtml(ENTERPRISE_17_SAMPLE_DECK);
    expect(html).toContain("<!DOCTYPE html>");
    expect((html.match(/<article class="slide">/g) ?? []).length).toBe(17);
    expect(html).toContain("대외비");
    expect(html).toContain("ACME KOREA DX");
  });
});
