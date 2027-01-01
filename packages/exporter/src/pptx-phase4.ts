import type PptxGenJSModule from "pptxgenjs";
import type {
  BrandTokens,
  ComparisonTableData,
  PyramidHierarchyData,
  RiskHeatmapData,
  VennSynergyData,
} from "@diagram-design/ir";
import { snap4 } from "@diagram-design/layout";
import type { PptxHelpers } from "./pptx-extra.js";

type PptxInstance = InstanceType<typeof PptxGenJSModule>;
type PptxSlide = ReturnType<PptxInstance["addSlide"]>;

export function renderComparisonTablePptx(
  slide: PptxSlide,
  data: ComparisonTableData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const statusPrefix = (s: "full" | "partial" | "none" | "text") =>
    s === "full" ? "● " : s === "partial" ? "◐ " : s === "none" ? "✕ " : "";

  const headerRow = [
    {
      text: "핵심 평가 항목",
      options: { fill: { color: h.hex(t.navy) }, color: "FFFFFF", bold: true, fontFace: h.font },
    },
    ...data.columns.map((c) => ({
      text: `${c.name}${c.recommended ? " ★" : ""}${c.sublabel ? `\n${c.sublabel}` : ""}`,
      options: {
        fill: { color: h.hex(c.recommended ? t.accent : t.navy) },
        color: "FFFFFF",
        bold: true,
        align: "center" as const,
        fontFace: h.font,
      },
    })),
  ];

  const bodyRows = data.rows.map((row, ri) => [
    {
      text: row.feature,
      options: {
        fill: { color: h.hex(ri % 2 === 1 ? t.surface : t.paper) },
        color: h.hex(t.navy),
        bold: true,
        fontFace: h.font,
      },
    },
    ...data.columns.map((col, ci) => {
      const cell = row.cells[ci] ?? { status: "text" as const, text: "-" };
      const fg =
        cell.status === "full"
          ? t.positive
          : cell.status === "partial"
            ? "#b45309"
            : cell.status === "none"
              ? t.alert
              : t.navy;
      return {
        text: `${statusPrefix(cell.status)}${cell.text}`,
        options: {
          fill: { color: h.hex(col.recommended ? t.accentTint : ri % 2 === 1 ? t.surface : t.paper) },
          color: h.hex(fg),
          bold: Boolean(col.recommended || cell.status === "full"),
          align: "center" as const,
          fontFace: h.font,
        },
      };
    }),
  ]);

  const colW = [3.1, ...data.columns.map(() => 9.4 / data.columns.length)];
  slide.addTable([headerRow, ...bodyRows], {
    x: h.sx(20),
    y: h.sy(16),
    w: h.sw(1160),
    colW,
    fontSize: 9.2,
    border: { type: "solid", color: h.hex(t.border), pt: 0.75 },
    valign: "middle",
    margin: 5,
    rowH: [0.58, ...data.rows.map(() => 0.56)],
  });

  if (data.summaryNote) {
    h.addBox(slide, 20, 396, 1160, 34, { fill: t.positiveTint, line: t.positive, linePt: 1, radius: true });
    h.addText(slide, `핵심 결론 · ${data.summaryNote}`, 32, 398, 1136, 30, {
      size: 9.5,
      color: t.positive,
      bold: true,
      valign: "middle",
    });
  }
}

