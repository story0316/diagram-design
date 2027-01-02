import PptxGenJSModule from "pptxgenjs";
import {
  resolveTheme,
  type ArchitectureData,
  type AsIsToBeData,
  type BrandTokens,
  type DeckIR,
  type HarveyMatrixData,
  type IssueTreeData,
  type QuadrantData,
  type RoadmapWaterfallData,
  type SlideMaster,
  type SlideSpec,
  type ValueChainData,
} from "@diagram-design/ir";
import { computeHarveyTotals, snap4 } from "@diagram-design/layout";
import {
  renderBarChartPptx,
  renderFlowchartPptx,
  renderGanttPptx,
  renderLoopPptx,
  renderOrgChartPptx,
  renderSequencePptx,
  type PptxHelpers,
} from "./pptx-extra.js";
import {
  renderFunnelPptx,
  renderKpiDashboardPptx,
  renderSwimlanePptx,
  renderTimelinePptx,
} from "./pptx-phase3.js";
import {
  renderComparisonTablePptx,
  renderPyramidHierarchyPptx,
  renderRiskHeatmapPptx,
  renderVennSynergyPptx,
} from "./pptx-phase4.js";
import {
  renderAnsoffMatrixPptx,
  renderBalancedScorecardPptx,
  renderBcgGrowthSharePptx,
  renderBusinessModelCanvasPptx,
  renderCustomerJourneyPptx,
  renderErrcGridPptx,
  renderGeMcKinsey9BoxPptx,
  renderMcKinsey7SPptx,
  renderPestelAnalysisPptx,
  renderPorterFiveForcesPptx,
  renderRaciMatrixPptx,
  renderSwotMatrixPptx,
} from "./pptx-consulting-frames.js";
import {
  renderAgendaSlidePptx,
  renderCoverSlidePptx,
  renderExecSummaryPptx,
  renderFishboneIshikawaPptx,
  renderKanoModelPptx,
  renderKraljicMatrixPptx,
  renderLeanCanvasPptx,
  renderOkrCascadePptx,
  renderSectionDividerPptx,
  renderStakeholderMatrixPptx,
  renderThreeHorizonsPptx,
  renderVrioMatrixPptx,
} from "./pptx-wave3.js";

type PptxInstance = InstanceType<typeof PptxGenJSModule>;
type PptxSlide = ReturnType<PptxInstance["addSlide"]>;

const PptxCtor = ((PptxGenJSModule as unknown as { default?: typeof PptxGenJSModule }).default ??
  PptxGenJSModule) as typeof PptxGenJSModule;

const KR_FONT = "Malgun Gothic";
const MONO_FONT = "Consolas";

// Stage coordinate conversion: 1200x440 SVG mapped cleanly inside 13.333" x 7.5" slide
const STAGE_X = 0.42;
const STAGE_Y = 1.48;
const STAGE_W = 12.5;
const STAGE_H = 4.58;
const sx = (px: number) => STAGE_X + (px / 1200) * STAGE_W;
const sy = (px: number) => STAGE_Y + (px / 440) * STAGE_H;
const sw = (px: number) => (px / 1200) * STAGE_W;
const sh = (px: number) => (px / 440) * STAGE_H;
const hex = (h: string) => h.replace("#", "").toUpperCase();

function addBox(
  slide: PptxSlide,
  xPx: number,
  yPx: number,
  wPx: number,
  hPx: number,
  opts: {
    fill: string;
    line?: string;
    linePt?: number;
    dash?: "solid" | "dash";
    radius?: boolean;
  },
): void {
  slide.addShape(opts.radius ? "roundRect" : "rect", {
    x: sx(xPx),
    y: sy(yPx),
    w: sw(wPx),
    h: sh(hPx),
    fill: { color: hex(opts.fill) },
    line: opts.line
      ? {
          color: hex(opts.line),
          pt: opts.linePt ?? 0.9,
          dashType: opts.dash === "dash" ? "dash" : "solid",
        }
      : { color: hex(opts.fill), pt: 0, transparency: 100 },
    rectRadius: opts.radius ? 0.06 : undefined,
  });
}

function addText(
  slide: PptxSlide,
  text: string,
  xPx: number,
  yPx: number,
  wPx: number,
  hPx: number,
  opts: {
    size: number;
    color: string;
    bold?: boolean;
    align?: "left" | "center" | "right";
    valign?: "top" | "middle" | "bottom";
    mono?: boolean;
  },
): void {
  slide.addText(text, {
    x: sx(xPx),
    y: sy(yPx),
    w: sw(wPx),
    h: sh(hPx),
    fontFace: opts.mono ? MONO_FONT : KR_FONT,
    fontSize: opts.size,
    color: hex(opts.color),
    bold: Boolean(opts.bold),
    align: opts.align ?? "left",
    valign: opts.valign ?? "middle",
    margin: 2,
    wrap: true,
  });
}

function addArrowLine(
  slide: PptxSlide,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  dashed = false,
  withArrow = true,
): void {
  const x = Math.min(x1, x2);
  const y = Math.min(y1, y2);
  const w = Math.abs(x2 - x1);
  const h = Math.abs(y2 - y1);
  slide.addShape("line", {
    x: sx(x),
    y: sy(y),
    w: sw(w),
    h: sh(h),
    flipH: x2 < x1,
    flipV: y2 < y1,
    line: {
      color: hex(color),
      pt: 1.25,
      dashType: dashed ? "dash" : "solid",
      endArrowType: withArrow ? "triangle" : undefined,
    },
  });
}

