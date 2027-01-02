import type PptxGenJSModule from "pptxgenjs";
import type {
  AgendaSlideData,
  BrandTokens,
  CoverSlideData,
  ExecSummaryData,
  FishboneIshikawaData,
  KanoModelData,
  KraljicMatrixData,
  LeanCanvasData,
  OkrCascadeData,
  SectionDividerData,
  StakeholderMatrixData,
  ThreeHorizonsData,
  VrioMatrixData,
} from "@diagram-design/ir";
import { snap4 } from "@diagram-design/layout";
import type { PptxHelpers } from "./pptx-extra.js";

type PptxInstance = InstanceType<typeof PptxGenJSModule>;
type PptxSlide = ReturnType<PptxInstance["addSlide"]>;

export function renderCoverSlidePptx(
  slide: PptxSlide,
  data: CoverSlideData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addBox(slide, 0, 0, 1200, 440, { fill: t.navy, radius: true });
  h.addBox(slide, 0, 0, 14, 440, { fill: t.accent });
  h.addBox(slide, 56, 44, 280, 28, { fill: t.accent, radius: true });
  h.addText(slide, data.eyebrow, 64, 46, 264, 24, { size: 9.5, color: "#ffffff", bold: true, mono: true });
  h.addText(slide, data.mainTitle, 56, 92, 760, 108, { size: 24, color: "#ffffff", bold: true, valign: "top" });
  h.addText(slide, data.subtitle, 56, 208, 740, 64, { size: 12, color: "#cbd5e1", valign: "top" });
  h.addText(slide, `PRESENTED BY  ${data.presenter}   |   DATE  ${data.date}`, 56, 360, 740, 32, {
    size: 10.5,
    color: "#ffffff",
    bold: true,
  });

  (data.highlights ?? []).slice(0, 3).forEach((hl, idx) => {
    const hy = snap4(84 + idx * 108);
    h.addBox(slide, 888, hy, 280, 92, { fill: "#1e3a5f", line: t.accent, linePt: 1, radius: true });
    h.addText(slide, `0${idx + 1}\n${hl}`, 904, hy + 10, 248, 72, {
      size: 10,
      color: "#ffffff",
      bold: true,
      valign: "top",
    });
  });
}

export function renderAgendaSlidePptx(
  slide: PptxSlide,
  data: AgendaSlideData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addBox(slide, 16, 16, 280, 408, { fill: t.navy, radius: true });
  h.addText(slide, `EXECUTIVE AGENDA\n\n${data.title}`, 36, 48, 240, 180, {
    size: 15,
    color: "#ffffff",
    bold: true,
    valign: "top",
  });

  const count = data.sections.length;
  const gap = 12;
  const rowH = snap4(Math.min(92, (408 - gap * (count - 1)) / count));
  const startY = snap4((440 - (rowH * count + gap * (count - 1))) / 2);

  data.sections.forEach((sec, idx) => {
    const ry = snap4(startY + idx * (rowH + gap));
    h.addBox(slide, 320, ry, 860, rowH, {
      fill: sec.focal ? t.accentTint : t.surface,
      line: sec.focal ? t.accent : t.border,
      linePt: sec.focal ? 1.5 : 0.9,
      radius: true,
    });
    h.addBox(slide, 336, ry + snap4((rowH - 36) / 2), 48, 36, {
      fill: sec.focal ? t.accent : t.navy,
      radius: true,
    });
    h.addText(slide, sec.num, 336, ry + snap4((rowH - 36) / 2), 48, 36, {
      size: 12,
      color: "#ffffff",
      bold: true,
      align: "center",
      mono: true,
    });
    h.addText(slide, `${sec.title}\n${sec.desc}`, 400, ry + 10, 640, rowH - 20, {
      size: 10.5,
      color: t.navy,
      bold: true,
      valign: "middle",
    });
    h.addText(slide, sec.pages, 1060, ry + snap4((rowH - 26) / 2), 104, 26, {
      size: 9.5,
      color: t.navy,
      bold: true,
      align: "center",
      mono: true,
    });
  });
}

