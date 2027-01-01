import type {
  BrandTokens,
  ComparisonTableData,
  PyramidHierarchyData,
  RiskHeatmapData,
  VennSynergyData,
} from "@diagram-design/ir";
import { escapeXml, snap4 } from "./grid.js";
import type { LayoutBox, RenderResult } from "./renderer-svg.js";

export function renderComparisonTable(
  data: ComparisonTableData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 20;
  const featW = 264;
  const colCount = data.columns.length;
  const colW = snap4((w - padX * 2 - featW) / colCount);
  const tableW = featW + colW * colCount;
  const headerY = 16;
  const headerH = 56;
  const footerH = data.summaryNote ? 40 : 12;
  const rowCount = data.rows.length;
  const rowH = snap4(Math.min(52, (h - headerY - headerH - footerH - 16) / rowCount));

  // Header row
  parts.push(`<rect x="${padX}" y="${headerY}" width="${featW}" height="${headerH}" rx="4" fill="${t.navy}"/>`);
  parts.push(`<text x="${padX + 16}" y="${headerY + 34}" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}">핵심 평가 항목</text>`);

  data.columns.forEach((col, ci) => {
    const cx = snap4(padX + featW + ci * colW);
    const fill = col.recommended ? t.accent : t.navy;
    parts.push(`<rect x="${cx + 4}" y="${headerY}" width="${colW - 8}" height="${headerH}" rx="4" fill="${fill}"/>`);
    parts.push(`<text x="${cx + Math.round(colW / 2)}" y="${headerY + (col.sublabel ? 24 : 34)}" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(col.name)}${col.recommended ? " ★" : ""}</text>`);
    if (col.sublabel) {
      parts.push(`<text x="${cx + Math.round(colW / 2)}" y="${headerY + 42}" fill="${t.accentTint}" font-size="10" font-family="${sans}" text-anchor="middle">${escapeXml(col.sublabel)}</text>`);
    }
    bboxes.push({ id: col.id, kind: "header", x: cx + 4, y: headerY, w: colW - 8, h: headerH, label: col.name, fontSize: 13, focal: col.recommended });
  });

  // Body rows
  data.rows.forEach((row, ri) => {
    const ry = snap4(headerY + headerH + 6 + ri * rowH);
    const rowBg = ri % 2 === 1 ? t.surface : t.paper;
    parts.push(`<rect x="${padX}" y="${ry}" width="${tableW}" height="${rowH - 4}" rx="4" fill="${rowBg}" stroke="${t.border}" stroke-width="0.8"/>`);
    parts.push(`<text x="${padX + 14}" y="${ry + Math.round(rowH / 2) + 3}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(row.feature)}</text>`);

    data.columns.forEach((col, ci) => {
      const cx = snap4(padX + featW + ci * colW);
      const cell = row.cells[ci] ?? { status: "text" as const, text: "-" };
      if (col.recommended) {
        parts.push(`<rect x="${cx + 4}" y="${ry}" width="${colW - 8}" height="${rowH - 4}" rx="3" fill="${t.accentTint}" opacity="0.65"/>`);
      }
      const badgeColor =
        cell.status === "full"
          ? t.positive
          : cell.status === "partial"
            ? "#b45309"
            : cell.status === "none"
              ? t.alert
              : t.navy;
      const prefix =
        cell.status === "full" ? "● " : cell.status === "partial" ? "◐ " : cell.status === "none" ? "✕ " : "";
      parts.push(`<text x="${cx + Math.round(colW / 2)}" y="${ry + Math.round(rowH / 2) + 3}" fill="${badgeColor}" font-size="11" font-weight="${col.recommended || cell.status === "full" ? 700 : 500}" font-family="${sans}" text-anchor="middle">${prefix}${escapeXml(cell.text)}</text>`);
    });
  });

  if (data.summaryNote) {
    const sy = snap4(h - 40);
    parts.push(`<rect x="${padX}" y="${sy}" width="${tableW}" height="32" rx="6" fill="${t.positiveTint}" stroke="${t.positive}" stroke-width="1"/>`);
    parts.push(`<text x="${padX + 16}" y="${sy + 20}" fill="${t.positive}" font-size="11" font-weight="700" font-family="${sans}">핵심 결론 · ${escapeXml(data.summaryNote)}</text>`);
  }

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

export function renderRiskHeatmap(
  data: RiskHeatmapData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Left 3x3 Risk Heatmap Grid
  const gridX = 96;
  const gridY = 36;
  const cellW = 148;
  const cellH = 112;
  const gridW = cellW * 3;
  const gridH = cellH * 3;

  parts.push(`<text x="${gridX + gridW / 2}" y="22" fill="${t.navy}" font-size="11" font-weight="700" font-family="${mono}" text-anchor="middle">리스크 매트릭스 (3×3 SEVERITY)</text>`);

  const cellColor = (imp: number, lik: number) => {
    const score = imp * lik;
    if (score >= 6) return { fill: t.alertTint, stroke: t.alert };
    if (score >= 3) return { fill: "#fef3c7", stroke: "#b45309" };
    return { fill: t.positiveTint, stroke: t.positive };
  };

  for (let row = 0; row < 3; row++) {
    const likelihood = 3 - row; // top=3(High), bottom=1(Low)
    const cy = snap4(gridY + row * cellH);
    parts.push(`<text x="${gridX - 10}" y="${cy + Math.round(cellH / 2) + 4}" fill="${t.muted}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="end">${escapeXml(data.levels[likelihood - 1])}</text>`);
    for (let col = 0; col < 3; col++) {
      const impact = col + 1;
      const cx = snap4(gridX + col * cellW);
      const st = cellColor(impact, likelihood);
      parts.push(`<rect x="${cx}" y="${cy}" width="${cellW - 4}" height="${cellH - 4}" rx="6" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1"/>`);
    }
  }

  // X-axis level labels
  for (let col = 0; col < 3; col++) {
    const cx = snap4(gridX + col * cellW + cellW / 2);
    parts.push(`<text x="${cx}" y="${gridY + gridH + 18}" fill="${t.muted}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.levels[col])}</text>`);
  }
  parts.push(`<text x="${gridX + gridW / 2}" y="${gridY + gridH + 38}" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.xAxisLabel)} →</text>`);
  parts.push(`<text x="20" y="${gridY + gridH / 2}" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle" transform="rotate(-90 20 ${gridY + gridH / 2})">${escapeXml(data.yAxisLabel)} →</text>`);

  // Plot risk pills inside cells
  const cellCounts = new Map<string, number>();
  for (const r of data.risks) {
    const key = `${r.impact}-${r.likelihood}`;
    const idx = cellCounts.get(key) ?? 0;
    cellCounts.set(key, idx + 1);
    const cx = snap4(gridX + (r.impact - 1) * cellW + 12);
    const cy = snap4(gridY + (3 - r.likelihood) * cellH + 12 + idx * 32);
    const pillW = 120;
    const pillH = 26;
    const score = r.impact * r.likelihood;
    const bg = score >= 6 ? t.alert : score >= 3 ? "#b45309" : t.navy;
    parts.push(`<rect x="${cx}" y="${cy}" width="${pillW}" height="${pillH}" rx="13" fill="${bg}"/>`);
    parts.push(`<text x="${cx + pillW / 2}" y="${cy + 17}" fill="#ffffff" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(r.code)}</text>`);
  }

  // Right Risk Mitigation Register
  const regX = 568;
  const regW = w - regX - 20;
  parts.push(`<text x="${regX}" y="22" fill="${t.navy}" font-size="11" font-weight="700" font-family="${mono}">핵심 리스크 및 선제 완화 대책 (MITIGATION)</text>`);
  const itemGap = 8;
  const itemH = snap4(Math.min(64, (h - 48 - itemGap * (data.risks.length - 1)) / data.risks.length));

  data.risks.forEach((r, i) => {
    const ry = snap4(36 + i * (itemH + itemGap));
    const score = r.impact * r.likelihood;
    const stroke = score >= 6 ? t.alert : score >= 3 ? "#b45309" : t.border;
    parts.push(`<rect x="${regX}" y="${ry}" width="${regW}" height="${itemH}" rx="6" fill="${r.focal ? t.alertTint : t.surface}" stroke="${stroke}" stroke-width="${r.focal ? 1.5 : 1}"/>`);
    parts.push(`<rect x="${regX + 10}" y="${ry + 10}" width="44" height="20" rx="4" fill="${score >= 6 ? t.alert : score >= 3 ? "#b45309" : t.navy}"/>`);
    parts.push(`<text x="${regX + 32}" y="${ry + 24}" fill="#ffffff" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(r.code)}</text>`);
    parts.push(`<text x="${regX + 64}" y="${ry + 24}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(r.title)}</text>`);
    parts.push(`<text x="${regX + 64}" y="${ry + itemH - 12}" fill="${t.ink}" font-size="10" font-family="${sans}">대응: ${escapeXml(r.mitigation)}</text>`);
    bboxes.push({ id: r.id, kind: "card", x: regX, y: ry, w: regW, h: itemH, label: r.title, fontSize: 12, focal: r.focal });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

export function renderPyramidHierarchy(
  data: PyramidHierarchyData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const n = data.tiers.length;
  const pyrCenterX = 328;
  const topY = 20;
  const gap = 10;
  const tierH = snap4((h - topY * 2 - gap * (n - 1)) / n);
  const minW = 148;
  const maxW = 560;

  data.tiers.forEach((tier, i) => {
    const y = snap4(topY + i * (tierH + gap));
    const topRatio = i / n;
    const botRatio = (i + 1) / n;
    const wTop = snap4(minW + (maxW - minW) * topRatio);
    const wBot = snap4(minW + (maxW - minW) * botRatio);

    const xTL = snap4(pyrCenterX - wTop / 2);
    const xTR = snap4(pyrCenterX + wTop / 2);
    const xBL = snap4(pyrCenterX - wBot / 2);
    const xBR = snap4(pyrCenterX + wBot / 2);

    const fill = tier.focal ? t.accent : t.navy;
    const opacity = tier.focal ? "1" : String(Math.max(0.65, 1 - i * 0.08));

    parts.push(`<polygon points="${xTL},${y} ${xTR},${y} ${xBR},${y + tierH} ${xBL},${y + tierH}" fill="${fill}" opacity="${opacity}"/>`);
    parts.push(`<text x="${pyrCenterX}" y="${y + Math.round(tierH / 2) - 4}" fill="${t.accentTint}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(tier.levelTag)}</text>`);
    parts.push(`<text x="${pyrCenterX}" y="${y + Math.round(tierH / 2) + 16}" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(tier.title)}</text>`);

    // Right explanatory KPI card
    const cardX = 648;
    const cardW = w - cardX - 20;
    parts.push(`<line x1="${xBR + 6}" y1="${y + Math.round(tierH / 2)}" x2="${cardX - 6}" y2="${y + Math.round(tierH / 2)}" stroke="${tier.focal ? t.accent : t.border}" stroke-width="1.2" stroke-dasharray="3,3"/>`);
    parts.push(`<rect x="${cardX}" y="${y}" width="${cardW}" height="${tierH}" rx="6" fill="${tier.focal ? t.accentTint : t.surface}" stroke="${tier.focal ? t.accent : t.border}" stroke-width="${tier.focal ? 1.5 : 1}"/>`);
    parts.push(`<text x="${cardX + 16}" y="${y + 28}" fill="${t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(tier.title)}</text>`);
    parts.push(`<text x="${cardX + 16}" y="${y + 50}" fill="${t.ink}" font-size="11" font-family="${sans}">${escapeXml(tier.subtitle)}</text>`);
    parts.push(`<rect x="${cardX + cardW - 156}" y="${y + 12}" width="144" height="24" rx="4" fill="${tier.focal ? t.accent : t.navy}"/>`);
    parts.push(`<text x="${cardX + cardW - 84}" y="${y + 28}" fill="#ffffff" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(tier.kpi)}</text>`);

    bboxes.push({ id: tier.id, kind: "card", x: cardX, y, w: cardW, h: tierH, label: tier.title, fontSize: 13, focal: tier.focal });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

export function renderVennSynergy(
  data: VennSynergyData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const cx = 420;
  const cy = 212;
  const r = 132;
  const isThree = data.circles.length === 3;

  const centers = isThree
    ? [
        { x: cx, y: cy - 58 },
        { x: cx - 76, y: cy + 54 },
        { x: cx + 76, y: cy + 54 },
      ]
    : [
        { x: cx - 72, y: cy },
        { x: cx + 72, y: cy },
      ];

  const palette = [
    { fill: t.navy, tint: t.surface, stroke: t.navy },
    { fill: t.accent, tint: t.accentTint, stroke: t.accent },
    { fill: t.positive, tint: t.positiveTint, stroke: t.positive },
  ];

  // Draw translucent circles
  data.circles.forEach((c, i) => {
    const pt = centers[i];
    const pal = palette[i % palette.length];
    parts.push(`<circle cx="${pt.x}" cy="${pt.y}" r="${r}" fill="${pal.fill}" fill-opacity="0.14" stroke="${pal.stroke}" stroke-width="${c.focal ? 2.4 : 1.6}"/>`);
    const labelY = isThree && i === 0 ? pt.y - 44 : pt.y + (isThree ? 36 : 0);
    const labelX = isThree && i === 0 ? pt.x : pt.x + (i === 1 ? -28 : 28);
    parts.push(`<text x="${labelX}" y="${labelY}" fill="${pal.stroke}" font-size="13" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(c.title)}</text>`);
    parts.push(`<text x="${labelX}" y="${labelY + 18}" fill="${t.muted}" font-size="10" font-family="${sans}" text-anchor="middle">${escapeXml(c.subtitle)}</text>`);
  });

  // Central Convergence Synergy Pill
  const hubW = 144;
  const hubH = 56;
  const hubX = snap4(cx - hubW / 2);
  const hubY = snap4(cy - hubH / 2 + (isThree ? 12 : 0));
  parts.push(`<rect x="${hubX}" y="${hubY}" width="${hubW}" height="${hubH}" rx="10" fill="${t.navy}"/>`);
  parts.push(`<text x="${cx}" y="${hubY + 24}" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.centerTitle)}</text>`);
  parts.push(`<text x="${cx}" y="${hubY + 42}" fill="${t.accentTint}" font-size="9.5" font-family="${mono}" text-anchor="middle">${escapeXml(data.centerSubtitle)}</text>`);
  bboxes.push({ id: "venn-center", kind: "node", x: hubX, y: hubY, w: hubW, h: hubH, label: data.centerTitle, fontSize: 12 });

  // Right Pillar Detail Cards
  const cardX = 684;
  const cardW = w - cardX - 20;
  const cardGap = 12;
  const bannerH = data.outcomeBanner ? 44 : 0;
  const cardH = snap4((h - 32 - bannerH - cardGap * (data.circles.length - 1) - (bannerH ? 12 : 0)) / data.circles.length);

  data.circles.forEach((c, i) => {
    const pal = palette[i % palette.length];
    const y = snap4(16 + i * (cardH + cardGap));
    parts.push(`<rect x="${cardX}" y="${y}" width="${cardW}" height="${cardH}" rx="8" fill="${c.focal ? pal.tint : t.surface}" stroke="${pal.stroke}" stroke-width="${c.focal ? 1.6 : 1}"/>`);
    parts.push(`<rect x="${cardX}" y="${y}" width="6" height="${cardH}" rx="3" fill="${pal.stroke}"/>`);
    parts.push(`<text x="${cardX + 18}" y="${y + 26}" fill="${t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(c.title)} · ${escapeXml(c.subtitle)}</text>`);
    c.bullets.forEach((b, bi) => {
      parts.push(`<text x="${cardX + 18}" y="${y + 48 + bi * 20}" fill="${t.ink}" font-size="11" font-family="${sans}">• ${escapeXml(b)}</text>`);
    });
    bboxes.push({ id: c.id, kind: "card", x: cardX, y, w: cardW, h: cardH, label: c.title, fontSize: 13, focal: c.focal });
  });

  if (data.outcomeBanner) {
    const by = snap4(h - 56);
    parts.push(`<rect x="${cardX}" y="${by}" width="${cardW}" height="40" rx="6" fill="${t.navy}"/>`);
    parts.push(`<text x="${cardX + 16}" y="${by + 25}" fill="#ffffff" font-size="11.5" font-weight="700" font-family="${sans}">★ ${escapeXml(data.outcomeBanner)}</text>`);
  }

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}