export function renderRiskHeatmapPptx(
  slide: PptxSlide,
  data: RiskHeatmapData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const gridX = 96;
  const gridY = 36;
  const cellW = 148;
  const cellH = 112;

  h.addText(slide, "리스크 매트릭스 (3×3 SEVERITY)", gridX, 8, cellW * 3, 20, {
    size: 9,
    color: t.navy,
    bold: true,
    align: "center",
    mono: true,
  });

  const cellStyle = (imp: number, lik: number) => {
    const score = imp * lik;
    if (score >= 6) return { fill: t.alertTint, stroke: t.alert };
    if (score >= 3) return { fill: "#fef3c7", stroke: "#b45309" };
    return { fill: t.positiveTint, stroke: t.positive };
  };

  for (let row = 0; row < 3; row++) {
    const likelihood = 3 - row;
    const cy = snap4(gridY + row * cellH);
    h.addText(slide, data.levels[likelihood - 1], 12, cy + 40, 76, 24, {
      size: 8.5,
      color: t.muted,
      bold: true,
      align: "right",
    });
    for (let col = 0; col < 3; col++) {
      const impact = col + 1;
      const cx = snap4(gridX + col * cellW);
      const st = cellStyle(impact, likelihood);
      h.addBox(slide, cx, cy, cellW - 4, cellH - 4, { fill: st.fill, line: st.stroke, linePt: 0.9, radius: true });
    }
  }

  for (let col = 0; col < 3; col++) {
    h.addText(slide, data.levels[col], gridX + col * cellW, gridY + cellH * 3 + 4, cellW, 20, {
      size: 8.5,
      color: t.muted,
      bold: true,
      align: "center",
    });
  }
  h.addText(slide, `${data.xAxisLabel} →`, gridX, gridY + cellH * 3 + 24, cellW * 3, 22, {
    size: 9.5,
    color: t.navy,
    bold: true,
    align: "center",
  });

  const cellCounts = new Map<string, number>();
  for (const r of data.risks) {
    const key = `${r.impact}-${r.likelihood}`;
    const idx = cellCounts.get(key) ?? 0;
    cellCounts.set(key, idx + 1);
    const cx = snap4(gridX + (r.impact - 1) * cellW + 12);
    const cy = snap4(gridY + (3 - r.likelihood) * cellH + 12 + idx * 32);
    const score = r.impact * r.likelihood;
    const bg = score >= 6 ? t.alert : score >= 3 ? "#b45309" : t.navy;
    h.addBox(slide, cx, cy, 120, 26, { fill: bg, radius: true });
    h.addText(slide, r.code, cx, cy, 120, 26, {
      size: 9,
      color: "#ffffff",
      bold: true,
      align: "center",
      valign: "middle",
      mono: true,
    });
  }

  const regX = 568;
  const regW = 1200 - regX - 20;
  h.addText(slide, "핵심 리스크 및 선제 완화 대책 (MITIGATION)", regX, 8, regW, 20, {
    size: 9,
    color: t.navy,
    bold: true,
    mono: true,
  });
  const itemGap = 8;
  const itemH = snap4(Math.min(64, (440 - 48 - itemGap * (data.risks.length - 1)) / data.risks.length));

  data.risks.forEach((r, i) => {
    const ry = snap4(36 + i * (itemH + itemGap));
    const score = r.impact * r.likelihood;
    const stroke = score >= 6 ? t.alert : score >= 3 ? "#b45309" : t.border;
    h.addBox(slide, regX, ry, regW, itemH, {
      fill: r.focal ? t.alertTint : t.surface,
      line: stroke,
      linePt: r.focal ? 1.4 : 0.8,
      radius: true,
    });
    h.addBox(slide, regX + 10, ry + 10, 44, 22, {
      fill: score >= 6 ? t.alert : score >= 3 ? "#b45309" : t.navy,
      radius: true,
    });
    h.addText(slide, r.code, regX + 10, ry + 10, 44, 22, {
      size: 8.5,
      color: "#ffffff",
      bold: true,
      align: "center",
      valign: "middle",
      mono: true,
    });
    h.addText(slide, r.title, regX + 62, ry + 8, regW - 74, 22, {
      size: 10,
      color: t.navy,
      bold: true,
    });
    h.addText(slide, `대응: ${r.mitigation}`, regX + 62, ry + 32, regW - 74, 24, {
      size: 8.5,
      color: t.ink,
    });
  });
}

export function renderPyramidHierarchyPptx(
  slide: PptxSlide,
  data: PyramidHierarchyData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const n = data.tiers.length;
  const pyrCenterX = 328;
  const topY = 20;
  const gap = 10;
  const tierH = snap4((440 - topY * 2 - gap * (n - 1)) / n);
  const minW = 180;
  const maxW = 560;

  data.tiers.forEach((tier, i) => {
    const y = snap4(topY + i * (tierH + gap));
    const bw = snap4(minW + ((maxW - minW) * (i + 1)) / n);
    const bx = snap4(pyrCenterX - bw / 2);
    const fill = tier.focal ? t.accent : t.navy;

    h.addBox(slide, bx, y, bw, tierH, { fill, radius: true });
    h.addText(slide, tier.levelTag, bx + 8, y + 12, bw - 16, 20, {
      size: 8.5,
      color: t.accentTint,
      bold: true,
      align: "center",
      mono: true,
    });
    h.addText(slide, tier.title, bx + 8, y + 34, bw - 16, 30, {
      size: 11,
      color: "#ffffff",
      bold: true,
      align: "center",
    });

    const cardX = 648;
    const cardW = 1200 - cardX - 20;
    h.addBox(slide, cardX, y, cardW, tierH, {
      fill: tier.focal ? t.accentTint : t.surface,
      line: tier.focal ? t.accent : t.border,
      linePt: tier.focal ? 1.4 : 0.8,
      radius: true,
    });
    h.addText(slide, tier.title, cardX + 14, y + 10, cardW - 176, 24, {
      size: 10.5,
      color: t.navy,
      bold: true,
    });
    h.addText(slide, tier.subtitle, cardX + 14, y + 38, cardW - 28, 30, {
      size: 9,
      color: t.ink,
    });
    h.addBox(slide, cardX + cardW - 156, y + 10, 144, 24, {
      fill: tier.focal ? t.accent : t.navy,
      radius: true,
    });
    h.addText(slide, tier.kpi, cardX + cardW - 156, y + 10, 144, 24, {
      size: 8.5,
      color: "#ffffff",
      bold: true,
      align: "center",
      valign: "middle",
      mono: true,
    });
  });
}