export function renderSectionDividerPptx(
  slide: PptxSlide,
  data: SectionDividerData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addBox(slide, 0, 0, 668, 440, { fill: t.navy, radius: true });
  h.addBox(slide, 684, 0, 516, 440, { fill: t.surface, line: t.border, radius: true });
  h.addText(slide, data.sectionNumber, 48, 44, 240, 88, { size: 42, color: t.accent, bold: true, mono: true });
  h.addText(slide, data.title, 48, 160, 568, 92, { size: 22, color: "#ffffff", bold: true, valign: "top" });
  h.addText(slide, data.subtitle, 48, 268, 568, 84, { size: 11.5, color: "#cbd5e1", valign: "top" });

  h.addText(slide, "KEY QUESTIONS IN THIS SECTION", 708, 48, 460, 28, {
    size: 10,
    color: t.accent,
    bold: true,
    mono: true,
  });
  data.keyQuestions.forEach((q, idx) => {
    const qy = snap4(104 + idx * 100);
    h.addBox(slide, 708, qy, 464, 84, { fill: t.paper, line: t.border, radius: true });
    h.addText(slide, `Q${idx + 1}. ${q}`, 724, qy + 12, 432, 60, {
      size: 10.5,
      color: t.navy,
      bold: true,
      valign: "middle",
    });
  });
}

export function renderExecSummaryPptx(
  slide: PptxSlide,
  data: ExecSummaryData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addBox(slide, 16, 12, 304, 196, { fill: t.navy, radius: true });
  h.addText(
    slide,
    `${data.headlineMetric.label}\n${data.headlineMetric.value}\n${data.headlineMetric.delta}`,
    32,
    28,
    272,
    164,
    { size: 14, color: "#ffffff", bold: true, valign: "middle" },
  );

  const scqaRows = [
    { tag: "S · 상황", text: data.scqa.situation, bg: t.surface },
    { tag: "C · 과제", text: data.scqa.complication, bg: t.alertTint },
    { tag: "A · 해답", text: data.scqa.answer, bg: t.accentTint },
  ];
  scqaRows.forEach((r, idx) => {
    const ry = snap4(12 + idx * 68);
    h.addBox(slide, 336, ry, 848, 60, { fill: r.bg, line: t.border, radius: true });
    h.addText(slide, `[${r.tag}] ${r.text}`, 352, ry + 8, 816, 44, {
      size: 10,
      color: t.ink,
      bold: idx === 2,
      valign: "middle",
    });
  });

  const colW = snap4((1168 - 24) / 3);
  data.pillars.forEach((p, idx) => {
    const px = snap4(16 + idx * (colW + 12));
    h.addBox(slide, px, 224, colW, 204, {
      fill: p.focal ? t.accentTint : t.paper,
      line: p.focal ? t.accent : t.border,
      linePt: p.focal ? 1.5 : 1,
      radius: true,
    });
    h.addBox(slide, px, 224, colW, 34, { fill: p.focal ? t.accent : t.navy });
    h.addText(slide, `0${idx + 1}. ${p.title.replace(/^\d+\.\s*/, "")}`, px + 12, 228, colW - 24, 26, {
      size: 10.5,
      color: "#ffffff",
      bold: true,
    });
    h.addText(slide, `${p.impact}\n\n${p.detail}`, px + 12, 268, colW - 24, 148, {
      size: 9.5,
      color: t.ink,
      valign: "top",
    });
  });
}

export function renderKanoModelPptx(
  slide: PptxSlide,
  data: KanoModelData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addBox(slide, 20, 16, 540, 384, { fill: t.surface, line: t.border, radius: true });
  h.addText(slide, "Kano 고객만족 모델\n매력적(Delighter) · 일원적(Performance) · 당연적(Must-be)", 40, 160, 500, 96, {
    size: 12,
    color: t.navy,
    bold: true,
    align: "center",
    valign: "middle",
  });

  const groups = [
    { title: "매력적 속성 (Delighters)", items: data.delighters, color: t.accent, tint: t.accentTint },
    { title: "일원적 속성 (Performance)", items: data.performance, color: t.navy, tint: t.paper },
    { title: "당연적 속성 (Must-be)", items: data.basicNeeds, color: t.alert, tint: t.alertTint },
  ];
  groups.forEach((g, idx) => {
    const gy = snap4(16 + idx * 132);
    h.addBox(slide, 580, gy, 600, 120, { fill: g.tint, line: g.color, linePt: 1.2, radius: true });
    h.addText(slide, g.title, 596, gy + 8, 568, 24, { size: 11, color: g.color, bold: true });
    h.addText(slide, g.items.map((it) => `• ${it}`).join("\n"), 596, gy + 36, 568, 76, {
      size: 9.5,
      color: t.ink,
      valign: "top",
    });
  });

  if (data.priorityNote) {
    h.addBox(slide, 20, 408, 1160, 24, { fill: t.navy, radius: true });
    h.addText(slide, data.priorityNote, 32, 410, 1136, 20, {
      size: 9,
      color: "#ffffff",
      bold: true,
      align: "center",
    });
  }
}

