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
import { escapeXml, snap4 } from "./grid.js";
import { wrapKoreanText } from "./metrics.js";
import type { LayoutBox, RenderResult } from "./renderer-svg.js";

function renderWrappedLines(
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  fontSize: number,
  lineHeight: number,
  fill: string,
  fontFamily: string,
  maxLines = 2,
  opts: { anchor?: "start" | "middle" | "end"; weight?: number } = {},
): string {
  const lines = wrapKoreanText(text, maxWidth, fontSize, maxLines);
  return lines
    .map(
      (line, idx) =>
        `<text x="${x}" y="${startY + idx * lineHeight}" fill="${fill}" font-size="${fontSize}" font-weight="${opts.weight ?? 500}" font-family="${fontFamily}" text-anchor="${opts.anchor ?? "start"}">${escapeXml(line)}</text>`,
    )
    .join("");
}

/**
 * 22. SWOT Analysis & TOWS Strategic Response Matrix
 */
export function renderSwotMatrix(
  data: SwotMatrixData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 20;
  const topY = 12;
  const hasTows = Boolean(data.towsStrategies && data.towsStrategies.length > 0);
  const towsH = hasTows ? 68 : 0;
  const gridH = h - topY - towsH - (hasTows ? 20 : 12);
  const gap = 12;
  const cellW = snap4((w - padX * 2 - gap) / 2);
  const cellH = snap4((gridH - gap) / 2);

  const quads = [
    { key: "S", col: 0, row: 0, box: data.strengths, accent: t.positive, tint: t.positiveTint },
    { key: "W", col: 1, row: 0, box: data.weaknesses, accent: t.alert, tint: t.alertTint },
    { key: "O", col: 0, row: 1, box: data.opportunities, accent: t.accent, tint: t.accentTint },
    { key: "T", col: 1, row: 1, box: data.threats, accent: t.navy, tint: t.surface },
  ];

  for (const q of quads) {
    const x = snap4(padX + q.col * (cellW + gap));
    const y = snap4(topY + q.row * (cellH + gap));
    parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="8" fill="${t.paper}" stroke="${q.accent}" stroke-width="1.4"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="32" rx="8" fill="${q.tint}"/>`);
    parts.push(`<rect x="${x}" y="${y + 24}" width="${cellW}" height="8" fill="${q.tint}"/>`);
    parts.push(`<rect x="${x + 12}" y="${y + 6}" width="22" height="20" rx="5" fill="${q.accent}"/>`);
    parts.push(`<text x="${x + 23}" y="${y + 20}" fill="#ffffff" font-size="12" font-weight="700" font-family="${mono}" text-anchor="middle">${q.key}</text>`);
    parts.push(`<text x="${x + 44}" y="${y + 21}" fill="${t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(q.box.title)}</text>`);

    const itemSpacing = Math.min(34, Math.floor((cellH - 44) / Math.max(1, q.box.items.length)));
    q.box.items.forEach((item, idx) => {
      const iy = y + 50 + idx * itemSpacing;
      parts.push(`<circle cx="${x + 18}" cy="${iy - 4}" r="3" fill="${q.accent}"/>`);
      parts.push(
        renderWrappedLines(item, x + 28, iy, cellW - 42, 11, 14, t.ink, sans, 2),
      );
    });

    bboxes.push({ id: `swot-${q.key}`, kind: "card", x, y, w: cellW, h: cellH, label: q.box.title, fontSize: 13 });
  }

  if (hasTows && data.towsStrategies) {
    const ty = snap4(h - towsH - 8);
    const count = data.towsStrategies.length;
    const tw = snap4((w - padX * 2 - gap * (count - 1)) / count);
    data.towsStrategies.forEach((st, idx) => {
      const tx = snap4(padX + idx * (tw + gap));
      const badgeColor =
        st.code === "SO" ? t.accent : st.code === "WO" ? t.positive : st.code === "ST" ? t.navy : t.alert;
      parts.push(`<rect x="${tx}" y="${ty}" width="${tw}" height="${towsH}" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
      parts.push(`<rect x="${tx + 10}" y="${ty + 10}" width="32" height="18" rx="4" fill="${badgeColor}"/>`);
      parts.push(`<text x="${tx + 26}" y="${ty + 23}" fill="#ffffff" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${st.code}</text>`);
      parts.push(renderWrappedLines(st.text, tx + 10, ty + 44, tw - 20, 10.5, 14, t.ink, sans, 2));
      bboxes.push({ id: `tows-${st.code}`, kind: "card", x: tx, y: ty, w: tw, h: towsH, label: st.code, fontSize: 10.5 });
    });
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 23. GE-McKinsey / BCG 9-Box Portfolio Matrix (3x3)
 */
export function renderGeMcKinsey9Box(
  data: GeMcKinsey9BoxData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const gridX = 128;
  const gridY = 48;
  const gridW = 684;
  const gridH = 348;
  const cellW = snap4(gridW / 3);
  const cellH = snap4(gridH / 3);

  // Axis headers
  parts.push(`<text x="${gridX + gridW / 2}" y="20" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.xAxisLabel)}</text>`);
  parts.push(`<text x="26" y="${gridY + gridH / 2}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle" transform="rotate(-90 26 ${gridY + gridH / 2})">${escapeXml(data.yAxisLabel)}</text>`);

  data.xLevels.forEach((lbl, ci) => {
    parts.push(`<text x="${gridX + ci * cellW + cellW / 2}" y="38" fill="${t.muted}" font-size="10.5" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(lbl)}</text>`);
  });
  data.yLevels.forEach((lbl, ri) => {
    parts.push(`<text x="${gridX - 10}" y="${gridY + ri * cellH + cellH / 2 + 4}" fill="${t.muted}" font-size="10.5" font-weight="600" font-family="${sans}" text-anchor="end">${escapeXml(lbl)}</text>`);
  });

  // 3x3 cells colored by GE diagonal zone (row + col <= 1: invest, == 2: select, >= 3: harvest)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const cx = gridX + col * cellW;
      const cy = gridY + row * cellH;
      const sum = row + col;
      const fill = sum <= 1 ? t.accentTint : sum === 2 ? t.surface : t.alertTint;
      const zoneTag = sum <= 1 ? "INVEST" : sum === 2 ? "SELECT" : "HARVEST";
      parts.push(`<rect x="${cx}" y="${cy}" width="${cellW}" height="${cellH}" fill="${fill}" stroke="${t.border}" stroke-width="1"/>`);
      parts.push(`<text x="${cx + cellW - 8}" y="${cy + 15}" fill="${t.muted}" font-size="8.5" font-weight="700" font-family="${mono}" text-anchor="end" opacity="0.7">${zoneTag}</text>`);
    }
  }
  parts.push(`<rect x="${gridX}" y="${gridY}" width="${gridW}" height="${gridH}" fill="none" stroke="${t.navy}" stroke-width="1.6"/>`);

  // Plot business unit bubbles (4px snapped with deterministic pill repulsion so labels never collide)
  const placedPills: Array<{ x: number; y: number; w: number; h: number }> = [];
  for (const unit of data.units) {
    // strength 3.0 = left (col 0), 0.1 = right (col 2)
    const nx = (3 - unit.strength) / 3;
    const ny = (3 - unit.attractiveness) / 3;
    const r = unit.size === "lg" ? 24 : unit.size === "md" ? 20 : 16;
    const bx = snap4(gridX + Math.max(0.1, Math.min(0.9, nx)) * gridW);
    const by = snap4(gridY + Math.max(0.12, Math.min(0.84, ny)) * gridH);
    const fill = unit.zone === "invest" ? t.accent : unit.zone === "select" ? t.navy : t.alert;
    const pillW = 104;
    const pillH = 20;
    let pillX = snap4(Math.max(gridX + 4, Math.min(gridX + gridW - pillW - 4, bx - pillW / 2)));
    let pillY = snap4(by + r - 2);
    for (const prev of placedPills) {
      const xOverlap = pillX < prev.x + prev.w + 8 && pillX + pillW + 8 > prev.x;
      const yOverlap = pillY < prev.y + prev.h + 6 && pillY + pillH + 6 > prev.y;
      if (xOverlap && yOverlap) {
        // Prefer nudging pill right/down or above bubble cleanly
        const aboveY = snap4(by - r - pillH - 4);
        if (aboveY >= gridY + 4) {
          pillY = aboveY;
        } else {
          pillY = snap4(prev.y + prev.h + 8);
        }
      }
    }
    placedPills.push({ x: pillX, y: pillY, w: pillW, h: pillH });
    parts.push(`<circle cx="${bx}" cy="${by}" r="${r}" fill="${fill}" fill-opacity="0.92" stroke="#ffffff" stroke-width="2"/>`);
    parts.push(`<text x="${bx}" y="${by + 4}" fill="#ffffff" font-size="9.5" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(unit.revenueLabel)}</text>`);
    parts.push(`<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="4" fill="${t.paper}" stroke="${fill}" stroke-width="1"/>`);
    parts.push(`<text x="${pillX + pillW / 2}" y="${pillY + 14}" fill="${t.navy}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(unit.name)}</text>`);
    bboxes.push({ id: unit.id, kind: "card", x: pillX, y: pillY, w: pillW, h: pillH, label: unit.name, fontSize: 10 });
  }

  // Right Strategic Prescription Panel
  const px = gridX + gridW + 24;
  const pw = w - px - 20;
  parts.push(`<rect x="${px}" y="${gridY}" width="${pw}" height="${gridH}" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<text x="${px + 16}" y="${gridY + 26}" fill="${t.navy}" font-size="12.5" font-weight="700" font-family="${sans}">포트폴리오 자원배분 원칙</text>`);

  const zones = [
    {
      key: "invest" as const,
      color: t.accent,
      tint: t.accentTint,
      title: data.zoneLabels?.invest ?? "집중 투자 · 성장",
      count: data.units.filter((u) => u.zone === "invest").map((u) => u.name).join(" · "),
    },
    {
      key: "select" as const,
      color: t.navy,
      tint: t.paper,
      title: data.zoneLabels?.select ?? "선택적 육성 · 유지",
      count: data.units.filter((u) => u.zone === "select").map((u) => u.name).join(" · "),
    },
    {
      key: "harvest" as const,
      color: t.alert,
      tint: t.alertTint,
      title: data.zoneLabels?.harvest ?? "수확 · 구조조정",
      count: data.units.filter((u) => u.zone === "harvest").map((u) => u.name).join(" · "),
    },
  ];

  zones.forEach((z, idx) => {
    const zy = gridY + 46 + idx * 94;
    parts.push(`<rect x="${px + 14}" y="${zy}" width="${pw - 28}" height="82" rx="6" fill="${z.tint}" stroke="${z.color}" stroke-width="1.2"/>`);
    parts.push(`<circle cx="${px + 28}" cy="${zy + 20}" r="5" fill="${z.color}"/>`);
    parts.push(`<text x="${px + 40}" y="${zy + 24}" fill="${t.navy}" font-size="11.5" font-weight="700" font-family="${sans}">${escapeXml(z.title)}</text>`);
    parts.push(renderWrappedLines(z.count || "-", px + 24, zy + 46, pw - 48, 10.5, 14, t.ink, sans, 2));
  });

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 24. Porter's Five Forces Industry Structure Analysis
 */