export function renderVennSynergyPptx(
  slide: PptxSlide,
  data: VennSynergyData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const cx = 340;
  const cy = 212;
  const isThree = data.circles.length === 3;
  const palette = [t.navy, t.accent, t.positive];
  const tints = [t.surface, t.accentTint, t.positiveTint];

  const centers = isThree
    ? [
        { x: cx, y: cy - 72 },
        { x: cx - 108, y: cy + 68 },
        { x: cx + 108, y: cy + 68 },
      ]
    : [
        { x: cx - 100, y: cy },
        { x: cx + 100, y: cy },
      ];

  data.circles.forEach((c, i) => {
    const pt = centers[i];
    const col = palette[i % palette.length];
    const tint = tints[i % tints.length];
    h.addBox(slide, pt.x - 104, pt.y - 68, 208, 136, {
      fill: tint,
      line: col,
      linePt: c.focal ? 1.8 : 1.2,
      radius: true,
    });
    h.addText(slide, c.title, pt.x - 96, pt.y - 54, 192, 26, {
      size: 10.5,
      color: col,
      bold: true,
      align: "center",
    });
    h.addText(slide, c.subtitle, pt.x - 96, pt.y - 26, 192, 20, {
      size: 8.5,
      color: t.muted,
      align: "center",
    });
  });

  // Central Convergence Hub
  h.addBox(slide, cx - 76, cy - 28, 152, 56, { fill: t.navy, radius: true });
  h.addText(slide, data.centerTitle, cx - 72, cy - 22, 144, 24, {
    size: 10,
    color: "#ffffff",
    bold: true,
    align: "center",
  });
  h.addText(slide, data.centerSubtitle, cx - 72, cy + 4, 144, 20, {
    size: 8,
    color: t.accentTint,
    align: "center",
    mono: true,
  });

  // Right detail cards
  const cardX = 684;
  const cardW = 1200 - cardX - 20;
  const cardGap = 12;
  const bannerH = data.outcomeBanner ? 44 : 0;
  const cardH = snap4((440 - 32 - bannerH - cardGap * (data.circles.length - 1) - (bannerH ? 12 : 0)) / data.circles.length);

  data.circles.forEach((c, i) => {
    const col = palette[i % palette.length];
    const tint = tints[i % tints.length];
    const y = snap4(16 + i * (cardH + cardGap));
    h.addBox(slide, cardX, y, cardW, cardH, {
      fill: c.focal ? tint : t.surface,
      line: col,
      linePt: c.focal ? 1.4 : 0.9,
      radius: true,
    });
    h.addText(slide, `${c.title} · ${c.subtitle}`, cardX + 16, y + 10, cardW - 32, 24, {
      size: 10.5,
      color: t.navy,
      bold: true,
    });
    h.addText(slide, c.bullets.map((b) => `• ${b}`).join("\n"), cardX + 16, y + 36, cardW - 32, cardH - 42, {
      size: 9,
      color: t.ink,
    });
  });

  if (data.outcomeBanner) {
    const by = snap4(440 - 56);
    h.addBox(slide, cardX, by, cardW, 40, { fill: t.navy, radius: true });
    h.addText(slide, `★ ${data.outcomeBanner}`, cardX + 14, by + 6, cardW - 28, 28, {
      size: 9.5,
      color: "#ffffff",
      bold: true,
      valign: "middle",
    });
  }
}
