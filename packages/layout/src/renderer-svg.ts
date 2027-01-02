import type {
  ArchitectureData,
  AsIsToBeData,
  BrandTokens,
  HarveyMatrixData,
  IssueTreeData,
  QuadrantData,
  RoadmapWaterfallData,
  SlideSpec,
  ValueChainData,
} from "@diagram-design/ir";
import { escapeXml, snap4 } from "./grid.js";
import { wrapKoreanText } from "./metrics.js";
import { buildArrowLabelSvg, fanAttachPoints, orthogonalPath, type Segment } from "./router.js";
import {
  renderBarChart,
  renderFlowchart,
  renderGantt,
  renderLoop,
  renderOrgChart,
  renderSequence,
} from "./renderer-svg-extra.js";
import {
  renderFunnel,
  renderKpiDashboard,
  renderSwimlane,
  renderTimeline,
} from "./renderer-svg-phase3.js";
import {
  renderComparisonTable,
  renderPyramidHierarchy,
  renderRiskHeatmap,
  renderVennSynergy,
} from "./renderer-svg-phase4.js";
import {
  renderAnsoffMatrix,
  renderBalancedScorecard,
  renderBcgGrowthShare,
  renderBusinessModelCanvas,
  renderCustomerJourney,
  renderErrcGrid,
  renderGeMcKinsey9Box,
  renderMcKinsey7S,
  renderPestelAnalysis,
  renderPorterFiveForces,
  renderRaciMatrix,
  renderSwotMatrix,
} from "./renderer-svg-consulting-frames.js";
import {
  renderAgendaSlide,
  renderCoverSlide,
  renderExecSummary,
  renderFishboneIshikawa,
  renderKanoModel,
  renderKraljicMatrix,
  renderLeanCanvas,
  renderOkrCascade,
  renderSectionDivider,
  renderStakeholderMatrix,
  renderThreeHorizons,
  renderVrioMatrix,
} from "./renderer-svg-wave3.js";

export interface LayoutBox {
  id: string;
  kind: "node" | "zone" | "card" | "bar" | "cell" | "header" | "text";
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  fontSize?: number;
  isMono?: boolean;
  focal?: boolean;
  draggable?: boolean;
}

export interface RoutedEdge {
  id: string;
  from: string;
  to: string;
  segments: Segment[];
  label?: string;
  labelBox?: { x: number; y: number; w: number; h: number };
}

export interface RenderResult {
  svg: string;
  viewBox: { w: number; h: number };
  bboxes: LayoutBox[];
  edges: RoutedEdge[];
}

export interface HarveyOptionTotal {
  index: number;
  name: string;
  weightedScore: number;
  recommended: boolean;
}

export function computeHarveyTotals(data: HarveyMatrixData): HarveyOptionTotal[] {
  const totalWeight = data.criteria.reduce((sum, c) => sum + c.weight, 0) || 100;
  return data.options.map((opt, idx) => {
    const weightedSum = data.criteria.reduce((acc, crit) => {
      const scoreObj = crit.scores[idx];
      const level = scoreObj ? scoreObj.level : 50;
      const numeric = level / 25 + 1; // 25->2, 50->3, 75->4, 100->5
      return acc + numeric * crit.weight;
    }, 0);
    return {
      index: idx,
      name: opt.name,
      weightedScore: Math.round((weightedSum / totalWeight) * 10) / 10,
      recommended: Boolean(opt.recommended),
    };
  });
}

function markerDefs(t: BrandTokens): string {
  return [
    `<defs>`,
    `<marker id="dd-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.muted}"/></marker>`,
    `<marker id="dd-arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.accent}"/></marker>`,
    `<marker id="dd-arrow-link" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.link}"/></marker>`,
    `<marker id="dd-arrow-alert" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.alert}"/></marker>`,
    `<marker id="dd-axis-end" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.navy}"/></marker>`,
    `<marker id="dd-axis-start" markerWidth="8" markerHeight="6" refX="1" refY="3" orient="auto"><polygon points="8 0, 0 3, 8 6" fill="${t.navy}"/></marker>`,
    `</defs>`,
  ].join("");
}

