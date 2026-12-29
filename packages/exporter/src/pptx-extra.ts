import type PptxGenJSModule from "pptxgenjs";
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
import { snap4 } from "@diagram-design/layout";

type PptxInstance = InstanceType<typeof PptxGenJSModule>;
type PptxSlide = ReturnType<PptxInstance["addSlide"]>;

export interface PptxHelpers {
  font: string;
  mono: string;
  sx: (px: number) => number;
  sy: (px: number) => number;
  sw: (px: number) => number;
  sh: (px: number) => number;
  hex: (h: string) => string;
  addBox: (
    slide: PptxSlide,
    xPx: number,
    yPx: number,
    wPx: number,
    hPx: number,
    opts: { fill: string; line?: string; linePt?: number; dash?: "solid" | "dash"; radius?: boolean },
  ) => void;
  addText: (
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
  ) => void;
  addArrowLine: (
    slide: PptxSlide,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    dashed?: boolean,
    withArrow?: boolean,
  ) => void;
}

export function renderFlowchartPptx(
  slide: PptxSlide,
  data: FlowchartData,
  t: BrandTokens,
  h: PptxHelpers,
  overrides?: SlideSpec["layoutOverrides"],
): void {
  const w = 1200;
  const ch = 440;
  const maxCol = Math.max(4, ...data.nodes.map((n) => n.col));
  const maxRow = Math.max(1, ...data.nodes.map((n) => n.row));
  const colStep = snap4((w - 64) / (maxCol + 1));
  const rowStep = snap4((ch - 132) / (maxRow + 1));
  const nodeW = Math.min(184, snap4(colStep - 44));
  const nodeH = 72;

  const rects = new Map<string, { x: number; y: number; w: number; h: number }>();
  for (const n of data.nodes) {
    const ov = overrides?.[n.id];
    const x = snap4(32 + n.col * colStep + (colStep - nodeW) / 2 + (ov?.dx ?? 0));
    const y = snap4(48 + n.row * rowStep + (rowStep - nodeH) / 2 + (ov?.dy ?? 0));
    rects.set(n.id, { x, y, w: nodeW, h: nodeH });
  }

  for (const e of data.edges) {
    const s = rects.get(e.from);
    const d = rects.get(e.to);
    if (!s || !d) continue;
    const stroke = e.style === "accent" ? t.accent : e.style === "alert" ? t.alert : t.muted;
    h.addArrowLine(slide, s.x + s.w, s.y + s.h / 2, d.x, d.y + d.h / 2, stroke);
  }

  for (const n of data.nodes) {
    const r = rects.get(n.id)!;
    const isTerm = n.shape === "start" || n.shape === "end";
    const fill = n.focal ? t.accentTint : isTerm ? t.navy : t.paper;
    const stroke = n.focal ? t.accent : t.navy;
    const shapeType = n.shape === "decision" ? "diamond" : isTerm ? "roundRect" : "rect";
    slide.addShape(shapeType, {
      x: h.sx(r.x),
      y: h.sy(r.y),
      w: h.sw(r.w),
      h: h.sh(r.h),
      fill: { color: h.hex(fill) },
      line: { color: h.hex(stroke), pt: n.focal ? 1.4 : 1.0 },
      rectRadius: isTerm ? 0.35 : undefined,
    });
    h.addText(slide, n.sublabel ? `${n.label}\n${n.sublabel}` : n.label, r.x + 8, r.y + 8, r.w - 16, r.h - 16, {
      size: 9,
      color: isTerm ? "#ffffff" : t.navy,
      bold: true,
      align: "center",
    });
  }
}

export function renderSequencePptx(
  slide: PptxSlide,
  data: SequenceData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const step = snap4((1200 - 96) / data.actors.length);
  const boxW = Math.min(184, snap4(step - 24));
  const actorCx = new Map<string, number>();

  data.actors.forEach((a, i) => {
    const cx = snap4(48 + i * step + step / 2);
    actorCx.set(a.id, cx);
    h.addArrowLine(slide, cx, 72, cx, 412, t.border, true, false);
    h.addBox(slide, cx - boxW / 2, 16, boxW, 56, {
      fill: a.focal ? t.accentTint : t.navy,
      line: a.focal ? t.accent : t.navy,
      radius: true,
    });
    h.addText(slide, a.role ? `${a.name}\n${a.role}` : a.name, cx - boxW / 2 + 6, 18, boxW - 12, 52, {
      size: 9.2,
      color: a.focal ? t.navy : "#ffffff",
      bold: true,
      align: "center",
    });
  });

  const rowGap = Math.min(44, snap4(296 / Math.max(1, data.messages.length)));
  data.messages.forEach((m, i) => {
    const x1 = actorCx.get(m.from);
    const x2 = actorCx.get(m.to);
    if (x1 === undefined || x2 === undefined) return;
    const y = snap4(108 + i * rowGap);
    const isAccent = m.style === "accent";
    const isDashed = m.style === "return" || m.style === "async";
    const stroke = isAccent ? t.accent : t.navy;
    h.addArrowLine(slide, x1, y, x2, y, stroke, isDashed, true);
    const minX = Math.min(x1, x2);
    const span = Math.max(120, Math.abs(x2 - x1));
    h.addText(slide, m.label, minX, y - 22, span, 18, {
      size: 8.2,
      color: stroke,
      bold: isAccent,
      align: "center",
    });
  });
}

