import type PptxGenJSModule from "pptxgenjs";
import type {
  BrandTokens,
  FunnelData,
  KpiDashboardData,
  SlideSpec,
  SwimlaneData,
  TimelineData,
} from "@diagram-design/ir";
import { snap4 } from "@diagram-design/layout";
import type { PptxHelpers } from "./pptx-extra.js";

type PptxInstance = InstanceType<typeof PptxGenJSModule>;
type PptxSlide = ReturnType<PptxInstance["addSlide"]>;

export function renderTimelinePptx(
  slide: PptxSlide,
  data: TimelineData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const n = data.phases.length;
  const padX = 20;
  const gap = 16;
  const cardW = snap4((1200 - padX * 2 - gap * (n - 1)) / n);
  const spineY = 76;

  h.addArrowLine(slide, padX + 24, spineY, 1200 - padX - 24, spineY, t.navy, false, true);

  data.phases.forEach((ph, i) => {
    const x = snap4(padX + i * (cardW + gap));
    const cx = snap4(x + cardW / 2);
    const fill = ph.focal ? t.accentTint : t.surface;
    const stroke = ph.focal ? t.accent : t.navy;

    const pillW = Math.min(cardW - 16, 156);
    const pillX = snap4(cx - pillW / 2);
    h.addBox(slide, pillX, 16, pillW, 28, { fill: ph.focal ? t.accent : t.navy, radius: true });
    h.addText(slide, ph.period, pillX, 16, pillW, 28, {
      size: 9,
      color: "#ffffff",
      bold: true,
      align: "center",
      valign: "middle",
      mono: true,
    });

    h.addBox(slide, cx - 14, spineY - 14, 28, 28, {
      fill: t.paper,
      line: stroke,
      linePt: 2,
      radius: true,
    });
    h.addText(slide, `0${i + 1}`, cx - 14, spineY - 14, 28, 28, {
      size: 9,
      color: stroke,
      bold: true,
      align: "center",
      valign: "middle",
      mono: true,
    });

    // Phase card
    h.addBox(slide, x, 112, cardW, 228, {
      fill,
      line: stroke,
      linePt: ph.focal ? 1.6 : 1,
      radius: true,
    });
    h.addBox(slide, x, 112, cardW, 6, { fill: stroke });
    h.addText(slide, ph.title, x + 12, 124, cardW - 24, 26, {
      size: 11.5,
      color: t.navy,
      bold: true,
    });
    h.addText(
      slide,
      ph.items.map((it) => `• ${it}`).join("\n"),
      x + 12,
      154,
      cardW - 24,
      130,
      {
        size: 9.2,
        color: t.ink,
        valign: "top",
      },
    );
    if (ph.kpi) {
      h.addBox(slide, x + 12, 296, cardW - 24, 32, { fill: t.paper, line: t.border, linePt: 0.75, radius: true });
      h.addText(slide, `KPI · ${ph.kpi}`, x + 18, 296, cardW - 36, 32, {
        size: 9,
        color: ph.focal ? t.accent : t.navy,
        bold: true,
        valign: "middle",
        mono: true,
      });
    }

    // Stage-Gate box
    h.addBox(slide, x, 356, cardW, 60, {
      fill: ph.focal ? t.navy : t.paper,
      line: stroke,
      linePt: 1.2,
      radius: true,
    });
    h.addText(slide, `STAGE-GATE ${i + 1}`, x + 12, 362, cardW - 24, 18, {
      size: 8,
      color: ph.focal ? t.accentTint : t.muted,
      bold: true,
      mono: true,
    });
    h.addText(slide, ph.milestone, x + 12, 382, cardW - 24, 28, {
      size: 10.5,
      color: ph.focal ? "#ffffff" : t.navy,
      bold: true,
    });
  });
}

