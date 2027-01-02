import type PptxGenJSModule from "pptxgenjs";
import type {
  AnsoffMatrixData,
  BalancedScorecardData,
  BcgGrowthShareData,
  BrandTokens,
  BusinessModelCanvasData,
  CustomerJourneyData,
  ErrcGridData,
  GeMcKinsey9BoxData,
  McKinsey7SData,
  PestelAnalysisData,
  PorterFiveForcesData,
  RaciMatrixData,
  SwotMatrixData,
} from "@diagram-design/ir";
import { snap4 } from "@diagram-design/layout";
import type { PptxHelpers } from "./pptx-extra.js";

type PptxInstance = InstanceType<typeof PptxGenJSModule>;
type PptxSlide = ReturnType<PptxInstance["addSlide"]>;

export function renderSwotMatrixPptx(
  slide: PptxSlide,
  data: SwotMatrixData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const hasTows = Boolean(data.towsStrategies && data.towsStrategies.length > 0);
  const towsH = hasTows ? 68 : 0;
  const gap = 12;
  const cellW = snap4((1160 - gap) / 2);
  const cellH = snap4((420 - towsH - (hasTows ? 16 : 0) - gap) / 2);

  const quads = [
    { key: "S", col: 0, row: 0, box: data.strengths, accent: t.positive, tint: t.positiveTint },
    { key: "W", col: 1, row: 0, box: data.weaknesses, accent: t.alert, tint: t.alertTint },
    { key: "O", col: 0, row: 1, box: data.opportunities, accent: t.accent, tint: t.accentTint },
    { key: "T", col: 1, row: 1, box: data.threats, accent: t.navy, tint: t.surface },
  ];

  for (const q of quads) {
    const x = snap4(20 + q.col * (cellW + gap));
    const y = snap4(12 + q.row * (cellH + gap));
    h.addBox(slide, x, y, cellW, cellH, { fill: t.paper, line: q.accent, linePt: 1.2, radius: true });
    h.addBox(slide, x, y, cellW, 30, { fill: q.tint });
    h.addText(slide, `${q.key} · ${q.box.title}`, x + 12, y + 2, cellW - 24, 26, {
      size: 11,
      color: t.navy,
      bold: true,
    });
    const body = q.box.items.map((it) => `• ${it}`).join("\n");
    h.addText(slide, body, x + 12, y + 34, cellW - 24, cellH - 40, {
      size: 9.5,
      color: t.ink,
      valign: "top",
    });
  }

  if (hasTows && data.towsStrategies) {
    const ty = 432 - towsH;
    const n = data.towsStrategies.length;
    const tw = snap4((1160 - gap * (n - 1)) / n);
    data.towsStrategies.forEach((st, idx) => {
      const tx = snap4(20 + idx * (tw + gap));
      h.addBox(slide, tx, ty, tw, towsH, { fill: t.surface, line: t.border, radius: true });
      h.addText(slide, `[${st.code}] ${st.text}`, tx + 10, ty + 8, tw - 20, towsH - 16, {
        size: 9,
        color: t.navy,
        bold: true,
        valign: "top",
      });
    });
  }
}