export function renderGanttPptx(
  slide: PptxSlide,
  data: GanttData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const chartX = 376;
  const chartW = 1200 - chartX - 16;
  const pW = chartW / data.periods.length;

  h.addBox(slide, 12, 12, 356, 36, { fill: t.navy, radius: true });
  h.addText(slide, "워크스트림 · 세부 추진과제", 20, 14, 340, 32, { size: 9.5, color: "#ffffff", bold: true });

  data.periods.forEach((p, i) => {
    const px = snap4(chartX + i * pW);
    const pw = snap4(pW - 4);
    h.addBox(slide, px, 12, pw, 36, { fill: t.surface, line: t.border, radius: true });
    h.addText(slide, p, px, 14, pw, 32, { size: 9, color: t.navy, bold: true, align: "center", mono: true });
  });

  const rowH = Math.min(48, snap4(344 / Math.max(1, data.tasks.length)));
  data.tasks.forEach((task, i) => {
    const ry = snap4(56 + i * rowH);
    if (i % 2 === 1) h.addBox(slide, 12, ry, 1176, rowH, { fill: t.surface });
    h.addText(slide, `[${task.group}] ${task.name}`, 18, ry + 4, 348, rowH - 8, { size: 8.5, color: t.ink, bold: true });
    const bx = snap4(chartX + task.start * pW);
    const bw = Math.max(24, snap4(task.duration * pW - 4));
    const fill =
      task.tone === "accent"
        ? t.accent
        : task.tone === "positive"
          ? t.positive
          : task.tone === "muted"
            ? t.muted
            : t.navy;
    if (task.milestone) {
      slide.addShape("diamond", {
        x: h.sx(bx - 10),
        y: h.sy(ry + rowH / 2 - 10),
        w: h.sw(20),
        h: h.sh(20),
        fill: { color: h.hex(fill) },
        line: { color: h.hex(fill), pt: 0 },
      });
    } else {
      h.addBox(slide, bx, ry + snap4((rowH - 24) / 2), bw, 24, { fill, radius: true });
    }
  });

  if (data.todayIndex !== undefined) {
    const tx = snap4(chartX + data.todayIndex * pW);
    h.addArrowLine(slide, tx, 48, tx, 404, t.alert, true, false);
  }
}

export function renderOrgChartPptx(
  slide: PptxSlide,
  data: OrgChartData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addBox(slide, 440, 16, 320, 72, { fill: t.navy, radius: true });
  h.addText(slide, `${data.root.title}\n${data.root.role}`, 448, 22, 304, 60, {
    size: 10,
    color: "#ffffff",
    bold: true,
    align: "center",
  });

  const uGap = 20;
  const uW = snap4((1200 - 32 - (data.units.length - 1) * uGap) / data.units.length);
  h.addArrowLine(slide, 600, 88, 600, 108, t.navy, false, false);
  h.addArrowLine(slide, 16 + uW / 2, 108, 1200 - 16 - uW / 2, 108, t.navy, false, false);

  data.units.forEach((u, i) => {
    const ux = snap4(16 + i * (uW + uGap));
    h.addArrowLine(slide, ux + uW / 2, 108, ux + uW / 2, 128, u.focal ? t.accent : t.navy, false, false);
    h.addBox(slide, ux, 128, uW, 84, {
      fill: u.focal ? t.accentTint : t.surface,
      line: u.focal ? t.accent : t.navy,
      linePt: u.focal ? 1.4 : 1.0,
      radius: true,
    });
    h.addText(slide, `${u.title}\n${u.role}${u.headcount ? ` (${u.headcount})` : ""}`, ux + 10, 134, uW - 20, 72, {
      size: 9.2,
      color: t.navy,
      bold: true,
    });

    u.teams.forEach((tm, ti) => {
      const ty = snap4(232 + ti * 88);
      h.addBox(slide, ux, ty, uW, 76, { fill: t.paper, line: t.border, radius: true });
      h.addText(slide, `${tm.name}${tm.headcount ? ` · ${tm.headcount}` : ""}\n${tm.desc ?? ""}`, ux + 10, ty + 8, uW - 20, 60, {
        size: 8.8,
        color: t.ink,
      });
    });
  });
}