export function renderFunnelPptx(
  slide: PptxSlide,
  data: FunnelData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  const n = data.stages.length;
  const maxVal = Math.max(1, data.stages[0].value, ...data.stages.map((s) => s.value));
  const funnelCenterX = 560;
  const maxBarW = 500;
  const minBarW = 148;
  const topY = 40;
  const rowGap = 12;
  const rowH = snap4(Math.min(64, (440 - topY - 24 - rowGap * (n - 1)) / n));

  h.addText(slide, "단계 (STAGE)", 24, 10, 220, 20, { size: 8.5, color: t.muted, bold: true, mono: true });
  h.addText(slide, `전환 규모 (${data.unit})`, 360, 10, 400, 20, {
    size: 8.5,
    color: t.muted,
    bold: true,
    align: "center",
    mono: true,
  });
  h.addText(slide, "단계 전환 / 누적 비율", 860, 10, 320, 20, {
    size: 8.5,
    color: t.muted,
    bold: true,
    mono: true,
  });

  data.stages.forEach((st, i) => {
    const y = snap4(topY + i * (rowH + rowGap));
    const barW = snap4(Math.max(minBarW, (st.value / maxVal) * maxBarW));
    const bx = snap4(funnelCenterX - barW / 2);
    const fill = st.focal ? t.accent : t.navy;
    const cumPct = ((st.value / data.stages[0].value) * 100).toFixed(1);
    const stepPct = i === 0 ? "100.0" : ((st.value / data.stages[i - 1].value) * 100).toFixed(1);

    h.addText(slide, st.label, 24, y + 6, 260, 22, {
      size: 10.5,
      color: st.focal ? t.accent : t.navy,
      bold: true,
    });
    if (st.sublabel) {
      h.addText(slide, st.sublabel, 24, y + 28, 260, 20, { size: 8.5, color: t.muted });
    }

    h.addBox(slide, bx, y, barW, rowH, { fill, radius: true });
    h.addText(slide, `${st.value.toLocaleString("en-US")} ${data.unit}`, bx, y, barW, rowH, {
      size: 12,
      color: "#ffffff",
      bold: true,
      align: "center",
      valign: "middle",
      mono: true,
    });

    const rx = 860;
    const rw = 320;
    h.addBox(slide, rx, y + 4, rw, rowH - 8, {
      fill: st.focal ? t.accentTint : t.surface,
      line: st.focal ? t.accent : t.border,
      linePt: st.focal ? 1.2 : 0.75,
      radius: true,
    });
    h.addText(slide, `단계 ${stepPct}% · 누적 ${cumPct}%`, rx + 12, y + 8, rw - 24, 22, {
      size: 9.5,
      color: st.focal ? t.accent : t.navy,
      bold: true,
      mono: true,
    });
    if (st.conversionNote) {
      h.addText(slide, st.conversionNote, rx + 12, y + 30, rw - 24, 20, {
        size: 8.5,
        color: t.ink,
      });
    }
  });
}

export function renderSwimlanePptx(
  slide: PptxSlide,
  data: SwimlaneData,
  t: BrandTokens,
  h: PptxHelpers,
  overrides?: SlideSpec["layoutOverrides"],
): void {
  const laneCount = data.lanes.length;
  const headerW = 168;
  const laneX = 16;
  const laneW = 1200 - 32;
  const laneGap = 12;
  const laneH = snap4((440 - 24 - laneGap * (laneCount - 1)) / laneCount);
  const laneYMap = new Map<string, number>();

  data.lanes.forEach((lane, i) => {
    const ly = snap4(12 + i * (laneH + laneGap));
    laneYMap.set(lane.id, ly);
    h.addBox(slide, laneX, ly, laneW, laneH, {
      fill: lane.focal ? t.accentTint : t.surface,
      line: lane.focal ? t.accent : t.border,
      linePt: lane.focal ? 1.2 : 0.75,
      radius: true,
    });
    h.addBox(slide, laneX, ly, headerW, laneH, {
      fill: lane.focal ? t.accent : t.navy,
      radius: true,
    });
    h.addText(slide, lane.name, laneX + 10, ly + laneH / 2 - 18, headerW - 20, 22, {
      size: 10.5,
      color: "#ffffff",
      bold: true,
    });
    if (lane.role) {
      h.addText(slide, lane.role, laneX + 10, ly + laneH / 2 + 4, headerW - 20, 20, {
        size: 8.5,
        color: t.accentTint,
      });
    }
  });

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

  for (const hf of data.handoffs) {
    const a = posMap.get(hf.from);
    const b = posMap.get(hf.to);
    if (!a || !b) continue;
    const color = hf.style === "accent" ? t.accent : t.navy;
    if (Math.abs(a.x - b.x) < 24) {
      const xMid = a.x + a.w / 2;
      const sy = b.y > a.y ? a.y + a.h : a.y;
      const ty = b.y > a.y ? b.y : b.y + b.h;
      h.addArrowLine(slide, xMid, sy, xMid, ty, color, false, true);
    } else {
      h.addArrowLine(slide, a.x + a.w, a.y + a.h / 2, b.x, b.y + b.h / 2, color, false, true);
    }
  }

  for (const step of data.steps) {
    const pos = posMap.get(step.id);
    if (!pos) continue;
    h.addBox(slide, pos.x, pos.y, pos.w, pos.h, {
      fill: t.paper,
      line: step.focal ? t.accent : t.navy,
      linePt: step.focal ? 1.6 : 1,
      radius: true,
    });
    h.addText(slide, step.title, pos.x + 10, pos.y + 10, pos.w - 20, 26, {
      size: 9.5,
      color: t.navy,
      bold: true,
    });
    if (step.sublabel) {
      h.addText(slide, step.sublabel, pos.x + 10, pos.y + pos.h - 28, pos.w - 20, 20, {
        size: 8.5,
        color: t.muted,
      });
    }
  }
}