export function renderGeMcKinsey9BoxPptx(
  slide: PptxSlide,
  data: GeMcKinsey9BoxData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const gx = 128;
  const gy = 46;
  const gw = 684;
  const gh = 348;
  const cw = snap4(gw / 3);
  const ch = snap4(gh / 3);

  h.addText(slide, data.xAxisLabel, gx, 8, gw, 20, { size: 10, color: t.navy, bold: true, align: "center" });
  data.xLevels.forEach((l, ci) => {
    h.addText(slide, l, gx + ci * cw, 26, cw, 18, { size: 8.5, color: t.muted, align: "center" });
  });
  data.yLevels.forEach((l, ri) => {
    h.addText(slide, l, 16, gy + ri * ch + ch / 2 - 12, gx - 24, 24, { size: 8.5, color: t.muted, align: "right" });
  });

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const sum = r + c;
      const fill = sum <= 1 ? t.accentTint : sum === 2 ? t.surface : t.alertTint;
      h.addBox(slide, gx + c * cw, gy + r * ch, cw, ch, { fill, line: t.border });
    }
  }

  for (const u of data.units) {
    const nx = (3 - u.strength) / 3;
    const ny = (3 - u.attractiveness) / 3;
    const r = u.size === "lg" ? 30 : u.size === "md" ? 24 : 19;
    const bx = snap4(gx + Math.max(0.08, Math.min(0.92, nx)) * gw);
    const by = snap4(gy + Math.max(0.1, Math.min(0.9, ny)) * gh);
    const fill = u.zone === "invest" ? t.accent : u.zone === "select" ? t.navy : t.alert;
    slide.addShape("ellipse", {
      x: h.sx(bx - r),
      y: h.sy(by - r),
      w: h.sw(r * 2),
      h: h.sh(r * 2),
      fill: { color: h.hex(fill) },
      line: { color: "FFFFFF", pt: 1.5 },
    });
    h.addText(slide, `${u.name}\n${u.revenueLabel}`, bx - r - 8, by - 16, r * 2 + 16, 32, {
      size: 8,
      color: "#ffffff",
      bold: true,
      align: "center",
    });
  }

  const px = gx + gw + 24;
  const pw = 1180 - px;
  h.addBox(slide, px, gy, pw, gh, { fill: t.surface, line: t.border, radius: true });
  h.addText(slide, "포트폴리오 자원배분 원칙", px + 14, gy + 12, pw - 28, 22, { size: 10.5, color: t.navy, bold: true });
  const zones = [
    { title: data.zoneLabels?.invest ?? "집중 투자 · 성장", color: t.accent, items: data.units.filter((u) => u.zone === "invest").map((u) => u.name).join(" · ") },
    { title: data.zoneLabels?.select ?? "선택적 육성 · 유지", color: t.navy, items: data.units.filter((u) => u.zone === "select").map((u) => u.name).join(" · ") },
    { title: data.zoneLabels?.harvest ?? "수확 · 구조조정", color: t.alert, items: data.units.filter((u) => u.zone === "harvest").map((u) => u.name).join(" · ") },
  ];
  zones.forEach((z, idx) => {
    const zy = gy + 44 + idx * 96;
    h.addBox(slide, px + 12, zy, pw - 24, 84, { fill: t.paper, line: z.color, radius: true });
    h.addText(slide, `${z.title}\n${z.items}`, px + 20, zy + 10, pw - 40, 64, {
      size: 9,
      color: t.navy,
      valign: "top",
    });
  });
}

export function renderPorterFiveForcesPptx(
  slide: PptxSlide,
  data: PorterFiveForcesData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const drawCard = (f: PorterFiveForcesData["rivalry"], x: number, y: number, w: number, ch: number, focal = false) => {
    h.addBox(slide, x, y, w, ch, {
      fill: focal ? t.accentTint : t.paper,
      line: focal ? t.accent : t.navy,
      linePt: focal ? 1.6 : 1,
      radius: true,
    });
    const lvl = f.level === "high" ? "높음" : f.level === "medium" ? "중간" : "낮음";
    h.addText(slide, `${f.title} (${lvl} ${f.score}/5)`, x + 12, y + 8, w - 24, 24, {
      size: 10,
      color: t.navy,
      bold: true,
    });
    h.addText(slide, f.drivers.map((d) => `• ${d}`).join("\n"), x + 12, y + 34, w - 24, ch - 40, {
      size: 8.5,
      color: t.ink,
      valign: "top",
    });
  };

  drawCard(data.newEntrants, 420, 12, 360, 104);
  drawCard(data.rivalry, 430, 140, 340, 120, true);
  drawCard(data.substitutes, 420, 284, 360, 104);
  drawCard(data.supplierPower, 24, 140, 344, 120);
  drawCard(data.buyerPower, 832, 140, 344, 120);

  if (data.verdict) {
    h.addBox(slide, 24, 404, 1152, 28, { fill: t.navy, radius: true });
    h.addText(slide, data.verdict, 32, 406, 1136, 24, { size: 9.5, color: "#ffffff", bold: true, align: "center" });
  }
}