function renderAsIsToBe(data: AsIsToBeData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const edges: RoutedEdge[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [markerDefs(t), `<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Left Zone (AS-IS)
  parts.push(`<rect x="8" y="8" width="468" height="392" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<rect x="8" y="8" width="468" height="36" rx="6" fill="${t.muted}"/>`);
  parts.push(`<rect x="8" y="32" width="468" height="12" fill="${t.muted}"/>`);
  parts.push(`<text x="24" y="31" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(data.leftTitle)}</text>`);
  parts.push(`<text x="460" y="30" fill="${t.canvas}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="end">${escapeXml(data.leftBadge)}</text>`);
  bboxes.push({ id: "zone-as-is", kind: "zone", x: 8, y: 8, w: 468, h: 392 });

  // Right Zone (TO-BE)
  parts.push(`<rect x="708" y="8" width="484" height="392" rx="6" fill="${t.surface}" stroke="${t.accent}" stroke-width="1.2"/>`);
  parts.push(`<rect x="708" y="8" width="484" height="36" rx="6" fill="${t.navy}"/>`);
  parts.push(`<rect x="708" y="32" width="484" height="12" fill="${t.navy}"/>`);
  parts.push(`<text x="724" y="31" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(data.rightTitle)}</text>`);
  parts.push(`<text x="1176" y="30" fill="${t.accentTint}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="end">${escapeXml(data.rightBadge)}</text>`);
  bboxes.push({ id: "zone-to-be", kind: "zone", x: 708, y: 8, w: 484, h: 392 });

  // Center Spine
  parts.push(`<rect x="496" y="44" width="192" height="320" rx="6" fill="${t.paper}" stroke="${t.border}" stroke-width="1" stroke-dasharray="4,3"/>`);
  parts.push(`<text x="592" y="68" fill="${t.navy}" font-size="11" font-weight="700" font-family="${mono}" text-anchor="middle" letter-spacing="0.08em">TRANSFORMATION</text>`);

  const drvCount = data.centerDrivers.length;
  const drvGap = 16;
  const drvH = snap4((264 - (drvCount - 1) * drvGap) / drvCount);
  data.centerDrivers.forEach((drv, i) => {
    const dy = snap4(88 + i * (drvH + drvGap));
    const isPos = drv.tone === "positive";
    const fill = isPos ? t.positiveTint : t.accentTint;
    const stroke = isPos ? t.positive : t.accent;
    parts.push(`<rect x="512" y="${dy}" width="160" height="${drvH}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`);
    parts.push(`<text x="592" y="${dy + 24}" fill="${stroke}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(drv.num)}</text>`);
    parts.push(`<text x="592" y="${dy + 44}" fill="${t.ink}" font-size="12" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(drv.title)}</text>`);
    parts.push(`<text x="592" y="${dy + 60}" fill="${isPos ? t.positive : t.muted}" font-size="10" font-weight="${isPos ? 700 : 400}" font-family="${sans}" text-anchor="middle">${escapeXml(drv.sub)}</text>`);
    bboxes.push({ id: `driver-${i}`, kind: "card", x: 512, y: dy, w: 160, h: drvH, label: drv.title, fontSize: 12 });
  });

  // Arrows first (behind boxes)
  const srcN = data.leftSources.length;
  const srcGap = 16;
  const srcW = snap4((416 - (srcN - 1) * srcGap) / srcN);
  data.leftSources.forEach((_, i) => {
    const cx = snap4(32 + i * (srcW + srcGap) + srcW / 2);
    parts.push(`<line x1="${cx}" y1="124" x2="${cx}" y2="160" stroke="${t.muted}" stroke-width="1.2" marker-end="url(#dd-arrow)"/>`);
    edges.push({ id: `e-src-${i}`, from: `src-${i}`, to: "pain", segments: [{ x1: cx, y1: 124, x2: cx, y2: 160 }] });
  });
  parts.push(`<line x1="240" y1="224" x2="240" y2="260" stroke="${t.alert}" stroke-width="1.4" stroke-dasharray="4,3" marker-end="url(#dd-arrow-alert)"/>`);
  parts.push(`<line x1="240" y1="316" x2="240" y2="340" stroke="${t.alert}" stroke-width="1.4" marker-end="url(#dd-arrow-alert)"/>`);
  parts.push(`<line x1="476" y1="204" x2="496" y2="204" stroke="${t.accent}" stroke-width="1.6" marker-end="url(#dd-arrow-accent)"/>`);
  parts.push(`<line x1="688" y1="204" x2="708" y2="204" stroke="${t.accent}" stroke-width="1.6" marker-end="url(#dd-arrow-accent)"/>`);
  parts.push(`<line x1="952" y1="116" x2="952" y2="152" stroke="${t.accent}" stroke-width="1.4" marker-end="url(#dd-arrow-accent)"/>`);

  // Fan out from rightCore bottom to rightApps
  const appN = data.rightApps.length;
  const appGap = 16;
  const appW = snap4((436 - (appN - 1) * appGap) / appN);
  const attachXs = fanAttachPoints(732, 436, appN);
  data.rightApps.forEach((_, i) => {
    const targetCx = snap4(732 + i * (appW + appGap) + appW / 2);
    const route = orthogonalPath(attachXs[i], 224, targetCx, 264, 8, "mid-y");
    parts.push(`<path d="${route.d}" fill="none" stroke="${t.accent}" stroke-width="1.4" marker-end="url(#dd-arrow-accent)"/>`);
    edges.push({ id: `e-core-app-${i}`, from: "core", to: `app-${i}`, segments: route.segments });
  });

  if (data.arrowLabels?.left) {
    const lbl = buildArrowLabelSvg({ x: 256, y: 240, horizontal: false }, data.arrowLabels.left, t.surface, t.alert, 10, t.fontSans);
    parts.push(lbl.svg);
  }
  if (data.arrowLabels?.right) {
    const lbl = buildArrowLabelSvg({ x: 960, y: 132, horizontal: false }, data.arrowLabels.right, t.surface, t.accent, 10, t.fontMono);
    parts.push(lbl.svg);
  }

  // Left Source boxes
  data.leftSources.forEach((src, i) => {
    const sx = snap4(32 + i * (srcW + srcGap));
    parts.push(`<rect x="${sx}" y="64" width="${srcW}" height="60" rx="6" fill="${t.paper}" stroke="${t.border}" stroke-width="1"/>`);
    parts.push(`<text x="${sx + srcW / 2}" y="88" fill="${t.ink}" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(src.name)}</text>`);
    parts.push(`<text x="${sx + srcW / 2}" y="108" fill="${t.muted}" font-size="10" font-family="${mono}" text-anchor="middle">${escapeXml(src.sub)}</text>`);
    bboxes.push({ id: `src-${i}`, kind: "node", x: sx, y: 64, w: srcW, h: 60, label: src.name, fontSize: 13 });
  });

  // Pain point
  parts.push(`<rect x="32" y="164" width="416" height="60" rx="6" fill="${t.alertTint}" stroke="${t.alert}" stroke-width="1.4"/>`);
  parts.push(`<rect x="44" y="172" width="76" height="16" rx="3" fill="${t.alert}"/>`);
  parts.push(`<text x="82" y="183" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(data.leftPainPoint.tag)}</text>`);
  parts.push(`<text x="240" y="196" fill="${t.alert}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.leftPainPoint.title)}</text>`);
  parts.push(`<text x="240" y="214" fill="${t.muted}" font-size="10" font-family="${sans}" text-anchor="middle">${escapeXml(data.leftPainPoint.sub)}</text>`);
  bboxes.push({ id: "pain", kind: "node", x: 32, y: 164, w: 416, h: 60, label: data.leftPainPoint.title, fontSize: 12 });

  // Left process & impact
  parts.push(`<rect x="32" y="264" width="416" height="52" rx="6" fill="${t.paper}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<text x="240" y="286" fill="${t.ink}" font-size="13" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(data.leftProcess.title)}</text>`);
  parts.push(`<text x="240" y="304" fill="${t.muted}" font-size="10" font-family="${sans}" text-anchor="middle">${escapeXml(data.leftProcess.sub)}</text>`);
  bboxes.push({ id: "left-proc", kind: "node", x: 32, y: 264, w: 416, h: 52, label: data.leftProcess.title, fontSize: 13 });

  parts.push(`<rect x="32" y="344" width="416" height="40" rx="6" fill="${t.alertTint}" stroke="${t.alert}" stroke-width="1"/>`);
  parts.push(`<text x="240" y="369" fill="${t.alert}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.leftImpact)}</text>`);
  bboxes.push({ id: "left-impact", kind: "bar", x: 32, y: 344, w: 416, h: 40, label: data.leftImpact, fontSize: 12 });

  // Right nodes
  parts.push(`<rect x="732" y="64" width="436" height="52" rx="6" fill="${t.paper}" stroke="${t.navy}" stroke-width="1"/>`);
  parts.push(`<text x="950" y="86" fill="${t.navy}" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.rightTop.title)}</text>`);
  parts.push(`<text x="950" y="104" fill="${t.muted}" font-size="10" font-family="${mono}" text-anchor="middle">${escapeXml(data.rightTop.sub)}</text>`);
  bboxes.push({ id: "right-top", kind: "node", x: 732, y: 64, w: 436, h: 52, label: data.rightTop.title, fontSize: 13 });

  parts.push(`<rect x="732" y="156" width="436" height="68" rx="6" fill="${t.accentTint}" stroke="${t.accent}" stroke-width="1.6"/>`);
  parts.push(`<rect x="744" y="164" width="88" height="16" rx="3" fill="${t.accent}"/>`);
  parts.push(`<text x="788" y="175" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(data.rightCore.tag)}</text>`);
  parts.push(`<text x="950" y="192" fill="${t.navy}" font-size="14" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.rightCore.title)}</text>`);
  parts.push(`<text x="950" y="212" fill="${t.accent}" font-size="11" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(data.rightCore.sub)}</text>`);
  bboxes.push({ id: "core", kind: "node", x: 732, y: 156, w: 436, h: 68, label: data.rightCore.title, fontSize: 14, focal: true });

  data.rightApps.forEach((app, i) => {
    const ax = snap4(732 + i * (appW + appGap));
    const isPos = app.tone === "positive";
    parts.push(`<rect x="${ax}" y="268" width="${appW}" height="64" rx="6" fill="${isPos ? t.positiveTint : t.paper}" stroke="${isPos ? t.positive : t.navy}" stroke-width="1.2"/>`);
    parts.push(`<text x="${ax + appW / 2}" y="294" fill="${isPos ? t.positive : t.navy}" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(app.title)}</text>`);
    parts.push(`<text x="${ax + appW / 2}" y="314" fill="${t.muted}" font-size="10" font-family="${sans}" text-anchor="middle">${escapeXml(app.sub)}</text>`);
    bboxes.push({ id: `app-${i}`, kind: "node", x: ax, y: 268, w: appW, h: 64, label: app.title, fontSize: 13 });
  });

  parts.push(`<rect x="732" y="344" width="436" height="40" rx="6" fill="${t.navy}"/>`);
  parts.push(`<text x="950" y="369" fill="#ffffff" font-size="11" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(data.rightGovernance)}</text>`);
  bboxes.push({ id: "right-gov", kind: "bar", x: 732, y: 344, w: 436, h: 40, label: data.rightGovernance, fontSize: 11 });

  // Legend
  parts.push(`<line x1="8" y1="414" x2="1192" y2="414" stroke="${t.border}" stroke-width="0.8"/>`);
  parts.push(`<text x="12" y="432" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}">LEGEND</text>`);
  const legendItems = [
    { x: 88, fill: t.alertTint, stroke: t.alert, text: "현행 병목(Pain-Point)" },
    { x: 264, fill: t.accentTint, stroke: t.accent, text: "핵심 목표 플랫폼(Focal)" },
    { x: 452, fill: t.positiveTint, stroke: t.positive, text: "신규 AI 가치 창출 영역" },
    { x: 636, fill: t.navy, stroke: t.navy, text: "전사 공통 거버넌스·통제" },
  ];
  for (const li of legendItems) {
    parts.push(`<rect x="${li.x}" y="422" width="12" height="12" rx="2" fill="${li.fill}" stroke="${li.stroke}" stroke-width="1.2"/>`);
    parts.push(`<text x="${li.x + 20}" y="432" fill="${t.muted}" font-size="11" font-family="${sans}">${li.text}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges };
}

function renderQuadrant(data: QuadrantData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [markerDefs(t), `<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const byId = new Map(data.quadrants.map((q) => [q.id, q]));
  const hasSidebar = Boolean(data.sidebar);
  const cellCoords: Record<string, { x: number; y: number; w: number; h: number }> = hasSidebar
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
    const c = cellCoords[id];
    const isFocal = Boolean(q.focal);
    const isDepri = id === "q4" && !isFocal;
    const fill = isFocal ? t.accentTint : isDepri ? t.paper : t.surface;
    const stroke = isFocal ? t.accent : t.border;
    const dash = isDepri ? ' stroke-dasharray="4,3"' : "";
    parts.push(`<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isFocal ? 1.6 : 1}"${dash}/>`);

    if (isFocal) {
      parts.push(`<rect x="${c.x + 16}" y="${c.y + 12}" width="128" height="18" rx="3" fill="${t.accent}"/>`);
      parts.push(`<text x="${c.x + 80}" y="${c.y + 25}" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(q.tag)}</text>`);
      parts.push(`<text x="${c.x + 16}" y="${c.y + 48}" fill="${t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(q.title)}</text>`);
    } else {
      parts.push(`<text x="${c.x + 16}" y="${c.y + 24}" fill="${isDepri ? t.soft : t.muted}" font-size="10" font-weight="700" font-family="${mono}">${escapeXml(q.tag)}</text>`);
      parts.push(`<text x="${c.x + 16}" y="${c.y + 44}" fill="${isDepri ? t.muted : t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(q.title)}</text>`);
      if (q.subtitle) {
        parts.push(`<text x="${c.x + 16}" y="${c.y + 62}" fill="${isDepri ? t.soft : t.muted}" font-size="10" font-family="${sans}">${escapeXml(q.subtitle)}</text>`);
      }
    }

    const startY = isFocal ? c.y + 76 : c.y + 88;
    const cols = q.items.length > 2 ? 2 : 1;
    const colW = snap4((c.w - 32) / cols);
    q.items.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const ix = snap4(c.x + 16 + col * colW);
      const iy = snap4(startY + row * 28);
      parts.push(`<circle cx="${ix + 6}" cy="${iy - 4}" r="4" fill="${isFocal ? t.accent : isDepri ? t.soft : t.navy}"/>`);
      parts.push(`<text x="${ix + 16}" y="${iy}" fill="${isFocal ? t.navy : isDepri ? t.muted : t.ink}" font-size="11" font-weight="${isFocal ? 700 : 500}" font-family="${sans}">${escapeXml(item)}</text>`);
    });

    if (q.footerNote) {
      parts.push(`<rect x="${c.x + 16}" y="${c.y + c.h - 32}" width="${c.w - 32}" height="22" rx="4" fill="${t.paper}" stroke="${t.accent}" stroke-width="0.8"/>`);
      parts.push(`<text x="${c.x + c.w / 2}" y="${c.y + c.h - 17}" fill="${t.accent}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(q.footerNote)}</text>`);
    }

    bboxes.push({ id: `cell-${id}`, kind: "cell", x: c.x, y: c.y, w: c.w, h: c.h, label: q.title, fontSize: 13, focal: isFocal });
  }

  // Axis cross between cells
  const axisX = hasSidebar ? 420 : 600;
  const axisLeft = hasSidebar ? 68 : 104;
  const axisRight = hasSidebar ? 788 : 1096;
  parts.push(`<line x1="${axisX}" y1="36" x2="${axisX}" y2="396" stroke="${t.navy}" stroke-width="1.4" marker-start="url(#dd-axis-start)" marker-end="url(#dd-axis-end)"/>`);
  parts.push(`<line x1="${axisLeft}" y1="224" x2="${axisRight}" y2="224" stroke="${t.navy}" stroke-width="1.4" marker-start="url(#dd-axis-start)" marker-end="url(#dd-axis-end)"/>`);
  parts.push(`<text x="${axisX}" y="22" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.yAxis.top)}</text>`);
  parts.push(`<text x="${axisX}" y="416" fill="${t.muted}" font-size="11" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(data.yAxis.bottom)}</text>`);
  parts.push(`<text x="${axisLeft - 8}" y="220" fill="${t.muted}" font-size="10" font-weight="600" font-family="${sans}" text-anchor="end">${escapeXml(data.xAxis.left)}</text>`);
  parts.push(`<text x="${axisRight + 8}" y="220" fill="${t.navy}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="start">${escapeXml(data.xAxis.right)}</text>`);

  // Right Sidebar
  if (data.sidebar) {
    const sb = data.sidebar;
    parts.push(`<rect x="864" y="44" width="328" height="340" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
    parts.push(`<rect x="864" y="44" width="328" height="36" rx="6" fill="${t.navy}"/>`);
    parts.push(`<rect x="864" y="68" width="328" height="12" fill="${t.navy}"/>`);
    parts.push(`<text x="880" y="67" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(sb.title)}</text>`);

    sb.bars.forEach((b, i) => {
      const by = snap4(104 + i * 48);
      const fill = b.tone === "accent" ? t.accent : b.tone === "navy" ? t.navy : t.muted;
      const bw = snap4((296 * Math.min(100, Math.max(0, b.percent))) / 100);
      parts.push(`<text x="880" y="${by}" fill="${t.ink}" font-size="11" font-weight="${b.tone === "accent" ? 700 : 600}" font-family="${sans}">${escapeXml(b.label)}</text>`);
      parts.push(`<text x="1176" y="${by}" fill="${fill}" font-size="11" font-weight="700" font-family="${mono}" text-anchor="end">${escapeXml(b.shareText)}</text>`);
      parts.push(`<rect x="880" y="${by + 8}" width="296" height="12" rx="3" fill="${t.border}"/>`);
      parts.push(`<rect x="880" y="${by + 8}" width="${Math.max(8, bw)}" height="12" rx="3" fill="${fill}"/>`);
    });

    parts.push(`<line x1="880" y1="240" x2="1176" y2="240" stroke="${t.border}" stroke-width="1"/>`);
    sb.metrics.forEach((m, i) => {
      const mx = snap4(880 + i * 156);
      const isPos = m.tone === "positive";
      parts.push(`<rect x="${mx}" y="256" width="140" height="52" rx="6" fill="${isPos ? t.positiveTint : t.paper}" stroke="${isPos ? t.positive : t.border}" stroke-width="1"/>`);
      parts.push(`<text x="${mx + 12}" y="274" fill="${isPos ? t.positive : t.muted}" font-size="10" font-weight="700" font-family="${sans}">${escapeXml(m.label)}</text>`);
      parts.push(`<text x="${mx + 12}" y="296" fill="${isPos ? t.positive : t.navy}" font-size="16" font-weight="700" font-family="${mono}">${escapeXml(m.value)}</text>`);
    });

    if (sb.payback) {
      parts.push(`<rect x="880" y="320" width="296" height="48" rx="6" fill="${t.accentTint}" stroke="${t.accent}" stroke-width="1"/>`);
      parts.push(`<text x="892" y="348" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}">${escapeXml(sb.payback.label)}</text>`);
      parts.push(`<text x="1164" y="348" fill="${t.accent}" font-size="13" font-weight="700" font-family="${mono}" text-anchor="end">${escapeXml(sb.payback.value)}</text>`);
    }
    bboxes.push({ id: "sidebar", kind: "card", x: 864, y: 44, w: 328, h: 340 });
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

