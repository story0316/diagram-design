import type {
  BarChartData,
  BrandTokens,
  FlowchartData,
  GanttData,
  LoopData,
  OrgChartData,
  SequenceData,
  SlideSpec,
} from "@diagram-design/ir";
import { escapeXml, snap4 } from "./grid.js";
import { buildArrowLabelSvg, orthogonalPath } from "./router.js";
import type { LayoutBox, RenderResult, RoutedEdge } from "./renderer-svg.js";

function extraMarkerDefs(t: BrandTokens): string {
  return [
    `<defs>`,
    `<marker id="dd-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.muted}"/></marker>`,
    `<marker id="dd-arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.accent}"/></marker>`,
    `<marker id="dd-arrow-alert" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.alert}"/></marker>`,
    `<marker id="dd-arrow-navy" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t.navy}"/></marker>`,
    `</defs>`,
  ].join("");
}

export function renderFlowchart(
  data: FlowchartData,
  t: BrandTokens,
  w: number,
  h: number,
  overrides?: SlideSpec["layoutOverrides"],
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const edges: RoutedEdge[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [extraMarkerDefs(t), `<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const maxCol = Math.max(4, ...data.nodes.map((n) => n.col));
  const maxRow = Math.max(1, ...data.nodes.map((n) => n.row));
  const padX = 32;
  const padY = 48;
  const colStep = snap4((w - padX * 2) / (maxCol + 1));
  const rowStep = snap4((h - padY * 2 - 36) / (maxRow + 1));
  const nodeW = Math.min(184, snap4(colStep - 44));
  const nodeH = 72;

  const rects = new Map<string, { x: number; y: number; w: number; h: number; cx: number; cy: number }>();
  for (const n of data.nodes) {
    const ov = overrides?.[n.id];
    const x = snap4(padX + n.col * colStep + (colStep - nodeW) / 2 + (ov?.dx ?? 0));
    const y = snap4(padY + n.row * rowStep + (rowStep - nodeH) / 2 + (ov?.dy ?? 0));
    rects.set(n.id, { x, y, w: nodeW, h: nodeH, cx: x + nodeW / 2, cy: y + nodeH / 2 });
  }

  // Edges first
  data.edges.forEach((e, idx) => {
    const s = rects.get(e.from);
    const d = rects.get(e.to);
    if (!s || !d) return;
    const sameCol = Math.abs(d.cx - s.cx) < 20;
    const sameRow = Math.abs(d.cy - s.cy) < 20;
    let x1 = s.x + s.w;
    let y1 = s.cy;
    let x2 = d.x;
    let y2 = d.cy;
    let bend: "hv" | "vh" | "mid-x" | "mid-y" = "mid-x";

    if (sameCol) {
      x1 = s.cx;
      y1 = d.cy >= s.cy ? s.y + s.h : s.y;
      x2 = d.cx;
      y2 = d.cy >= s.cy ? d.y : d.y + d.h;
      bend = "mid-y";
    } else if (!sameRow && d.cy > s.cy) {
      // Branch downward from bottom of decision diamond
      x1 = s.cx;
      y1 = s.y + s.h;
      x2 = d.x;
      y2 = d.cy;
      bend = "vh";
    } else if (!sameRow && d.cy < s.cy) {
      // Rejoin upward into bottom of target
      x1 = s.x + s.w;
      y1 = s.cy;
      x2 = d.cx;
      y2 = d.y + d.h;
      bend = "hv";
    }

    const route = orthogonalPath(x1, y1, x2, y2, 8, bend);
    const stroke = e.style === "accent" ? t.accent : e.style === "alert" ? t.alert : t.muted;
    const mk = e.style === "accent" ? "dd-arrow-accent" : e.style === "alert" ? "dd-arrow-alert" : "dd-arrow";
    parts.push(`<path d="${route.d}" fill="none" stroke="${stroke}" stroke-width="${e.style === "accent" ? 1.5 : 1.2}" marker-end="url(#${mk})"/>`);
    if (e.label) {
      const lbl = buildArrowLabelSvg(route.labelAnchor, e.label, t.paper, stroke, 9, t.fontSans);
      parts.push(lbl.svg);
    }
    edges.push({ id: `fc-edge-${idx}`, from: e.from, to: e.to, segments: route.segments, label: e.label });
  });

  // Nodes
  for (const n of data.nodes) {
    const r = rects.get(n.id)!;
    const fill = n.focal
      ? t.accentTint
      : n.shape === "start" || n.shape === "end"
        ? t.navy
        : t.paper;
    const stroke = n.focal ? t.accent : t.navy;
    const textFill = n.shape === "start" || n.shape === "end" ? "#ffffff" : t.navy;
    const subFill = n.shape === "start" || n.shape === "end" ? t.canvas : t.muted;

    parts.push(`<g data-node-id="${escapeXml(n.id)}">`);
    if (n.shape === "decision") {
      const pts = `${r.cx},${r.y - 4} ${r.x + r.w + 4},${r.cy} ${r.cx},${r.y + r.h + 4} ${r.x - 4},${r.cy}`;
      parts.push(`<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${n.focal ? 1.6 : 1.2}"/>`);
    } else if (n.shape === "start" || n.shape === "end") {
      parts.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="28" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`);
    } else {
      parts.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${n.focal ? 1.6 : 1.2}"/>`);
    }
    parts.push(`<text x="${r.cx}" y="${r.cy - (n.sublabel ? 2 : -4)}" fill="${textFill}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(n.label)}</text>`);
    if (n.sublabel) {
      parts.push(`<text x="${r.cx}" y="${r.cy + 16}" fill="${subFill}" font-size="10" font-family="${mono}" text-anchor="middle">${escapeXml(n.sublabel)}</text>`);
    }
    parts.push(`</g>`);
    bboxes.push({ id: n.id, kind: "node", x: r.x, y: r.y, w: r.w, h: r.h, label: n.label, fontSize: 12, focal: n.focal, draggable: true });
  }

  parts.push(`<line x1="16" y1="412" x2="1184" y2="412" stroke="${t.border}" stroke-width="0.8"/>`);
  parts.push(`<text x="20" y="430" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}">FLOWCHART · ORTHOGONAL DECISION ROUTING</text>`);

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges };
}