export function renderBarChartPptx(
  slide: PptxSlide,
  data: BarChartData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const maxVal = Math.max(1, ...data.items.map((it) => Math.abs(it.value)), data.targetValue ?? 0);
  const chartX = 304;
  const chartW = 1200 - chartX - 104;
  const rowH = Math.min(56, snap4(360 / Math.max(1, data.items.length)));

  h.addArrowLine(slide, chartX, 36, chartX, snap4(44 + data.items.length * rowH), t.navy, false, false);

  data.items.forEach((item, i) => {
    const ry = snap4(44 + i * rowH);
    const by = ry + snap4((rowH - 26) / 2);
    const bw = Math.max(12, snap4((Math.max(0, item.value) / maxVal) * chartW));
    const fill = item.focal ? t.accent : t.navy;

    h.addText(slide, item.sublabel ? `${item.label}\n${item.sublabel}` : item.label, 12, ry + 4, 280, rowH - 8, {
      size: 8.8,
      color: item.focal ? t.navy : t.ink,
      bold: Boolean(item.focal),
      align: "right",
    });
    h.addBox(slide, chartX, by, chartW, 26, { fill: t.surface, radius: true });
    h.addBox(slide, chartX, by, bw, 26, { fill, radius: true });
    h.addText(slide, `${item.value.toLocaleString("en-US")} ${data.unit}`, chartX + bw + 8, by, 96, 26, {
      size: 9,
      color: fill,
      bold: true,
      mono: true,
    });
  });

  if (data.targetValue !== undefined) {
    const tx = snap4(chartX + (data.targetValue / maxVal) * chartW);
    h.addArrowLine(slide, tx, 36, tx, snap4(44 + data.items.length * rowH + 8), t.positive, true, false);
  }
}

export function renderLoopPptx(
  slide: PptxSlide,
  data: LoopData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const cx = 600;
  const cy = 220;
  const ringRx = 340;
  const ringRy = 148;
  const n = data.stations.length;
  const cardW = 248;
  const cardH = 84;

  // Flywheel ellipse outline
  slide.addShape("ellipse", {
    x: h.sx(cx - ringRx),
    y: h.sy(cy - ringRy),
    w: h.sw(ringRx * 2),
    h: h.sh(ringRy * 2),
    fill: { color: h.hex(t.paper), transparency: 100 },
    line: { color: h.hex(t.border), pt: 1.5 },
  });

  const positions = data.stations.map((_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return {
      sx: snap4(cx + Math.cos(angle) * ringRx),
      sy: snap4(cy + Math.sin(angle) * ringRy),
    };
  });

  positions.forEach((pos, i) => {
    const st = data.stations[i];
    h.addArrowLine(slide, pos.sx, pos.sy, cx, cy, st.focal ? t.accent : t.soft, true, false);
  });

  // Hub
  h.addBox(slide, cx - 108, cy - 46, 216, 92, { fill: t.navy, radius: true });
  h.addText(slide, `${data.hub.title}\n${data.hub.subtitle}`, cx - 100, cy - 38, 200, 76, {
    size: 10,
    color: "#ffffff",
    bold: true,
    align: "center",
  });

  // Stations
  positions.forEach((pos, i) => {
    const st = data.stations[i];
    const bx = Math.max(16, Math.min(1200 - cardW - 16, snap4(pos.sx - cardW / 2)));
    const by = Math.max(12, Math.min(440 - cardH - 12, snap4(pos.sy - cardH / 2)));
    h.addBox(slide, bx, by, cardW, cardH, {
      fill: st.focal ? t.accentTint : t.paper,
      line: st.focal ? t.accent : t.navy,
      linePt: st.focal ? 1.4 : 1.0,
      radius: true,
    });
    h.addText(
      slide,
      `${st.num} · ${st.title}\n${st.desc}${st.writebackLabel ? `\n↺ ${st.writebackLabel}` : ""}`,
      bx + 10,
      by + 8,
      cardW - 20,
      cardH - 16,
      { size: 8.8, color: t.navy, bold: Boolean(st.focal) },
    );
  });
}