export function renderAnsoffMatrixPptx(
  slide: PptxSlide,
  data: AnsoffMatrixData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const leftW = 148;
  const gap = 12;
  const cw = snap4((1160 - leftW - gap) / 2);
  const ch = snap4((384 - gap) / 2);

  data.xHeader.forEach((lbl, ci) => {
    h.addBox(slide, 20 + leftW + ci * (cw + gap), 8, cw, 30, { fill: t.navy, radius: true });
    h.addText(slide, lbl, 20 + leftW + ci * (cw + gap), 10, cw, 26, { size: 10, color: "#ffffff", bold: true, align: "center" });
  });
  data.yHeader.forEach((lbl, ri) => {
    h.addBox(slide, 20, 46 + ri * (ch + gap), leftW - 10, ch, { fill: t.surface, line: t.border, radius: true });
    h.addText(slide, lbl, 24, 46 + ri * (ch + gap), leftW - 18, ch, { size: 10, color: t.navy, bold: true, align: "center" });
  });

  const cells = [
    { col: 0, row: 0, cell: data.penetration },
    { col: 1, row: 0, cell: data.productDev },
    { col: 0, row: 1, cell: data.marketDev },
    { col: 1, row: 1, cell: data.diversification },
  ];
  for (const { col, row, cell } of cells) {
    const x = 20 + leftW + col * (cw + gap);
    const y = 46 + row * (ch + gap);
    h.addBox(slide, x, y, cw, ch, { fill: cell.focal ? t.accentTint : t.paper, line: cell.focal ? t.accent : t.border, radius: true });
    h.addText(slide, `${cell.title}  (${cell.targetShare})`, x + 12, y + 8, cw - 24, 24, { size: 10.5, color: t.navy, bold: true });
    h.addText(slide, cell.badge, x + 12, y + 32, cw - 24, 18, { size: 8.5, color: t.accent, bold: true });
    h.addText(slide, cell.initiatives.map((i) => `• ${i}`).join("\n"), x + 12, y + 54, cw - 24, ch - 60, {
      size: 9,
      color: t.ink,
      valign: "top",
    });
  }
}

export function renderBcgGrowthSharePptx(
  slide: PptxSlide,
  data: BcgGrowthShareData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const gx = 92;
  const gy = 34;
  const gw = 1076;
  const gh = data.cashFlowNote ? 352 : 382;
  const hw = snap4(gw / 2);
  const hh = snap4(gh / 2);

  h.addText(slide, data.xAxisLabel, gx, 8, gw, 20, { size: 10, color: t.navy, bold: true, align: "center" });
  const quads = [
    { x: gx, y: gy, fill: t.accentTint, label: data.quadrantLabels.star, c: t.accent },
    { x: gx + hw, y: gy, fill: t.surface, label: data.quadrantLabels.question, c: "#b45309" },
    { x: gx, y: gy + hh, fill: t.positiveTint, label: data.quadrantLabels.cashCow, c: t.positive },
    { x: gx + hw, y: gy + hh, fill: t.alertTint, label: data.quadrantLabels.dog, c: t.alert },
  ];
  for (const q of quads) {
    h.addBox(slide, q.x, q.y, hw, hh, { fill: q.fill, line: t.border });
    h.addText(slide, q.label, q.x + 12, q.y + 8, hw - 24, 20, { size: 9, color: q.c, bold: true });
  }
  for (const u of data.units) {
    const bx = snap4(gx + u.share * gw);
    const by = snap4(gy + (1 - u.growth) * gh);
    const r = u.size === "lg" ? 30 : u.size === "md" ? 24 : 19;
    const fill = u.quadrant === "star" ? t.accent : u.quadrant === "cashCow" ? t.positive : u.quadrant === "question" ? "#b45309" : t.alert;
    slide.addShape("ellipse", {
      x: h.sx(bx - r),
      y: h.sy(by - r),
      w: h.sw(r * 2),
      h: h.sh(r * 2),
      fill: { color: h.hex(fill) },
      line: { color: "FFFFFF", pt: 1.5 },
    });
    h.addText(slide, `${u.name}\n${u.revenueLabel}`, bx - r - 8, by - 16, r * 2 + 16, 32, {
      size: 8.5,
      color: "#ffffff",
      bold: true,
      align: "center",
    });
  }
  if (data.cashFlowNote) {
    h.addBox(slide, gx, 404, gw, 28, { fill: t.navy, radius: true });
    h.addText(slide, data.cashFlowNote, gx + 12, 406, gw - 24, 24, { size: 9.5, color: "#ffffff", bold: true, align: "center" });
  }
}