function renderRoadmapWaterfall(data: RoadmapWaterfallData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // LEFT PANEL: Roadmap
  parts.push(`<rect x="8" y="8" width="580" height="424" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<rect x="8" y="8" width="580" height="36" rx="6" fill="${t.navy}"/>`);
  parts.push(`<rect x="8" y="32" width="580" height="12" fill="${t.navy}"/>`);
  parts.push(`<text x="24" y="31" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(data.roadmapTitle)}</text>`);

  const pCount = data.phases.length;
  const pGap = 12;
  const pW = snap4((548 - (pCount - 1) * pGap) / pCount);
  data.phases.forEach((p, i) => {
    const px = snap4(24 + i * (pW + pGap));
    const headFill = p.focal ? t.accent : i === pCount - 1 ? t.muted : t.navy;
    const pts =
      i === 0
        ? `${px},60 ${px + pW - 10},60 ${px + pW},80 ${px + pW - 10},100 ${px},100`
        : `${px - 4},60 ${px + pW - 10},60 ${px + pW},80 ${px + pW - 10},100 ${px - 4},100 ${px + 8},80`;
    parts.push(`<polygon points="${pts}" fill="${headFill}"/>`);
    parts.push(`<text x="${px + pW / 2}" y="78" fill="#ffffff" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(p.tag)}</text>`);
    parts.push(`<text x="${px + pW / 2}" y="94" fill="#ffffff" font-size="11" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(p.title)}</text>`);

    parts.push(`<rect x="${px}" y="112" width="${pW}" height="240" rx="6" fill="${p.focal ? t.accentTint : t.paper}" stroke="${p.focal ? t.accent : t.border}" stroke-width="${p.focal ? 1.4 : 1}"/>`);
    parts.push(`<text x="${px + 12}" y="136" fill="${p.focal ? t.accent : t.navy}" font-size="11" font-weight="700" font-family="${sans}">핵심 추진과제</text>`);
    parts.push(`<line x1="${px + 12}" y1="144" x2="${px + pW - 12}" y2="144" stroke="${t.border}" stroke-width="1"/>`);
    p.items.forEach((item, idx) => {
      parts.push(`<text x="${px + 12}" y="${168 + idx * 22}" fill="${p.focal ? t.navy : t.ink}" font-size="10" font-weight="${p.focal ? 600 : 400}" font-family="${sans}">• ${escapeXml(item)}</text>`);
    });

    const isPos = p.tone === "positive";
    parts.push(`<rect x="${px + 12}" y="272" width="${pW - 24}" height="68" rx="4" fill="${isPos ? t.positiveTint : t.paper}" stroke="${isPos ? t.positive : p.focal ? t.accent : t.border}" stroke-width="0.8"/>`);
    parts.push(`<text x="${px + 20}" y="288" fill="${isPos ? t.positive : p.focal ? t.accent : t.muted}" font-size="9" font-weight="700" font-family="${mono}">${escapeXml(p.gateLabel)}</text>`);
    parts.push(`<text x="${px + 20}" y="308" fill="${t.navy}" font-size="10" font-weight="700" font-family="${sans}">${escapeXml(p.gateMetric)}</text>`);
    parts.push(`<text x="${px + 20}" y="328" fill="${t.positive}" font-size="10" font-weight="700" font-family="${mono}">${escapeXml(p.gateValue)}</text>`);

    bboxes.push({ id: `phase-${i}`, kind: "card", x: px, y: 112, w: pW, h: 240, label: p.title, fontSize: 11, focal: p.focal });
  });

  parts.push(`<rect x="24" y="368" width="548" height="48" rx="6" fill="${t.navy}"/>`);
  parts.push(`<text x="40" y="388" fill="${t.accentTint}" font-size="9" font-weight="700" font-family="${mono}">GOVERNANCE</text>`);
  parts.push(`<text x="40" y="406" fill="#ffffff" font-size="11" font-weight="600" font-family="${sans}">${escapeXml(data.governanceText)}</text>`);

  // RIGHT PANEL: Waterfall
  parts.push(`<rect x="612" y="8" width="580" height="424" rx="6" fill="${t.paper}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<rect x="612" y="8" width="580" height="36" rx="6" fill="${t.navy}"/>`);
  parts.push(`<rect x="612" y="32" width="580" height="12" fill="${t.navy}"/>`);
  parts.push(`<text x="628" y="31" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(data.waterfallTitle)}</text>`);
  parts.push(`<text x="1176" y="30" fill="${t.canvas}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="end">${escapeXml(data.unit)}</text>`);

  parts.push(`<rect x="820" y="56" width="352" height="28" rx="6" fill="${t.positiveTint}" stroke="${t.positive}" stroke-width="1"/>`);
  parts.push(`<text x="996" y="75" fill="${t.positive}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.summaryPill)}</text>`);

  // Compute y scale deterministically from axisFloor & running totals
  let running = 0;
  let maxVal = data.axisFloor + 100;
  for (const bar of data.bars) {
    if (bar.kind === "base" || bar.kind === "total") {
      running = bar.value;
      if (bar.value > maxVal) maxVal = bar.value;
    } else {
      running += bar.value;
      if (running > maxVal) maxVal = running;
    }
  }
  const yBase = 360;
  const yTopLimit = 120;
  const span = Math.max(1, maxVal - data.axisFloor);
  const valToY = (v: number) => snap4(yBase - ((v - data.axisFloor) / span) * (yBase - yTopLimit));

  for (const gy of [120, 200, 280]) {
    parts.push(`<line x1="636" y1="${gy}" x2="1176" y2="${gy}" stroke="${t.canvas}" stroke-width="1"/>`);
  }
  parts.push(`<line x1="636" y1="${yBase}" x2="1176" y2="${yBase}" stroke="${t.navy}" stroke-width="1.2"/>`);

  const nBars = data.bars.length;
  const slotW = Math.floor(528 / nBars);
  const barW = Math.min(64, snap4(slotW * 0.72));
  let cur = 0;
  let prevTopY: number | null = null;
  let prevRightX = 0;

  data.bars.forEach((bar, i) => {
    const bx = snap4(644 + i * slotW + (slotW - barW) / 2);
    let topY: number;
    let botY: number;
    let fill = t.muted;
    let labelText = String(bar.value);

    if (bar.kind === "base") {
      cur = bar.value;
      topY = valToY(bar.value);
      botY = yBase;
      fill = t.muted;
      labelText = bar.value.toLocaleString("en-US");
    } else if (bar.kind === "total") {
      cur = bar.value;
      topY = valToY(bar.value);
      botY = yBase;
      fill = t.accent;
      labelText = bar.value.toLocaleString("en-US");
    } else if (bar.kind === "positive") {
      const next = cur + bar.value;
      topY = valToY(next);
      botY = valToY(cur);
      cur = next;
      fill = t.positive;
      labelText = `+${bar.value}`;
    } else {
      const next = cur + bar.value;
      topY = valToY(cur);
      botY = valToY(next);
      cur = next;
      fill = t.alert;
      labelText = String(bar.value);
    }

    const bh = Math.max(8, botY - topY);
    if (prevTopY !== null) {
      parts.push(`<line x1="${prevRightX}" y1="${prevTopY}" x2="${bx}" y2="${prevTopY}" stroke="${t.soft}" stroke-width="1" stroke-dasharray="3,2"/>`);
    }
    prevTopY = bar.kind === "negative" ? botY : topY;
    prevRightX = bx + barW;

    parts.push(`<rect x="${bx}" y="${topY}" width="${barW}" height="${bh}" rx="3" fill="${fill}"/>`);
    const textFill = bar.kind === "base" ? t.navy : fill;
    parts.push(`<text x="${bx + barW / 2}" y="${topY - 8}" fill="${textFill}" font-size="11" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(labelText)}</text>`);
    parts.push(`<text x="${bx + barW / 2}" y="380" fill="${bar.kind === "total" ? t.accent : bar.kind === "negative" ? t.alert : t.ink}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(bar.label)}</text>`);
    parts.push(`<text x="${bx + barW / 2}" y="396" fill="${bar.kind === "total" ? t.accent : t.muted}" font-size="9" font-family="${sans}" text-anchor="middle">${escapeXml(bar.sublabel)}</text>`);

    bboxes.push({ id: `wf-${i}`, kind: "bar", x: bx, y: topY, w: barW, h: bh });
  });

  if (data.axisNote) {
    parts.push(`<text x="636" y="420" fill="${t.soft}" font-size="10" font-family="${sans}">${escapeXml(data.axisNote)}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

function renderValueChain(data: ValueChainData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Support Activities
  parts.push(`<rect x="12" y="12" width="1004" height="176" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<rect x="12" y="12" width="136" height="176" rx="6" fill="${t.navy}"/>`);
  parts.push(`<rect x="136" y="12" width="12" height="176" fill="${t.navy}"/>`);
  parts.push(`<text x="80" y="92" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">지원 활동</text>`);
  parts.push(`<text x="80" y="112" fill="${t.canvas}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="middle">SUPPORT</text>`);

  const supN = data.supportActivities.length;
  const supGap = 8;
  const supH = snap4((152 - (supN - 1) * supGap) / supN);
  data.supportActivities.forEach((s, i) => {
    const sy = snap4(24 + i * (supH + supGap));
    parts.push(`<rect x="160" y="${sy}" width="844" height="${supH}" rx="4" fill="${t.paper}" stroke="${t.border}" stroke-width="1"/>`);
    parts.push(`<text x="176" y="${sy + supH / 2 + 4}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(s.name)}</text>`);
    parts.push(`<text x="352" y="${sy + supH / 2 + 4}" fill="${t.muted}" font-size="11" font-family="${sans}">${escapeXml(s.desc)}</text>`);
    parts.push(`<rect x="892" y="${sy + snap4((supH - 20) / 2)}" width="100" height="20" rx="3" fill="${t.surface}" stroke="${t.border}" stroke-width="0.8"/>`);
    parts.push(`<text x="942" y="${sy + supH / 2 + 4}" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="middle">${escapeXml(s.status)}</text>`);
    bboxes.push({ id: `sup-${i}`, kind: "bar", x: 160, y: sy, w: 844, h: supH });
  });

  // Primary Activities
  parts.push(`<rect x="12" y="200" width="1004" height="200" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<rect x="12" y="200" width="136" height="200" rx="6" fill="${t.muted}"/>`);
  parts.push(`<rect x="136" y="200" width="12" height="200" fill="${t.muted}"/>`);
  parts.push(`<text x="80" y="292" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">본원적 활동</text>`);
  parts.push(`<text x="80" y="312" fill="${t.canvas}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="middle">PRIMARY</text>`);

  const primN = data.primaryActivities.length;
  const primGap = 8;
  const primW = snap4((844 - (primN - 1) * primGap) / primN);
  data.primaryActivities.forEach((p, i) => {
    const px = snap4(160 + i * (primW + primGap));
    const headFill = p.focal ? t.accent : t.muted;
    const pts =
      i === 0
        ? `${px},212 ${px + primW - 10},212 ${px + primW},230 ${px + primW - 10},248 ${px},248`
        : `${px},212 ${px + primW - 10},212 ${px + primW},230 ${px + primW - 10},248 ${px},248 ${px + 10},230`;
    parts.push(`<polygon points="${pts}" fill="${headFill}"/>`);
    parts.push(`<text x="${px + primW / 2}" y="234" fill="#ffffff" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(p.num + " " + p.name)}</text>`);

    parts.push(`<rect x="${px}" y="256" width="${primW}" height="132" rx="6" fill="${p.focal ? t.accentTint : t.paper}" stroke="${p.focal ? t.accent : t.border}" stroke-width="${p.focal ? 1.6 : 1}"/>`);
    if (p.focal && p.focusTag) {
      parts.push(`<rect x="${px + 12}" y="264" width="84" height="16" rx="3" fill="${t.accent}"/>`);
      parts.push(`<text x="${px + 54}" y="275" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(p.focusTag)}</text>`);
    }
    const headY = p.focal ? 298 : 280;
    parts.push(`<text x="${px + 12}" y="${headY}" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}">${escapeXml(p.headline)}</text>`);
    p.bullets.forEach((b, bi) => {
      parts.push(`<text x="${px + 12}" y="${headY + 20 + bi * 18}" fill="${p.focal ? t.ink : t.muted}" font-size="10" font-family="${sans}">• ${escapeXml(b)}</text>`);
    });

    const mTone = p.metricTone === "accent" ? t.accent : p.metricTone === "positive" ? t.positive : t.muted;
    const mBg = p.metricTone === "positive" ? t.positiveTint : p.focal ? t.paper : t.surface;
    const mStroke = p.metricTone === "positive" ? t.positive : p.focal ? t.accent : t.border;
    parts.push(`<rect x="${px + 12}" y="352" width="${primW - 24}" height="24" rx="4" fill="${mBg}" stroke="${mStroke}" stroke-width="0.8"/>`);
    parts.push(`<text x="${px + primW / 2}" y="368" fill="${mTone}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(p.metric)}</text>`);
    bboxes.push({ id: `prim-${i}`, kind: "card", x: px, y: 256, w: primW, h: 132, label: p.headline, fontSize: 11, focal: p.focal });
  });

  // Right Margin Chevron
  parts.push(`<polygon points="1032,12 1144,12 1188,206 1144,400 1032,400 1068,206" fill="${t.navy}"/>`);
  parts.push(`<text x="1116" y="148" fill="${t.accentTint}" font-size="11" font-weight="700" font-family="${mono}" text-anchor="middle" letter-spacing="0.1em">MARGIN</text>`);
  parts.push(`<text x="1116" y="172" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.margin.title)}</text>`);
  parts.push(`<rect x="1064" y="192" width="104" height="56" rx="6" fill="${t.accent}"/>`);
  parts.push(`<text x="1116" y="216" fill="#ffffff" font-size="15" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(data.margin.value)}</text>`);
  parts.push(`<text x="1116" y="236" fill="${t.accentTint}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="middle">${escapeXml(data.margin.subvalue)}</text>`);
  parts.push(`<text x="1116" y="276" fill="${t.canvas}" font-size="10" font-family="${sans}" text-anchor="middle">${escapeXml(data.margin.focusNote)}</text>`);

  // Legend
  parts.push(`<line x1="12" y1="414" x2="1188" y2="414" stroke="${t.border}" stroke-width="0.8"/>`);
  parts.push(`<text x="16" y="432" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}">LEGEND</text>`);
  parts.push(`<rect x="92" y="422" width="12" height="12" rx="2" fill="${t.accentTint}" stroke="${t.accent}" stroke-width="1.4"/>`);
  parts.push(`<text x="112" y="432" fill="${t.muted}" font-size="11" font-family="${sans}">핵심 집중 투자 영역</text>`);
  parts.push(`<rect x="256" y="422" width="12" height="12" rx="2" fill="${t.paper}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<text x="276" y="432" fill="${t.muted}" font-size="11" font-family="${sans}">단계적 확산 및 기반 지원 영역</text>`);
  parts.push(`<rect x="492" y="422" width="12" height="12" rx="2" fill="${t.navy}"/>`);
  parts.push(`<text x="512" y="432" fill="${t.muted}" font-size="11" font-family="${sans}">최종 마진 창출 목표</text>`);

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

function renderIssueTree(data: IssueTreeData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const edges: RoutedEdge[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [markerDefs(t), `<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Column headers
  parts.push(`<rect x="12" y="8" width="188" height="28" rx="4" fill="${t.navy}"/>`);
  parts.push(`<text x="106" y="26" fill="#ffffff" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">핵심 목표 (Target)</text>`);
  parts.push(`<rect x="248" y="8" width="208" height="28" rx="4" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<text x="352" y="26" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">1차 MECE 축 (Level 1)</text>`);
  parts.push(`<rect x="504" y="8" width="240" height="28" rx="4" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<text x="624" y="26" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">2차 가치동인 (Value Drivers)</text>`);
  parts.push(`<rect x="792" y="8" width="396" height="28" rx="4" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<text x="990" y="26" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">실행 과제 · 주관 조직 · 일정 (Action Plan)</text>`);

  const allDrivers = data.axes.flatMap((axis, ai) =>
    axis.drivers.map((d, di) => ({ axis, ai, d, di })),
  );
  const totalRows = allDrivers.length;
  const topY = 52;
  const usableH = 352;
  const rowGap = 16;
  const rowH = Math.min(72, snap4((usableH - (totalRows - 1) * rowGap) / totalRows));

  // Compute driver center Ys
  const driverYs: number[] = [];
  let rowCursor = 0;
  const axisRanges: Array<{ startY: number; endY: number; cy: number }> = [];
  for (const axis of data.axes) {
    const startIdx = rowCursor;
    for (let j = 0; j < axis.drivers.length; j++) {
      const y = snap4(topY + rowCursor * (rowH + rowGap));
      driverYs.push(y);
      rowCursor++;
    }
    const startY = driverYs[startIdx];
    const endY = driverYs[rowCursor - 1] + rowH;
    axisRanges.push({ startY, endY, cy: snap4((startY + endY) / 2) });
  }

  const rootY = 168;
  const rootH = 120;
  const rootAttachYs = fanAttachPoints(rootY, rootH, data.axes.length);

  // Draw connectors first
  let dIdx = 0;
  data.axes.forEach((axis, ai) => {
    const range = axisRanges[ai];
    const stroke = axis.focal ? t.accent : t.muted;
    const mk = axis.focal ? "dd-arrow-accent" : "dd-arrow";
    const rRoute = orthogonalPath(200, rootAttachYs[ai], 244, range.cy, 8, "mid-x");
    parts.push(`<path d="${rRoute.d}" fill="none" stroke="${stroke}" stroke-width="1.4" marker-end="url(#${mk})"/>`);
    edges.push({ id: `e-root-${ai}`, from: "root", to: `axis-${ai}`, segments: rRoute.segments });

    const axisY = snap4(range.cy - 44);
    const axisAttachYs = fanAttachPoints(axisY, 88, axis.drivers.length);
    axis.drivers.forEach((_, di) => {
      const dy = driverYs[dIdx];
      const dcy = snap4(dy + rowH / 2);
      const aRoute = orthogonalPath(456, axisAttachYs[di], 500, dcy, 8, "mid-x");
      parts.push(`<path d="${aRoute.d}" fill="none" stroke="${stroke}" stroke-width="1.4" marker-end="url(#${mk})"/>`);
      parts.push(`<line x1="744" y1="${dcy}" x2="788" y2="${dcy}" stroke="${stroke}" stroke-width="1.4" marker-end="url(#${mk})"/>`);
      edges.push({ id: `e-axis-${ai}-${di}`, from: `axis-${ai}`, to: `drv-${dIdx}`, segments: aRoute.segments });
      dIdx++;
    });
  });

  // Root card
  parts.push(`<rect x="12" y="${rootY}" width="188" height="${rootH}" rx="6" fill="${t.navy}"/>`);
  parts.push(`<text x="106" y="${rootY + 28}" fill="${t.accentTint}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(data.root.tag)}</text>`);
  parts.push(`<text x="106" y="${rootY + 56}" fill="#ffffff" font-size="14" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.root.title)}</text>`);
  parts.push(`<rect x="28" y="${rootY + 72}" width="156" height="32" rx="4" fill="${t.accent}"/>`);
  parts.push(`<text x="106" y="${rootY + 93}" fill="#ffffff" font-size="14" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(data.root.value)}</text>`);
  bboxes.push({ id: "root", kind: "node", x: 12, y: rootY, w: 188, h: rootH, label: data.root.title, fontSize: 14 });

  // Axis & Driver & Action cards
  dIdx = 0;
  data.axes.forEach((axis, ai) => {
    const range = axisRanges[ai];
    const axisY = snap4(range.cy - 44);
    parts.push(`<rect x="248" y="${axisY}" width="208" height="88" rx="6" fill="${axis.focal ? t.accentTint : t.surface}" stroke="${axis.focal ? t.accent : t.navy}" stroke-width="${axis.focal ? 1.6 : 1.2}"/>`);
    parts.push(`<text x="264" y="${axisY + 24}" fill="${axis.focal ? t.accent : t.muted}" font-size="10" font-weight="700" font-family="${mono}">${escapeXml(axis.tag)}</text>`);
    parts.push(`<text x="264" y="${axisY + 48}" fill="${t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(axis.title)}</text>`);
    parts.push(`<text x="264" y="${axisY + 70}" fill="${axis.focal ? t.accent : t.positive}" font-size="12" font-weight="700" font-family="${mono}">${escapeXml(axis.value)}</text>`);
    bboxes.push({ id: `axis-${ai}`, kind: "node", x: 248, y: axisY, w: 208, h: 88, label: axis.title, fontSize: 13, focal: axis.focal });

    axis.drivers.forEach((d) => {
      const dy = driverYs[dIdx];
      parts.push(`<rect x="504" y="${dy}" width="240" height="${rowH}" rx="6" fill="${t.paper}" stroke="${axis.focal ? t.accent : t.border}" stroke-width="1.2"/>`);
      parts.push(`<text x="520" y="${dy + 24}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(d.title)}</text>`);
      parts.push(`<text x="520" y="${dy + 44}" fill="${t.muted}" font-size="10" font-family="${sans}">${escapeXml(d.desc)}</text>`);
      parts.push(`<text x="732" y="${dy + rowH - 12}" fill="${axis.focal ? t.accent : t.positive}" font-size="11" font-weight="700" font-family="${mono}" text-anchor="end">${escapeXml(d.value)}</text>`);

      parts.push(`<rect x="792" y="${dy}" width="396" height="${rowH}" rx="6" fill="${axis.focal ? t.accentTint : t.surface}" stroke="${axis.focal ? t.accent : t.border}" stroke-width="1"/>`);
      parts.push(`<text x="808" y="${dy + 24}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(d.actionTitle)}</text>`);
      parts.push(`<text x="808" y="${dy + 44}" fill="${t.muted}" font-size="10" font-family="${sans}">${escapeXml(d.actionDesc)}</text>`);
      parts.push(`<rect x="1044" y="${dy + rowH - 28}" width="132" height="20" rx="3" fill="${t.paper}" stroke="${axis.focal ? t.accent : t.border}" stroke-width="0.8"/>`);
      parts.push(`<text x="1110" y="${dy + rowH - 14}" fill="${axis.focal ? t.accent : t.navy}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(d.ownerSchedule)}</text>`);
      bboxes.push({ id: `drv-${dIdx}`, kind: "card", x: 504, y: dy, w: 240, h: rowH, label: d.title, fontSize: 12 });
      bboxes.push({ id: `act-${dIdx}`, kind: "card", x: 792, y: dy, w: 396, h: rowH, label: d.actionTitle, fontSize: 12 });
      dIdx++;
    });
  });

  if (data.verificationNote) {
    parts.push(`<line x1="12" y1="418" x2="1188" y2="418" stroke="${t.border}" stroke-width="0.8"/>`);
    parts.push(`<text x="16" y="434" fill="${t.muted}" font-size="10" font-family="${sans}">${escapeXml(data.verificationNote)}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges };
}

function harveyBallSvg(cx: number, cy: number, level: 25 | 50 | 75 | 100, color: string): string {
  const r = 10;
  if (level === 100) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke="${color}" stroke-width="1.2"/>`;
  }
  if (level === 75) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="${color}" stroke-width="1.2"/><path d="M ${cx},${cy} L ${cx},${cy - r} A ${r},${r} 0 1,1 ${cx - r},${cy} Z" fill="${color}"/>`;
  }
  if (level === 50) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="${color}" stroke-width="1.2"/><path d="M ${cx},${cy - r} A ${r},${r} 0 0,1 ${cx},${cy + r} Z" fill="${color}"/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="${color}" stroke-width="1.2"/><path d="M ${cx},${cy} L ${cx},${cy - r} A ${r},${r} 0 0,1 ${cx + r},${cy} Z" fill="${color}"/>`;
}

function renderHarveyMatrix(data: HarveyMatrixData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const totals = computeHarveyTotals(data);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const critW = 248;
  const optCount = data.options.length;
  const ratW = 308;
  const optAreaW = 1176 - critW - ratW - (optCount + 1) * 8;
  const optW = snap4(optAreaW / optCount);

  // Recommended column backdrop
  data.options.forEach((opt, i) => {
    const ox = snap4(268 + i * (optW + 8));
    if (opt.recommended) {
      parts.push(`<rect x="${ox}" y="8" width="${optW}" height="388" rx="6" fill="${t.accentTint}" stroke="${t.accent}" stroke-width="1.6"/>`);
    }
  });

  // Headers
  parts.push(`<rect x="12" y="12" width="${critW}" height="56" rx="4" fill="${t.navy}"/>`);
  parts.push(`<text x="28" y="38" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}">평가 기준</text>`);
  parts.push(`<text x="28" y="56" fill="${t.canvas}" font-size="10" font-family="${mono}">CRITERIA (WEIGHT)</text>`);

  data.options.forEach((opt, i) => {
    const ox = snap4(268 + i * (optW + 8));
    if (opt.recommended) {
      parts.push(`<rect x="${ox}" y="8" width="${optW}" height="60" rx="6" fill="${t.accent}"/>`);
      parts.push(`<rect x="${ox + optW / 2 - 48}" y="14" width="96" height="16" rx="3" fill="#ffffff"/>`);
      parts.push(`<text x="${ox + optW / 2}" y="25" fill="${t.accent}" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">RECOMMENDED</text>`);
      parts.push(`<text x="${ox + optW / 2}" y="44" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(opt.name)}</text>`);
      parts.push(`<text x="${ox + optW / 2}" y="60" fill="${t.accentTint}" font-size="9" font-family="${mono}" text-anchor="middle">${escapeXml(opt.sub)}</text>`);
    } else {
      parts.push(`<rect x="${ox}" y="12" width="${optW}" height="56" rx="4" fill="${t.muted}"/>`);
      parts.push(`<text x="${ox + optW / 2}" y="36" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(opt.name)}</text>`);
      parts.push(`<text x="${ox + optW / 2}" y="54" fill="${t.canvas}" font-size="9" font-family="${mono}" text-anchor="middle">${escapeXml(opt.sub)}</text>`);
    }
  });

  const ratX = snap4(268 + optCount * (optW + 8));
  parts.push(`<rect x="${ratX}" y="12" width="${1188 - ratX}" height="56" rx="4" fill="${t.navy}"/>`);
  parts.push(`<text x="${ratX + 16}" y="38" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}">핵심 판단 근거 (Rationale)</text>`);
  parts.push(`<text x="${ratX + 16}" y="56" fill="${t.canvas}" font-size="10" font-family="${mono}">KEY DIFFERENTIATORS</text>`);

  // Rows
  const rowCount = data.criteria.length;
  const rowH = Math.min(44, snap4(264 / rowCount));
  data.criteria.forEach((crit, ri) => {
    const ry = snap4(72 + ri * rowH);
    if (ri % 2 === 1) {
      parts.push(`<rect x="12" y="${ry}" width="248" height="${rowH}" fill="${t.surface}"/>`);
      parts.push(`<rect x="${ratX}" y="${ry}" width="${1188 - ratX}" height="${rowH}" fill="${t.surface}"/>`);
    }
    parts.push(`<line x1="12" y1="${ry + rowH}" x2="1188" y2="${ry + rowH}" stroke="${t.border}" stroke-width="0.8"/>`);
    parts.push(`<text x="20" y="${ry + rowH / 2 + 4}" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}">${escapeXml(crit.name)}</text>`);
    parts.push(`<text x="252" y="${ry + rowH / 2 + 4}" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="end">${crit.weight}%</text>`);

    data.options.forEach((opt, oi) => {
      const ox = snap4(268 + oi * (optW + 8));
      const sc = crit.scores[oi] ?? { level: 50 as const, text: "-" };
      const ballColor = opt.recommended ? t.accent : sc.level >= 75 ? t.navy : sc.level === 50 ? t.muted : t.soft;
      parts.push(harveyBallSvg(ox + 32, ry + rowH / 2, sc.level, ballColor));
      parts.push(`<text x="${ox + 52}" y="${ry + rowH / 2 + 4}" fill="${opt.recommended ? t.navy : t.ink}" font-size="10" font-weight="${opt.recommended ? 700 : 400}" font-family="${sans}">${escapeXml(sc.text)}</text>`);
    });

    const ratLines = wrapKoreanText(crit.rationale, 1188 - ratX - 24, 10, 2);
    ratLines.forEach((line, li) => {
      const ly = ratLines.length === 1 ? ry + rowH / 2 + 4 : ry + 16 + li * 14;
      parts.push(`<text x="${ratX + 12}" y="${ly}" fill="${t.ink}" font-size="10" font-family="${sans}">${escapeXml(line)}</text>`);
    });
    bboxes.push({ id: `crit-${ri}`, kind: "cell", x: 12, y: ry, w: 1176, h: rowH });
  });

  // Total Row (dynamically computed from exact weights!)
  const totY = 340;
  parts.push(`<line x1="12" y1="336" x2="1188" y2="336" stroke="${t.navy}" stroke-width="1.2"/>`);
  parts.push(`<rect x="12" y="${totY}" width="${critW}" height="52" rx="4" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<text x="24" y="${totY + 24}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">종합 가중 점수</text>`);
  parts.push(`<text x="24" y="${totY + 42}" fill="${t.muted}" font-size="9" font-family="${mono}">WEIGHTED TOTAL (MAX 5.0)</text>`);

  totals.forEach((tot, i) => {
    const opt = data.options[i];
    const ox = snap4(268 + i * (optW + 8));
    if (opt.recommended) {
      parts.push(`<rect x="${ox + 4}" y="${totY}" width="${optW - 8}" height="52" rx="4" fill="${t.accent}"/>`);
      parts.push(`<text x="${ox + optW / 2}" y="${totY + 24}" fill="#ffffff" font-size="15" font-weight="700" font-family="${mono}" text-anchor="middle">${tot.weightedScore.toFixed(1)} / 5.0 ★</text>`);
      parts.push(`<text x="${ox + optW / 2}" y="${totY + 42}" fill="${t.accentTint}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(opt.summaryNote)}</text>`);
    } else {
      parts.push(`<rect x="${ox}" y="${totY}" width="${optW}" height="52" rx="4" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
      parts.push(`<text x="${ox + optW / 2}" y="${totY + 24}" fill="${t.navy}" font-size="15" font-weight="700" font-family="${mono}" text-anchor="middle">${tot.weightedScore.toFixed(1)} / 5.0</text>`);
      parts.push(`<text x="${ox + optW / 2}" y="${totY + 42}" fill="${t.muted}" font-size="10" font-family="${sans}" text-anchor="middle">${escapeXml(opt.summaryNote)}</text>`);
    }
  });

  parts.push(`<rect x="${ratX}" y="${totY}" width="${1188 - ratX}" height="52" rx="4" fill="${t.positiveTint}" stroke="${t.positive}" stroke-width="1"/>`);
  parts.push(`<text x="${ratX + 12}" y="${totY + 22}" fill="${t.positive}" font-size="11" font-weight="700" font-family="${sans}">${escapeXml(data.recommendationBanner.title)}</text>`);
  parts.push(`<text x="${ratX + 12}" y="${totY + 40}" fill="${t.ink}" font-size="10" font-family="${sans}">${escapeXml(data.recommendationBanner.desc)}</text>`);

  // Legend
  parts.push(`<line x1="12" y1="410" x2="1188" y2="410" stroke="${t.border}" stroke-width="0.8"/>`);
  parts.push(`<text x="16" y="430" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}">HARVEY BALL</text>`);
  const hbLegend: Array<{ x: number; level: 25 | 50 | 75 | 100; label: string }> = [
    { x: 128, level: 100, label: "매우 우수 (5점)" },
    { x: 268, level: 75, label: "우수 (4점)" },
    { x: 384, level: 50, label: "보통 (3점)" },
    { x: 498, level: 25, label: "미흡 (2점)" },
  ];
  for (const l of hbLegend) {
    parts.push(harveyBallSvg(l.x, 426, l.level, l.level >= 75 ? t.navy : l.level === 50 ? t.muted : t.soft));
    parts.push(`<text x="${l.x + 18}" y="430" fill="${t.muted}" font-size="11" font-family="${sans}">${l.label}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

function renderArchitecture(
  data: ArchitectureData,
  t: BrandTokens,
  w: number,
  h: number,
  overrides?: SlideSpec["layoutOverrides"],
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const edges: RoutedEdge[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [markerDefs(t), `<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const maxCol = Math.max(3, ...data.nodes.map((n) => n.col));
  const maxRow = Math.max(1, ...data.nodes.map((n) => n.row));
  const padX = 48;
  const padY = 56;
  const colStep = snap4((w - padX * 2) / (maxCol + 1));
  const rowStep = snap4((h - padY * 2 - 48) / (maxRow + 1));
  const nodeW = Math.min(200, snap4(colStep - 48));
  const nodeH = 72;

  const nodeRects = new Map<string, { x: number; y: number; w: number; h: number; cx: number; cy: number; kind: ArchitectureData["nodes"][number]["kind"] }>();

  for (const node of data.nodes) {
    const ov = overrides?.[node.id];
    const baseX = snap4(padX + node.col * colStep + (colStep - nodeW) / 2);
    const baseY = snap4(padY + node.row * rowStep + (rowStep - nodeH) / 2);
    const x = snap4(baseX + (ov?.dx ?? 0));
    const y = snap4(baseY + (ov?.dy ?? 0));
    const nw = snap4(nodeW + (ov?.dw ?? 0));
    const nh = snap4(nodeH + (ov?.dh ?? 0));
    nodeRects.set(node.id, { x, y, w: nw, h: nh, cx: x + nw / 2, cy: y + nh / 2, kind: node.kind });
  }

  // Zones first
  for (const z of data.zones ?? []) {
    const zx = snap4(padX + z.colStart * colStep + 8);
    const zy = snap4(padY + z.rowStart * rowStep - 12);
    const zw = snap4((z.colEnd - z.colStart + 1) * colStep - 16);
    const zh = snap4((z.rowEnd - z.rowStart + 1) * rowStep + 20);
    parts.push(`<rect x="${zx}" y="${zy}" width="${zw}" height="${zh}" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1" stroke-dasharray="4,3"/>`);
    const lblW = snap4(z.label.length * 6.5 + 20);
    parts.push(`<rect x="${zx + 12}" y="${zy - 8}" width="${lblW}" height="16" rx="2" fill="${t.paper}"/>`);
    parts.push(`<text x="${zx + 12 + lblW / 2}" y="${zy + 4}" fill="${t.muted}" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle" letter-spacing="0.08em">${escapeXml(z.label)}</text>`);
    bboxes.push({ id: z.id, kind: "zone", x: zx, y: zy, w: zw, h: zh });
  }

  // Arrows BEFORE boxes (z-order) with fanned attach points per edge side
  const incomingCounts = new Map<string, string[]>();
  const outgoingCounts = new Map<string, string[]>();
  data.edges.forEach((e, idx) => {
    const keyOut = `${e.from}-out`;
    const keyIn = `${e.to}-in`;
    outgoingCounts.set(keyOut, [...(outgoingCounts.get(keyOut) ?? []), String(idx)]);
    incomingCounts.set(keyIn, [...(incomingCounts.get(keyIn) ?? []), String(idx)]);
  });

  data.edges.forEach((e, idx) => {
    const src = nodeRects.get(e.from);
    const dst = nodeRects.get(e.to);
    if (!src || !dst) return;

    const outList = outgoingCounts.get(`${e.from}-out`) ?? [];
    const inList = incomingCounts.get(`${e.to}-in`) ?? [];
    const outIdx = outList.indexOf(String(idx));
    const inIdx = inList.indexOf(String(idx));

    const sameCol = Math.abs(dst.cx - src.cx) < 24;
    let x1: number, y1: number, x2: number, y2: number;
    let bend: "mid-x" | "mid-y" = "mid-x";

    if (sameCol) {
      const goDown = dst.cy >= src.cy;
      x1 = fanAttachPoints(src.x, src.w, outList.length)[outIdx];
      y1 = goDown ? src.y + src.h : src.y;
      x2 = fanAttachPoints(dst.x, dst.w, inList.length)[inIdx];
      y2 = goDown ? dst.y : dst.y + dst.h;
      bend = "mid-y";
    } else {
      const goRight = dst.cx >= src.cx;
      x1 = goRight ? src.x + src.w : src.x;
      y1 = fanAttachPoints(src.y, src.h, outList.length)[outIdx];
      x2 = goRight ? dst.x : dst.x + dst.w;
      y2 = fanAttachPoints(dst.y, dst.h, inList.length)[inIdx];
      bend = "mid-x";
    }

    const route = orthogonalPath(x1, y1, x2, y2, 8, bend);
    const stroke = e.style === "accent" ? t.accent : e.style === "link" ? t.link : t.muted;
    const mk = e.style === "accent" ? "dd-arrow-accent" : e.style === "link" ? "dd-arrow-link" : "dd-arrow";
    const dash = e.dashed ? ' stroke-dasharray="4,3"' : "";
    parts.push(`<path d="${route.d}" fill="none" stroke="${stroke}" stroke-width="${e.style === "accent" ? 1.5 : 1.2}"${dash} marker-end="url(#${mk})"/>`);

    let labelBox: RoutedEdge["labelBox"];
    if (e.label) {
      const lbl = buildArrowLabelSvg(route.labelAnchor, e.label, t.paper, stroke, 9, t.fontMono);
      parts.push(lbl.svg);
      labelBox = lbl.box;
    }

    edges.push({ id: `edge-${idx}`, from: e.from, to: e.to, segments: route.segments, label: e.label, labelBox });
  });

  // Node boxes
  for (const node of data.nodes) {
    const r = nodeRects.get(node.id)!;
    let fill = t.paper;
    let stroke = t.navy;
    let dash = "";
    let strokeW = 1.2;

    switch (node.kind) {
      case "focal":
        fill = t.accentTint;
        stroke = t.accent;
        strokeW = 1.6;
        break;
      case "store":
        fill = t.surface;
        stroke = t.muted;
        break;
      case "external":
        fill = t.surface;
        stroke = t.soft;
        break;
      case "input":
        fill = t.surface;
        stroke = t.navy;
        break;
      case "optional":
        fill = t.paper;
        stroke = t.soft;
        dash = ' stroke-dasharray="4,3"';
        break;
      case "security":
        fill = t.alertTint;
        stroke = t.alert;
        dash = ' stroke-dasharray="4,4"';
        break;
      default:
        fill = t.paper;
        stroke = t.navy;
    }

    parts.push(`<g data-node-id="${escapeXml(node.id)}" style="cursor:pointer">`);
    parts.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="6" fill="${t.paper}"/>`);
    parts.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"${dash}/>`);
    if (node.tag) {
      const tw = Math.max(36, snap4(node.tag.length * 6.5 + 12));
      parts.push(`<rect x="${r.x + 8}" y="${r.y + 8}" width="${tw}" height="14" rx="2" fill="${t.paper}" stroke="${stroke}" stroke-width="0.8"/>`);
      parts.push(`<text x="${r.x + 8 + tw / 2}" y="${r.y + 18}" fill="${stroke}" font-size="8" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(node.tag)}</text>`);
    }
    parts.push(`<text x="${r.cx}" y="${r.cy + 4}" fill="${node.kind === "focal" ? t.navy : t.ink}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(node.name)}</text>`);
    if (node.sublabel) {
      parts.push(`<text x="${r.cx}" y="${r.cy + 20}" fill="${t.muted}" font-size="9" font-family="${mono}" text-anchor="middle">${escapeXml(node.sublabel)}</text>`);
    }
    parts.push(`</g>`);

    bboxes.push({
      id: node.id,
      kind: "node",
      x: r.x,
      y: r.y,
      w: r.w,
      h: r.h,
      label: node.name,
      fontSize: 12,
      focal: node.kind === "focal",
      draggable: true,
    });
  }

  // Bottom Legend
  parts.push(`<line x1="16" y1="${h - 28}" x2="${w - 16}" y2="${h - 28}" stroke="${t.border}" stroke-width="0.8"/>`);
  parts.push(`<text x="20" y="${h - 10}" fill="${t.muted}" font-size="9" font-weight="600" font-family="${mono}">LEGEND</text>`);
  const leg = [
    { x: 96, fill: t.accentTint, stroke: t.accent, label: "핵심 컴포넌트 (Focal)" },
    { x: 268, fill: t.paper, stroke: t.navy, label: "서비스 / API" },
    { x: 392, fill: t.surface, stroke: t.muted, label: "저장소 / DB" },
    { x: 512, fill: t.alertTint, stroke: t.alert, label: "보안 / 경계" },
  ];
  for (const li of leg) {
    parts.push(`<rect x="${li.x}" y="${h - 20}" width="12" height="12" rx="2" fill="${li.fill}" stroke="${li.stroke}" stroke-width="1.2"/>`);
    parts.push(`<text x="${li.x + 18}" y="${h - 10}" fill="${t.muted}" font-size="10" font-family="${sans}">${li.label}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges };
}

export function renderSlideSvg(slide: SlideSpec, tokens: BrandTokens): RenderResult {
  const w = 1200;
  const h = 440;
  switch (slide.kind) {
    case "as-is-to-be":
      return renderAsIsToBe(slide.data, tokens, w, h);
    case "quadrant":
      return renderQuadrant(slide.data, tokens, w, h);
    case "roadmap-waterfall":
      return renderRoadmapWaterfall(slide.data, tokens, w, h);
    case "value-chain":
      return renderValueChain(slide.data, tokens, w, h);
    case "issue-tree":
      return renderIssueTree(slide.data, tokens, w, h);
    case "harvey-matrix":
      return renderHarveyMatrix(slide.data, tokens, w, h);
    case "architecture":
      return renderArchitecture(slide.data, tokens, w, h, slide.layoutOverrides);
    case "flowchart":
      return renderFlowchart(slide.data, tokens, w, h, slide.layoutOverrides);
    case "sequence":
      return renderSequence(slide.data, tokens, w, h);
    case "gantt":
      return renderGantt(slide.data, tokens, w, h);
    case "org-chart":
      return renderOrgChart(slide.data, tokens, w, h);
    case "bar-chart":
      return renderBarChart(slide.data, tokens, w, h);
    case "loop":
      return renderLoop(slide.data, tokens, w, h);
    case "timeline":
      return renderTimeline(slide.data, tokens, w, h);
    case "funnel":
      return renderFunnel(slide.data, tokens, w, h);
    case "swimlane":
      return renderSwimlane(slide.data, tokens, w, h, slide.layoutOverrides);
    case "kpi-dashboard":
      return renderKpiDashboard(slide.data, tokens, w, h);
    case "comparison-table":
      return renderComparisonTable(slide.data, tokens, w, h);
    case "risk-heatmap":
      return renderRiskHeatmap(slide.data, tokens, w, h);
    case "pyramid-hierarchy":
      return renderPyramidHierarchy(slide.data, tokens, w, h);
    case "venn-synergy":
      return renderVennSynergy(slide.data, tokens, w, h);
    case "swot-matrix":
      return renderSwotMatrix(slide.data, tokens, w, h);
    case "ge-mckinsey-9box":
      return renderGeMcKinsey9Box(slide.data, tokens, w, h);
    case "porter-five-forces":
      return renderPorterFiveForces(slide.data, tokens, w, h);
    case "ansoff-matrix":
      return renderAnsoffMatrix(slide.data, tokens, w, h);
    case "bcg-growth-share":
      return renderBcgGrowthShare(slide.data, tokens, w, h);
    case "mckinsey-7s":
      return renderMcKinsey7S(slide.data, tokens, w, h);
    case "pestel-analysis":
      return renderPestelAnalysis(slide.data, tokens, w, h);
    case "business-model-canvas":
      return renderBusinessModelCanvas(slide.data, tokens, w, h);
    case "balanced-scorecard":
      return renderBalancedScorecard(slide.data, tokens, w, h);
    case "errc-grid":
      return renderErrcGrid(slide.data, tokens, w, h);
    case "raci-matrix":
      return renderRaciMatrix(slide.data, tokens, w, h);
    case "customer-journey":
      return renderCustomerJourney(slide.data, tokens, w, h);
    case "cover-slide":
      return renderCoverSlide(slide.data, tokens, w, h);
    case "agenda-slide":
      return renderAgendaSlide(slide.data, tokens, w, h);
    case "section-divider":
      return renderSectionDivider(slide.data, tokens, w, h);
    case "exec-summary":
      return renderExecSummary(slide.data, tokens, w, h);
    case "kano-model":
      return renderKanoModel(slide.data, tokens, w, h);
    case "kraljic-matrix":
      return renderKraljicMatrix(slide.data, tokens, w, h);
    case "lean-canvas":
      return renderLeanCanvas(slide.data, tokens, w, h);
    case "three-horizons":
      return renderThreeHorizons(slide.data, tokens, w, h);
    case "vrio-matrix":
      return renderVrioMatrix(slide.data, tokens, w, h);
    case "fishbone-ishikawa":
      return renderFishboneIshikawa(slide.data, tokens, w, h);
    case "stakeholder-matrix":
      return renderStakeholderMatrix(slide.data, tokens, w, h);
    case "okr-cascade":
      return renderOkrCascade(slide.data, tokens, w, h);
  }
}