export function renderPorterFiveForces(
  data: PorterFiveForcesData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [
    `<defs><marker id="porter-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 Z" fill="${t.navy}"/></marker></defs>`,
    `<rect width="${w}" height="${h}" fill="${t.paper}"/>`,
  ];

  const renderForceCard = (
    id: string,
    force: PorterFiveForcesData["rivalry"],
    x: number,
    y: number,
    cw: number,
    ch: number,
    isCenter = false,
  ) => {
    const levelColor = force.level === "high" ? t.alert : force.level === "medium" ? "#b45309" : t.positive;
    const levelLabel = force.level === "high" ? "높음" : force.level === "medium" ? "중간" : "낮음";
    const bg = isCenter ? t.accentTint : t.paper;
    const stroke = isCenter ? t.accent : t.navy;
    parts.push(`<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="8" fill="${bg}" stroke="${stroke}" stroke-width="${isCenter ? 2 : 1.2}"/>`);
    parts.push(`<text x="${x + 14}" y="${y + 24}" fill="${t.navy}" font-size="12.5" font-weight="700" font-family="${sans}">${escapeXml(force.title)}</text>`);
    parts.push(`<rect x="${x + cw - 56}" y="${y + 10}" width="44" height="18" rx="9" fill="${levelColor}"/>`);
    parts.push(`<text x="${x + cw - 34}" y="${y + 22}" fill="#ffffff" font-size="9.5" font-weight="700" font-family="${sans}" text-anchor="middle">${levelLabel}</text>`);

    // 5-segment score bar
    for (let s = 0; s < 5; s++) {
      parts.push(`<rect x="${x + 14 + s * 22}" y="${y + 34}" width="18" height="5" rx="2" fill="${s < force.score ? levelColor : t.border}"/>`);
    }
    parts.push(`<text x="${x + 128}" y="${y + 40}" fill="${t.muted}" font-size="9.5" font-family="${mono}">${force.score}.0 / 5.0</text>`);

    force.drivers.slice(0, 2).forEach((d, idx) => {
      const dy = y + 58 + idx * 24;
      parts.push(`<circle cx="${x + 18}" cy="${dy - 3}" r="2.5" fill="${stroke}"/>`);
      parts.push(renderWrappedLines(d, x + 26, dy, cw - 38, 10, 12, t.ink, sans, 2));
    });

    bboxes.push({ id, kind: "card", x, y, w: cw, h: ch, label: force.title, fontSize: 12.5, focal: isCenter });
  };

  const centerW = 340;
  const centerH = 120;
  const cx = snap4((w - centerW) / 2);
  const cy = 140;

  const topW = 360;
  const topH = 104;
  const topX = snap4((w - topW) / 2);
  const topY = 12;

  const botY = 284;
  const sideW = 344;
  const sideH = 120;
  const leftX = 24;
  const rightX = w - 24 - sideW;

  renderForceCard("f-top", data.newEntrants, topX, topY, topW, topH);
  renderForceCard("f-center", data.rivalry, cx, cy, centerW, centerH, true);
  renderForceCard("f-bottom", data.substitutes, topX, botY, topW, topH);
  renderForceCard("f-left", data.supplierPower, leftX, cy, sideW, sideH);
  renderForceCard("f-right", data.buyerPower, rightX, cy, sideW, sideH);

  // Connecting arrows into center
  const midX = w / 2;
  const midY = cy + centerH / 2;
  parts.push(`<line x1="${midX}" y1="${topY + topH + 2}" x2="${midX}" y2="${cy - 4}" stroke="${t.navy}" stroke-width="1.6" marker-end="url(#porter-arr)"/>`);
  parts.push(`<line x1="${midX}" y1="${botY - 2}" x2="${midX}" y2="${cy + centerH + 4}" stroke="${t.navy}" stroke-width="1.6" marker-end="url(#porter-arr)"/>`);
  parts.push(`<line x1="${leftX + sideW + 2}" y1="${midY}" x2="${cx - 4}" y2="${midY}" stroke="${t.navy}" stroke-width="1.6" marker-end="url(#porter-arr)"/>`);
  parts.push(`<line x1="${rightX - 2}" y1="${midY}" x2="${cx + centerW + 4}" y2="${midY}" stroke="${t.navy}" stroke-width="1.6" marker-end="url(#porter-arr)"/>`);

  if (data.verdict) {
    parts.push(`<rect x="24" y="${h - 36}" width="${w - 48}" height="28" rx="6" fill="${t.navy}"/>`);
    parts.push(`<text x="${w / 2}" y="${h - 18}" fill="#ffffff" font-size="11.5" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.verdict)}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 25. Ansoff Growth Strategy Matrix (2x2)
 */
export function renderAnsoffMatrix(
  data: AnsoffMatrixData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const leftAxisW = 148;
  const topAxisH = 40;
  const padX = 20;
  const gap = 12;
  const cellW = snap4((w - padX * 2 - leftAxisW - gap) / 2);
  const cellH = snap4((h - topAxisH - 20 - gap) / 2);

  // Column headers
  data.xHeader.forEach((lbl, ci) => {
    const hx = snap4(padX + leftAxisW + ci * (cellW + gap));
    parts.push(`<rect x="${hx}" y="8" width="${cellW}" height="32" rx="6" fill="${t.navy}"/>`);
    parts.push(`<text x="${hx + cellW / 2}" y="28" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(lbl)}</text>`);
  });

  // Row headers
  data.yHeader.forEach((lbl, ri) => {
    const hy = snap4(topAxisH + 8 + ri * (cellH + gap));
    parts.push(`<rect x="${padX}" y="${hy}" width="${leftAxisW - 10}" height="${cellH}" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
    parts.push(`<text x="${padX + (leftAxisW - 10) / 2}" y="${hy + cellH / 2 + 4}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(lbl)}</text>`);
  });

  const cells = [
    { key: "pen", col: 0, row: 0, cell: data.penetration },
    { key: "prod", col: 1, row: 0, cell: data.productDev },
    { key: "mkt", col: 0, row: 1, cell: data.marketDev },
    { key: "div", col: 1, row: 1, cell: data.diversification },
  ];

  for (const { key, col, row, cell } of cells) {
    const x = snap4(padX + leftAxisW + col * (cellW + gap));
    const y = snap4(topAxisH + 8 + row * (cellH + gap));
    const riskColor = cell.riskLevel === "low" ? t.positive : cell.riskLevel === "medium" ? t.accent : t.alert;
    parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="8" fill="${cell.focal ? t.accentTint : t.paper}" stroke="${cell.focal ? t.accent : t.border}" stroke-width="${cell.focal ? 1.8 : 1.1}"/>`);
    parts.push(`<text x="${x + 16}" y="${y + 26}" fill="${t.navy}" font-size="13.5" font-weight="700" font-family="${sans}">${escapeXml(cell.title)}</text>`);
    parts.push(`<rect x="${x + 16}" y="${y + 36}" width="126" height="18" rx="9" fill="${riskColor}"/>`);
    parts.push(`<text x="${x + 79}" y="${y + 48}" fill="#ffffff" font-size="9.5" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(cell.badge)}</text>`);
    parts.push(`<text x="${x + cellW - 16}" y="${y + 26}" fill="${t.accent}" font-size="12" font-weight="700" font-family="${mono}" text-anchor="end">${escapeXml(cell.targetShare)}</text>`);

    cell.initiatives.slice(0, 3).forEach((init, idx) => {
      const iy = y + 76 + idx * 32;
      parts.push(`<circle cx="${x + 20}" cy="${iy - 4}" r="3" fill="${riskColor}"/>`);
      parts.push(renderWrappedLines(init, x + 30, iy, cellW - 44, 11, 14, t.ink, sans, 2));
    });

    bboxes.push({ id: `ansoff-${key}`, kind: "card", x, y, w: cellW, h: cellH, label: cell.title, fontSize: 13.5, focal: cell.focal });
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 26. BCG Growth-Share Matrix (Star / Question Mark / Cash Cow / Dog)
 */
export function renderBcgGrowthShare(
  data: BcgGrowthShareData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const gx = 92;
  const gy = 34;
  const gw = w - gx - 32;
  const gh = data.cashFlowNote ? h - gy - 54 : h - gy - 24;
  const halfW = snap4(gw / 2);
  const halfH = snap4(gh / 2);

  // Axes
  parts.push(`<text x="${gx + gw / 2}" y="20" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.xAxisLabel)}</text>`);
  parts.push(`<text x="24" y="${gy + gh / 2}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle" transform="rotate(-90 24 ${gy + gh / 2})">${escapeXml(data.yAxisLabel)}</text>`);

  // 4 Quadrant background panels
  const qConfigs = [
    { x: gx, y: gy, fill: t.accentTint, label: data.quadrantLabels.star, color: t.accent },
    { x: gx + halfW, y: gy, fill: t.surface, label: data.quadrantLabels.question, color: "#b45309" },
    { x: gx, y: gy + halfH, fill: t.positiveTint, label: data.quadrantLabels.cashCow, color: t.positive },
    { x: gx + halfW, y: gy + halfH, fill: t.alertTint, label: data.quadrantLabels.dog, color: t.alert },
  ];

  for (const qc of qConfigs) {
    parts.push(`<rect x="${qc.x}" y="${qc.y}" width="${halfW}" height="${halfH}" fill="${qc.fill}" stroke="${t.border}" stroke-width="1"/>`);
    parts.push(`<text x="${qc.x + 14}" y="${qc.y + 22}" fill="${qc.color}" font-size="11" font-weight="700" font-family="${mono}">${escapeXml(qc.label)}</text>`);
  }

  // Outer border + crisp midlines
  parts.push(`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="none" stroke="${t.navy}" stroke-width="1.6"/>`);
  parts.push(`<line x1="${gx + halfW}" y1="${gy}" x2="${gx + halfW}" y2="${gy + gh}" stroke="${t.navy}" stroke-width="1.2" stroke-dasharray="5 4"/>`);
  parts.push(`<line x1="${gx}" y1="${gy + halfH}" x2="${gx + gw}" y2="${gy + halfH}" stroke="${t.navy}" stroke-width="1.2" stroke-dasharray="5 4"/>`);

  // Plot SBU bubbles (4px snapped with legible pill badges)
  for (const u of data.units) {
    const r = u.size === "lg" ? 24 : u.size === "md" ? 20 : 16;
    const bx = snap4(gx + u.share * gw);
    const by = snap4(gy + (1 - u.growth) * gh);
    const fill =
      u.quadrant === "star" ? t.accent : u.quadrant === "cashCow" ? t.positive : u.quadrant === "question" ? "#b45309" : t.alert;
    const pillW = 108;
    const pillH = 20;
    const pillX = snap4(bx - pillW / 2);
    const pillY = snap4(by + r - 4);
    parts.push(`<circle cx="${bx}" cy="${by}" r="${r}" fill="${fill}" fill-opacity="0.92" stroke="#ffffff" stroke-width="2"/>`);
    parts.push(`<text x="${bx}" y="${by + 4}" fill="#ffffff" font-size="9.5" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(u.revenueLabel)}</text>`);
    parts.push(`<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="4" fill="${t.paper}" stroke="${fill}" stroke-width="1"/>`);
    parts.push(`<text x="${bx}" y="${pillY + 14}" fill="${t.navy}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(u.name)}</text>`);
    bboxes.push({ id: u.id, kind: "card", x: pillX, y: pillY, w: pillW, h: pillH, label: u.name, fontSize: 10 });
  }

  if (data.cashFlowNote) {
    parts.push(`<rect x="${gx}" y="${h - 36}" width="${gw}" height="28" rx="6" fill="${t.navy}"/>`);
    parts.push(`<text x="${gx + gw / 2}" y="${h - 18}" fill="#ffffff" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.cashFlowNote)}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 27. McKinsey 7S Organizational Alignment Framework
 */
export function renderMcKinsey7S(
  data: McKinsey7SData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const cx = w / 2;
  const cy = 196;
  const nodeW = 248;
  const nodeH = 82;

  // 6 outer positions arranged in a balanced consulting hexagon around center Shared Values
  const coords = [
    { x: cx - nodeW / 2, y: 12 }, // Top: Strategy
    { x: 56, y: 92 }, // Upper-Left: Structure
    { x: w - 56 - nodeW, y: 92 }, // Upper-Right: Systems
    { x: 56, y: 232 }, // Lower-Left: Style
    { x: w - 56 - nodeW, y: 232 }, // Lower-Right: Staff
    { x: cx - nodeW / 2, y: 312 }, // Bottom: Skills
  ];

  const centers = coords.map((c) => ({ x: c.x + nodeW / 2, y: c.y + nodeH / 2 }));

  // Subtle mesh connecting outer ring and center hub
  for (let i = 0; i < centers.length; i++) {
    parts.push(`<line x1="${cx}" y1="${cy}" x2="${centers[i].x}" y2="${centers[i].y}" stroke="${t.accent}" stroke-width="1.6" stroke-opacity="0.55"/>`);
  }
  const ringOrder = [0, 2, 4, 5, 3, 1];
  for (let i = 0; i < ringOrder.length; i++) {
    const a = centers[ringOrder[i]];
    const b = centers[ringOrder[(i + 1) % ringOrder.length]];
    parts.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${t.border}" stroke-width="1.3" stroke-dasharray="4 3"/>`);
  }

  // Draw 6 outer S cards
  data.elements.forEach((el, idx) => {
    const pos = coords[idx];
    const isHard = el.group === "hard";
    const statusColor = el.status === "aligned" ? t.positive : el.status === "priority" ? t.alert : "#b45309";
    const statusText = el.status === "aligned" ? "정렬" : el.status === "priority" ? "우선개선" : "격차";
    const stroke = isHard ? t.navy : t.accent;
    parts.push(`<rect x="${pos.x}" y="${pos.y}" width="${nodeW}" height="${nodeH}" rx="8" fill="${t.paper}" stroke="${stroke}" stroke-width="1.4"/>`);
    parts.push(`<rect x="${pos.x + 10}" y="${pos.y + 8}" width="46" height="16" rx="4" fill="${isHard ? t.navy : t.accent}"/>`);
    parts.push(`<text x="${pos.x + 33}" y="${pos.y + 19}" fill="#ffffff" font-size="8.5" font-weight="700" font-family="${mono}" text-anchor="middle">${isHard ? "HARD S" : "SOFT S"}</text>`);
    parts.push(`<rect x="${pos.x + nodeW - 58}" y="${pos.y + 8}" width="48" height="16" rx="8" fill="${statusColor}"/>`);
    parts.push(`<text x="${pos.x + nodeW - 34}" y="${pos.y + 19}" fill="#ffffff" font-size="8.5" font-weight="700" font-family="${sans}" text-anchor="middle">${statusText}</text>`);
    parts.push(`<text x="${pos.x + 12}" y="${pos.y + 42}" fill="${t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(el.label)} <tspan fill="${t.muted}" font-size="10" font-weight="500">(${escapeXml(el.enLabel)})</tspan></text>`);
    parts.push(renderWrappedLines(el.summary, pos.x + 12, pos.y + 58, nodeW - 24, 10, 12, t.ink, sans, 2));
    bboxes.push({ id: el.id, kind: "card", x: pos.x, y: pos.y, w: nodeW, h: nodeH, label: el.label, fontSize: 13 });
  });

  // Central Shared Values Hub
  const hubW = 244;
  const hubH = 92;
  const hx = snap4(cx - hubW / 2);
  const hy = snap4(cy - hubH / 2);
  parts.push(`<rect x="${hx}" y="${hy}" width="${hubW}" height="${hubH}" rx="12" fill="${t.navy}" stroke="${t.accent}" stroke-width="2.2"/>`);
  parts.push(`<text x="${cx}" y="${hy + 22}" fill="${t.accentTint}" font-size="9.5" font-weight="700" font-family="${mono}" text-anchor="middle">CORE · SHARED VALUES</text>`);
  parts.push(`<text x="${cx}" y="${hy + 44}" fill="#ffffff" font-size="15" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.sharedValues.label)}</text>`);
  parts.push(renderWrappedLines(data.sharedValues.summary, cx, hy + 64, hubW - 24, 10, 13, "#e2e8f0", sans, 2, { anchor: "middle" }));
  bboxes.push({ id: data.sharedValues.id, kind: "card", x: hx, y: hy, w: hubW, h: hubH, label: data.sharedValues.label, fontSize: 15, focal: true });

  if (data.alignmentNote) {
    parts.push(`<text x="${cx}" y="${h - 10}" fill="${t.muted}" font-size="10.5" font-family="${sans}" text-anchor="middle">${escapeXml(data.alignmentNote)}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 28. PESTEL Macro-Environmental Analysis (6 Pillars)
 */
export function renderPestelAnalysis(
  data: PestelAnalysisData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 16;
  const gap = 10;
  const colW = snap4((w - padX * 2 - gap * 5) / 6);
  const cardH = h - 28;

  data.factors.forEach((f, idx) => {
    const x = snap4(padX + idx * (colW + gap));
    const y = 14;
    const impColor = f.impact === "positive" ? t.positive : f.impact === "risk" ? t.alert : t.muted;
    const impText = f.impact === "positive" ? "기회 · 순풍" : f.impact === "risk" ? "리스크 · 압력" : "중립 · 모니터링";

    parts.push(`<rect x="${x}" y="${y}" width="${colW}" height="${cardH}" rx="8" fill="${t.paper}" stroke="${t.border}" stroke-width="1.1"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="${colW}" height="64" rx="8" fill="${t.navy}"/>`);
    parts.push(`<rect x="${x}" y="${y + 54}" width="${colW}" height="10" fill="${t.navy}"/>`);
    parts.push(`<text x="${x + colW / 2}" y="${y + 30}" fill="#ffffff" font-size="20" font-weight="800" font-family="${mono}" text-anchor="middle">${escapeXml(f.code)}</text>`);
    parts.push(`<text x="${x + colW / 2}" y="${y + 52}" fill="${t.accentTint}" font-size="11.5" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(f.title)}</text>`);

    // Impact badge
    parts.push(`<rect x="${x + 12}" y="${y + 76}" width="${colW - 24}" height="22" rx="11" fill="${impColor}"/>`);
    parts.push(`<text x="${x + colW / 2}" y="${y + 91}" fill="#ffffff" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${impText}</text>`);

    // Macro points
    f.points.slice(0, 3).forEach((pt, pi) => {
      const py = y + 120 + pi * 58;
      parts.push(`<circle cx="${x + 14}" cy="${py - 3}" r="2.5" fill="${t.accent}"/>`);
      parts.push(renderWrappedLines(pt, x + 22, py, colW - 32, 10.5, 14, t.ink, sans, 3));
    });

    // Bottom Strategic Response box
    const ay = y + cardH - 86;
    parts.push(`<rect x="${x + 8}" y="${ay}" width="${colW - 16}" height="76" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="0.9"/>`);
    parts.push(`<text x="${x + 16}" y="${ay + 18}" fill="${t.accent}" font-size="9.5" font-weight="700" font-family="${mono}">대응 전략</text>`);
    parts.push(renderWrappedLines(f.action, x + 16, ay + 36, colW - 32, 10.5, 14, t.navy, sans, 3, { weight: 600 }));

    bboxes.push({ id: `pestel-${f.code}`, kind: "card", x, y, w: colW, h: cardH, label: f.title, fontSize: 11.5 });
  });

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 29. Business Model Canvas (Osterwalder 9-Block Grid)
 */
export function renderBusinessModelCanvas(
  data: BusinessModelCanvasData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 16;
  const topY = 12;
  const gap = 8;
  const upperH = 284;
  const lowerH = h - topY - upperH - gap - 12;
  const colW = snap4((w - padX * 2 - gap * 4) / 5);
  const halfUpperH = snap4((upperH - gap) / 2);
  const halfLowerW = snap4((w - padX * 2 - gap) / 2);

  const drawBlock = (
    id: string,
    block: BusinessModelCanvasData["keyPartners"],
    x: number,
    y: number,
    bw: number,
    bh: number,
  ) => {
    const fill = block.focal ? t.accentTint : t.paper;
    const stroke = block.focal ? t.accent : t.border;
    parts.push(`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${block.focal ? 1.6 : 1}"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="${bw}" height="26" rx="6" fill="${block.focal ? t.accent : t.navy}"/>`);
    parts.push(`<rect x="${x}" y="${y + 18}" width="${bw}" height="8" fill="${block.focal ? t.accent : t.navy}"/>`);
    parts.push(`<text x="${x + 10}" y="${y + 17}" fill="#ffffff" font-size="11" font-weight="700" font-family="${sans}">${escapeXml(block.title)}</text>`);

    const step = Math.min(34, Math.floor((bh - 34) / Math.max(1, block.items.length)));
    block.items.forEach((it, idx) => {
      const iy = y + 42 + idx * step;
      parts.push(`<circle cx="${x + 12}" cy="${iy - 3}" r="2.2" fill="${block.focal ? t.accent : t.navy}"/>`);
      parts.push(renderWrappedLines(it, x + 20, iy, bw - 38, 10, 12.5, t.ink, sans, 2));
    });

    bboxes.push({ id, kind: "card", x, y, w: bw, h: bh, label: block.title, fontSize: 11, focal: block.focal });
  };

  // 5 Upper columns
  drawBlock("bmc-kp", data.keyPartners, padX, topY, colW, upperH);
  drawBlock("bmc-ka", data.keyActivities, padX + (colW + gap), topY, colW, halfUpperH);
  drawBlock("bmc-kr", data.keyResources, padX + (colW + gap), topY + halfUpperH + gap, colW, halfUpperH);
  drawBlock("bmc-vp", data.valuePropositions, padX + (colW + gap) * 2, topY, colW, upperH);
  drawBlock("bmc-cr", data.customerRelationships, padX + (colW + gap) * 3, topY, colW, halfUpperH);
  drawBlock("bmc-ch", data.channels, padX + (colW + gap) * 3, topY + halfUpperH + gap, colW, halfUpperH);
  drawBlock("bmc-cs", data.customerSegments, padX + (colW + gap) * 4, topY, colW, upperH);

  // 2 Bottom blocks
  const botY = topY + upperH + gap;
  drawBlock("bmc-cost", data.costStructure, padX, botY, halfLowerW, lowerH);
  drawBlock("bmc-rev", data.revenueStreams, padX + halfLowerW + gap, botY, halfLowerW, lowerH);

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 30. Balanced Scorecard (BSC 4-Perspective Strategy Map)
 */