export function renderKpiDashboardPptx(
  slide: PptxSlide,
  data: KpiDashboardData,
  t: BrandTokens,
  h: PptxHelpers,
): void {
  h.addText(slide, data.periodLabel, 20, 6, 700, 22, {
    size: 9.5,
    color: t.navy,
    bold: true,
    mono: true,
  });

  const n = data.kpis.length;
  const cols = n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const padX = 20;
  const gapX = 16;
  const gapY = 16;
  const tileW = snap4((1200 - padX * 2 - gapX * (cols - 1)) / cols);
  const gridTop = 44;
  const bannerH = 60;
  const gridH = 440 - gridTop - bannerH - 28;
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

    h.addBox(slide, x, y, tileW, tileH, {
      fill: kpi.focal ? t.accentTint : t.surface,
      line: kpi.focal ? t.accent : t.border,
      linePt: kpi.focal ? 1.5 : 0.75,
      radius: true,
    });
    h.addBox(slide, x, y, tileW, 4, { fill: kpi.focal ? t.accent : st.fg });

    h.addText(slide, kpi.label, x + 14, y + 12, tileW - 130, 24, {
      size: 10,
      color: t.navy,
      bold: true,
    });

    h.addBox(slide, x + tileW - 116, y + 12, 104, 22, {
      fill: st.bg,
      line: st.fg,
      linePt: 0.75,
      radius: true,
    });
    h.addText(slide, kpi.delta, x + tileW - 116, y + 12, 104, 22, {
      size: 8,
      color: st.fg,
      bold: true,
      align: "center",
      valign: "middle",
      mono: true,
    });

    h.addText(slide, `${kpi.value}${kpi.unit ? ` ${kpi.unit}` : ""}`, x + 14, y + 46, tileW - 28, 38, {
      size: 20,
      color: kpi.focal ? t.accent : t.navy,
      bold: true,
      mono: true,
    });

    const barY = y + tileH - 36;
    const barW = tileW - 28;
    const fillW = snap4(Math.max(8, (kpi.progress / 100) * barW));
    h.addBox(slide, x + 14, barY, barW, 8, { fill: t.paper, line: t.border, linePt: 0.5, radius: true });
    h.addBox(slide, x + 14, barY, fillW, 8, { fill: st.fg, radius: true });

    h.addText(slide, kpi.target ?? "", x + 14, barY + 12, barW / 2, 18, {
      size: 8,
      color: t.muted,
    });
    h.addText(slide, `달성률 ${kpi.progress}%`, x + tileW / 2, barY + 12, tileW / 2 - 14, 18, {
      size: 8.5,
      color: st.fg,
      bold: true,
      align: "right",
      mono: true,
    });
  });

  const banY = snap4(440 - bannerH - 12);
  h.addBox(slide, padX, banY, 1200 - padX * 2, bannerH, { fill: t.navy, radius: true });
  h.addText(slide, data.summaryBanner.title, padX + 16, banY + 6, 1120, 20, {
    size: 9,
    color: t.accentTint,
    bold: true,
    mono: true,
  });
  h.addText(slide, data.summaryBanner.desc, padX + 16, banY + 28, 1120, 26, {
    size: 10,
    color: "#ffffff",
  });
}