export function renderKraljicMatrixPptx(
  slide: PptxSlide,
  data: KraljicMatrixData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const cellW = 548;
  const cellH = 184;
  const quads = [
    { col: 0, row: 0, quad: data.leverage, color: t.positive, tint: t.positiveTint },
    { col: 1, row: 0, quad: data.strategic, color: t.accent, tint: t.accentTint },
    { col: 0, row: 1, quad: data.nonCritical, color: t.muted, tint: t.surface },
    { col: 1, row: 1, quad: data.bottleneck, color: t.alert, tint: t.alertTint },
  ];
  for (const q of quads) {
    const x = snap4(68 + q.col * (cellW + 12));
    const y = snap4(24 + q.row * (cellH + 12));
    h.addBox(slide, x, y, cellW, cellH, { fill: q.tint, line: q.color, linePt: 1.4, radius: true });
    h.addBox(slide, x, y, cellW, 32, { fill: q.color });
    h.addText(slide, `${q.quad.title} — ${q.quad.strategy}`, x + 12, y + 4, cellW - 24, 24, {
      size: 10.5,
      color: "#ffffff",
      bold: true,
    });
    h.addText(slide, q.quad.items.map((it) => `• ${it}`).join("\n"), x + 14, y + 42, cellW - 28, cellH - 50, {
      size: 9.5,
      color: t.ink,
      valign: "top",
    });
  }
}

export function renderLeanCanvasPptx(
  slide: PptxSlide,
  data: LeanCanvasData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const padX = 16;
  const gap = 8;
  const colW = snap4((1168 - gap * 4) / 5);
  const upperH = 284;
  const halfUpperH = snap4((upperH - gap) / 2);
  const halfLowerW = snap4((1168 - gap) / 2);

  const draw = (block: LeanCanvasData["problem"], x: number, y: number, bw: number, bh: number) => {
    h.addBox(slide, x, y, bw, bh, {
      fill: block.focal ? t.accentTint : t.paper,
      line: block.focal ? t.accent : t.border,
      linePt: block.focal ? 1.4 : 0.9,
      radius: true,
    });
    h.addBox(slide, x, y, bw, 24, { fill: block.focal ? t.accent : t.navy });
    h.addText(slide, block.title, x + 8, y + 2, bw - 16, 20, { size: 9, color: "#ffffff", bold: true });
    h.addText(slide, block.items.map((it) => `• ${it}`).join("\n"), x + 8, y + 28, bw - 16, bh - 34, {
      size: 8.5,
      color: t.ink,
      valign: "top",
    });
  };

  draw(data.problem, padX, 12, colW, upperH);
  draw(data.solution, padX + colW + gap, 12, colW, halfUpperH);
  draw(data.keyMetrics, padX + colW + gap, 12 + halfUpperH + gap, colW, halfUpperH);
  draw(data.uvp, padX + (colW + gap) * 2, 12, colW, upperH);
  draw(data.unfairAdvantage, padX + (colW + gap) * 3, 12, colW, halfUpperH);
  draw(data.channels, padX + (colW + gap) * 3, 12 + halfUpperH + gap, colW, halfUpperH);
  draw(data.customerSegments, padX + (colW + gap) * 4, 12, colW, upperH);
  draw(data.costStructure, padX, 304, halfLowerW, 124);
  draw(data.revenueStreams, padX + halfLowerW + gap, 304, halfLowerW, 124);
}

export function renderThreeHorizonsPptx(
  slide: PptxSlide,
  data: ThreeHorizonsData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const colors = [t.navy, t.accent, t.positive];
  const colW = snap4((1152 - 28) / 3);
  data.horizons.forEach((hz, idx) => {
    const x = snap4(24 + idx * (colW + 14));
    const color = colors[idx] ?? t.navy;
    h.addBox(slide, x, 24, colW, 396, {
      fill: hz.focal ? t.accentTint : t.paper,
      line: color,
      linePt: hz.focal ? 1.8 : 1.1,
      radius: true,
    });
    h.addBox(slide, x, 24, colW, 40, { fill: color });
    h.addText(slide, `${hz.code} · ${hz.title}`, x + 14, 30, colW - 28, 28, {
      size: 12,
      color: "#ffffff",
      bold: true,
    });
    h.addText(slide, `${hz.timeframe}  |  ${hz.investmentShare}`, x + 14, 76, colW - 28, 24, {
      size: 9.5,
      color,
      bold: true,
      mono: true,
    });
    h.addText(slide, hz.focus, x + 14, 108, colW - 28, 48, {
      size: 10.5,
      color: t.navy,
      bold: true,
      valign: "top",
    });
    h.addText(slide, hz.initiatives.map((i) => `• ${i}`).join("\n\n"), x + 14, 168, colW - 28, 232, {
      size: 9.5,
      color: t.ink,
      valign: "top",
    });
  });
}