export function renderSequence(data: SequenceData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const edges: RoutedEdge[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [extraMarkerDefs(t), `<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const count = data.actors.length;
  const padX = 48;
  const span = w - padX * 2;
  const step = snap4(span / count);
  const boxW = Math.min(184, snap4(step - 24));
  const actorCx = new Map<string, number>();

  // Lifelines first
  data.actors.forEach((a, i) => {
    const cx = snap4(padX + i * step + step / 2);
    actorCx.set(a.id, cx);
    parts.push(`<line x1="${cx}" y1="72" x2="${cx}" y2="412" stroke="${t.border}" stroke-width="1.2" stroke-dasharray="4,4"/>`);
  });

  // Actor header boxes
  data.actors.forEach((a, i) => {
    const cx = actorCx.get(a.id)!;
    const x = snap4(cx - boxW / 2);
    const fill = a.focal ? t.accentTint : t.navy;
    const stroke = a.focal ? t.accent : t.navy;
    const titleFill = a.focal ? t.navy : "#ffffff";
    const roleFill = a.focal ? t.accent : t.canvas;
    parts.push(`<rect x="${x}" y="16" width="${boxW}" height="56" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${a.focal ? 1.6 : 1.2}"/>`);
    parts.push(`<text x="${cx}" y="40" fill="${titleFill}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(a.name)}</text>`);
    if (a.role) {
      parts.push(`<text x="${cx}" y="58" fill="${roleFill}" font-size="9" font-weight="600" font-family="${mono}" text-anchor="middle">${escapeXml(a.role)}</text>`);
    }
    bboxes.push({ id: `actor-${i}`, kind: "node", x, y: 16, w: boxW, h: 56, label: a.name, fontSize: 12, focal: a.focal });
  });

  // Messages
  const msgCount = data.messages.length;
  const startY = 108;
  const rowGap = Math.min(44, snap4(296 / Math.max(1, msgCount)));
  data.messages.forEach((m, i) => {
    const x1 = actorCx.get(m.from);
    const x2 = actorCx.get(m.to);
    if (x1 === undefined || x2 === undefined) return;
    const y = snap4(startY + i * rowGap);
    const isAccent = m.style === "accent";
    const isReturn = m.style === "return" || m.style === "async";
    const stroke = isAccent ? t.accent : t.navy;
    const mk = isAccent ? "dd-arrow-accent" : "dd-arrow-navy";
    const dash = isReturn ? ' stroke-dasharray="5,3"' : "";
    // Activation bar ticks on endpoints
    parts.push(`<rect x="${x1 - 4}" y="${y - 8}" width="8" height="16" rx="2" fill="${isAccent ? t.accent : t.surface}" stroke="${stroke}" stroke-width="0.8"/>`);
    parts.push(`<line x1="${x1 + (x2 > x1 ? 6 : -6)}" y1="${y}" x2="${x2 + (x2 > x1 ? -6 : 6)}" y2="${y}" stroke="${stroke}" stroke-width="${isAccent ? 1.5 : 1.2}"${dash} marker-end="url(#${mk})"/>`);
    const midX = snap4((x1 + x2) / 2);
    const lbl = buildArrowLabelSvg({ x: midX, y, horizontal: true }, m.label, t.paper, stroke, 10, t.fontSans);
    parts.push(lbl.svg);
    edges.push({ id: `msg-${i}`, from: m.from, to: m.to, segments: [{ x1, y1: y, x2, y2: y }], label: m.label });
  });

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges };
}