export function renderMcKinsey7SPptx(
  slide: PptxSlide,
  data: McKinsey7SData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const cx = 600;
  const cy = 196;
  const nw = 248;
  const nh = 82;
  const coords = [
    { x: cx - nw / 2, y: 12 },
    { x: 56, y: 92 },
    { x: 1200 - 56 - nw, y: 92 },
    { x: 56, y: 232 },
    { x: 1200 - 56 - nw, y: 232 },
    { x: cx - nw / 2, y: 312 },
  ];

  data.elements.forEach((el, idx) => {
    const pos = coords[idx];
    const stroke = el.group === "hard" ? t.navy : t.accent;
    h.addBox(slide, pos.x, pos.y, nw, nh, { fill: t.paper, line: stroke, linePt: 1.2, radius: true });
    h.addText(slide, `${el.label} (${el.enLabel})`, pos.x + 12, pos.y + 8, nw - 24, 22, { size: 10.5, color: t.navy, bold: true });
    h.addText(slide, el.summary, pos.x + 12, pos.y + 34, nw - 24, 42, { size: 8.5, color: t.ink, valign: "top" });
  });

  h.addBox(slide, cx - 122, cy - 46, 244, 92, { fill: t.navy, line: t.accent, linePt: 1.8, radius: true });
  h.addText(slide, `${data.sharedValues.label}\n${data.sharedValues.summary}`, cx - 110, cy - 36, 220, 72, {
    size: 10,
    color: "#ffffff",
    bold: true,
    align: "center",
  });
}

export function renderPestelAnalysisPptx(
  slide: PptxSlide,
  data: PestelAnalysisData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const gap = 10;
  const colW = snap4((1168 - gap * 5) / 6);
  data.factors.forEach((f, idx) => {
    const x = 16 + idx * (colW + gap);
    h.addBox(slide, x, 14, colW, 412, { fill: t.paper, line: t.border, radius: true });
    h.addBox(slide, x, 14, colW, 56, { fill: t.navy });
    h.addText(slide, `${f.code}\n${f.title}`, x + 6, 18, colW - 12, 48, { size: 10.5, color: "#ffffff", bold: true, align: "center" });
    h.addText(slide, f.points.map((p) => `• ${p}`).join("\n\n"), x + 10, 82, colW - 20, 236, {
      size: 8.5,
      color: t.ink,
      valign: "top",
    });
    h.addBox(slide, x + 8, 336, colW - 16, 80, { fill: t.surface, line: t.border, radius: true });
    h.addText(slide, `대응: ${f.action}`, x + 12, 344, colW - 24, 66, {
      size: 8.5,
      color: t.navy,
      bold: true,
      valign: "top",
    });
  });
}

