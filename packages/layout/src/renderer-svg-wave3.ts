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
import { escapeXml, snap4 } from "./grid.js";
import { wrapKoreanText } from "./metrics.js";
import type { LayoutBox, RenderResult } from "./renderer-svg.js";

function renderWrapped(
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
 * 34. Cover Slide (보고서 표지)
 */
export function renderCoverSlide(
  data: CoverSlideData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [
    `<rect width="${w}" height="${h}" rx="12" fill="${t.navy}"/>`,
    `<rect x="0" y="0" width="12" height="${h}" fill="${t.accent}"/>`,
    `<rect x="${w - 340}" y="0" width="340" height="${h}" fill="#ffffff" fill-opacity="0.04"/>`,
    `<line x1="${w - 340}" y1="36" x2="${w - 340}" y2="${h - 36}" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1"/>`,
  ];

  // Eyebrow badge
  const eyeX = 56;
  const eyeY = 48;
  parts.push(`<rect x="${eyeX}" y="${eyeY}" width="268" height="28" rx="14" fill="${t.accent}"/>`);
  parts.push(
    `<text x="${eyeX + 16}" y="${eyeY + 18}" fill="#ffffff" font-size="11" font-weight="700" font-family="${mono}">${escapeXml(data.eyebrow)}</text>`,
  );

  // Main Title
  const titleX = 56;
  const titleY = 128;
  parts.push(
    renderWrapped(data.mainTitle, titleX, titleY, 760, 32, 42, "#ffffff", sans, 2, { weight: 800 }),
  );
  bboxes.push({
    id: "cover-title",
    kind: "card",
    x: snap4(titleX),
    y: snap4(titleY - 32),
    w: 760,
    h: 92,
    label: data.mainTitle.slice(0, 24),
    fontSize: 14,
    focal: true,
  });

  // Subtitle
  parts.push(
    renderWrapped(data.subtitle, titleX, 232, 740, 15, 22, "#cbd5e1", sans, 2, { weight: 500 }),
  );

  // Footer presenter & date
  parts.push(`<line x1="56" y1="${h - 92}" x2="${w - 380}" y2="${h - 92}" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1"/>`);
  parts.push(`<text x="56" y="${h - 62}" fill="#94a3b8" font-size="10.5" font-weight="600" font-family="${mono}">PRESENTED BY</text>`);
  parts.push(`<text x="56" y="${h - 40}" fill="#ffffff" font-size="14" font-weight="700" font-family="${sans}">${escapeXml(data.presenter)}</text>`);
  parts.push(`<text x="540" y="${h - 62}" fill="#94a3b8" font-size="10.5" font-weight="600" font-family="${mono}">DATE</text>`);
  parts.push(`<text x="540" y="${h - 40}" fill="#ffffff" font-size="14" font-weight="700" font-family="${mono}">${escapeXml(data.date)}</text>`);

  // Right highlights panel
  const highlights = data.highlights ?? [];
  parts.push(`<text x="${w - 308}" y="68" fill="#94a3b8" font-size="10.5" font-weight="700" font-family="${mono}">KEY HIGHLIGHTS</text>`);
  highlights.slice(0, 3).forEach((hl, idx) => {
    const hy = snap4(92 + idx * 104);
    const hx = snap4(w - 308);
    const hw = 272;
    const hh = 88;
    parts.push(`<rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" rx="8" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1"/>`);
    parts.push(`<rect x="${hx}" y="${hy + 16}" width="4" height="56" rx="2" fill="${t.accent}"/>`);
    parts.push(`<text x="${hx + 18}" y="${hy + 26}" fill="${t.accentTint}" font-size="10" font-weight="700" font-family="${mono}">0${idx + 1}</text>`);
    parts.push(renderWrapped(hl, hx + 18, hy + 48, hw - 36, 12.5, 18, "#ffffff", sans, 2, { weight: 600 }));
    bboxes.push({ id: `cover-hl-${idx}`, kind: "card", x: hx, y: hy, w: hw, h: hh, label: `0${idx + 1}`, fontSize: 11 });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 35. Agenda / Table of Contents (보고서 목차)
 */
export function renderAgendaSlide(
  data: AgendaSlideData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Left vertical editorial title panel
  const leftW = 280;
  parts.push(`<rect x="16" y="16" width="${leftW}" height="${h - 32}" rx="10" fill="${t.navy}"/>`);
  parts.push(`<text x="40" y="64" fill="${t.accentTint}" font-size="11" font-weight="700" font-family="${mono}">EXECUTIVE AGENDA</text>`);
  parts.push(renderWrapped(data.title, 40, 108, leftW - 48, 22, 30, "#ffffff", sans, 3, { weight: 800 }));
  parts.push(`<rect x="40" y="176" width="52" height="4" rx="2" fill="${t.accent}"/>`);
  parts.push(`<text x="40" y="${h - 52}" fill="#94a3b8" font-size="11" font-family="${sans}">총 ${data.sections.length}개 핵심 아젠다</text>`);

  // Right list of agenda rows
  const listX = leftW + 40;
  const listW = snap4(w - listX - 20);
  const count = data.sections.length;
  const gap = 12;
  const rowH = snap4(Math.min(92, (h - 32 - gap * (count - 1)) / count));
  const startY = snap4((h - (rowH * count + gap * (count - 1))) / 2);

  data.sections.forEach((sec, idx) => {
    const ry = snap4(startY + idx * (rowH + gap));
    const isFocal = Boolean(sec.focal);
    const bg = isFocal ? t.accentTint : t.surface;
    const stroke = isFocal ? t.accent : t.border;
    parts.push(`<rect x="${listX}" y="${ry}" width="${listW}" height="${rowH}" rx="8" fill="${bg}" stroke="${stroke}" stroke-width="${isFocal ? 1.8 : 1}"/>`);
    parts.push(`<rect x="${listX + 16}" y="${ry + snap4((rowH - 36) / 2)}" width="48" height="36" rx="8" fill="${isFocal ? t.accent : t.navy}"/>`);
    parts.push(`<text x="${listX + 40}" y="${ry + snap4((rowH - 36) / 2) + 23}" fill="#ffffff" font-size="14" font-weight="800" font-family="${mono}" text-anchor="middle">${escapeXml(sec.num)}</text>`);
    parts.push(`<text x="${listX + 82}" y="${ry + 32}" fill="${t.navy}" font-size="14.5" font-weight="700" font-family="${sans}">${escapeXml(sec.title)}</text>`);
    parts.push(renderWrapped(sec.desc, listX + 82, ry + 54, listW - 212, 11.5, 16, t.muted, sans, 2));

    // Page pill on the right
    const pillW = 92;
    const pillX = snap4(listX + listW - pillW - 16);
    const pillY = snap4(ry + (rowH - 26) / 2);
    parts.push(`<rect x="${pillX}" y="${pillY}" width="${pillW}" height="26" rx="13" fill="${t.paper}" stroke="${t.border}" stroke-width="1"/>`);
    parts.push(`<text x="${pillX + pillW / 2}" y="${pillY + 17}" fill="${t.navy}" font-size="10.5" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(sec.pages)}</text>`);

    bboxes.push({
      id: `agenda-${idx}`,
      kind: "card",
      x: listX,
      y: ry,
      w: listW,
      h: rowH,
      label: sec.title,
      fontSize: 14.5,
      focal: isFocal,
    });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 36. Section Divider (섹션 간지)
 */
export function renderSectionDivider(
  data: SectionDividerData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [
    `<rect width="${w}" height="${h}" rx="12" fill="${t.surface}"/>`,
    `<rect x="0" y="0" width="668" height="${h}" rx="12" fill="${t.navy}"/>`,
    `<rect x="656" y="0" width="12" height="${h}" fill="${t.navy}"/>`,
    `<rect x="0" y="0" width="668" height="6" fill="${t.accent}"/>`,
  ];

  // Giant numeral
  parts.push(`<text x="52" y="132" fill="${t.accent}" font-size="76" font-weight="800" font-family="${mono}">${escapeXml(data.sectionNumber)}</text>`);
  parts.push(`<rect x="52" y="156" width="76" height="4" rx="2" fill="${t.accent}"/>`);
  parts.push(renderWrapped(data.title, 52, 208, 560, 28, 36, "#ffffff", sans, 2, { weight: 800 }));
  parts.push(renderWrapped(data.subtitle, 52, 296, 560, 14, 22, "#cbd5e1", sans, 2));

  bboxes.push({
    id: "divider-hero",
    kind: "card",
    x: 48,
    y: 168,
    w: 568,
    h: 160,
    label: data.title.slice(0, 22),
    fontSize: 16,
    focal: true,
  });

  // Right Key Questions panel
  const rx = 708;
  const rw = snap4(w - rx - 32);
  parts.push(`<text x="${rx}" y="72" fill="${t.accent}" font-size="11" font-weight="700" font-family="${mono}">KEY QUESTIONS IN THIS SECTION</text>`);
  parts.push(`<text x="${rx}" y="98" fill="${t.navy}" font-size="16" font-weight="700" font-family="${sans}">이 장에서 답하는 핵심 질문</text>`);

  data.keyQuestions.forEach((q, idx) => {
    const qy = snap4(124 + idx * 96);
    const qh = 80;
    parts.push(`<rect x="${rx}" y="${qy}" width="${rw}" height="${qh}" rx="8" fill="${t.paper}" stroke="${t.border}" stroke-width="1.2"/>`);
    parts.push(`<rect x="${rx + 14}" y="${qy + 24}" width="32" height="32" rx="16" fill="${t.accentTint}"/>`);
    parts.push(`<text x="${rx + 30}" y="${qy + 44}" fill="${t.accent}" font-size="12" font-weight="800" font-family="${mono}" text-anchor="middle">Q${idx + 1}</text>`);
    parts.push(renderWrapped(q, rx + 58, qy + 36, rw - 76, 12.5, 18, t.navy, sans, 2, { weight: 600 }));
    bboxes.push({ id: `divider-q-${idx}`, kind: "card", x: rx, y: qy, w: rw, h: qh, label: `Q${idx + 1}`, fontSize: 12 });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 37. Executive Summary (임원 요약 · SCQA)
 */
export function renderExecSummary(
  data: ExecSummaryData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 16;
  const topY = 12;
  const upperH = 212;

  // Top-left Hero Metric Card
  const heroW = 304;
  parts.push(`<rect x="${padX}" y="${topY}" width="${heroW}" height="${upperH}" rx="10" fill="${t.navy}"/>`);
  parts.push(`<rect x="${padX}" y="${topY}" width="${heroW}" height="6" rx="3" fill="${t.accent}"/>`);
  parts.push(`<text x="${padX + 20}" y="${topY + 40}" fill="${t.accentTint}" font-size="11" font-weight="700" font-family="${mono}">HEADLINE IMPACT</text>`);
  parts.push(`<text x="${padX + 20}" y="${topY + 68}" fill="#cbd5e1" font-size="13" font-weight="600" font-family="${sans}">${escapeXml(data.headlineMetric.label)}</text>`);
  parts.push(`<text x="${padX + 20}" y="${topY + 130}" fill="#ffffff" font-size="40" font-weight="800" font-family="${mono}">${escapeXml(data.headlineMetric.value)}</text>`);
  parts.push(`<rect x="${padX + 20}" y="${topY + 156}" width="${heroW - 40}" height="32" rx="6" fill="${t.accent}"/>`);
  parts.push(`<text x="${padX + heroW / 2}" y="${topY + 176}" fill="#ffffff" font-size="11.5" font-weight="700" font-family="${sans}" text-anchor="middle">${escapeXml(data.headlineMetric.delta)}</text>`);
  bboxes.push({ id: "exec-hero", kind: "card", x: padX, y: topY, w: heroW, h: upperH, label: data.headlineMetric.label, fontSize: 13, focal: true });

  // Top-right SCQA Narrative Panel
  const scqaX = snap4(padX + heroW + 16);
  const scqaW = snap4(w - scqaX - padX);
  const scqaRows = [
    { tag: "S · 상황", text: data.scqa.situation, bg: t.surface, badgeBg: t.navy },
    { tag: "C · 과제", text: data.scqa.complication, bg: t.alertTint, badgeBg: t.alert },
    { tag: "A · 해답", text: data.scqa.answer, bg: t.accentTint, badgeBg: t.accent },
  ];
  const scqaRowH = 64;
  scqaRows.forEach((row, idx) => {
    const ry = snap4(topY + idx * (scqaRowH + 10));
    parts.push(`<rect x="${scqaX}" y="${ry}" width="${scqaW}" height="${scqaRowH}" rx="8" fill="${row.bg}" stroke="${t.border}" stroke-width="1"/>`);
    parts.push(`<rect x="${scqaX + 12}" y="${ry + 18}" width="76" height="28" rx="6" fill="${row.badgeBg}"/>`);
    parts.push(`<text x="${scqaX + 50}" y="${ry + 36}" fill="#ffffff" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">${row.tag}</text>`);
    parts.push(renderWrapped(row.text, scqaX + 104, ry + 28, scqaW - 124, 12.2, 18, t.ink, sans, 2, { weight: idx === 2 ? 700 : 500 }));
  });

  // Bottom 3 Strategic Pillars (compact balanced proportions without dead void)
  const botY = snap4(topY + upperH + 16);
  const botH = snap4(h - botY - 12);
  const gap = 12;
  const colW = snap4((w - padX * 2 - gap * 2) / 3);
  data.pillars.forEach((p, idx) => {
    const px = snap4(padX + idx * (colW + gap));
    const isFocal = Boolean(p.focal);
    const hdrColor = isFocal ? t.accent : t.navy;
    parts.push(`<rect x="${px}" y="${botY}" width="${colW}" height="${botH}" rx="8" fill="${isFocal ? t.accentTint : t.paper}" stroke="${isFocal ? t.accent : t.border}" stroke-width="${isFocal ? 1.8 : 1.1}"/>`);
    parts.push(`<rect x="${px}" y="${botY}" width="${colW}" height="34" rx="8" fill="${hdrColor}"/>`);
    parts.push(`<rect x="${px}" y="${botY + 26}" width="${colW}" height="8" fill="${hdrColor}"/>`);
    parts.push(`<text x="${px + 14}" y="${botY + 22}" fill="#ffffff" font-size="12.5" font-weight="700" font-family="${sans}">0${idx + 1}. ${escapeXml(p.title.replace(/^\d+\.\s*/, ""))}</text>`);
    parts.push(`<rect x="${px + 14}" y="${botY + 46}" width="${colW - 28}" height="32" rx="6" fill="${t.surface}" stroke="${isFocal ? t.accent : t.border}" stroke-width="0.9"/>`);
    parts.push(`<text x="${px + colW / 2}" y="${botY + 67}" fill="${hdrColor}" font-size="12.5" font-weight="800" font-family="${mono}" text-anchor="middle">${escapeXml(p.impact)}</text>`);
    parts.push(renderWrapped(p.detail, px + 14, botY + 104, colW - 32, 12, 19, t.ink, sans, 4));
    parts.push(`<rect x="${px + 14}" y="${botY + botH - 12}" width="${isFocal ? 72 : 44}" height="3" rx="1.5" fill="${hdrColor}" fill-opacity="${isFocal ? 0.85 : 0.35}"/>`);
    bboxes.push({ id: `exec-pillar-${idx}`, kind: "card", x: px, y: botY, w: colW, h: botH, label: p.title, fontSize: 12.5, focal: isFocal });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 38. Kano Customer Satisfaction Model
 */
export function renderKanoModel(
  data: KanoModelData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Left Kano Curve Plot
  const plotX = 20;
  const plotY = 16;
  const plotW = 540;
  const plotH = h - 56;
  const cx = plotX + plotW / 2;
  const cy = plotY + plotH / 2;

  parts.push(`<rect x="${plotX}" y="${plotY}" width="${plotW}" height="${plotH}" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  // Axes
  parts.push(`<line x1="${plotX + 36}" y1="${cy}" x2="${plotX + plotW - 36}" y2="${cy}" stroke="${t.navy}" stroke-width="1.4"/>`);
  parts.push(`<line x1="${cx}" y1="${plotY + 32}" x2="${cx}" y2="${plotY + plotH - 32}" stroke="${t.navy}" stroke-width="1.4"/>`);
  // Axis labels
  parts.push(`<text x="${cx}" y="${plotY + 22}" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">고객 만족 (Delighted)</text>`);
  parts.push(`<text x="${cx}" y="${plotY + plotH - 12}" fill="${t.muted}" font-size="10.5" font-weight="600" font-family="${sans}" text-anchor="middle">고객 불만족 (Dissatisfied)</text>`);
  parts.push(`<text x="${plotX + 40}" y="${cy - 8}" fill="${t.muted}" font-size="10" font-family="${sans}">기능 미충족</text>`);
  parts.push(`<text x="${plotX + plotW - 40}" y="${cy - 8}" fill="${t.navy}" font-size="10" font-weight="600" font-family="${sans}" text-anchor="end">기능 완전 충족</text>`);

  // Delighter curve (upper exponential)
  parts.push(`<path d="M ${plotX + 64} ${cy - 8} Q ${cx + 24} ${cy - 20} ${plotX + plotW - 56} ${plotY + 46}" fill="none" stroke="${t.accent}" stroke-width="3.2" stroke-linecap="round"/>`);
  parts.push(`<rect x="${plotX + plotW - 172}" y="${plotY + 42}" width="112" height="22" rx="11" fill="${t.accent}"/>`);
  parts.push(`<text x="${plotX + plotW - 116}" y="${plotY + 57}" fill="#ffffff" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">매력적 속성</text>`);

  // Performance curve (diagonal linear)
  parts.push(`<line x1="${plotX + 76}" y1="${plotY + plotH - 54}" x2="${plotX + plotW - 64}" y2="${plotY + 86}" stroke="${t.navy}" stroke-width="2.6" stroke-dasharray="6 4"/>`);
  parts.push(`<rect x="${plotX + plotW - 164}" y="${plotY + 104}" width="104" height="22" rx="11" fill="${t.navy}"/>`);
  parts.push(`<text x="${plotX + plotW - 112}" y="${plotY + 119}" fill="#ffffff" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">일원적 속성</text>`);

  // Basic Needs curve (lower saturating)
  parts.push(`<path d="M ${plotX + 76} ${plotY + plotH - 44} Q ${cx - 12} ${cy + 20} ${plotX + plotW - 56} ${cy + 14}" fill="none" stroke="${t.alert}" stroke-width="3" stroke-linecap="round"/>`);
  parts.push(`<rect x="${plotX + plotW - 164}" y="${cy + 24}" width="104" height="22" rx="11" fill="${t.alert}"/>`);
  parts.push(`<text x="${plotX + plotW - 112}" y="${cy + 39}" fill="#ffffff" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">당연적 속성</text>`);

  bboxes.push({ id: "kano-plot", kind: "card", x: plotX, y: plotY, w: plotW, h: plotH, label: "Kano Curve", fontSize: 11 });

  // Right 3 Attribute Cards
  const rx = plotX + plotW + 20;
  const rw = snap4(w - rx - 20);
  const gap = 12;
  const cardH = snap4((plotH - gap * 2) / 3);
  const groups = [
    { id: "kano-delight", code: "DELIGHTER", title: "매력적 속성 (차별화 · 기대 초과)", items: data.delighters, color: t.accent, tint: t.accentTint, focal: true },
    { id: "kano-perf", code: "PERFORMANCE", title: "일원적 속성 (비례 만족 · 핵심 경쟁)", items: data.performance, color: t.navy, tint: t.paper, focal: false },
    { id: "kano-basic", code: "MUST-BE", title: "당연적 속성 (미충족 시 즉시 이탈)", items: data.basicNeeds, color: t.alert, tint: t.alertTint, focal: false },
  ];

  groups.forEach((g, idx) => {
    const gy = snap4(plotY + idx * (cardH + gap));
    parts.push(`<rect x="${rx}" y="${gy}" width="${rw}" height="${cardH}" rx="8" fill="${g.tint}" stroke="${g.color}" stroke-width="${g.focal ? 1.8 : 1.1}"/>`);
    parts.push(`<rect x="${rx + 12}" y="${gy + 12}" width="92" height="20" rx="5" fill="${g.color}"/>`);
    parts.push(`<text x="${rx + 58}" y="${gy + 25}" fill="#ffffff" font-size="9" font-weight="700" font-family="${mono}" text-anchor="middle">${g.code}</text>`);
    parts.push(`<text x="${rx + 114}" y="${gy + 26}" fill="${t.navy}" font-size="12.5" font-weight="700" font-family="${sans}">${g.title}</text>`);

    const cols = 2;
    const colW = snap4((rw - 36) / cols);
    g.items.forEach((it, ii) => {
      const col = ii % cols;
      const row = Math.floor(ii / cols);
      const ix = rx + 16 + col * colW;
      const iy = gy + 52 + row * 32;
      parts.push(`<circle cx="${ix + 4}" cy="${iy - 3}" r="2.5" fill="${g.color}"/>`);
      parts.push(renderWrapped(it, ix + 14, iy, colW - 22, 10.5, 13, t.ink, sans, 2));
    });

    bboxes.push({ id: g.id, kind: "card", x: rx, y: gy, w: rw, h: cardH, label: g.title, fontSize: 12, focal: g.focal });
  });

  if (data.priorityNote) {
    parts.push(`<rect x="20" y="${h - 32}" width="${w - 40}" height="24" rx="5" fill="${t.navy}"/>`);
    parts.push(`<text x="${w / 2}" y="${h - 16}" fill="#ffffff" font-size="10.5" font-weight="600" font-family="${sans}" text-anchor="middle">${escapeXml(data.priorityNote)}</text>`);
  }

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 39. Kraljic Procurement Portfolio Matrix (2x2)
 */
export function renderKraljicMatrix(
  data: KraljicMatrixData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const leftPad = 68;
  const topPad = 24;
  const botPad = 36;
  const gap = 12;
  const gridW = w - leftPad - 24;
  const gridH = h - topPad - botPad;
  const cellW = snap4((gridW - gap) / 2);
  const cellH = snap4((gridH - gap) / 2);

  // Axis captions
  parts.push(`<text x="26" y="${topPad + gridH / 2}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle" transform="rotate(-90 26 ${topPad + gridH / 2})">이익 영향도 (Profit Impact) ↑</text>`);
  parts.push(`<text x="${leftPad + gridW / 2}" y="${h - 10}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}" text-anchor="middle">공급 리스크 · 시장 복잡도 (Supply Risk) →</text>`);

  const quads = [
    { id: "kraljic-lev", col: 0, row: 0, tag: "LEVERAGE", quad: data.leverage, color: t.positive, tint: t.positiveTint },
    { id: "kraljic-str", col: 1, row: 0, tag: "STRATEGIC", quad: data.strategic, color: t.accent, tint: t.accentTint },
    { id: "kraljic-non", col: 0, row: 1, tag: "NON-CRITICAL", quad: data.nonCritical, color: t.muted, tint: t.surface },
    { id: "kraljic-bot", col: 1, row: 1, tag: "BOTTLENECK", quad: data.bottleneck, color: t.alert, tint: t.alertTint },
  ];

  for (const q of quads) {
    const x = snap4(leftPad + q.col * (cellW + gap));
    const y = snap4(topPad + q.row * (cellH + gap));
    const isFocal = Boolean(q.quad.focal);
    parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="8" fill="${q.tint}" stroke="${q.color}" stroke-width="${isFocal ? 2 : 1.2}"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="34" rx="8" fill="${q.color}"/>`);
    parts.push(`<rect x="${x}" y="${y + 26}" width="${cellW}" height="8" fill="${q.color}"/>`);
    parts.push(`<text x="${x + 14}" y="${y + 22}" fill="#ffffff" font-size="13" font-weight="700" font-family="${sans}">${escapeXml(q.quad.title)}</text>`);
    parts.push(`<text x="${x + cellW - 14}" y="${y + 21}" fill="#ffffff" font-size="9.5" font-weight="700" font-family="${mono}" text-anchor="end" opacity="0.88">${q.tag}</text>`);

    // Strategy pill
    parts.push(`<rect x="${x + 14}" y="${y + 44}" width="${cellW - 28}" height="24" rx="5" fill="${t.paper}" stroke="${q.color}" stroke-width="0.9"/>`);
    parts.push(`<text x="${x + 24}" y="${y + 60}" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}">전략: ${escapeXml(q.quad.strategy)}</text>`);

    // Items
    q.quad.items.forEach((it, idx) => {
      const iy = y + 90 + idx * 28;
      parts.push(`<circle cx="${x + 20}" cy="${iy - 3}" r="2.8" fill="${q.color}"/>`);
      parts.push(renderWrapped(it, x + 30, iy, cellW - 48, 11, 14, t.ink, sans, 2));
    });

    bboxes.push({ id: q.id, kind: "card", x, y, w: cellW, h: cellH, label: q.quad.title, fontSize: 13, focal: isFocal });
  }

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 40. Lean Canvas (Ash Maurya 9-Block Startup / New Venture Validation)
 */
export function renderLeanCanvas(
  data: LeanCanvasData,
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
  const lowerH = snap4(h - topY - upperH - gap - 12);
  const colW = snap4((w - padX * 2 - gap * 4) / 5);
  const halfUpperH = snap4((upperH - gap) / 2);
  const halfLowerW = snap4((w - padX * 2 - gap) / 2);

  const drawBlock = (
    id: string,
    block: LeanCanvasData["problem"],
    x: number,
    y: number,
    bw: number,
    bh: number,
  ) => {
    const fill = block.focal ? t.accentTint : t.paper;
    const stroke = block.focal ? t.accent : t.border;
    parts.push(`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${block.focal ? 1.8 : 1}"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="${bw}" height="26" rx="6" fill="${block.focal ? t.accent : t.navy}"/>`);
    parts.push(`<rect x="${x}" y="${y + 18}" width="${bw}" height="8" fill="${block.focal ? t.accent : t.navy}"/>`);
    parts.push(`<text x="${x + 10}" y="${y + 17}" fill="#ffffff" font-size="11" font-weight="700" font-family="${sans}">${escapeXml(block.title)}</text>`);

    const step = Math.min(34, Math.floor((bh - 34) / Math.max(1, block.items.length)));
    block.items.forEach((it, idx) => {
      const iy = y + 42 + idx * step;
      parts.push(`<circle cx="${x + 12}" cy="${iy - 3}" r="2.2" fill="${block.focal ? t.accent : t.navy}"/>`);
      parts.push(renderWrapped(it, x + 20, iy, bw - 38, 10, 12.5, t.ink, sans, 2));
    });

    bboxes.push({ id, kind: "card", x, y, w: bw, h: bh, label: block.title, fontSize: 11, focal: block.focal });
  };

  drawBlock("lean-prob", data.problem, padX, topY, colW, upperH);
  drawBlock("lean-sol", data.solution, padX + (colW + gap), topY, colW, halfUpperH);
  drawBlock("lean-km", data.keyMetrics, padX + (colW + gap), topY + halfUpperH + gap, colW, halfUpperH);
  drawBlock("lean-uvp", data.uvp, padX + (colW + gap) * 2, topY, colW, upperH);
  drawBlock("lean-ua", data.unfairAdvantage, padX + (colW + gap) * 3, topY, colW, halfUpperH);
  drawBlock("lean-ch", data.channels, padX + (colW + gap) * 3, topY + halfUpperH + gap, colW, halfUpperH);
  drawBlock("lean-cs", data.customerSegments, padX + (colW + gap) * 4, topY, colW, upperH);

  const lowerY = snap4(topY + upperH + gap);
  drawBlock("lean-cost", data.costStructure, padX, lowerY, halfLowerW, lowerH);
  drawBlock("lean-rev", data.revenueStreams, padX + halfLowerW + gap, lowerY, halfLowerW, lowerH);

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 41. McKinsey Three Horizons of Growth
 */
export function renderThreeHorizons(
  data: ThreeHorizonsData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Top visual S-Curve ribbon across H1 -> H2 -> H3
  const curveX = 24;
  const curveY = 12;
  const curveW = w - 48;
  const curveH = 144;
  parts.push(`<rect x="${curveX}" y="${curveY}" width="${curveW}" height="${curveH}" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`);
  parts.push(`<line x1="${curveX + 36}" y1="${curveY + curveH - 22}" x2="${curveX + curveW - 24}" y2="${curveY + curveH - 22}" stroke="${t.navy}" stroke-width="1.2"/>`);
  parts.push(`<text x="${curveX + 18}" y="${curveY + 24}" fill="${t.muted}" font-size="9.5" font-weight="700" font-family="${mono}">VALUE / GROWTH</text>`);
  parts.push(`<text x="${curveX + curveW - 24}" y="${curveY + curveH - 6}" fill="${t.muted}" font-size="9.5" font-weight="700" font-family="${mono}" text-anchor="end">TIME HORIZON →</text>`);

  // 3 S-curves (H1 navy, H2 accent, H3 positive)
  parts.push(`<path d="M ${curveX + 44} ${curveY + 96} C ${curveX + 180} ${curveY + 42}, ${curveX + 360} ${curveY + 48}, ${curveX + 540} ${curveY + 104}" fill="none" stroke="${t.navy}" stroke-width="3" stroke-linecap="round"/>`);
  parts.push(`<path d="M ${curveX + 260} ${curveY + 114} C ${curveX + 460} ${curveY + 86}, ${curveX + 640} ${curveY + 30}, ${curveX + 860} ${curveY + 44}" fill="none" stroke="${t.accent}" stroke-width="3.2" stroke-linecap="round"/>`);
  parts.push(`<path d="M ${curveX + 560} ${curveY + 118} C ${curveX + 760} ${curveY + 104}, ${curveX + 940} ${curveY + 40}, ${curveX + curveW - 44} ${curveY + 24}" fill="none" stroke="${t.positive}" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round"/>`);

  // Labels on curves
  const curveLabels = [
    { x: curveX + 220, y: curveY + 44, code: "H1", color: t.navy },
    { x: curveX + 640, y: curveY + 34, code: "H2", color: t.accent },
    { x: curveX + 980, y: curveY + 34, code: "H3", color: t.positive },
  ];
  curveLabels.forEach((cl) => {
    parts.push(`<rect x="${cl.x - 20}" y="${cl.y - 12}" width="40" height="20" rx="10" fill="${cl.color}"/>`);
    parts.push(`<text x="${cl.x}" y="${cl.y + 2}" fill="#ffffff" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${cl.code}</text>`);
  });

  // Bottom 3 Horizon Cards
  const cardY = snap4(curveY + curveH + 16);
  const cardH = snap4(h - cardY - 12);
  const gap = 14;
  const colW = snap4((w - 48 - gap * 2) / 3);
  const colors = [t.navy, t.accent, t.positive];

  data.horizons.forEach((hz, idx) => {
    const x = snap4(24 + idx * (colW + gap));
    const color = colors[idx] ?? t.navy;
    const isFocal = Boolean(hz.focal);
    parts.push(`<rect x="${x}" y="${cardY}" width="${colW}" height="${cardH}" rx="8" fill="${isFocal ? t.accentTint : t.paper}" stroke="${color}" stroke-width="${isFocal ? 2 : 1.2}"/>`);
    parts.push(`<rect x="${x}" y="${cardY}" width="${colW}" height="38" rx="8" fill="${color}"/>`);
    parts.push(`<rect x="${x}" y="${cardY + 28}" width="${colW}" height="10" fill="${color}"/>`);
    parts.push(`<text x="${x + 14}" y="${cardY + 24}" fill="#ffffff" font-size="13.5" font-weight="700" font-family="${sans}">${escapeXml(hz.code)} · ${escapeXml(hz.title)}</text>`);

    // Timeframe & Investment badges
    parts.push(`<rect x="${x + 14}" y="${cardY + 48}" width="136" height="22" rx="5" fill="${t.surface}" stroke="${t.border}" stroke-width="0.9"/>`);
    parts.push(`<text x="${x + 82}" y="${cardY + 63}" fill="${t.navy}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(hz.timeframe)}</text>`);
    parts.push(`<rect x="${x + colW - 140}" y="${cardY + 48}" width="126" height="22" rx="5" fill="${color}" fill-opacity="0.14"/>`);
    parts.push(`<text x="${x + colW - 77}" y="${cardY + 63}" fill="${color}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">${escapeXml(hz.investmentShare)}</text>`);

    // Focus
    parts.push(renderWrapped(hz.focus, x + 14, cardY + 92, colW - 32, 11.5, 16, t.navy, sans, 2, { weight: 700 }));
    parts.push(`<line x1="${x + 14}" y1="${cardY + 118}" x2="${x + colW - 14}" y2="${cardY + 118}" stroke="${t.border}" stroke-width="0.9"/>`);

    // Initiatives
    hz.initiatives.forEach((init, ii) => {
      const iy = cardY + 140 + ii * 34;
      parts.push(`<circle cx="${x + 20}" cy="${iy - 3}" r="2.5" fill="${color}"/>`);
      parts.push(renderWrapped(init, x + 30, iy, colW - 46, 10.5, 14, t.ink, sans, 2));
    });

    bboxes.push({ id: `horizon-${hz.code}`, kind: "card", x, y: cardY, w: colW, h: cardH, label: hz.title, fontSize: 13.5, focal: isFocal });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 42. VRIO Core Capability Matrix
 */
export function renderVrioMatrix(
  data: VrioMatrixData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  const padX = 20;
  const topY = 16;
  const tableW = w - padX * 2;
  const headerH = 44;
  const count = data.resources.length;
  const rowH = snap4(Math.min(68, (h - topY - headerH - 20) / count));

  const cols = [
    { label: "핵심 역량 · 자원 (Resource)", w: 280, align: "start" as const },
    { label: "V (가치)", w: 84, align: "middle" as const },
    { label: "R (희소)", w: 84, align: "middle" as const },
    { label: "I (모방불가)", w: 96, align: "middle" as const },
    { label: "O (조직화)", w: 84, align: "middle" as const },
    { label: "경쟁 우위 판정", w: 164, align: "middle" as const },
    { label: "전략적 시사점", w: tableW - 792, align: "start" as const },
  ];

  // Header
  parts.push(`<rect x="${padX}" y="${topY}" width="${tableW}" height="${headerH}" rx="8" fill="${t.navy}"/>`);
  parts.push(`<rect x="${padX}" y="${topY + 34}" width="${tableW}" height="10" fill="${t.navy}"/>`);
  let cx = padX;
  for (const col of cols) {
    const tx = col.align === "middle" ? cx + col.w / 2 : cx + 14;
    parts.push(`<text x="${tx}" y="${topY + 27}" fill="#ffffff" font-size="11.5" font-weight="700" font-family="${sans}" text-anchor="${col.align}">${col.label}</text>`);
    cx += col.w;
  }

  const advMeta: Record<VrioMatrixData["resources"][number]["advantage"], { label: string; color: string; tint: string }> = {
    sustained: { label: "지속적 경쟁우위", color: t.accent, tint: t.accentTint },
    temporary: { label: "일시적 경쟁우위", color: t.positive, tint: t.positiveTint },
    parity: { label: "경쟁 동등성", color: t.navy, tint: t.surface },
    disadvantage: { label: "경쟁 열위", color: t.alert, tint: t.alertTint },
  };

  data.resources.forEach((res, idx) => {
    const ry = snap4(topY + headerH + idx * rowH);
    const meta = advMeta[res.advantage];
    const rowBg = idx % 2 === 0 ? t.paper : t.surface;
    parts.push(`<rect x="${padX}" y="${ry}" width="${tableW}" height="${rowH}" fill="${rowBg}" stroke="${t.border}" stroke-width="0.9"/>`);

    let x = padX;
    // Resource name (vertically centered by wrapped line count)
    const nameLines = wrapKoreanText(res.name, cols[0].w - 24, 12, 2);
    const nameStartY = nameLines.length > 1 ? ry + snap4((rowH - 16) / 2) + 4 : ry + snap4(rowH / 2) + 4;
    nameLines.forEach((line, li) => {
      parts.push(
        `<text x="${x + 14}" y="${nameStartY + li * 16}" fill="${t.navy}" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(line)}</text>`,
      );
    });
    x += cols[0].w;

    // V, R, I, O boolean badges
    const flags = [res.valuable, res.rare, res.inimitable, res.organized];
    flags.forEach((ok, fi) => {
      const cw = cols[fi + 1].w;
      const bx = snap4(x + (cw - 32) / 2);
      const by = snap4(ry + (rowH - 26) / 2);
      parts.push(`<rect x="${bx}" y="${by}" width="32" height="26" rx="6" fill="${ok ? t.positiveTint : t.surface}" stroke="${ok ? t.positive : t.border}" stroke-width="1"/>`);
      parts.push(`<text x="${bx + 16}" y="${by + 17}" fill="${ok ? t.positive : t.muted}" font-size="12" font-weight="800" font-family="${mono}" text-anchor="middle">${ok ? "YES" : "NO"}</text>`);
      x += cw;
    });

    // Advantage badge
    const aw = cols[5].w;
    const abx = snap4(x + 12);
    const aby = snap4(ry + (rowH - 28) / 2);
    parts.push(`<rect x="${abx}" y="${aby}" width="${aw - 24}" height="28" rx="14" fill="${meta.color}"/>`);
    parts.push(`<text x="${abx + (aw - 24) / 2}" y="${aby + 18}" fill="#ffffff" font-size="10.5" font-weight="700" font-family="${sans}" text-anchor="middle">${meta.label}</text>`);
    x += aw;

    // Implication (vertically centered by wrapped line count)
    const impLines = wrapKoreanText(res.implication, cols[6].w - 28, 11, 2);
    const impStartY = impLines.length > 1 ? ry + snap4((rowH - 16) / 2) + 4 : ry + snap4(rowH / 2) + 4;
    impLines.forEach((line, li) => {
      parts.push(
        `<text x="${x + 14}" y="${impStartY + li * 15}" fill="${t.ink}" font-size="11" font-weight="500" font-family="${sans}">${escapeXml(line)}</text>`,
      );
    });

    bboxes.push({
      id: `vrio-${idx}`,
      kind: "card",
      x: padX,
      y: ry,
      w: tableW,
      h: rowH,
      label: res.name,
      fontSize: 12,
      focal: res.advantage === "sustained" && idx === 0,
    });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 43. Ishikawa Fishbone Root-Cause Analysis (6M)
 */
export function renderFishboneIshikawa(
  data: FishboneIshikawaData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [
    `<defs><marker id="fish-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1 L10 5 L0 9 Z" fill="${t.navy}"/></marker></defs>`,
    `<rect width="${w}" height="${h}" fill="${t.paper}"/>`,
  ];

  const spineY = snap4(h / 2);
  const headX = 956;
  const headW = 224;
  const headH = 112;
  const headY = snap4(spineY - headH / 2);

  // Main Spine
  parts.push(`<line x1="28" y1="${spineY}" x2="${headX - 8}" y2="${spineY}" stroke="${t.navy}" stroke-width="3.5" marker-end="url(#fish-arr)"/>`);

  // Problem Head (Right)
  parts.push(`<rect x="${headX}" y="${headY}" width="${headW}" height="${headH}" rx="10" fill="${t.navy}" stroke="${t.accent}" stroke-width="2"/>`);
  parts.push(`<text x="${headX + headW / 2}" y="${headY + 26}" fill="${t.accentTint}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">ROOT PROBLEM (EFFECT)</text>`);
  parts.push(renderWrapped(data.problemStatement, headX + headW / 2, headY + 54, headW - 28, 13, 18, "#ffffff", sans, 3, { anchor: "middle", weight: 700 }));
  bboxes.push({ id: "fish-head", kind: "card", x: headX, y: headY, w: headW, h: headH, label: data.problemStatement.slice(0, 18), fontSize: 13, focal: true });

  // 3 Upper categories + 3 Lower categories cleanly spaced
  const colPositions = [24, 336, 648];
  const cardW = 276;
  const cardH = 168;

  data.categories.slice(0, 6).forEach((cat, idx) => {
    const isTop = idx < 3;
    const colIdx = idx % 3;
    const x = colPositions[colIdx];
    const y = isTop ? 16 : snap4(spineY + 36);
    const isFocal = Boolean(cat.focal);
    const accentColor = isFocal ? t.alert : t.accent;
    const stroke = isFocal ? t.alert : t.border;

    // Diagonal rib connecting card to central spine
    const ribStartX = x + cardW - 28;
    const ribStartY = isTop ? y + cardH : y;
    const ribEndX = Math.min(headX - 24, ribStartX + 40);
    parts.push(`<line x1="${ribStartX}" y1="${ribStartY}" x2="${ribEndX}" y2="${spineY}" stroke="${isFocal ? t.alert : t.navy}" stroke-width="${isFocal ? 2.4 : 1.6}"/>`);
    parts.push(`<circle cx="${ribEndX}" cy="${spineY}" r="4" fill="${isFocal ? t.alert : t.navy}"/>`);

    // Category Card
    parts.push(`<rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="8" fill="${isFocal ? t.alertTint : t.surface}" stroke="${stroke}" stroke-width="${isFocal ? 1.8 : 1.1}"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="${cardW}" height="30" rx="8" fill="${isFocal ? t.alert : t.navy}"/>`);
    parts.push(`<rect x="${x}" y="${y + 22}" width="${cardW}" height="8" fill="${isFocal ? t.alert : t.navy}"/>`);
    parts.push(`<text x="${x + 12}" y="${y + 20}" fill="#ffffff" font-size="12" font-weight="700" font-family="${sans}">${escapeXml(cat.name)}</text>`);
    if (isFocal) {
      parts.push(`<rect x="${x + cardW - 62}" y="${y + 6}" width="52" height="18" rx="9" fill="#ffffff" fill-opacity="0.22"/>`);
      parts.push(`<text x="${x + cardW - 36}" y="${y + 18}" fill="#ffffff" font-size="9" font-weight="700" font-family="${sans}" text-anchor="middle">핵심원인</text>`);
    }

    const causeStep = Math.min(42, Math.floor((cardH - 38) / Math.max(1, cat.causes.length)));
    cat.causes.forEach((cause, ci) => {
      const cy = y + 52 + ci * causeStep;
      parts.push(`<line x1="${x + 10}" y1="${cy - 4}" x2="${x + 22}" y2="${cy - 4}" stroke="${accentColor}" stroke-width="2"/>`);
      parts.push(renderWrapped(cause, x + 28, cy, cardW - 44, 10.5, 14, t.ink, sans, 2));
    });

    bboxes.push({
      id: `fish-cat-${idx}`,
      kind: "card",
      x,
      y,
      w: cardW,
      h: cardH,
      label: cat.name,
      fontSize: 12,
      focal: isFocal && idx === 0,
    });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 44. Stakeholder Power-Interest Matrix (이해관계자 매트릭스)
 */
export function renderStakeholderMatrix(
  data: StakeholderMatrixData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [
    `<defs><marker id="sh-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 Z" fill="${t.navy}"/></marker></defs>`,
    `<rect width="${w}" height="${h}" fill="${t.paper}"/>`,
  ];

  // Left Y-axis (Power / Influence)
  parts.push(`<line x1="60" y1="392" x2="60" y2="20" stroke="${t.navy}" stroke-width="1.6" marker-end="url(#sh-arr)"/>`);
  parts.push(`<text x="30" y="34" fill="${t.navy}" font-size="10" font-weight="700" font-family="${mono}" text-anchor="middle">HIGH</text>`);
  parts.push(`<text x="28" y="198" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">영향력</text>`);
  parts.push(`<text x="28" y="214" fill="${t.muted}" font-size="9.5" font-weight="600" font-family="${mono}" text-anchor="middle">POWER</text>`);
  parts.push(`<text x="30" y="388" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}" text-anchor="middle">LOW</text>`);

  const quads = [
    { id: "keepSatisfied", q: data.keepSatisfied, x: 84, y: 12, headerBg: t.navy, axisTag: "HIGH POWER · LOW INTEREST" },
    { id: "manageClosely", q: data.manageClosely, x: 640, y: 12, headerBg: t.accent, axisTag: "HIGH POWER · HIGH INTEREST" },
    { id: "monitor", q: data.monitor, x: 84, y: 212, headerBg: t.muted, axisTag: "LOW POWER · LOW INTEREST" },
    { id: "keepInformed", q: data.keepInformed, x: 640, y: 212, headerBg: t.positive, axisTag: "LOW POWER · HIGH INTEREST" },
  ];
  const quadW = 540;
  const quadH = 188;

  const stanceMeta: Record<"supportive" | "neutral" | "resistant", { label: string; color: string; bg: string }> = {
    supportive: { label: "지지", color: t.positive, bg: t.positiveTint },
    neutral: { label: "중립", color: t.muted, bg: t.surface },
    resistant: { label: "저항", color: t.alert, bg: t.alertTint },
  };

  let focalUsed = 0;
  quads.forEach(({ id, q, x, y, headerBg, axisTag }) => {
    const isFocal = Boolean(q.focal) && focalUsed < 1;
    if (isFocal) focalUsed++;

    parts.push(`<rect x="${x}" y="${y}" width="${quadW}" height="${quadH}" rx="8" fill="${isFocal ? t.accentTint : t.surface}" stroke="${isFocal ? t.accent : t.border}" stroke-width="${isFocal ? 1.8 : 1.1}"/>`);
    parts.push(`<rect x="${x}" y="${y}" width="${quadW}" height="32" rx="8" fill="${headerBg}"/>`);
    parts.push(`<rect x="${x}" y="${y + 24}" width="${quadW}" height="8" fill="${headerBg}"/>`);
    parts.push(`<text x="${x + 14}" y="${y + 21}" fill="#ffffff" font-size="12.5" font-weight="700" font-family="${sans}">${escapeXml(q.title)}</text>`);
    parts.push(`<text x="${x + quadW - 14}" y="${y + 20}" fill="#ffffff" fill-opacity="0.82" font-size="9" font-weight="600" font-family="${mono}" text-anchor="end">${axisTag}</text>`);

    // Strategy subtitle
    parts.push(`<text x="${x + 14}" y="${y + 49}" fill="${isFocal ? t.navy : t.muted}" font-size="10.5" font-weight="600" font-family="${sans}">전략: ${escapeXml(q.strategy)}</text>`);

    // Stakeholder pills (up to 3 rows)
    const rowH = 34;
    const rowGap = 6;
    q.stakeholders.slice(0, 3).forEach((s, si) => {
      const ry = snap4(y + 60 + si * (rowH + rowGap));
      const sm = stanceMeta[s.stance];
      parts.push(`<rect x="${x + 12}" y="${ry}" width="${quadW - 24}" height="${rowH}" rx="6" fill="${t.paper}" stroke="${t.border}" stroke-width="0.9"/>`);
      parts.push(`<circle cx="${x + 26}" cy="${ry + 17}" r="4" fill="${sm.color}"/>`);
      parts.push(`<text x="${x + 38}" y="${ry + 21}" fill="${t.navy}" font-size="11.5" font-weight="700" font-family="${sans}">${escapeXml(s.name)}</text>`);
      parts.push(`<text x="${x + 236}" y="${ry + 21}" fill="${t.muted}" font-size="10.5" font-family="${sans}">${escapeXml(s.role)}</text>`);

      // Right stance badge
      const badgeW = 52;
      const bx = x + quadW - 20 - badgeW;
      parts.push(`<rect x="${bx}" y="${ry + 6}" width="${badgeW}" height="22" rx="11" fill="${sm.bg}" stroke="${sm.color}" stroke-width="0.9"/>`);
      parts.push(`<text x="${bx + badgeW / 2}" y="${ry + 21}" fill="${sm.color}" font-size="10" font-weight="700" font-family="${sans}" text-anchor="middle">${sm.label}</text>`);
    });

    bboxes.push({
      id: `stakeholder-${id}`,
      kind: "card",
      x,
      y,
      w: quadW,
      h: quadH,
      label: q.title,
      fontSize: 12.5,
      focal: isFocal,
    });
  });

  // Bottom X-axis & Stance Legend
  parts.push(`<line x1="84" y1="412" x2="1176" y2="412" stroke="${t.navy}" stroke-width="1.4" marker-end="url(#sh-arr)"/>`);
  parts.push(`<text x="84" y="432" fill="${t.muted}" font-size="10" font-weight="600" font-family="${mono}">LOW INTEREST</text>`);
  parts.push(`<text x="632" y="432" fill="${t.navy}" font-size="11" font-weight="700" font-family="${sans}" text-anchor="middle">관심도 · 참여도 (Interest)</text>`);

  const legendX = 876;
  const legItems = [
    { offset: 0, label: "지지", color: t.positive },
    { offset: 68, label: "중립", color: t.muted },
    { offset: 136, label: "저항 · 설득", color: t.alert },
  ];
  legItems.forEach((li) => {
    parts.push(`<circle cx="${legendX + li.offset}" cy="428" r="4" fill="${li.color}"/>`);
    parts.push(`<text x="${legendX + li.offset + 10}" y="432" fill="${t.muted}" font-size="10.5" font-weight="600" font-family="${sans}">${li.label}</text>`);
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}

/**
 * 45. OKR Strategy Cascade Tree (OKR · 전략 캐스케이딩)
 */
export function renderOkrCascade(
  data: OkrCascadeData,
  t: BrandTokens,
  w: number,
  h: number,
): RenderResult {
  const bboxes: LayoutBox[] = [];
  const sans = escapeXml(t.fontSans);
  const mono = escapeXml(t.fontMono);
  const parts: string[] = [`<rect width="${w}" height="${h}" fill="${t.paper}"/>`];

  // Top Company Objective Banner
  const objX = 20;
  const objY = 12;
  const objW = 1160;
  const objH = 84;
  parts.push(`<rect x="${objX}" y="${objY}" width="${objW}" height="${objH}" rx="10" fill="${t.navy}"/>`);
  parts.push(`<rect x="${objX}" y="${objY}" width="${objW}" height="4" rx="2" fill="${t.accent}"/>`);
  parts.push(`<rect x="${objX + 18}" y="${objY + 14}" width="84" height="22" rx="4" fill="${t.accent}"/>`);
  parts.push(`<text x="${objX + 60}" y="${objY + 29}" fill="#ffffff" font-size="10" font-weight="800" font-family="${mono}" text-anchor="middle">OBJECTIVE</text>`);
  parts.push(`<text x="${objX + 114}" y="${objY + 29}" fill="${t.accentTint}" font-size="11" font-weight="700" font-family="${mono}">${escapeXml(data.companyObjective.period)}</text>`);
  parts.push(`<rect x="${objX + objW - 196}" y="${objY + 14}" width="178" height="24" rx="12" fill="#ffffff" fill-opacity="0.12"/>`);
  parts.push(`<text x="${objX + objW - 107}" y="${objY + 30}" fill="#e2e8f0" font-size="10.5" font-weight="600" font-family="${sans}" text-anchor="middle">Owner: ${escapeXml(data.companyObjective.owner)}</text>`);
  parts.push(renderWrapped(data.companyObjective.title, objX + 18, objY + 62, objW - 40, 15.5, 20, "#ffffff", sans, 1, { weight: 800 }));

  bboxes.push({
    id: "okr-objective",
    kind: "card",
    x: objX,
    y: objY,
    w: objW,
    h: objH,
    label: data.companyObjective.title.slice(0, 26),
    fontSize: 15.5,
    focal: true,
  });

  // Key Result Columns
  const krs = data.keyResults;
  const count = krs.length;
  const gap = 16;
  const colW = snap4((objW - gap * (count - 1)) / count);
  const krY = 132;
  const krH = 296;
  const trunkY = 112;

  const centers = krs.map((_, idx) => snap4(objX + idx * (colW + gap) + colW / 2));
  const rootCx = snap4(objX + objW / 2);

  // Orthogonal Cascade Trunk Connectors
  parts.push(`<line x1="${rootCx}" y1="${objY + objH}" x2="${rootCx}" y2="${trunkY}" stroke="${t.navy}" stroke-width="2"/>`);
  if (centers.length >= 2) {
    parts.push(`<line x1="${centers[0]}" y1="${trunkY}" x2="${centers[centers.length - 1]}" y2="${trunkY}" stroke="${t.navy}" stroke-width="2"/>`);
  }
  centers.forEach((cx, idx) => {
    const isF = Boolean(krs[idx].focal);
    parts.push(`<line x1="${cx}" y1="${trunkY}" x2="${cx}" y2="${krY}" stroke="${isF ? t.accent : t.navy}" stroke-width="${isF ? 2.2 : 1.6}"/>`);
    parts.push(`<circle cx="${cx}" cy="${krY}" r="3.5" fill="${isF ? t.accent : t.navy}"/>`);
  });

  let krFocalUsed = 0;
  krs.forEach((kr, idx) => {
    const x = snap4(objX + idx * (colW + gap));
    const isFocal = Boolean(kr.focal) && krFocalUsed < 1;
    if (isFocal) krFocalUsed++;

    const hdrBg = isFocal ? t.accent : t.navy;
    const clampedPct = Math.max(0, Math.min(100, Math.round(kr.progress)));
    const barColor = clampedPct >= 70 ? t.positive : clampedPct >= 50 ? t.accent : t.alert;

    parts.push(`<rect x="${x}" y="${krY}" width="${colW}" height="${krH}" rx="8" fill="${isFocal ? t.accentTint : t.paper}" stroke="${isFocal ? t.accent : t.border}" stroke-width="${isFocal ? 1.8 : 1.1}"/>`);
    parts.push(`<rect x="${x}" y="${krY}" width="${colW}" height="34" rx="8" fill="${hdrBg}"/>`);
    parts.push(`<rect x="${x}" y="${krY + 26}" width="${colW}" height="8" fill="${hdrBg}"/>`);
    parts.push(`<text x="${x + 14}" y="${krY + 22}" fill="#ffffff" font-size="12.5" font-weight="800" font-family="${mono}">${escapeXml(kr.code)}</text>`);
    parts.push(`<text x="${x + colW - 14}" y="${krY + 21}" fill="#ffffff" fill-opacity="0.88" font-size="10.5" font-weight="600" font-family="${sans}" text-anchor="end">${escapeXml(kr.owner)}</text>`);

    // KR Metric Title
    parts.push(renderWrapped(kr.metric, x + 14, krY + 56, colW - 28, 12.5, 18, t.navy, sans, 2, { weight: 700 }));

    // Target & Progress Track Box
    const progBoxY = krY + 92;
    const progW = colW - 28;
    const fillW = Math.max(8, snap4(((progW - 20) * clampedPct) / 100));
    parts.push(`<rect x="${x + 14}" y="${progBoxY}" width="${progW}" height="52" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="0.9"/>`);
    parts.push(`<text x="${x + 24}" y="${progBoxY + 20}" fill="${t.muted}" font-size="9.5" font-weight="700" font-family="${sans}">목표</text>`);
    parts.push(`<text x="${x + 54}" y="${progBoxY + 20}" fill="${t.navy}" font-size="11.5" font-weight="800" font-family="${mono}">${escapeXml(kr.target)}</text>`);
    parts.push(`<text x="${x + 14 + progW - 10}" y="${progBoxY + 20}" fill="${barColor}" font-size="11.5" font-weight="800" font-family="${mono}" text-anchor="end">${clampedPct}%</text>`);
    parts.push(`<rect x="${x + 24}" y="${progBoxY + 32}" width="${progW - 20}" height="8" rx="4" fill="${t.border}"/>`);
    parts.push(`<rect x="${x + 24}" y="${progBoxY + 32}" width="${fillW}" height="8" rx="4" fill="${barColor}"/>`);

    // Initiatives Section
    parts.push(`<text x="${x + 14}" y="${krY + 168}" fill="${t.muted}" font-size="9.5" font-weight="700" font-family="${mono}">KEY INITIATIVES</text>`);
    parts.push(`<line x1="${x + 14}" y1="${krY + 175}" x2="${x + colW - 14}" y2="${krY + 175}" stroke="${t.border}" stroke-width="0.9"/>`);

    kr.initiatives.slice(0, 3).forEach((init, ii) => {
      const iy = krY + 196 + ii * 34;
      parts.push(`<rect x="${x + 14}" y="${iy - 7}" width="5" height="5" rx="1.5" fill="${hdrBg}"/>`);
      parts.push(renderWrapped(init, x + 26, iy, colW - 42, 10.5, 14, t.ink, sans, 2));
    });

    bboxes.push({
      id: `okr-kr-${idx}`,
      kind: "card",
      x,
      y: krY,
      w: colW,
      h: krH,
      label: `${kr.code} ${kr.owner}`,
      fontSize: 12.5,
      focal: isFocal,
    });
  });

  return {
    svg: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`,
    viewBox: { w, h },
    bboxes,
    edges: [],
  };
}