export function renderGantt(data: GanttData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const leftColW = 356;
  const chartX = 376;
  const chartW = w - chartX - 16;
  const pCount = data.periods.length;
  const pW = chartW / pCount;

  // Header
  parts.push(`<rect x="12" y="12" width="${leftColW}" height="36" rx="4" fill="${t.navy}"/>`);
  parts.push(`<text x="24" y="34" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}">워크스트림 · 세부 추진과제</text>`);

  data.periods.forEach((p, i) => {
    const px = snap4(chartX + i * pW);
    const pw = snap4(pW - 4);
    parts.push(`<rect x="${px}" y="12" width="${pw}" height="36" rx="4" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
    parts.push(`<text x="${px + pw / 2}" y="34" fill="${t.navy}" font-size="11" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(p)}</text>`);
    parts.push(`<line x1="${px}" y1="48" x2="${px}" y2="404" stroke="${t.canvas}" stroke-width="1"/>`);
  });

  const tCount = data.tasks.length;
  const rowH = Math.min(48, snap4(344 / Math.max(1, tCount)));
  data.tasks.forEach((task, i) => {
    const ry = snap4(56 + i * rowH);
    if (i % 2 === 1) {
      parts.push(`<rect x="12" y="${ry}" width="${w - 24}" height="${rowH}" fill="${t.surface}"/>`);
    }
    parts.push(`<line x1="12" y1="${ry + rowH}" x2="${w - 12}" y2="${ry + rowH}" stroke="${t.border}" stroke-width="0.6"/>`);
    parts.push(`<rect x="20" y="${ry + snap4((rowH - 20) / 2)}" width="76" height="20" rx="3" fill="${t.paper}" stroke="${t.border}" stroke-width="0.8"/>`);
    parts.push(`<text x="58" y="${ry + rowH / 2 + 4}" fill="${t.muted}" font-size="9" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(task.group)}</text>`);
    parts.push(`<text x="108" y="${ry + rowH / 2 + 4}" fill="${t.ink}" font-size="11" font-weight="600" font-family="${sans}">${escapeXml(task.name)}</text>`);

    const bx = snap4(chartX + task.start * pW);
    const bw = Math.max(20, snap4(task.duration * pW - 4));
    const fill =
      task.tone === "accent"
        ? t.accent
        : task.tone === "positive"
          ? t.positive
          : task.tone === "muted"
            ? t.muted
            : t.navy;

    if (task.milestone) {
      const cy = ry + rowH / 2;
      const pts = `${bx},${cy - 10} ${bx + 10},${cy} ${bx},${cy + 10} ${bx - 10},${cy}`;
      parts.push(`<polygon points="${pts}" fill="${fill}"/>`);
      parts.push(`<text x="${bx + 16}" y="${cy + 4}" fill="${fill}" font-size="10" font-weight="700" font-family="${sans}">★ ${escapeXml(task.name)}</text>`);
    } else {
      const by = ry + snap4((rowH - 24) / 2);
      parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="24" rx="4" fill="${fill}"/>`);
      bboxes.push({ id: task.id, kind: "bar", x: bx, y: by, w: bw, h: 24 });
    }
  });

  if (data.todayIndex !== undefined) {
    const tx = snap4(chartX + data.todayIndex * pW);
    parts.push(`<line x1="${tx}" y1="48" x2="${tx}" y2="404" stroke="${t.alert}" stroke-width="1.4" stroke-dasharray="4,3"/>`);
    parts.push(`<rect x="${tx - 24}" y="406" width="48" height="18" rx="3" fill="${t.alert}"/>`);
    parts.push(`<text x="${tx}" y="418" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">TODAY</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

export function renderOrgChart(data: OrgChartData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const edges: RoutedEdge[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const rootW = 320;
  const rootH = 72;
  const rootX = snap4((w - rootW) / 2);
  const rootY = 16;

  const uCount = data.units.length;
  const uGap = 20;
  const uW = snap4((w - 32 - (uCount - 1) * uGap) / uCount);
  const uY = 128;
  const uH = 84;

  // Orthogonal bus connectors (root -> horizontal bus -> units)
  const busY = 108;
  parts.push(`<line x1="${w / 2}" y1="${rootY + rootH}" x2="${w / 2}" y2="${busY}" stroke="${t.navy}" stroke-width="1.4"/>`);
  const firstCx = snap4(16 + uW / 2);
  const lastCx = snap4(16 + (uCount - 1) * (uW + uGap) + uW / 2);
  parts.push(`<line x1="${firstCx}" y1="${busY}" x2="${lastCx}" y2="${busY}" stroke="${t.navy}" stroke-width="1.4"/>`);

  data.units.forEach((u, i) => {
    const ux = snap4(16 + i * (uW + uGap));
    const ucx = ux + uW / 2;
    parts.push(`<line x1="${ucx}" y1="${busY}" x2="${ucx}" y2="${uY}" stroke="${u.focal ? t.accent : t.navy}" stroke-width="1.4"/>`);
    if (u.teams.length > 0) {
      parts.push(`<line x1="${ucx}" y1="${uY + uH}" x2="${ucx}" y2="${uY + uH + 20}" stroke="${t.border}" stroke-width="1.2"/>`);
    }
    edges.push({ id: `org-e-${i}`, from: data.root.id, to: u.id, segments: [{ x1: ucx, y1: busY, x2: ucx, y2: uY }] });
  });

  // Root box
  parts.push(`<rect x="${rootX}" y="${rootY}" width="${rootW}" height="${rootH}" rx="6" fill="${t.navy}"/>`);
  parts.push(`<text x="${w / 2}" y="${rootY + 28}" fill="#ffffff" font-size="14" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.root.title)}</text>`);
  parts.push(`<text x="${w / 2}" y="${rootY + 48}" fill="${t.accentTint}" font-size="11" font-family="${sans}" text-anchor="middle">${escapeXml(data.root.role)}</text>`);
  if (data.root.headcount) {
    parts.push(`<rect x="${rootX + rootW - 76}" y="${rootY + 8}" width="68" height="18" rx="3" fill="${t.accent}"/>`);
    parts.push(`<text x="${rootX + rootW - 42}" y="${rootY + 20}" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(data.root.headcount)}</text>`);
  }
  bboxes.push({ id: data.root.id, kind: "node", x: rootX, y: rootY, w: rootW, h: rootH, label: data.root.title, fontSize: 14 });

  // Units + sub-teams
  data.units.forEach((u, i) => {
    const ux = snap4(16 + i * (uW + uGap));
    const fill = u.focal ? t.accentTint : t.surface;
    const stroke = u.focal ? t.accent : t.navy;
    parts.push(`<rect x="${ux}" y="${uY}" width="${uW}" height="${uH}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${u.focal ? 1.6 : 1.2}"/>`);
    parts.push(`<text x="${ux + 12}" y="${uY + 28}" fill="${t.navy}" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(u.title)}</text>`);
    parts.push(`<text x="${ux + 12}" y="${uY + 48}" fill="${u.focal ? t.accent : t.muted}" font-size="10" font-weight="600" font-family="${sans}">${escapeXml(u.role)}</text>`);
    if (u.headcount) {
      parts.push(`<rect x="${ux + 12}" y="${uY + 58}" width="68" height="18" rx="3" fill="${u.focal ? t.accent : t.navy}"/>`);
      parts.push(`<text x="${ux + 46}" y="${uY + 70}" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(u.headcount)}</text>`);
    }
    bboxes.push({ id: u.id, kind: "node", x: ux, y: uY, w: uW, h: uH, label: u.title, fontSize: 13, focal: u.focal });

    u.teams.forEach((tm, ti) => {
      const ty = snap4(232 + ti * 88);
      parts.push(`<rect x="${ux}" y="${ty}" width="${uW}" height="76" rx="6" fill="${t.paper}" stroke="${t.border}" stroke-width="1"/>`);
      parts.push(`<text x="${ux + 12}" y="${ty + 26}" fill="${t.ink}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(tm.name)}</text>`);
      if (tm.desc) {
        parts.push(`<text x="${ux + 12}" y="${ty + 46}" fill="${t.muted}" font-size="10" font-family="${sans}">${escapeXml(tm.desc)}</text>`);
      }
      if (tm.headcount) {
        parts.push(`<text x="${ux + uW - 12}" y="${ty + 64}" fill="${t.navy}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="end">${escapeXml(tm.headcount)}</text>`);
      }
      bboxes.push({ id: `${u.id}-team-${ti}`, kind: "card", x: ux, y: ty, w: uW, h: 76, label: tm.name, fontSize: 12 });
    });
  });

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges };
}

