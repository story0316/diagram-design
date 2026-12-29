import {
  renderDomainIconSvg,
  type BrandTokens,
  type FunnelData,
  type KpiDashboardData,
  type LayoutOverride,
  type SwimlaneData,
  type TimelineData,
} from "@diagram-design/ir";
import { escapeXml, snap4 } from "./grid.js";
import { buildArrowLabelSvg, orthogonalPath } from "./router.js";
import type { LayoutBox, RenderResult, RoutedEdge } from "./renderer-svg.js";

function phase3MarkerDefs(t: BrandTokens): string {
  return [
    "<defs>",
    `<marker id="arr-p3-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1,1.5 L8.5,5 L1,8.5 Z" fill="${t.navy}"/></marker>`,
    `<marker id="arr-p3-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1,1.5 L8.5,5 L1,8.5 Z" fill="${t.accent}"/></marker>`,
    "</defs>",
  ].join("");
}

export function renderTimeline(
  data: TimelineData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const n = data.phases.length;
  const padX = 20;
  const gap = 16;
  const cardW = snap4((w - padX * 2 - gap * (n - 1)) / n);
  const spineY = 76;

  // Horizontal timeline spine
  parts.push(
    `<line x1="${padX + 24}" y1="${spineY}" x2="${w - padX - 24}" y2="${spineY}" stroke="${t.navy}" stroke-width="3"/>`,
  );

  data.phases.forEach((ph, i) => {
    const x = snap4(padX + i * (cardW + gap));
    const cx = snap4(x + cardW / 2);
    const fill = ph.focal ? t.accentTint : t.surface;
    const stroke = ph.focal ? t.accent : t.navy;

    // Period pill above spine
    const pillW = Math.min(cardW - 16, 152);
    const pillX = snap4(cx - pillW / 2);
    parts.push(
      `<rect x="${pillX}" y="16" width="${pillW}" height="28" rx="14" fill="${ph.focal ? t.accent : t.navy}"/>`,
    );
    parts.push(
      `<text x="${cx}" y="34" fill="#ffffff" font-size="11" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(ph.period)}</text>`,
    );

    // Connector tick + node circle on spine
    parts.push(`<line x1="${cx}" y1="44" x2="${cx}" y2="${spineY}" stroke="${stroke}" stroke-width="1.5"/>`);
    parts.push(
      `<circle cx="${cx}" cy="${spineY}" r="14" fill="${t.paper}" stroke="${stroke}" stroke-width="2.4"/>`,
    );
    parts.push(
      `<text x="${cx}" y="${spineY + 4}" fill="${stroke}" font-size="11" font-weight="700" font-family="${mono}" text-anchor="middle">0${i + 1}</text>`,
    );
    parts.push(`<line x1="${cx}" y1="${spineY + 14}" x2="${cx}" y2="112" stroke="${stroke}" stroke-width="1.5"/>`);

    // Phase card
    const cardY = 112;
    const cardH = 228;
    parts.push(
      `<rect x="${x}" y="${cardY}" width="${cardW}" height="${cardH}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${ph.focal ? 1.8 : 1.2}"/>`,
    );
    parts.push(`<rect x="${x}" y="${cardY}" width="${cardW}" height="6" rx="3" fill="${stroke}"/>`);

    // Optional domain icon + title
    const hasIcon = Boolean(ph.icon);
    if (ph.icon) {
      parts.push(renderDomainIconSvg(ph.icon, x + 14, cardY + 20, 20, stroke));
    }
    parts.push(
      `<text x="${x + (hasIcon ? 42 : 14)}" y="${cardY + 35}" fill="${t.navy}" font-size="14" font-weight="700" font-family="${sans}">${escapeXml(ph.title)}</text>`,
    );

    // Bullet items
    ph.items.forEach((item, idx) => {
      const iy = cardY + 68 + idx * 34;
      parts.push(`<circle cx="${x + 18}" cy="${iy - 4}" r="3" fill="${stroke}"/>`);
      parts.push(
        `<text x="${x + 28}" y="${iy}" fill="${t.ink}" font-size="11" font-family="${sans}">${escapeXml(item)}</text>`,
      );
    });

    // KPI strip inside card bottom
    if (ph.kpi) {
      parts.push(
        `<rect x="${x + 12}" y="${cardY + cardH - 44}" width="${cardW - 24}" height="32" rx="4" fill="${t.paper}" stroke="${t.border}" stroke-width="1"/>`,
      );
      parts.push(
        `<text x="${x + 20}" y="${cardY + cardH - 24}" fill="${ph.focal ? t.accent : t.navy}" font-size="11" font-weight="700" font-family="${mono}">KPI · ${escapeXml(ph.kpi)}</text>`,
      );
    }

    // Milestone Stage-Gate box below card
    const msY = 356;
    const msH = 60;
    parts.push(
      `<rect x="${x}" y="${msY}" width="${cardW}" height="${msH}" rx="6" fill="${ph.focal ? t.navy : t.paper}" stroke="${stroke}" stroke-width="1.2"/>`,
    );
    parts.push(
      `<text x="${x + 12}" y="${msY + 22}" fill="${ph.focal ? t.accentTint : t.muted}" font-size="9" font-weight="700" font-family="${mono}">STAGE-GATE ${i + 1}</text>`,
    );
    parts.push(
      `<text x="${x + 12}" y="${msY + 44}" fill="${ph.focal ? "#ffffff" : t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(ph.milestone)}</text>`,
    );

    bboxes.push({
      id: ph.id,
      kind: "card",
      x,
      y: cardY,
      w: cardW,
      h: cardH,
      label: ph.title,
      fontSize: 14,
      focal: ph.focal,
    });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

export function renderFunnel(
  data: FunnelData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const n = data.stages.length;
  const maxVal = Math.max(1, data.stages[0].value, ...data.stages.map((s) => s.value));
  const funnelCenterX = 560;
  const maxBarW = 520;
  const minBarW = 136;
  const topY = 40;
  const rowGap = 12;
  const rowH = snap4(Math.min(64, (h - topY - 24 - rowGap * (n - 1)) / n));

  // Column headings
  parts.push(`<text x="24" y="24" fill="${t.muted}" font-size="10" font-weight="700" font-family="${mono}">단계 (STAGE)</text>`);
  parts.push(`<text x="${funnelCenterX}" y="24" fill="${t.muted}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">전환 규모 (${escapeXml(data.unit)})</text>`);
  parts.push(`<text x="900" y="24" fill="${t.muted}" font-size="10" font-weight="700" font-family="${mono}">단계 전환 / 누적 비율</text>`);
  parts.push(`<line x1="20" y1="32" x2="${w - 20}" y2="32" stroke="${t.border}" stroke-width="1"/>`);

  data.stages.forEach((st, i) => {
    const y = snap4(topY + i * (rowH + rowGap));
    const ratio = st.value / maxVal;
    const barW = snap4(Math.max(minBarW, ratio * maxBarW));
    const nextVal = i < n - 1 ? data.stages[i + 1].value : st.value * 0.85;
    const bottomW = snap4(Math.max(minBarW - 24, (nextVal / maxVal) * maxBarW));
    const xTopLeft = snap4(funnelCenterX - barW / 2);
    const xTopRight = snap4(funnelCenterX + barW / 2);
    const xBotLeft = snap4(funnelCenterX - bottomW / 2);
    const xBotRight = snap4(funnelCenterX + bottomW / 2);

    const fill = st.focal ? t.accent : t.navy;
    const cumPct = ((st.value / data.stages[0].value) * 100).toFixed(1);
    const stepPct =
      i === 0 ? "100.0" : ((st.value / data.stages[i - 1].value) * 100).toFixed(1);

    // Left label block
    parts.push(
      `<text x="24" y="${y + 24}" fill="${st.focal ? t.accent : t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(st.label)}</text>`,
    );
    if (st.sublabel) {
      parts.push(
        `<text x="24" y="${y + 44}" fill="${t.muted}" font-size="10" font-family="${sans}">${escapeXml(st.sublabel)}</text>`,
      );
    }

    // Trapezoid funnel segment
    parts.push(
      `<polygon points="${xTopLeft},${y} ${xTopRight},${y} ${xBotRight},${y + rowH} ${xBotLeft},${y + rowH}" fill="${fill}" opacity="${st.focal ? "1" : String(Math.max(0.55, 1 - i * 0.1))}"/>`,
    );
    parts.push(
      `<text x="${funnelCenterX}" y="${y + Math.round(rowH / 2) + 5}" fill="#ffffff" font-size="15" font-weight="700" font-family="${mono}" text-anchor="middle">${st.value.toLocaleString("en-US")} ${escapeXml(data.unit)}</text>`,
    );

    // Right conversion callout card
    const rx = 860;
    const rw = 320;
    parts.push(
      `<rect x="${rx}" y="${y + 4}" width="${rw}" height="${rowH - 8}" rx="6" fill="${st.focal ? t.accentTint : t.surface}" stroke="${st.focal ? t.accent : t.border}" stroke-width="${st.focal ? 1.4 : 1}"/>`,
    );
    parts.push(
      `<text x="${rx + 14}" y="${y + 26}" fill="${st.focal ? t.accent : t.navy}" font-size="12" font-weight="700" font-family="${mono}">단계 ${stepPct}% · 누적 ${cumPct}%</text>`,
    );
    if (st.conversionNote) {
      parts.push(
        `<text x="${rx + 14}" y="${y + 44}" fill="${t.ink}" font-size="10" font-family="${sans}">${escapeXml(st.conversionNote)}</text>`,
      );
    }

    // Dashed guide line from trapezoid to right callout
    parts.push(
      `<line x1="${xTopRight + 6}" y1="${y + Math.round(rowH / 2)}" x2="${rx - 4}" y2="${y + Math.round(rowH / 2)}" stroke="${t.border}" stroke-width="1" stroke-dasharray="3,3"/>`,
    );

    bboxes.push({
      id: st.id,
      kind: "bar",
      x: xTopLeft,
      y,
      w: barW,
      h: rowH,
      label: `${st.value.toLocaleString("en-US")} ${data.unit}`,
      fontSize: 15,
      isMono: true,
      focal: st.focal,
    });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

export function renderSwimlane(
  data: SwimlaneData,
  t: BrandTokens,
  w: number,
  h: number,
  overrides?: Record<string, LayoutOverride>,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const edges: RoutedEdge[] = [];
  const sans = escapeXml(t.fontSans);
  const parts: string[] = [
    phase3MarkerDefs(t),
    `<rect width="${w}" height="${h}" fill="${t.paper}"/>`,
  ];

  const laneCount = data.lanes.length;
  const headerW = 168;
  const laneX = 16;
  const laneW = w - 32;
  const laneGap = 12;
  const laneH = snap4((h - 24 - laneGap * (laneCount - 1)) / laneCount);

  const laneYMap = new Map<string, number>();

  // 1. Draw lanes
  data.lanes.forEach((lane, i) => {
    const ly = snap4(12 + i * (laneH + laneGap));
    laneYMap.set(lane.id, ly);

    parts.push(
      `<rect x="${laneX}" y="${ly}" width="${laneW}" height="${laneH}" rx="6" fill="${lane.focal ? t.accentTint : t.surface}" stroke="${lane.focal ? t.accent : t.border}" stroke-width="${lane.focal ? 1.4 : 1}"/>`,
    );
    parts.push(
      `<rect x="${laneX}" y="${ly}" width="${headerW}" height="${laneH}" rx="6" fill="${lane.focal ? t.accent : t.navy}"/>`,
    );
    parts.push(
      `<text x="${laneX + 14}" y="${ly + Math.round(laneH / 2) - (lane.role ? 4 : -4)}" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(lane.name)}</text>`,
    );
    if (lane.role) {
      parts.push(
        `<text x="${laneX + 14}" y="${ly + Math.round(laneH / 2) + 16}" fill="${t.accentTint}" font-size="10" font-family="${sans}">${escapeXml(lane.role)}</text>`,
      );
    }
  });

  // 2. Position steps in grid columns
  const maxCol = Math.max(2, ...data.steps.map((s) => s.col));
  const areaX = laneX + headerW + 24;
  const areaW = laneW - headerW - 44;
  const colSlotW = areaW / (maxCol + 1);
  const stepW = snap4(Math.min(208, colSlotW - 28));
  const stepH = snap4(Math.min(80, laneH - 28));

  const posMap = new Map<string, { x: number; y: number; w: number; h: number }>();

  for (const step of data.steps) {
    const ly = laneYMap.get(step.laneId) ?? 12;
    const ov = overrides?.[step.id];
    const x = snap4(areaX + step.col * colSlotW + (colSlotW - stepW) / 2 + (ov?.dx ?? 0));
    const y = snap4(ly + (laneH - stepH) / 2 + (ov?.dy ?? 0));
    posMap.set(step.id, { x, y, w: stepW, h: stepH });
  }

  // 3. Draw orthogonal handoff arrows first
  data.handoffs.forEach((hf, idx) => {
    const a = posMap.get(hf.from);
    const b = posMap.get(hf.to);
    if (!a || !b) return;

    const isAccent = hf.style === "accent";
    const stroke = isAccent ? t.accent : t.navy;
    const marker = isAccent ? "url(#arr-p3-accent)" : "url(#arr-p3-navy)";

    let sx: number;
    let sy: number;
    let tx: number;
    let ty: number;
    let pref: "mid-x" | "mid-y" = "mid-x";

    if (Math.abs(a.x - b.x) < 24) {
      // Vertical handoff in same column
      sx = a.x + a.w / 2;
      tx = b.x + b.w / 2;
      if (b.y > a.y) {
        sy = a.y + a.h;
        ty = b.y;
      } else {
        sy = a.y;
        ty = b.y + b.h;
      }
      pref = "mid-y";
    } else if (b.x > a.x) {
      sx = a.x + a.w;
      sy = a.y + a.h / 2;
      tx = b.x;
      ty = b.y + b.h / 2;
    } else {
      sx = a.x;
      sy = a.y + a.h / 2;
      tx = b.x + b.w;
      ty = b.y + b.h / 2;
    }

    const route = orthogonalPath(sx, sy, tx, ty, 8, pref);
    parts.push(
      `<path d="${route.d}" fill="none" stroke="${stroke}" stroke-width="${isAccent ? 1.8 : 1.4}" marker-end="${marker}"/>`,
    );
    let labelBox: { x: number; y: number; w: number; h: number } | undefined;
    if (hf.label) {
      const lbl = buildArrowLabelSvg(route.labelAnchor, hf.label, t.paper, stroke, 9.5, t.fontSans);
      parts.push(lbl.svg);
      labelBox = lbl.box;
    }
    edges.push({ id: `hf-${idx}`, from: hf.from, to: hf.to, segments: route.segments, label: hf.label, labelBox });
  });

  // 4. Draw step cards on top
  for (const step of data.steps) {
    const pos = posMap.get(step.id);
    if (!pos) continue;
    const fill = t.paper;
    const stroke = step.focal ? t.accent : t.navy;

    parts.push(
      `<g data-node-id="${escapeXml(step.id)}" style="cursor:pointer">`,
    );
    parts.push(
      `<rect x="${pos.x}" y="${pos.y}" width="${pos.w}" height="${pos.h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${step.focal ? 1.8 : 1.2}"/>`,
    );
    if (step.focal) {
      parts.push(`<rect x="${pos.x}" y="${pos.y}" width="5" height="${pos.h}" rx="2" fill="${t.accent}"/>`);
    }
    const hasIcon = Boolean(step.icon);
    if (step.icon) {
      parts.push(renderDomainIconSvg(step.icon, pos.x + 12, pos.y + 14, 18, stroke));
    }
    parts.push(
      `<text x="${pos.x + (hasIcon ? 36 : 12)}" y="${pos.y + 28}" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}">${escapeXml(step.title)}</text>`,
    );
    if (step.sublabel) {
      parts.push(
        `<text x="${pos.x + 12}" y="${pos.y + pos.h - 14}" fill="${t.muted}" font-size="10" font-family="${sans}">${escapeXml(step.sublabel)}</text>`,
      );
    }
    parts.push(`</g>`);

    bboxes.push({
      id: step.id,
      kind: "node",
      x: pos.x,
      y: pos.y,
      w: pos.w,
      h: pos.h,
      label: step.title,
      fontSize: 11,
      focal: step.focal,
      draggable: true,
    });
  }

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges,
  };
}

export function renderKpiDashboard(
  data: KpiDashboardData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Top period header bar
  parts.push(
    `<text x="20" y="24" fill="${t.navy}" font-size="11" font-weight="700" font-family="${mono}">${escapeXml(data.periodLabel)}</text>`,
  );
  parts.push(`<line x1="20" y1="32" x2="${w - 20}" y2="32" stroke="${t.border}" stroke-width="1"/>`);

  const n = data.kpis.length;
  const cols = n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const padX = 20;
  const gapX = 16;
  const gapY = 16;
  const tileW = snap4((w - padX * 2 - gapX * (cols - 1)) / cols);
  const gridTop = 44;
  const bannerH = 60;
  const gridH = h - gridTop - bannerH - 28;
  const tileH = snap4((gridH - gapY * (rows - 1)) / rows);

  const statusColors = (status: "positive" | "warn" | "alert" | "neutral") => {
    switch (status) {
      case "positive":
        return { fg: t.positive, bg: t.positiveTint };
      case "warn":
        return { fg: "#b45309", bg: "#fef3c7" };
      case "alert":
        return { fg: t.alert, bg: t.alertTint };
      default:
        return { fg: t.navy, bg: t.surface };
    }
  };

  data.kpis.forEach((kpi, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = snap4(padX + col * (tileW + gapX));
    const y = snap4(gridTop + row * (tileH + gapY));
    const st = statusColors(kpi.status);
    const stroke = kpi.focal ? t.accent : t.border;

    parts.push(
      `<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="8" fill="${kpi.focal ? t.accentTint : t.surface}" stroke="${stroke}" stroke-width="${kpi.focal ? 1.8 : 1}"/>`,
    );
    parts.push(`<rect x="${x}" y="${y}" width="${tileW}" height="4" rx="2" fill="${kpi.focal ? t.accent : st.fg}"/>`);

    // Icon + Label
    const hasIcon = Boolean(kpi.icon);
    if (kpi.icon) {
      parts.push(renderDomainIconSvg(kpi.icon, x + 14, y + 16, 18, kpi.focal ? t.accent : t.navy));
    }
    parts.push(
      `<text x="${x + (hasIcon ? 38 : 14)}" y="${y + 30}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(kpi.label)}</text>`,
    );

    // Status delta badge on top-right
    const badgeW = 108;
    parts.push(
      `<rect x="${x + tileW - badgeW - 12}" y="${y + 14}" width="${badgeW}" height="22" rx="11" fill="${st.bg}" stroke="${st.fg}" stroke-width="0.8"/>`,
    );
    parts.push(
      `<text x="${x + tileW - badgeW / 2 - 12}" y="${y + 29}" fill="${st.fg}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(kpi.delta)}</text>`,
    );

    // Hero KPI figure
    parts.push(
      `<text x="${x + 16}" y="${y + 78}" fill="${kpi.focal ? t.accent : t.navy}" font-size="30" font-weight="700" font-family="${mono}">${escapeXml(kpi.value)}</text>`,
    );
    if (kpi.unit) {
      const approxValW = kpi.value.length * 19 + 8;
      parts.push(
        `<text x="${x + 16 + approxValW}" y="${y + 76}" fill="${t.muted}" font-size="13" font-weight="600" font-family="${sans}">${escapeXml(kpi.unit)}</text>`,
      );
    }

    // Progress bar + target
    const barY = y + tileH - 36;
    const barW = tileW - 32;
    const fillW = snap4(Math.max(8, (kpi.progress / 100) * barW));
    parts.push(`<rect x="${x + 16}" y="${barY}" width="${barW}" height="8" rx="4" fill="${t.paper}" stroke="${t.border}" stroke-width="0.6"/>`);
    parts.push(`<rect x="${x + 16}" y="${barY}" width="${fillW}" height="8" rx="4" fill="${st.fg}"/>`);
    parts.push(
      `<text x="${x + 16}" y="${barY + 24}" fill="${t.muted}" font-size="10" font-family="${sans}">${escapeXml(kpi.target ?? "")}</text>`,
    );
    parts.push(
      `<text x="${x + tileW - 16}" y="${barY + 24}" fill="${st.fg}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="end">달성률 ${kpi.progress}%</text>`,
    );

    bboxes.push({
      id: kpi.id,
      kind: "card",
      x,
      y,
      w: tileW,
      h: tileH,
      label: kpi.label,
      fontSize: 12,
      focal: kpi.focal,
    });
  });

  // Bottom executive summary banner
  const banY = snap4(h - bannerH - 12);
  parts.push(
    `<rect x="${padX}" y="${banY}" width="${w - padX * 2}" height="${bannerH}" rx="8" fill="${t.navy}"/>`,
  );
  parts.push(
    `<text x="${padX + 18}" y="${banY + 24}" fill="${t.accentTint}" font-size="11" font-weight="700" font-family="${mono}">${escapeXml(data.summaryBanner.title)}</text>`,
  );
  parts.push(
    `<text x="${padX + 18}" y="${banY + 46}" fill="#ffffff" font-size="12" font-family="${sans}">${escapeXml(data.summaryBanner.desc)}</text>`,
  );

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}