export function renderVrioMatrixPptx(
  slide: PptxSlide,
  data: VrioMatrixData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const advLabel: Record<VrioMatrixData["resources"][number]["advantage"], string> = {
    sustained: "지속적 경쟁우위",
    temporary: "일시적 경쟁우위",
    parity: "경쟁 동등성",
    disadvantage: "경쟁 열위",
  };
  const header = ["핵심 역량", "V", "R", "I", "O", "경쟁 우위 판정", "전략적 시사점"].map((text) => ({
    text,
    options: { fill: { color: h.hex(t.navy) }, color: "FFFFFF", bold: true, fontFace: h.font, align: "center" as const },
  }));
  const rows = data.resources.map((r, ri) => {
    const bg = h.hex(ri % 2 === 0 ? t.paper : t.surface);
    return [
      { text: r.name, options: { fill: { color: bg }, color: h.hex(t.navy), bold: true, fontFace: h.font } },
      { text: r.valuable ? "YES" : "NO", options: { fill: { color: bg }, color: h.hex(r.valuable ? t.positive : t.muted), bold: true, align: "center" as const, fontFace: h.mono } },
      { text: r.rare ? "YES" : "NO", options: { fill: { color: bg }, color: h.hex(r.rare ? t.positive : t.muted), bold: true, align: "center" as const, fontFace: h.mono } },
      { text: r.inimitable ? "YES" : "NO", options: { fill: { color: bg }, color: h.hex(r.inimitable ? t.positive : t.muted), bold: true, align: "center" as const, fontFace: h.mono } },
      { text: r.organized ? "YES" : "NO", options: { fill: { color: bg }, color: h.hex(r.organized ? t.positive : t.muted), bold: true, align: "center" as const, fontFace: h.mono } },
      { text: advLabel[r.advantage], options: { fill: { color: h.hex(r.advantage === "sustained" ? t.accentTint : bg) }, color: h.hex(t.navy), bold: true, align: "center" as const, fontFace: h.font } },
      { text: r.implication, options: { fill: { color: bg }, color: h.hex(t.ink), fontFace: h.font } },
    ];
  });

  slide.addTable([header, ...rows], {
    x: h.sx(20),
    y: h.sy(16),
    w: h.sw(1160),
    colW: [2.4, 0.7, 0.7, 0.7, 0.7, 1.8, 5.0],
    fontSize: 9,
    border: { type: "solid", color: h.hex(t.border), pt: 0.75 },
    valign: "middle",
    margin: 4,
  });
}

export function renderFishboneIshikawaPptx(
  slide: PptxSlide,
  data: FishboneIshikawaData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addArrowLine(slide, 28, 220, 948, 220, t.navy, false);
  h.addBox(slide, 956, 164, 224, 112, { fill: t.navy, line: t.accent, linePt: 1.8, radius: true });
  h.addText(slide, `ROOT PROBLEM\n\n${data.problemStatement}`, 968, 174, 200, 92, {
    size: 10.5,
    color: "#ffffff",
    bold: true,
    align: "center",
    valign: "middle",
  });

  const colPositions = [24, 336, 648];
  data.categories.slice(0, 6).forEach((cat, idx) => {
    const isTop = idx < 3;
    const x = colPositions[idx % 3];
    const y = isTop ? 16 : 256;
    h.addBox(slide, x, y, 276, 168, {
      fill: cat.focal ? t.alertTint : t.surface,
      line: cat.focal ? t.alert : t.border,
      linePt: cat.focal ? 1.6 : 1,
      radius: true,
    });
    h.addBox(slide, x, y, 276, 30, { fill: cat.focal ? t.alert : t.navy });
    h.addText(slide, cat.name, x + 12, y + 4, 252, 22, { size: 10, color: "#ffffff", bold: true });
    h.addText(slide, cat.causes.map((c) => `• ${c}`).join("\n"), x + 12, y + 36, 252, 124, {
      size: 9,
      color: t.ink,
      valign: "top",
    });
  });
}