export function renderBusinessModelCanvasPptx(
  slide: PptxSlide,
  data: BusinessModelCanvasData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const padX = 16;
  const gap = 8;
  const upperH = 284;
  const lowerH = 124;
  const colW = snap4((1168 - gap * 4) / 5);
  const halfH = snap4((upperH - gap) / 2);
  const halfW = snap4((1168 - gap) / 2);

  const draw = (b: BusinessModelCanvasData["keyPartners"], x: number, y: number, bw: number, bh: number) => {
    h.addBox(slide, x, y, bw, bh, { fill: b.focal ? t.accentTint : t.paper, line: b.focal ? t.accent : t.border, radius: true });
    h.addBox(slide, x, y, bw, 24, { fill: b.focal ? t.accent : t.navy });
    h.addText(slide, b.title, x + 8, y + 2, bw - 16, 20, { size: 9.5, color: "#ffffff", bold: true });
    h.addText(slide, b.items.map((i) => `• ${i}`).join("\n"), x + 8, y + 28, bw - 16, bh - 34, {
      size: 8.5,
      color: t.ink,
      valign: "top",
    });
  };

  draw(data.keyPartners, padX, 12, colW, upperH);
  draw(data.keyActivities, padX + colW + gap, 12, colW, halfH);
  draw(data.keyResources, padX + colW + gap, 12 + halfH + gap, colW, halfH);
  draw(data.valuePropositions, padX + (colW + gap) * 2, 12, colW, upperH);
  draw(data.customerRelationships, padX + (colW + gap) * 3, 12, colW, halfH);
  draw(data.channels, padX + (colW + gap) * 3, 12 + halfH + gap, colW, halfH);
  draw(data.customerSegments, padX + (colW + gap) * 4, 12, colW, upperH);
  draw(data.costStructure, padX, 12 + upperH + gap, halfW, lowerH);
  draw(data.revenueStreams, padX + halfW + gap, 12 + upperH + gap, halfW, lowerH);
}

export function renderBalancedScorecardPptx(
  slide: PptxSlide,
  data: BalancedScorecardData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const rowH = 92;
  const gapY = 14;
  const labelW = 196;
  data.perspectives.forEach((p, ri) => {
    const ry = 12 + ri * (rowH + gapY);
    const tone = p.tone === "navy" ? t.navy : p.tone === "accent" ? t.accent : p.tone === "positive" ? t.positive : t.muted;
    h.addBox(slide, 20, ry, labelW, rowH, { fill: tone, radius: true });
    h.addText(slide, `${p.enName}\n${p.name}`, 30, ry + 16, labelW - 20, 60, { size: 11, color: "#ffffff", bold: true });

    const areaX = 230;
    const areaW = 950;
    const objGap = 12;
    const objW = snap4((areaW - objGap * (p.objectives.length - 1)) / p.objectives.length);
    p.objectives.forEach((o, oi) => {
      const ox = areaX + oi * (objW + objGap);
      h.addBox(slide, ox, ry, objW, rowH, { fill: o.focal ? t.accentTint : t.surface, line: o.focal ? tone : t.border, radius: true });
      h.addText(slide, o.title, ox + 12, ry + 12, objW - 24, 24, { size: 10.5, color: t.navy, bold: true });
      h.addText(slide, o.kpi, ox + 12, ry + 44, objW - 24, 28, { size: 9.5, color: tone, bold: true, mono: true });
    });
  });
}

export function renderErrcGridPptx(
  slide: PptxSlide,
  data: ErrcGridData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const noteH = data.valueInnovationNote ? 38 : 0;
  const gap = 12;
  const cw = snap4((1160 - gap) / 2);
  const ch = snap4((416 - noteH - gap) / 2);
  const quads = [
    { col: 0, row: 0, color: t.alert, tint: t.alertTint, box: data.eliminate },
    { col: 1, row: 0, color: "#b45309", tint: t.surface, box: data.reduce },
    { col: 0, row: 1, color: t.positive, tint: t.positiveTint, box: data.raise },
    { col: 1, row: 1, color: t.accent, tint: t.accentTint, box: data.create },
  ];
  for (const q of quads) {
    const x = 20 + q.col * (cw + gap);
    const y = 12 + q.row * (ch + gap);
    h.addBox(slide, x, y, cw, ch, { fill: t.paper, line: q.color, linePt: 1.3, radius: true });
    h.addBox(slide, x, y, cw, 38, { fill: q.tint });
    h.addText(slide, `${q.box.title} — ${q.box.subtitle}`, x + 12, y + 6, cw - 24, 26, { size: 10, color: t.navy, bold: true });
    h.addText(slide, q.box.items.map((it) => `• ${it}`).join("\n"), x + 12, y + 44, cw - 24, ch - 52, {
      size: 9.5,
      color: t.ink,
      valign: "top",
    });
  }
  if (data.valueInnovationNote) {
    h.addBox(slide, 20, 402, 1160, 28, { fill: t.navy, radius: true });
    h.addText(slide, data.valueInnovationNote, 28, 404, 1144, 24, { size: 9.5, color: "#ffffff", bold: true, align: "center" });
  }
}