function addChrome(
  slide: PptxSlide,
  spec: SlideSpec,
  t: BrandTokens,
  pageNum: number,
  master?: SlideMaster,
): void {
  const fontFace = master?.pptxFontFace ?? KR_FONT;
  slide.background = { color: hex(t.paper) };

  // Top navy accent bar
  slide.addShape("rect", {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.08,
    fill: { color: hex(t.navy) },
    line: { color: hex(t.navy), pt: 0 },
  });

  const chrome = spec.chrome;
  // Kicker
  slide.addText(chrome?.kicker ?? spec.kind.toUpperCase(), {
    x: 0.42,
    y: 0.24,
    w: 8.6,
    h: 0.26,
    fontFace,
    fontSize: 9.5,
    bold: true,
    color: hex(t.accent),
    margin: 0,
  });

  // Master confidentiality pill
  if (master?.confidentiality && master.confidentiality !== "NONE") {
    slide.addShape("roundRect", {
      x: 9.12,
      y: 0.22,
      w: 1.4,
      h: 0.28,
      fill: { color: hex(t.alertTint) },
      line: { color: hex(t.alert), pt: 0.8 },
      rectRadius: 0.05,
    });
    slide.addText(master.confidentiality, {
      x: 9.12,
      y: 0.22,
      w: 1.4,
      h: 0.28,
      fontFace,
      fontSize: 8,
      bold: true,
      color: hex(t.alert),
      align: "center",
      valign: "middle",
      margin: 0,
    });
  }

  // Badge pill
  if (chrome?.badge) {
    slide.addShape("roundRect", {
      x: 10.62,
      y: 0.22,
      w: 2.3,
      h: 0.28,
      fill: { color: hex(t.surface) },
      line: { color: hex(t.border), pt: 0.75 },
      rectRadius: 0.05,
    });
    slide.addText(chrome.badge, {
      x: 10.62,
      y: 0.22,
      w: 2.3,
      h: 0.28,
      fontFace: MONO_FONT,
      fontSize: 8,
      bold: true,
      color: hex(t.navy),
      align: "center",
      valign: "middle",
      margin: 0,
    });
  }

  // Action Title with rich highlighted phrase
  const title = chrome?.actionTitle ?? spec.id;
  const hl = chrome?.highlightPhrase;
  if (hl && title.includes(hl)) {
    const idx = title.indexOf(hl);
    slide.addText(
      [
        { text: title.slice(0, idx), options: { color: hex(t.navy), bold: true } },
        { text: hl, options: { color: hex(t.accent), bold: true } },
        { text: title.slice(idx + hl.length), options: { color: hex(t.navy), bold: true } },
      ],
      {
        x: 0.42,
        y: 0.52,
        w: 12.5,
        h: 0.72,
        fontFace,
        fontSize: 15.5,
        valign: "middle",
        margin: 0,
      },
    );
  } else {
    slide.addText(title, {
      x: 0.42,
      y: 0.52,
      w: 12.5,
      h: 0.72,
      fontFace,
      fontSize: 15.5,
      bold: true,
      color: hex(t.navy),
      valign: "middle",
      margin: 0,
    });
  }

  // Header divider line
  slide.addShape("line", {
    x: 0.42,
    y: 1.32,
    w: 12.5,
    h: 0,
    line: { color: hex(t.border), pt: 0.8 },
  });

  // Takeaway strip
  if (chrome?.takeaways && chrome.takeaways.length > 0) {
    slide.addShape("rect", {
      x: 0.42,
      y: 6.22,
      w: 12.5,
      h: 0.74,
      fill: { color: hex(t.surface) },
      line: { color: hex(t.border), pt: 0.75 },
    });
    slide.addShape("rect", {
      x: 0.42,
      y: 6.22,
      w: 0.06,
      h: 0.74,
      fill: { color: hex(t.navy) },
      line: { color: hex(t.navy), pt: 0 },
    });
    slide.addText("KEY TAKEAWAY", {
      x: 0.56,
      y: 6.22,
      w: 1.25,
      h: 0.74,
      fontFace: MONO_FONT,
      fontSize: 8.5,
      bold: true,
      color: hex(t.navy),
      valign: "middle",
      margin: 0,
    });
    const colW = 10.9 / chrome.takeaways.length;
    chrome.takeaways.forEach((tk, i) => {
      slide.addText(
        [
          { text: `${tk.lead} `, options: { bold: true, color: hex(t.navy) } },
          { text: tk.text, options: { bold: false, color: hex(t.ink) } },
        ],
        {
          x: 1.9 + i * colW,
          y: 6.26,
          w: colW - 0.16,
          h: 0.66,
          fontFace,
          fontSize: 8.8,
          valign: "middle",
          margin: 2,
        },
      );
    });
  }

  // Footer
  const footerLeft = [
    chrome?.source ? `Source: ${chrome.source}` : "",
    chrome?.note ? `Note: ${chrome.note}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const footerRight = [
    master?.companyName ?? "",
    master?.footerRightPrefix ?? "",
    chrome?.pageNumber ?? String(pageNum).padStart(2, "0"),
  ]
    .filter(Boolean)
    .join(" · ");
  slide.addShape("line", {
    x: 0.42,
    y: 7.06,
    w: 12.5,
    h: 0,
    line: { color: hex(t.border), pt: 0.6 },
  });
  slide.addText(footerLeft, {
    x: 0.42,
    y: 7.1,
    w: 9.4,
    h: 0.28,
    fontFace,
    fontSize: 7.5,
    color: hex(t.muted),
    margin: 0,
  });
  slide.addText(footerRight, {
    x: 9.9,
    y: 7.1,
    w: 3.02,
    h: 0.28,
    fontFace: MONO_FONT,
    fontSize: 8,
    bold: true,
    color: hex(t.navy),
    align: "right",
    margin: 0,
  });
}

function renderAsIsToBePptx(slide: PptxSlide, data: AsIsToBeData, t: BrandTokens): void {
  addBox(slide, 8, 8, 468, 392, { fill: t.surface, line: t.border, radius: true });
  addBox(slide, 8, 8, 468, 36, { fill: t.muted });
  addText(slide, data.leftTitle, 20, 10, 356, 32, { size: 10.5, color: "#ffffff", bold: true });
  addText(slide, data.leftBadge, 380, 10, 84, 32, { size: 8, color: t.canvas, bold: true, align: "right", mono: true });

  addBox(slide, 708, 8, 484, 392, { fill: t.surface, line: t.accent, linePt: 1.2, radius: true });
  addBox(slide, 708, 8, 484, 36, { fill: t.navy });
  addText(slide, data.rightTitle, 720, 10, 356, 32, { size: 10.5, color: "#ffffff", bold: true });
  addText(slide, data.rightBadge, 1080, 10, 100, 32, { size: 8, color: t.accentTint, bold: true, align: "right", mono: true });

  // Center spine
  addBox(slide, 496, 44, 192, 320, { fill: t.paper, line: t.border, dash: "dash", radius: true });
  addText(slide, "TRANSFORMATION", 500, 52, 184, 24, { size: 8.5, color: t.navy, bold: true, align: "center", mono: true });
  const drvH = snap4((264 - (data.centerDrivers.length - 1) * 16) / data.centerDrivers.length);
  data.centerDrivers.forEach((d, i) => {
    const dy = snap4(88 + i * (drvH + 16));
    const isPos = d.tone === "positive";
    addBox(slide, 512, dy, 160, drvH, { fill: isPos ? t.positiveTint : t.accentTint, line: isPos ? t.positive : t.accent, radius: true });
    addText(slide, d.num, 516, dy + 8, 152, 18, { size: 8, color: isPos ? t.positive : t.accent, bold: true, align: "center", mono: true });
    addText(slide, d.title, 516, dy + 28, 152, 20, { size: 9.5, color: t.ink, bold: true, align: "center" });
    addText(slide, d.sub, 516, dy + 48, 152, 18, { size: 8, color: isPos ? t.positive : t.muted, bold: isPos, align: "center" });
  });

  // Arrows
  const srcW = snap4((416 - (data.leftSources.length - 1) * 16) / data.leftSources.length);
  data.leftSources.forEach((_, i) => {
    const cx = snap4(32 + i * (srcW + 16) + srcW / 2);
    addArrowLine(slide, cx, 124, cx, 164, t.muted);
  });
  addArrowLine(slide, 240, 224, 240, 264, t.alert, true);
  addArrowLine(slide, 240, 316, 240, 344, t.alert);
  addArrowLine(slide, 476, 204, 496, 204, t.accent);
  addArrowLine(slide, 688, 204, 708, 204, t.accent);
  addArrowLine(slide, 950, 116, 950, 156, t.accent);

  // Left boxes
  data.leftSources.forEach((s, i) => {
    const x = snap4(32 + i * (srcW + 16));
    addBox(slide, x, 64, srcW, 60, { fill: t.paper, line: t.border, radius: true });
    addText(slide, s.name, x + 4, 72, srcW - 8, 22, { size: 10, color: t.ink, bold: true, align: "center" });
    addText(slide, s.sub, x + 4, 96, srcW - 8, 18, { size: 8, color: t.muted, align: "center", mono: true });
  });

  addBox(slide, 32, 164, 416, 60, { fill: t.alertTint, line: t.alert, linePt: 1.2, radius: true });
  addText(slide, `[${data.leftPainPoint.tag}] ${data.leftPainPoint.title}`, 40, 170, 400, 24, { size: 9.8, color: t.alert, bold: true, align: "center" });
  addText(slide, data.leftPainPoint.sub, 40, 196, 400, 22, { size: 8.2, color: t.muted, align: "center" });

  addBox(slide, 32, 264, 416, 52, { fill: t.paper, line: t.border, radius: true });
  addText(slide, data.leftProcess.title, 40, 268, 400, 24, { size: 10, color: t.ink, bold: true, align: "center" });
  addText(slide, data.leftProcess.sub, 40, 292, 400, 18, { size: 8, color: t.muted, align: "center" });

  addBox(slide, 32, 344, 416, 40, { fill: t.alertTint, line: t.alert, radius: true });
  addText(slide, data.leftImpact, 40, 346, 400, 36, { size: 9.5, color: t.alert, bold: true, align: "center" });

  // Right boxes
  addBox(slide, 732, 64, 436, 52, { fill: t.paper, line: t.navy, radius: true });
  addText(slide, data.rightTop.title, 740, 68, 420, 24, { size: 10, color: t.navy, bold: true, align: "center" });
  addText(slide, data.rightTop.sub, 740, 92, 420, 18, { size: 8, color: t.muted, align: "center", mono: true });

  addBox(slide, 732, 156, 436, 68, { fill: t.accentTint, line: t.accent, linePt: 1.4, radius: true });
  addText(slide, `[${data.rightCore.tag}] ${data.rightCore.title}`, 740, 166, 420, 26, { size: 10.5, color: t.navy, bold: true, align: "center" });
  addText(slide, data.rightCore.sub, 740, 194, 420, 22, { size: 8.5, color: t.accent, bold: true, align: "center" });

  const appW = snap4((436 - (data.rightApps.length - 1) * 16) / data.rightApps.length);
  data.rightApps.forEach((a, i) => {
    const ax = snap4(732 + i * (appW + 16));
    const isPos = a.tone === "positive";
    addArrowLine(slide, ax + appW / 2, 224, ax + appW / 2, 268, t.accent);
    addBox(slide, ax, 268, appW, 64, { fill: isPos ? t.positiveTint : t.paper, line: isPos ? t.positive : t.navy, radius: true });
    addText(slide, a.title, ax + 8, 276, appW - 16, 26, { size: 10, color: isPos ? t.positive : t.navy, bold: true, align: "center" });
    addText(slide, a.sub, ax + 8, 304, appW - 16, 20, { size: 8.5, color: t.muted, align: "center" });
  });

  addBox(slide, 732, 344, 436, 40, { fill: t.navy, radius: true });
  addText(slide, data.rightGovernance, 740, 346, 420, 36, { size: 9, color: "#ffffff", bold: true, align: "center" });
}

function renderQuadrantPptx(slide: PptxSlide, data: QuadrantData, t: BrandTokens): void {
  const byId = new Map(data.quadrants.map((q) => [q.id, q]));
  const coords: Record<string, { x: number; y: number; w: number; h: number }> = data.sidebar
    ? {
        q2: { x: 84, y: 44, w: 320, h: 164 },
        q1: { x: 436, y: 44, w: 340, h: 164 },
        q4: { x: 84, y: 236, w: 320, h: 148 },
        q3: { x: 436, y: 236, w: 340, h: 148 },
      }
    : {
        q2: { x: 120, y: 44, w: 460, h: 164 },
        q1: { x: 620, y: 44, w: 460, h: 164 },
        q4: { x: 120, y: 236, w: 460, h: 148 },
        q3: { x: 620, y: 236, w: 460, h: 148 },
      };

  for (const id of ["q2", "q1", "q4", "q3"] as const) {
    const q = byId.get(id);
    if (!q) continue;
    const c = coords[id];
    const isFocal = Boolean(q.focal);
    addBox(slide, c.x, c.y, c.w, c.h, {
      fill: isFocal ? t.accentTint : id === "q4" ? t.paper : t.surface,
      line: isFocal ? t.accent : t.border,
      linePt: isFocal ? 1.4 : 0.9,
      dash: id === "q4" && !isFocal ? "dash" : "solid",
      radius: true,
    });
    addText(slide, q.tag, c.x + 12, c.y + 8, c.w - 24, 18, { size: 7.5, color: isFocal ? t.accent : t.muted, bold: true, mono: true });
    addText(slide, q.title, c.x + 12, c.y + 26, c.w - 24, 24, { size: 10.5, color: t.navy, bold: true });
    addText(slide, q.items.map((it) => `• ${it}`).join("\n"), c.x + 12, c.y + 54, c.w - 24, c.h - (q.footerNote ? 86 : 62), {
      size: 8.8,
      color: isFocal ? t.navy : t.ink,
      valign: "top",
    });
    if (q.footerNote) {
      addBox(slide, c.x + 12, c.y + c.h - 30, c.w - 24, 22, { fill: t.paper, line: t.accent, linePt: 0.75, radius: true });
      addText(slide, q.footerNote, c.x + 14, c.y + c.h - 30, c.w - 28, 22, { size: 8, color: t.accent, bold: true, align: "center" });
    }
  }

  const ax = data.sidebar ? 420 : 600;
  addArrowLine(slide, ax, 396, ax, 36, t.navy, false, true);
  addArrowLine(slide, data.sidebar ? 68 : 104, 224, data.sidebar ? 788 : 1096, 224, t.navy, false, true);
  addText(slide, data.yAxis.top, ax - 110, 8, 220, 22, { size: 9, color: t.navy, bold: true, align: "center" });
  addText(slide, data.yAxis.bottom, ax - 110, 404, 220, 22, { size: 9, color: t.muted, bold: true, align: "center" });

  if (data.sidebar) {
    const sb = data.sidebar;
    addBox(slide, 864, 44, 328, 340, { fill: t.surface, line: t.border, radius: true });
    addBox(slide, 864, 44, 328, 36, { fill: t.navy });
    addText(slide, sb.title, 876, 46, 304, 32, { size: 10, color: "#ffffff", bold: true });
    sb.bars.forEach((b, i) => {
      const by = 92 + i * 48;
      const fill = b.tone === "accent" ? t.accent : b.tone === "navy" ? t.navy : t.muted;
      addText(slide, b.label, 876, by, 180, 18, { size: 8.5, color: t.ink, bold: b.tone === "accent" });
      addText(slide, b.shareText, 1056, by, 120, 18, { size: 8.5, color: fill, bold: true, align: "right", mono: true });
      addBox(slide, 876, by + 20, 300, 12, { fill: t.border, radius: true });
      addBox(slide, 876, by + 20, Math.max(12, snap4((300 * b.percent) / 100)), 12, { fill, radius: true });
    });
    sb.metrics.forEach((m, i) => {
      const mx = 876 + i * 154;
      const isPos = m.tone === "positive";
      addBox(slide, mx, 256, 146, 52, { fill: isPos ? t.positiveTint : t.paper, line: isPos ? t.positive : t.border, radius: true });
      addText(slide, m.label, mx + 8, 260, 130, 18, { size: 8, color: isPos ? t.positive : t.muted, bold: true });
      addText(slide, m.value, mx + 8, 278, 130, 26, { size: 13, color: isPos ? t.positive : t.navy, bold: true, mono: true });
    });
    if (sb.payback) {
      addBox(slide, 876, 320, 300, 48, { fill: t.accentTint, line: t.accent, radius: true });
      addText(slide, sb.payback.label, 886, 322, 160, 44, { size: 8.5, color: t.navy, bold: true });
      addText(slide, sb.payback.value, 1046, 322, 122, 44, { size: 10.5, color: t.accent, bold: true, align: "right", mono: true });
    }
  }
}

function renderRoadmapWaterfallPptx(slide: PptxSlide, data: RoadmapWaterfallData, t: BrandTokens): void {
  // Left Roadmap
  addBox(slide, 8, 8, 580, 424, { fill: t.surface, line: t.border, radius: true });
  addBox(slide, 8, 8, 580, 36, { fill: t.navy });
  addText(slide, data.roadmapTitle, 20, 10, 556, 32, { size: 10.5, color: "#ffffff", bold: true });
  const pW = snap4((548 - (data.phases.length - 1) * 12) / data.phases.length);
  data.phases.forEach((p, i) => {
    const px = snap4(24 + i * (pW + 12));
    const headFill = p.focal ? t.accent : i === data.phases.length - 1 ? t.muted : t.navy;
    slide.addShape(i === 0 ? "homePlate" : "chevron", {
      x: sx(px),
      y: sy(60),
      w: sw(pW),
      h: sh(40),
      fill: { color: hex(headFill) },
      line: { color: hex(headFill), pt: 0 },
    });
    addText(slide, `${p.tag}\n${p.title}`, px + 6, 62, pW - 12, 36, { size: 7.5, color: "#ffffff", bold: true, align: "center" });

    addBox(slide, px, 112, pW, 240, { fill: p.focal ? t.accentTint : t.paper, line: p.focal ? t.accent : t.border, linePt: p.focal ? 1.2 : 0.9, radius: true });
    addText(slide, p.items.map((it) => `• ${it}`).join("\n"), px + 10, 126, pW - 20, 134, { size: 8.3, color: p.focal ? t.navy : t.ink, valign: "top" });

    const isPos = p.tone === "positive";
    addBox(slide, px + 10, 272, pW - 20, 68, { fill: isPos ? t.positiveTint : t.paper, line: isPos ? t.positive : p.focal ? t.accent : t.border, radius: true });
    addText(slide, `${p.gateLabel}\n${p.gateMetric}\n${p.gateValue}`, px + 14, 276, pW - 28, 60, { size: 8, color: isPos ? t.positive : t.navy, bold: true });
  });
  addBox(slide, 24, 368, 548, 48, { fill: t.navy, radius: true });
  addText(slide, `GOVERNANCE  |  ${data.governanceText}`, 36, 372, 524, 40, { size: 8.8, color: "#ffffff", bold: true });

  // Right Waterfall
  addBox(slide, 612, 8, 580, 424, { fill: t.paper, line: t.border, radius: true });
  addBox(slide, 612, 8, 580, 36, { fill: t.navy });
  addText(slide, data.waterfallTitle, 624, 10, 456, 32, { size: 10.5, color: "#ffffff", bold: true });
  addText(slide, data.unit, 1080, 10, 100, 32, { size: 8.5, color: t.canvas, bold: true, align: "right", mono: true });
  addBox(slide, 820, 56, 352, 28, { fill: t.positiveTint, line: t.positive, radius: true });
  addText(slide, data.summaryPill, 824, 56, 344, 28, { size: 9, color: t.positive, bold: true, align: "center" });

  let running = 0;
  let maxVal = data.axisFloor + 100;
  for (const bar of data.bars) {
    if (bar.kind === "base" || bar.kind === "total") running = bar.value;
    else running += bar.value;
    maxVal = Math.max(maxVal, running, bar.value);
  }
  const yBase = 360;
  const span = Math.max(1, maxVal - data.axisFloor);
  const valToY = (v: number) => snap4(yBase - ((v - data.axisFloor) / span) * 240);
  addArrowLine(slide, 636, yBase, 1176, yBase, t.navy, false, false);

  const slotW = Math.floor(528 / data.bars.length);
  const barW = Math.min(64, snap4(slotW * 0.72));
  let cur = 0;
  data.bars.forEach((b, i) => {
    const bx = snap4(644 + i * slotW + (slotW - barW) / 2);
    let topY: number, botY: number, fill = t.muted, lbl = String(b.value);
    if (b.kind === "base") { cur = b.value; topY = valToY(b.value); botY = yBase; lbl = b.value.toLocaleString("en-US"); }
    else if (b.kind === "total") { cur = b.value; topY = valToY(b.value); botY = yBase; fill = t.accent; lbl = b.value.toLocaleString("en-US"); }
    else if (b.kind === "positive") { const next = cur + b.value; topY = valToY(next); botY = valToY(cur); cur = next; fill = t.positive; lbl = `+${b.value}`; }
    else { const next = cur + b.value; topY = valToY(cur); botY = valToY(next); cur = next; fill = t.alert; }
    addBox(slide, bx, topY, barW, Math.max(8, botY - topY), { fill, radius: true });
    addText(slide, lbl, bx - 8, topY - 22, barW + 16, 20, { size: 9, color: b.kind === "base" ? t.navy : fill, bold: true, align: "center", mono: true });
    addText(slide, `${b.label}\n${b.sublabel}`, bx - 10, 368, barW + 20, 36, { size: 7.5, color: b.kind === "total" ? t.accent : t.ink, bold: true, align: "center" });
  });
}

function renderValueChainPptx(slide: PptxSlide, data: ValueChainData, t: BrandTokens): void {
  addBox(slide, 12, 12, 1004, 176, { fill: t.surface, line: t.border, radius: true });
  addBox(slide, 12, 12, 136, 176, { fill: t.navy });
  addText(slide, "지원 활동\nSUPPORT", 16, 60, 128, 80, { size: 10.5, color: "#ffffff", bold: true, align: "center" });
  const supH = snap4((152 - (data.supportActivities.length - 1) * 8) / data.supportActivities.length);
  data.supportActivities.forEach((s, i) => {
    const sy = snap4(24 + i * (supH + 8));
    addBox(slide, 160, sy, 844, supH, { fill: t.paper, line: t.border, radius: true });
    addText(slide, s.name, 172, sy, 180, supH, { size: 9.5, color: t.navy, bold: true });
    addText(slide, s.desc, 356, sy, 520, supH, { size: 8.8, color: t.muted });
    addBox(slide, 892, sy + 4, 100, supH - 8, { fill: t.surface, line: t.border, radius: true });
    addText(slide, s.status, 892, sy + 4, 100, supH - 8, { size: 8, color: t.muted, bold: true, align: "center", mono: true });
  });

  addBox(slide, 12, 200, 1004, 200, { fill: t.surface, line: t.border, radius: true });
  addBox(slide, 12, 200, 136, 200, { fill: t.muted });
  addText(slide, "본원적 활동\nPRIMARY", 16, 260, 128, 80, { size: 10.5, color: "#ffffff", bold: true, align: "center" });
  const primW = snap4((844 - (data.primaryActivities.length - 1) * 8) / data.primaryActivities.length);
  data.primaryActivities.forEach((p, i) => {
    const px = snap4(160 + i * (primW + 8));
    slide.addShape(i === 0 ? "homePlate" : "chevron", {
      x: sx(px),
      y: sy(212),
      w: sw(primW),
      h: sh(36),
      fill: { color: hex(p.focal ? t.accent : t.muted) },
      line: { color: hex(p.focal ? t.accent : t.muted), pt: 0 },
    });
    addText(slide, `${p.num} ${p.name}`, px + 6, 212, primW - 12, 36, { size: 8.5, color: "#ffffff", bold: true, align: "center" });
    addBox(slide, px, 256, primW, 132, { fill: p.focal ? t.accentTint : t.paper, line: p.focal ? t.accent : t.border, linePt: p.focal ? 1.3 : 0.9, radius: true });
    addText(slide, p.headline, px + 8, 268, primW - 16, 24, { size: 9.2, color: t.navy, bold: true });
    addText(slide, p.bullets.map((b) => `• ${b}`).join("\n"), px + 8, 294, primW - 16, 52, { size: 8, color: t.ink, valign: "top" });
    addBox(slide, px + 8, 352, primW - 16, 26, { fill: p.metricTone === "positive" ? t.positiveTint : t.paper, line: p.focal ? t.accent : t.border, radius: true });
    addText(slide, p.metric, px + 8, 352, primW - 16, 26, { size: 8.2, color: p.focal ? t.accent : p.metricTone === "positive" ? t.positive : t.muted, bold: true, align: "center", mono: true });
  });

  // Margin panel
  slide.addShape("homePlate", {
    x: sx(1032),
    y: sy(12),
    w: sw(156),
    h: sh(388),
    fill: { color: hex(t.navy) },
    line: { color: hex(t.navy), pt: 0 },
  });
  addText(slide, `MARGIN\n${data.margin.title}`, 1044, 120, 128, 56, { size: 10.5, color: "#ffffff", bold: true, align: "center" });
  addBox(slide, 1054, 192, 108, 56, { fill: t.accent, radius: true });
  addText(slide, `${data.margin.value}\n${data.margin.subvalue}`, 1056, 196, 104, 48, { size: 10, color: "#ffffff", bold: true, align: "center", mono: true });
  addText(slide, data.margin.focusNote, 1044, 268, 128, 40, { size: 8.2, color: t.canvas, align: "center" });
}

function renderIssueTreePptx(slide: PptxSlide, data: IssueTreeData, t: BrandTokens): void {
  addBox(slide, 12, 168, 188, 120, { fill: t.navy, radius: true });
  addText(slide, `${data.root.tag}\n${data.root.title}`, 20, 180, 172, 48, { size: 10.5, color: "#ffffff", bold: true, align: "center" });
  addBox(slide, 28, 240, 156, 32, { fill: t.accent, radius: true });
  addText(slide, data.root.value, 28, 240, 156, 32, { size: 10.5, color: "#ffffff", bold: true, align: "center", mono: true });

  const totalRows = data.axes.reduce((s, a) => s + a.drivers.length, 0);
  const rowH = Math.min(72, snap4((352 - (totalRows - 1) * 16) / totalRows));
  let cursor = 0;

  for (const axis of data.axes) {
    const startY = snap4(52 + cursor * (rowH + 16));
    const endY = snap4(52 + (cursor + axis.drivers.length - 1) * (rowH + 16) + rowH);
    const cy = snap4((startY + endY) / 2);
    const stroke = axis.focal ? t.accent : t.muted;

    addArrowLine(slide, 200, 228, 248, cy, stroke);
    addBox(slide, 248, cy - 44, 208, 88, { fill: axis.focal ? t.accentTint : t.surface, line: axis.focal ? t.accent : t.navy, linePt: 1.3, radius: true });
    addText(slide, axis.tag, 260, cy - 36, 184, 18, { size: 7.5, color: axis.focal ? t.accent : t.muted, bold: true, mono: true });
    addText(slide, axis.title, 260, cy - 16, 184, 26, { size: 10.5, color: t.navy, bold: true });
    addText(slide, axis.value, 260, cy + 12, 184, 22, { size: 9.5, color: axis.focal ? t.accent : t.positive, bold: true, mono: true });

    for (const d of axis.drivers) {
      const dy = snap4(52 + cursor * (rowH + 16));
      addArrowLine(slide, 456, cy, 504, dy + rowH / 2, stroke);
      addArrowLine(slide, 744, dy + rowH / 2, 792, dy + rowH / 2, stroke);

      addBox(slide, 504, dy, 240, rowH, { fill: t.paper, line: axis.focal ? t.accent : t.border, radius: true });
      addText(slide, `${d.title}\n${d.desc}`, 514, dy + 6, 160, rowH - 12, { size: 8.5, color: t.ink });
      addText(slide, d.value, 672, dy + rowH - 28, 62, 20, { size: 8.8, color: axis.focal ? t.accent : t.positive, bold: true, align: "right", mono: true });

      addBox(slide, 792, dy, 396, rowH, { fill: axis.focal ? t.accentTint : t.surface, line: axis.focal ? t.accent : t.border, radius: true });
      addText(slide, `${d.actionTitle}\n${d.actionDesc}`, 804, dy + 6, 250, rowH - 12, { size: 8.5, color: t.navy });
      addBox(slide, 1054, dy + rowH - 30, 122, 22, { fill: t.paper, line: axis.focal ? t.accent : t.border, radius: true });
      addText(slide, d.ownerSchedule, 1054, dy + rowH - 30, 122, 22, { size: 7.5, color: axis.focal ? t.accent : t.navy, bold: true, align: "center" });
      cursor++;
    }
  }
}

function renderHarveyMatrixPptx(slide: PptxSlide, data: HarveyMatrixData, t: BrandTokens): void {
  const totals = computeHarveyTotals(data);
  const scoreMap: Record<number, string> = { 100: "●", 75: "◕", 50: "◑", 25: "◔" };

  const headerRow = [
    { text: "평가 기준 (가중치)", options: { fill: { color: hex(t.navy) }, color: "FFFFFF", bold: true, fontFace: KR_FONT } },
    ...data.options.map((o) => ({
      text: `${o.recommended ? "★ " : ""}${o.name}\n${o.sub}`,
      options: {
        fill: { color: hex(o.recommended ? t.accent : t.muted) },
        color: "FFFFFF",
        bold: true,
        align: "center" as const,
        fontFace: KR_FONT,
      },
    })),
    { text: "핵심 판단 근거 (Rationale)", options: { fill: { color: hex(t.navy) }, color: "FFFFFF", bold: true, fontFace: KR_FONT } },
  ];

  const bodyRows = data.criteria.map((c, ri) => [
    {
      text: `${c.name} (${c.weight}%)`,
      options: {
        fill: { color: hex(ri % 2 === 1 ? t.surface : t.paper) },
        color: hex(t.navy),
        bold: true,
        fontFace: KR_FONT,
      },
    },
    ...data.options.map((o, oi) => {
      const sc = c.scores[oi];
      return {
        text: `${scoreMap[sc?.level ?? 50] ?? "◑"}  ${sc?.text ?? "-"}`,
        options: {
          fill: { color: hex(o.recommended ? t.accentTint : ri % 2 === 1 ? t.surface : t.paper) },
          color: hex(o.recommended ? t.navy : t.ink),
          bold: Boolean(o.recommended),
          align: "center" as const,
          fontFace: KR_FONT,
        },
      };
    }),
    {
      text: c.rationale,
      options: {
        fill: { color: hex(ri % 2 === 1 ? t.surface : t.paper) },
        color: hex(t.ink),
        fontFace: KR_FONT,
      },
    },
  ]);

  const totalRow = [
    {
      text: "종합 가중 점수 (5.0 만점)",
      options: { fill: { color: hex(t.surface) }, color: hex(t.navy), bold: true, fontFace: KR_FONT },
    },
    ...totals.map((tot, i) => {
      const rec = data.options[i].recommended;
      return {
        text: `${tot.weightedScore.toFixed(1)} / 5.0${rec ? " ★" : ""}\n${data.options[i].summaryNote}`,
        options: {
          fill: { color: hex(rec ? t.accent : t.surface) },
          color: hex(rec ? "#ffffff" : t.navy),
          bold: true,
          align: "center" as const,
          fontFace: KR_FONT,
        },
      };
    }),
    {
      text: `${data.recommendationBanner.title}\n${data.recommendationBanner.desc}`,
      options: { fill: { color: hex(t.positiveTint) }, color: hex(t.positive), bold: true, fontFace: KR_FONT },
    },
  ];

  const colW = [
    2.65,
    ...data.options.map(() => 6.2 / data.options.length),
    3.65,
  ];
  slide.addTable([headerRow, ...bodyRows, totalRow], {
    x: STAGE_X,
    y: STAGE_Y + 0.08,
    w: STAGE_W,
    colW,
    fontSize: 8.8,
    border: { type: "solid", color: hex(t.border), pt: 0.75 },
    valign: "middle",
    margin: 5,
    rowH: [0.58, ...data.criteria.map(() => 0.48), 0.62],
  });
}

function renderArchitecturePptx(
  slide: PptxSlide,
  data: ArchitectureData,
  t: BrandTokens,
  overrides?: SlideSpec["layoutOverrides"],
): void {
  const w = 1200;
  const h = 440;
  const maxCol = Math.max(3, ...data.nodes.map((n) => n.col));
  const maxRow = Math.max(1, ...data.nodes.map((n) => n.row));
  const padX = 48;
  const padY = 56;
  const colStep = snap4((w - padX * 2) / (maxCol + 1));
  const rowStep = snap4((h - padY * 2 - 48) / (maxRow + 1));
  const nodeW = Math.min(200, snap4(colStep - 48));
  const nodeH = 72;

  const rects = new Map<string, { x: number; y: number; w: number; h: number }>();
  for (const n of data.nodes) {
    const ov = overrides?.[n.id];
    const x = snap4(padX + n.col * colStep + (colStep - nodeW) / 2 + (ov?.dx ?? 0));
    const y = snap4(padY + n.row * rowStep + (rowStep - nodeH) / 2 + (ov?.dy ?? 0));
    rects.set(n.id, { x, y, w: nodeW, h: nodeH });
  }

  for (const z of data.zones ?? []) {
    const zx = snap4(padX + z.colStart * colStep + 8);
    const zy = snap4(padY + z.rowStart * rowStep - 12);
    const zw = snap4((z.colEnd - z.colStart + 1) * colStep - 16);
    const zh = snap4((z.rowEnd - z.rowStart + 1) * rowStep + 20);
    addBox(slide, zx, zy, zw, zh, { fill: t.surface, line: t.border, dash: "dash", radius: true });
    addText(slide, z.label, zx + 12, zy - 12, 220, 20, { size: 7.5, color: t.muted, bold: true, mono: true });
  }

  for (const e of data.edges) {
    const s = rects.get(e.from);
    const d = rects.get(e.to);
    if (!s || !d) continue;
    const stroke = e.style === "accent" ? t.accent : e.style === "link" ? t.link : t.muted;
    if (Math.abs(d.x - s.x) < 24) {
      addArrowLine(slide, s.x + s.w / 2, s.y + s.h, d.x + d.w / 2, d.y, stroke, Boolean(e.dashed));
    } else {
      addArrowLine(slide, s.x + s.w, s.y + s.h / 2, d.x, d.y + d.h / 2, stroke, Boolean(e.dashed));
    }
  }

  for (const n of data.nodes) {
    const r = rects.get(n.id)!;
    const isFocal = n.kind === "focal";
    const isStore = n.kind === "store";
    addBox(slide, r.x, r.y, r.w, r.h, {
      fill: isFocal ? t.accentTint : isStore ? t.surface : t.paper,
      line: isFocal ? t.accent : isStore ? t.muted : t.navy,
      linePt: isFocal ? 1.4 : 1.0,
      radius: true,
    });
    if (n.tag) {
      addText(slide, n.tag, r.x + 8, r.y + 6, 68, 16, { size: 7, color: isFocal ? t.accent : t.muted, bold: true, mono: true });
    }
    addText(slide, n.name, r.x + 8, r.y + 22, r.w - 16, 26, { size: 9.8, color: isFocal ? t.navy : t.ink, bold: true, align: "center" });
    if (n.sublabel) {
      addText(slide, n.sublabel, r.x + 8, r.y + 46, r.w - 16, 18, { size: 7.5, color: t.muted, align: "center", mono: true });
    }
  }
}

export interface ExportPptxOptions {
  /** Emit PowerPoint native editable OOXML charts (backed by Excel worksheet XML) for bar-chart slides */
  nativeCharts?: boolean;
}

export function buildPptxPresentation(
  deck: DeckIR,
  options: ExportPptxOptions = {},
): PptxInstance {
  const pptx = new PptxCtor();
  pptx.layout = "LAYOUT_WIDE"; // 13.333" x 7.5" (16:9)
  pptx.title = deck.title;
  pptx.author = deck.master?.companyName ?? "Diagram Design Platform";

  const tokens = resolveTheme(deck.theme, deck.customTokens);
  const helpers: PptxHelpers = {
    font: deck.master?.pptxFontFace ?? KR_FONT,
    mono: MONO_FONT,
    sx,
    sy,
    sw,
    sh,
    hex,
    addBox,
    addText,
    addArrowLine,
  };

  deck.slides.forEach((spec, idx) => {
    const slide = pptx.addSlide();
    addChrome(slide, spec, tokens, idx + 1, deck.master);
    switch (spec.kind) {
      case "as-is-to-be":
        renderAsIsToBePptx(slide, spec.data, tokens);
        break;
      case "quadrant":
        renderQuadrantPptx(slide, spec.data, tokens);
        break;
      case "roadmap-waterfall":
        renderRoadmapWaterfallPptx(slide, spec.data, tokens);
        break;
      case "value-chain":
        renderValueChainPptx(slide, spec.data, tokens);
        break;
      case "issue-tree":
        renderIssueTreePptx(slide, spec.data, tokens);
        break;
      case "harvey-matrix":
        renderHarveyMatrixPptx(slide, spec.data, tokens);
        break;
      case "architecture":
        renderArchitecturePptx(slide, spec.data, tokens, spec.layoutOverrides);
        break;
      case "flowchart":
        renderFlowchartPptx(slide, spec.data, tokens, helpers, spec.layoutOverrides);
        break;
      case "sequence":
        renderSequencePptx(slide, spec.data, tokens, helpers);
        break;
      case "gantt":
        renderGanttPptx(slide, spec.data, tokens, helpers);
        break;
      case "org-chart":
        renderOrgChartPptx(slide, spec.data, tokens, helpers);
        break;
      case "bar-chart":
        if (options.nativeCharts) {
          slide.addChart(
            pptx.ChartType.bar,
            [
              {
                name: spec.data.unit,
                labels: spec.data.items.map((it) => it.label),
                values: spec.data.items.map((it) => it.value),
              },
            ],
            {
              x: STAGE_X + 0.1,
              y: STAGE_Y + 0.1,
              w: STAGE_W - 0.2,
              h: STAGE_H - 0.2,
              barDir: spec.data.orientation === "vertical" ? "col" : "bar",
              showValue: true,
              showLegend: false,
              chartColors: [hex(tokens.accent)],
              valAxisTitle: spec.data.unit,
              valAxisTitleFontSize: 10,
              catAxisLabelFontSize: 10,
              valAxisLabelFontSize: 9,
              dataLabelFontSize: 10,
              dataLabelColor: hex(tokens.navy),
            },
          );
        } else {
          renderBarChartPptx(slide, spec.data, tokens, helpers);
        }
        break;
      case "loop":
        renderLoopPptx(slide, spec.data, tokens, helpers);
        break;
      case "timeline":
        renderTimelinePptx(slide, spec.data, tokens, helpers);
        break;
      case "funnel":
        renderFunnelPptx(slide, spec.data, tokens, helpers);
        break;
      case "swimlane":
        renderSwimlanePptx(slide, spec.data, tokens, helpers, spec.layoutOverrides);
        break;
      case "kpi-dashboard":
        renderKpiDashboardPptx(slide, spec.data, tokens, helpers);
        break;
      case "comparison-table":
        renderComparisonTablePptx(slide, spec.data, tokens, helpers);
        break;
      case "risk-heatmap":
        renderRiskHeatmapPptx(slide, spec.data, tokens, helpers);
        break;
      case "pyramid-hierarchy":
        renderPyramidHierarchyPptx(slide, spec.data, tokens, helpers);
        break;
      case "venn-synergy":
        renderVennSynergyPptx(slide, spec.data, tokens, helpers);
        break;
      case "swot-matrix":
        renderSwotMatrixPptx(slide, spec.data, tokens, helpers);
        break;
      case "ge-mckinsey-9box":
        renderGeMcKinsey9BoxPptx(slide, spec.data, tokens, helpers);
        break;
      case "porter-five-forces":
        renderPorterFiveForcesPptx(slide, spec.data, tokens, helpers);
        break;
      case "ansoff-matrix":
        renderAnsoffMatrixPptx(slide, spec.data, tokens, helpers);
        break;
      case "bcg-growth-share":
        renderBcgGrowthSharePptx(slide, spec.data, tokens, helpers);
        break;
      case "mckinsey-7s":
        renderMcKinsey7SPptx(slide, spec.data, tokens, helpers);
        break;
      case "pestel-analysis":
        renderPestelAnalysisPptx(slide, spec.data, tokens, helpers);
        break;
      case "business-model-canvas":
        renderBusinessModelCanvasPptx(slide, spec.data, tokens, helpers);
        break;
      case "balanced-scorecard":
        renderBalancedScorecardPptx(slide, spec.data, tokens, helpers);
        break;
      case "errc-grid":
        renderErrcGridPptx(slide, spec.data, tokens, helpers);
        break;
      case "raci-matrix":
        renderRaciMatrixPptx(slide, spec.data, tokens, helpers);
        break;
      case "customer-journey":
        renderCustomerJourneyPptx(slide, spec.data, tokens, helpers);
        break;
      case "cover-slide":
        renderCoverSlidePptx(slide, spec.data, tokens, helpers);
        break;
      case "agenda-slide":
        renderAgendaSlidePptx(slide, spec.data, tokens, helpers);
        break;
      case "section-divider":
        renderSectionDividerPptx(slide, spec.data, tokens, helpers);
        break;
      case "exec-summary":
        renderExecSummaryPptx(slide, spec.data, tokens, helpers);
        break;
      case "kano-model":
        renderKanoModelPptx(slide, spec.data, tokens, helpers);
        break;
      case "kraljic-matrix":
        renderKraljicMatrixPptx(slide, spec.data, tokens, helpers);
        break;
      case "lean-canvas":
        renderLeanCanvasPptx(slide, spec.data, tokens, helpers);
        break;
      case "three-horizons":
        renderThreeHorizonsPptx(slide, spec.data, tokens, helpers);
        break;
      case "vrio-matrix":
        renderVrioMatrixPptx(slide, spec.data, tokens, helpers);
        break;
      case "fishbone-ishikawa":
        renderFishboneIshikawaPptx(slide, spec.data, tokens, helpers);
        break;
      case "stakeholder-matrix":
        renderStakeholderMatrixPptx(slide, spec.data, tokens, helpers);
        break;
      case "okr-cascade":
        renderOkrCascadePptx(slide, spec.data, tokens, helpers);
        break;
    }

    if (spec.chrome?.speakerNotes && spec.chrome.speakerNotes.trim()) {
      slide.addNotes(spec.chrome.speakerNotes.trim());
    }
  });

  return pptx;
}

export async function exportDeckToPptxBytes(
  deck: DeckIR,
  options: ExportPptxOptions = {},
): Promise<Uint8Array> {
  const pptx = buildPptxPresentation(deck, options);
  const out = await pptx.write({ outputType: "uint8array" });
  return out instanceof Uint8Array ? out : new Uint8Array(out as ArrayBuffer);
}