export function renderBalancedScorecard(
  data: BalancedScorecardData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [
    `<defs><marker id="bsc-up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 Z" fill="${t.accent}"/></marker></defs>`,
    `<rect width="${w}" height="${h}" fill="${t.paper}"/>`,
  ];

  const padX = 20;
  const topY = 12;
  const gapY = 14;
  const rowH = snap4((h - topY * 2 - gapY * 3) / 4);
  const labelW = 196;

  data.perspectives.forEach((p, ri) => {
    const ry = snap4(topY + ri * (rowH + gapY));
    const toneColor =
      p.tone === "navy" ? t.navy : p.tone === "accent" ? t.accent : p.tone === "positive" ? t.positive : t.muted;

    // Left perspective header pill
    parts.push(`<rect x="${padX}" y="${ry}" width="${labelW}" height="${rowH}" rx="8" fill="${toneColor}"/>`);
    parts.push(`<text x="${padX + 16}" y="${ry + 28}" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" opacity="0.88">${escapeXml(p.enName)}</text>`);
    parts.push(`<text x="${padX + 16}" y="${ry + 54}" fill="#ffffff" font-size="14" font-weight="700" font-family="${sans}">${escapeXml(p.name)}</text>`);

    // Objective cards across right side
    const areaX = padX + labelW + 14;
    const areaW = w - areaX - padX;
    const count = p.objectives.length;
    const objGap = 12;
    const objW = snap4((areaW - objGap * (count - 1)) / count);

    p.objectives.forEach((obj, oi) => {
      const ox = snap4(areaX + oi * (objW + objGap));
      parts.push(`<rect x="${ox}" y="${ry}" width="${objW}" height="${rowH}" rx="8" fill="${obj.focal ? t.accentTint : t.surface}" stroke="${obj.focal ? toneColor : t.border}" stroke-width="${obj.focal ? 1.6 : 1}"/>`);
      parts.push(`<text x="${ox + 14}" y="${ry + 30}" fill="${t.navy}" font-size="12.5" font-weight="700" font-family="${sans}">${escapeXml(obj.title)}</text>`);
      parts.push(`<rect x="${ox + 14}" y="${ry + 44}" width="${objW - 28}" height="24" rx="5" fill="${t.paper}" stroke="${t.border}" stroke-width="0.8"/>`);
      parts.push(`<text x="${ox + 22}" y="${ry + 60}" fill="${toneColor}" font-size="11" font-weight="700" font-family="${mono}">${escapeXml(obj.kpi)}</text>`);
      bboxes.push({ id: `${p.id}-${oi}`, kind: "card", x: ox, y: ry, w: objW, h: rowH, label: obj.title, fontSize: 12.5, focal: obj.focal });
    });

    // Upward causal arrows between rows
    if (ri > 0) {
      const arrowX1 = padX + labelW + 14 + areaW * 0.22;
      const arrowX2 = padX + labelW + 14 + areaW * 0.5;
      const arrowX3 = padX + labelW + 14 + areaW * 0.78;
      for (const ax of [arrowX1, arrowX2, arrowX3]) {
        parts.push(`<line x1="${ax}" y1="${ry - 1}" x2="${ax}" y2="${ry - gapY + 3}" stroke="${t.accent}" stroke-width="1.5" marker-end="url(#bsc-up)"/>`);
      }
    }
  });

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 31. Blue Ocean ERRC 4-Actions Grid
 */
export function renderErrcGrid(
  data: ErrcGridData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 20;
  const topY = 12;
  const noteH = data.valueInnovationNote ? 38 : 0;
  const gap = 12;
  const cellW = snap4((w - padX * 2 - gap) / 2);
  const cellH = snap4((h - topY - noteH - (noteH ? 24 : 12) - gap) / 2);

  const quads = [
    { key: "elim", col: 0, row: 0, icon: "✕", color: t.alert, tint: t.alertTint, box: data.eliminate },
    { key: "red", col: 1, row: 0, icon: "↓", color: "#b45309", tint: t.surface, box: data.reduce },
    { key: "raise", col: 0, row: 1, icon: "↑", color: t.positive, tint: t.positiveTint, box: data.raise },
    { key: "create", col: 1, row: 1, icon: "★", color: t.accent, tint: t.accentTint, box: data.create },
  ];

  for (const q of quads) {
    const x = snap4(padX + q.col * (cellW + gap));
    const y = snap4(topY + q.row * (cellH + gap));
    parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="8" fill="${t.paper}" stroke="${q.color}" stroke-width="1.5"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="44" rx="8" fill="${q.tint}"/>`);
    parts.push(`<rect x="${x}" y="${y + 34}" width="${cellW}" height="10" fill="${q.tint}"/>`);
    parts.push(`<circle cx="${x + 24}" cy="${y + 22}" r="12" fill="${q.color}"/>`);
    parts.push(`<text x="${x + 24}" y="${y + 26}" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${q.icon}</text>`);
    parts.push(`<text x="${x + 44}" y="${y + 21}" fill="${t.navy}" font-size="13.5" font-weight="700" font-family="${sans}">${escapeXml(q.box.title)}</text>`);
    parts.push(`<text x="${x + 44}" y="${y + 36}" fill="${t.muted}" font-size="10" font-family="${sans}">${escapeXml(q.box.subtitle)}</text>`);

    const step = Math.min(36, Math.floor((cellH - 56) / Math.max(1, q.box.items.length)));
    q.box.items.forEach((it, idx) => {
      const iy = y + 64 + idx * step;
      parts.push(`<circle cx="${x + 18}" cy="${iy - 4}" r="3" fill="${q.color}"/>`);
      parts.push(renderWrappedLines(it, x + 28, iy, cellW - 42, 11, 14, t.ink, sans, 2));
    });

    bboxes.push({ id: `errc-${q.key}`, kind: "card", x, y, w: cellW, h: cellH, label: q.box.title, fontSize: 13.5 });
  }

  if (data.valueInnovationNote) {
    parts.push(`<rect x="${padX}" y="${h - 38}" width="${w - padX * 2}" height="30" rx="6" fill="${t.navy}"/>`);
    parts.push(`<text x="${w / 2}" y="${h - 19}" fill="#ffffff" font-size="11.5" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.valueInnovationNote)}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 32. RACI Governance Responsibility Matrix
 */
export function renderRaciMatrix(
  data: RaciMatrixData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 20;
  const headerY = 14;
  const headerH = 44;
  const phaseW = 104;
  const taskW = 356;
  const roleCount = data.roles.length;
  const roleW = snap4((w - padX * 2 - phaseW - taskW) / roleCount);
  const totalW = phaseW + taskW + roleW * roleCount;
  const footerH = data.governanceNote ? 38 : 10;
  const rowH = snap4(Math.min(52, (h - headerY - headerH - footerH - 18) / data.tasks.length));

  // Header
  parts.push(`<rect x="${padX}" y="${headerY}" width="${totalW}" height="${headerH}" rx="6" fill="${t.navy}"/>`);
  parts.push(`<text x="${padX + 14}" y="${headerY + 27}" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}">단계</text>`);
  parts.push(`<text x="${padX + phaseW + 12}" y="${headerY + 27}" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}">핵심 산출물 · 의사결정</text>`);
  data.roles.forEach((role, ri) => {
    const rx = padX + phaseW + taskW + ri * roleW + roleW / 2;
    parts.push(`<text x="${rx}" y="${headerY + 27}" fill="#ffffff" font-size="11.5" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(role)}</text>`);
  });

  // Rows
  data.tasks.forEach((task, ti) => {
    const ry = snap4(headerY + headerH + 6 + ti * rowH);
    parts.push(`<rect x="${padX}" y="${ry}" width="${totalW}" height="${rowH - 4}" rx="5" fill="${ti % 2 === 1 ? t.surface : t.paper}" stroke="${t.border}" stroke-width="0.8"/>`);
    parts.push(`<text x="${padX + 14}" y="${ry + rowH / 2 + 2}" fill="${t.accent}" font-size="10.5" font-weight="700" font-family="${mono}">${escapeXml(task.phase)}</text>`);
    parts.push(`<text x="${padX + phaseW + 12}" y="${ry + rowH / 2 + 2}" fill="${t.navy}" font-size="12" font-weight="600" font-family="${sans}">${escapeXml(task.deliverable)}</text>`);

    data.roles.forEach((_, ri) => {
      const code = task.assignments[ri] ?? "-";
      const cx = padX + phaseW + taskW + ri * roleW + roleW / 2;
      const cy = ry + (rowH - 4) / 2;
      if (code === "-") {
        parts.push(`<text x="${cx}" y="${cy + 4}" fill="${t.muted}" font-size="11" font-family="${mono}" text-anchor="middle">—</text>`);
      } else {
        const bg = code === "A" ? t.alert : code === "R" ? t.accent : code === "C" ? t.positive : t.surface;
        const fg = code === "I" ? t.muted : "#ffffff";
        parts.push(`<rect x="${cx - 16}" y="${cy - 12}" width="32" height="24" rx="12" fill="${bg}" ${code === "I" ? `stroke="${t.border}"` : ""}/>`);
        parts.push(`<text x="${cx}" y="${cy + 4}" fill="${fg}" font-size="11.5" font-weight="700" font-family="${mono}" text-anchor="middle">${code}</text>`);
      }
    });

    bboxes.push({ id: task.id, kind: "card", x: padX, y: ry, w: totalW, h: rowH - 4, label: task.deliverable, fontSize: 12 });
  });

  if (data.governanceNote) {
    parts.push(`<rect x="${padX}" y="${h - 34}" width="${totalW}" height="26" rx="5" fill="${t.surface}" stroke="${t.border}" stroke-width="0.9"/>`);
    parts.push(`<text x="${padX + 14}" y="${h - 17}" fill="${t.muted}" font-size="10.5" font-weight="600" font-family="${sans}">${escapeXml(data.governanceNote)}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

/**
 * 33. Customer Journey Map (Stages + Touchpoints + Smooth Emotion Curve + Pain/Opportunity)
 */
export function renderCustomerJourney(
  data: CustomerJourneyData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 20;
  const labelW = 112;
  const count = data.stages.length;
  const gap = 8;
  const colW = snap4((w - padX * 2 - labelW - gap * (count - 1)) / count);

  // Persona strip
  parts.push(`<rect x="${padX}" y="10" width="${w - padX * 2}" height="30" rx="6" fill="${t.navy}"/>`);
  parts.push(`<text x="${padX + 14}" y="29" fill="${t.accentTint}" font-size="10" font-weight="700" font-family="${mono}">PERSONA</text>`);
  parts.push(`<text x="${padX + 86}" y="29" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(data.persona)}</text>`);

  const stageY = 48;
  const stageH = 44;
  const touchY = 98;
  const touchH = 38;
  const curveY = 142;
  const curveH = 96;
  const painY = 244;
  const painH = 88;
  const oppY = 338;
  const oppH = 90;

  // Row lane labels
  const lanes = [
    { y: stageY, h: stageH, label: "여정 단계", fill: t.surface },
    { y: touchY, h: touchH, label: "핵심 접점", fill: t.surface },
    { y: curveY, h: curveH, label: "감정 곡선", fill: t.surface },
    { y: painY, h: painH, label: "페인포인트", fill: t.alertTint },
    { y: oppY, h: oppH, label: "개선 기회", fill: t.accentTint },
  ];
  for (const ln of lanes) {
    parts.push(`<rect x="${padX}" y="${ln.y}" width="${labelW - 8}" height="${ln.h}" rx="6" fill="${ln.fill}" stroke="${t.border}" stroke-width="0.9"/>`);
    parts.push(`<text x="${padX + (labelW - 8) / 2}" y="${ln.y + ln.h / 2 + 4}" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">${ln.label}</text>`);
  }

  // Emotion curve background
  parts.push(`<rect x="${padX + labelW}" y="${curveY}" width="${w - padX * 2 - labelW}" height="${curveH}" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="0.9"/>`);
  parts.push(`<line x1="${padX + labelW + 10}" y1="${curveY + curveH / 2}" x2="${w - padX - 10}" y2="${curveY + curveH / 2}" stroke="${t.border}" stroke-dasharray="4 3"/>`);

  const curvePts: Array<{ x: number; y: number; emotion: number; focal?: boolean }> = [];

  data.stages.forEach((st, idx) => {
    const x = snap4(padX + labelW + idx * (colW + gap));
    const cx = x + colW / 2;

    // Stage header
    parts.push(`<rect x="${x}" y="${stageY}" width="${colW}" height="${stageH}" rx="6" fill="${st.focal ? t.accent : t.navy}"/>`);
    parts.push(`<text x="${cx}" y="${stageY + 26}" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(st.name)}</text>`);

    // Touchpoint
    parts.push(`<rect x="${x}" y="${touchY}" width="${colW}" height="${touchH}" rx="6" fill="${t.paper}" stroke="${t.border}" stroke-width="0.9"/>`);
    parts.push(`<text x="${cx}" y="${touchY + 23}" fill="${t.navy}" font-size="11" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(st.touchpoint)}</text>`);

    // Emotion point (5 = top, 1 = bottom)
    const ey = snap4(curveY + 18 + ((5 - st.emotion) / 4) * (curveH - 36));
    curvePts.push({ x: cx, y: ey, emotion: st.emotion, focal: st.focal });

    // Pain point
    parts.push(`<rect x="${x}" y="${painY}" width="${colW}" height="${painH}" rx="6" fill="${st.focal ? t.alertTint : t.paper}" stroke="${st.focal ? t.alert : t.border}" stroke-width="${st.focal ? 1.3 : 0.9}"/>`);
    parts.push(renderWrappedLines(st.painPoint, x + 10, painY + 24, colW - 20, 10.5, 14, t.ink, sans, 4));

    // Opportunity
    parts.push(`<rect x="${x}" y="${oppY}" width="${colW}" height="${oppH}" rx="6" fill="${st.focal ? t.accentTint : t.paper}" stroke="${st.focal ? t.accent : t.border}" stroke-width="${st.focal ? 1.3 : 0.9}"/>`);
    parts.push(renderWrappedLines(st.opportunity, x + 10, oppY + 24, colW - 20, 10.5, 14, t.navy, sans, 4, { weight: 600 }));

    bboxes.push({ id: st.id, kind: "card", x, y: stageY, w: colW, h: stageH, label: st.name, fontSize: 12, focal: st.focal });
  });

  // Smooth SVG Bezier emotion curve
  if (curvePts.length >= 2) {
    let d = `M ${curvePts[0].x} ${curvePts[0].y}`;
    for (let i = 1; i < curvePts.length; i++) {
      const p0 = curvePts[i - 1];
      const p1 = curvePts[i];
      const mx = (p0.x + p1.x) / 2;
      d += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    parts.push(`<path d="${d}" fill="none" stroke="${t.accent}" stroke-width="2.6"/>`);
    for (const pt of curvePts) {
      const dotColor = pt.emotion <= 2 ? t.alert : pt.emotion >= 4 ? t.positive : "#b45309";
      parts.push(`<circle cx="${pt.x}" cy="${pt.y}" r="11" fill="${dotColor}" stroke="#ffffff" stroke-width="2"/>`);
      parts.push(`<text x="${pt.x}" y="${pt.y + 3.5}" fill="#ffffff" font-size="9.5" font-weight="700" font-family="${mono}" text-anchor="middle">${pt.emotion}</text>`);
    }
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}