export function renderBarChart(data: BarChartData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const maxVal = Math.max(
    1,
    ...data.items.map((it) => Math.abs(it.value)),
    data.targetValue ?? 0,
  );

  const labelColW = 280;
  const chartX = 304;
  const chartW = w - chartX - 104;
  const n = data.items.length;
  const rowH = Math.min(56, snap4(360 / Math.max(1, n)));
  const startY = 44;

  // Header unit note
  parts.push(`<text x="${w - 20}" y="26" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="end">단위: ${escapeXml(data.unit)}</text>`);
  parts.push(`<line x1="${chartX}" y1="36" x2="${chartX}" y2="${snap4(startY + n * rowH)}" stroke="${t.navy}" stroke-width="1.2"/>`);

  data.items.forEach((item, i) => {
    const ry = snap4(startY + i * rowH);
    const barH = 26;
    const by = ry + snap4((rowH - barH) / 2);
    const bw = Math.max(8, snap4((Math.max(0, item.value) / maxVal) * chartW));
    const fill = item.focal ? t.accent : t.navy;

    parts.push(`<text x="${labelColW + 12}" y="${ry + rowH / 2 - (item.sublabel ? 2 : -4)}" fill="${item.focal ? t.navy : t.ink}" font-size="12" font-weight="${item.focal ? 700 : 600}" font-family="${sans}" text-anchor="end">${escapeXml(item.label)}</text>`);
    if (item.sublabel) {
      parts.push(`<text x="${labelColW + 12}" y="${ry + rowH / 2 + 14}" fill="${t.muted}" font-size="10" font-family="${sans}" text-anchor="end">${escapeXml(item.sublabel)}</text>`);
    }
    parts.push(`<rect x="${chartX}" y="${by}" width="${chartW}" height="${barH}" rx="4" fill="${t.surface}"/>`);
    parts.push(`<rect x="${chartX}" y="${by}" width="${bw}" height="${barH}" rx="4" fill="${fill}"/>`);
    parts.push(`<text x="${chartX + bw + 10}" y="${by + 18}" fill="${fill}" font-size="12" font-weight="700" font-family="${mono}">${item.value.toLocaleString("en-US")} ${escapeXml(data.unit)}</text>`);

    bboxes.push({ id: `bar-${i}`, kind: "bar", x: chartX, y: by, w: bw, h: barH, focal: item.focal });
  });

  if (data.targetValue !== undefined) {
    const tx = snap4(chartX + (data.targetValue / maxVal) * chartW);
    parts.push(`<line x1="${tx}" y1="36" x2="${tx}" y2="${snap4(startY + n * rowH + 8)}" stroke="${t.positive}" stroke-width="1.4" stroke-dasharray="4,3"/>`);
    parts.push(`<rect x="${tx - 72}" y="${snap4(startY + n * rowH + 10)}" width="144" height="20" rx="3" fill="${t.positiveTint}" stroke="${t.positive}" stroke-width="0.8"/>`);
    parts.push(`<text x="${tx}" y="${snap4(startY + n * rowH + 24)}" fill="${t.positive}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.targetLabel ?? `목표 ${data.targetValue}`)}</text>`);
  }

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}