export function renderStakeholderMatrixPptx(
  slide: PptxSlide,
  data: StakeholderMatrixData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const quads = [
    { q: data.keepSatisfied, x: 84, y: 20, headerColor: t.navy },
    { q: data.manageClosely, x: 644, y: 20, headerColor: t.accent },
    { q: data.monitor, x: 84, y: 224, headerColor: t.muted },
    { q: data.keepInformed, x: 644, y: 224, headerColor: t.positive },
  ];
  const stanceTag: Record<"supportive" | "neutral" | "resistant", string> = {
    supportive: "지지",
    neutral: "중립",
    resistant: "저항",
  };
  h.addText(slide, "영향력 · 권력\n(Power ↑)", 8, 160, 68, 96, {
    size: 8.5,
    color: t.navy,
    bold: true,
    align: "center",
    valign: "middle",
  });
  quads.forEach(({ q, x, y, headerColor }) => {
    const isFocal = Boolean(q.focal);
    h.addBox(slide, x, y, 540, 188, {
      fill: isFocal ? t.accentTint : t.paper,
      line: isFocal ? t.accent : t.border,
      linePt: isFocal ? 1.8 : 1,
      radius: true,
    });
    h.addBox(slide, x, y, 540, 32, { fill: headerColor });
    h.addText(slide, q.title, x + 12, y + 4, 516, 24, { size: 10.5, color: "#ffffff", bold: true });
    h.addText(slide, q.strategy, x + 12, y + 36, 516, 22, { size: 8.5, color: t.muted });
    const body = q.stakeholders
      .map((s) => `• ${s.name} (${s.role})  [${stanceTag[s.stance]}]`)
      .join("\n");
    h.addText(slide, body, x + 12, y + 64, 516, 114, { size: 9, color: t.ink, valign: "top" });
  });
  h.addText(slide, "관심도 · 참여도 (Interest →)", 84, 416, 1100, 20, {
    size: 8.5,
    color: t.navy,
    bold: true,
    align: "center",
  });
}

export function renderOkrCascadePptx(
  slide: PptxSlide,
  data: OkrCascadeData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  // Top Company Objective banner
  h.addBox(slide, 20, 12, 1160, 84, { fill: t.navy, radius: true });
  h.addBox(slide, 20, 12, 1160, 5, { fill: t.accent });
  h.addText(slide, `OBJECTIVE  ·  ${data.companyObjective.period}  |  ${data.companyObjective.owner}`, 36, 22, 1128, 20, {
    size: 9,
    color: t.accentTint,
    bold: true,
    mono: true,
  });
  h.addText(slide, data.companyObjective.title, 36, 46, 1128, 40, {
    size: 13.5,
    color: "#ffffff",
    bold: true,
    valign: "middle",
  });

  // Key Result Columns
  const krs = data.keyResults;
  const gap = 16;
  const colW = snap4((1160 - gap * (krs.length - 1)) / krs.length);
  krs.forEach((kr, idx) => {
    const x = snap4(20 + idx * (colW + gap));
    const isFocal = Boolean(kr.focal);
    const hdrColor = isFocal ? t.accent : t.navy;
    h.addBox(slide, x, 132, colW, 296, {
      fill: isFocal ? t.accentTint : t.paper,
      line: isFocal ? t.accent : t.border,
      linePt: isFocal ? 1.8 : 1,
      radius: true,
    });
    h.addBox(slide, x, 132, colW, 34, { fill: hdrColor });
    h.addText(slide, `${kr.code}  ·  ${kr.owner}`, x + 12, 137, colW - 24, 24, {
      size: 9.5,
      color: "#ffffff",
      bold: true,
    });
    h.addText(slide, kr.metric, x + 12, 174, colW - 24, 48, {
      size: 10.5,
      color: t.navy,
      bold: true,
      valign: "top",
    });
    h.addText(slide, `목표: ${kr.target}   (${kr.progress}%)`, x + 12, 226, colW - 24, 24, {
      size: 9.5,
      color: hdrColor,
      bold: true,
      mono: true,
    });
    h.addText(slide, kr.initiatives.map((it) => `• ${it}`).join("\n\n"), x + 12, 260, colW - 24, 158, {
      size: 9,
      color: t.ink,
      valign: "top",
    });
  });
}