export function renderRaciMatrixPptx(
  slide: PptxSlide,
  data: RaciMatrixData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const headerRow = [
    { text: "단계", options: { fill: { color: h.hex(t.navy) }, color: "FFFFFF", bold: true, fontFace: h.font } },
    { text: "핵심 산출물 · 의사결정", options: { fill: { color: h.hex(t.navy) }, color: "FFFFFF", bold: true, fontFace: h.font } },
    ...data.roles.map((r) => ({
      text: r,
      options: { fill: { color: h.hex(t.navy) }, color: "FFFFFF", bold: true, align: "center" as const, fontFace: h.font },
    })),
  ];

  const bodyRows = data.tasks.map((task, idx) => [
    { text: task.phase, options: { fill: { color: h.hex(idx % 2 === 1 ? t.surface : t.paper) }, color: h.hex(t.accent), bold: true, fontFace: h.font } },
    { text: task.deliverable, options: { fill: { color: h.hex(idx % 2 === 1 ? t.surface : t.paper) }, color: h.hex(t.navy), bold: true, fontFace: h.font } },
    ...data.roles.map((_, ri) => {
      const code = task.assignments[ri] ?? "-";
      const fg = code === "A" ? t.alert : code === "R" ? t.accent : code === "C" ? t.positive : t.muted;
      return {
        text: code,
        options: {
          fill: { color: h.hex(idx % 2 === 1 ? t.surface : t.paper) },
          color: h.hex(fg),
          bold: true,
          align: "center" as const,
          fontFace: h.font,
        },
      };
    }),
  ]);

  slide.addTable([headerRow, ...bodyRows], {
    x: h.sx(20),
    y: h.sy(16),
    w: h.sw(1160),
    border: { type: "solid", color: h.hex(t.border), pt: 0.6 },
    fontSize: 9.5,
    valign: "middle",
    rowH: 0.45,
  });

  if (data.governanceNote) {
    h.addText(slide, data.governanceNote, 20, 404, 1160, 24, { size: 9, color: t.muted });
  }
}

export function renderCustomerJourneyPptx(
  slide: PptxSlide,
  data: CustomerJourneyData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addBox(slide, 20, 10, 1160, 28, { fill: t.navy, radius: true });
  h.addText(slide, `PERSONA: ${data.persona}`, 32, 12, 1136, 24, { size: 10, color: "#ffffff", bold: true });

  const gap = 8;
  const colW = snap4((1160 - gap * (data.stages.length - 1)) / data.stages.length);
  data.stages.forEach((st, idx) => {
    const x = 20 + idx * (colW + gap);
    h.addBox(slide, x, 48, colW, 42, { fill: st.focal ? t.accent : t.navy, radius: true });
    h.addText(slide, st.name, x + 8, 52, colW - 16, 34, { size: 10, color: "#ffffff", bold: true, align: "center" });

    h.addBox(slide, x, 96, colW, 40, { fill: t.surface, line: t.border, radius: true });
    h.addText(slide, `${st.touchpoint} · 감정 ${st.emotion}/5`, x + 8, 100, colW - 16, 32, { size: 8.5, color: t.navy, bold: true, align: "center" });

    h.addBox(slide, x, 144, colW, 132, { fill: st.focal ? t.alertTint : t.paper, line: st.focal ? t.alert : t.border, radius: true });
    h.addText(slide, `[페인포인트]\n${st.painPoint}`, x + 10, 152, colW - 20, 116, { size: 8.5, color: t.ink, valign: "top" });

    h.addBox(slide, x, 284, colW, 140, { fill: st.focal ? t.accentTint : t.paper, line: st.focal ? t.accent : t.border, radius: true });
    h.addText(slide, `[개선 기회]\n${st.opportunity}`, x + 10, 292, colW - 20, 124, { size: 8.5, color: t.navy, bold: true, valign: "top" });
  });
}