export function renderLoop(data: LoopData, t: BrandTokens, w: number, h: number): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [extraMarkerDefs(t), `<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const cx = 600;
  const cy = 220;
  const ringRx = 340;
  const ringRy = 148;

  // Continuous flywheel ring
  parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${ringRx}" ry="${ringRy}" fill="none" stroke="${t.border}" stroke-width="2"/>`);

  const n = data.stations.length;
  const cardW = 248;
  const cardH = 84;

  // Dashed write-back spokes to central hub (drawn first)
  const positions = data.stations.map((_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const sx = snap4(cx + Math.cos(angle) * ringRx);
    const sy = snap4(cy + Math.sin(angle) * ringRy);
    return { sx, sy, angle };
  });

  positions.forEach((pos, i) => {
    const st = data.stations[i];
    parts.push(`<line x1="${pos.sx}" y1="${pos.sy}" x2="${cx}" y2="${cy}" stroke="${st.focal ? t.accent : t.soft}" stroke-width="1.2" stroke-dasharray="4,3"/>`);
  });

  // Central Shared Hub
  const hubW = 216;
  const hubH = 88;
  const hubX = snap4(cx - hubW / 2);
  const hubY = snap4(cy - hubH / 2);
  parts.push(`<rect x="${hubX}" y="${hubY}" width="${hubW}" height="${hubH}" rx="12" fill="${t.navy}"/>`);
  parts.push(`<text x="${cx}" y="${cy - 8}" fill="#ffffff" font-size="14" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.hub.title)}</text>`);
  parts.push(`<text x="${cx}" y="${cy + 14}" fill="${t.accentTint}" font-size="10" font-family="${sans}" text-anchor="middle">${escapeXml(data.hub.subtitle)}</text>`);
  bboxes.push({ id: "loop-hub", kind: "node", x: hubX, y: hubY, w: hubW, h: hubH, label: data.hub.title, fontSize: 14 });

  // Station cards around the ring
  positions.forEach((pos, i) => {
    const st = data.stations[i];
    const bx = Math.max(16, Math.min(w - cardW - 16, snap4(pos.sx - cardW / 2)));
    const by = Math.max(12, Math.min(h - cardH - 12, snap4(pos.sy - cardH / 2)));
    const fill = st.focal ? t.accentTint : t.paper;
    const stroke = st.focal ? t.accent : t.navy;
    parts.push(`<rect x="${bx}" y="${by}" width="${cardW}" height="${cardH}" rx="8" fill="${t.paper}"/>`);
    parts.push(`<rect x="${bx}" y="${by}" width="${cardW}" height="${cardH}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${st.focal ? 1.6 : 1.2}"/>`);
    parts.push(`<rect x="${bx + 12}" y="${by + 10}" width="32" height="18" rx="3" fill="${st.focal ? t.accent : t.navy}"/>`);
    parts.push(`<text x="${bx + 28}" y="${by + 23}" fill="#ffffff" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(st.num)}</text>`);
    parts.push(`<text x="${bx + 52}" y="${by + 24}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(st.title)}</text>`);
    parts.push(`<text x="${bx + 12}" y="${by + 50}" fill="${t.muted}" font-size="11" font-family="${sans}">${escapeXml(st.desc)}</text>`);
    if (st.writebackLabel) {
      parts.push(`<text x="${bx + cardW - 12}" y="${by + 72}" fill="${st.focal ? t.accent : t.muted}" font-size="9" font-weight="600" font-family="${mono}" text-anchor="end">↺ ${escapeXml(st.writebackLabel)}</text>`);
    }
    bboxes.push({ id: `station-${i}`, kind: "card", x: bx, y: by, w: cardW, h: cardH, label: st.title, fontSize: 12, focal: st.focal });
  });

  return { svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`, viewBox: { w, h }, bboxes, edges: [] };
}
