import {
  DeckIRSchema,
  resolveTheme,
  type DeckIR,
  type SlideSpec,
} from "@diagram-design/ir";
import { renderSlideSvg, snap4 } from "@diagram-design/layout";
import { contrastRatio, remediateContrast } from "./contrast.js";
import { validateDeck, type QaReport } from "./qa-runner.js";

export interface AutoFixResult {
  deck: DeckIR;
  appliedFixes: string[];
  beforeQa: QaReport;
  afterQa: QaReport;
}

/**
 * Deterministic one-click QA Auto-Fix engine.
 * Repairs common governance, math, contrast, and geometric issues without breaking
 * user structure:
 *  1. Brand Lock violations (theme drift -> lockTheme, unauthorized custom colors removed)
 *  2. WCAG AA contrast failures on custom tokens (darkened/lightened via remediateContrast)
 *  3. Waterfall total bar reconciliation (total = base + sum(deltas))
 *  4. Harvey Ball criteria weight sum normalization to 100%
 *  5. Funnel non-monotonic stage values clamped <= previous stage
 *  6. Gantt out-of-bounds tasks clamped within periods.length
 *  7. layoutOverrides snapped to 4px grid & overlapping draggable nodes separated cleanly
 */
export function autoFixDeck(deck: DeckIR): AutoFixResult {
  const beforeQa = validateDeck(deck);
  const next: DeckIR = JSON.parse(JSON.stringify(deck)) as DeckIR;
  const appliedFixes: string[] = [];

  // 1. Brand Lock repair
  if (next.brandLock?.enabled) {
    if (next.brandLock.lockTheme && next.theme !== next.brandLock.lockTheme) {
      const prevTheme = next.theme;
      next.theme = next.brandLock.lockTheme;
      appliedFixes.push(`Brand Lock 복원: 테마 '${prevTheme}' → '${next.theme}'`);
    }
    if (next.customTokens && Object.keys(next.customTokens).length > 0) {
      const baseTokens = resolveTheme(next.brandLock.lockTheme ?? next.theme);
      const allowed = new Set<string>(
        [
          ...Object.values(baseTokens).filter((v) => typeof v === "string" && v.startsWith("#")),
          ...(next.brandLock.allowedColors ?? []),
        ].map((c) => c.toLowerCase()),
      );
      let removed = 0;
      for (const [k, v] of Object.entries(next.customTokens)) {
        if (typeof v === "string" && v.startsWith("#") && !allowed.has(v.toLowerCase())) {
          delete (next.customTokens as Record<string, unknown>)[k];
          removed++;
        }
      }
      if (removed > 0) {
        appliedFixes.push(`Brand Lock 위반 비인가 색상 토큰 ${removed}건 제거`);
      }
    }
  }

  // 2. WCAG AA contrast remediation on customTokens
  const resolved = resolveTheme(next.theme, next.customTokens);
  const contrastPairs: Array<{ key: "ink" | "navy" | "accent" | "muted"; bg: string; min: number }> = [
    { key: "ink", bg: resolved.paper, min: 4.5 },
    { key: "navy", bg: resolved.paper, min: 4.5 },
    { key: "accent", bg: resolved.paper, min: 4.5 },
    { key: "muted", bg: resolved.surface, min: 4.5 },
  ];
  for (const pair of contrastPairs) {
    if (contrastRatio(resolved[pair.key], pair.bg) < pair.min) {
      const fixed = remediateContrast(resolved[pair.key], pair.bg, pair.min);
      next.customTokens = { ...(next.customTokens ?? {}), [pair.key]: fixed };
      appliedFixes.push(`WCAG AA 명암비 보정: ${pair.key} (${resolved[pair.key]} → ${fixed})`);
    }
  }

  // 3-7. Per-slide math & geometry repairs
  const finalTokens = resolveTheme(next.theme, next.customTokens);
  next.slides = next.slides.map((slide: SlideSpec) => {
    // Waterfall auto-reconciliation
    if (slide.kind === "roadmap-waterfall") {
      const base = slide.data.bars.find((b) => b.kind === "base");
      const total = slide.data.bars.find((b) => b.kind === "total");
      if (base && total) {
        const expected =
          base.value +
          slide.data.bars
            .filter((b) => b.kind === "positive" || b.kind === "negative")
            .reduce((acc, b) => acc + b.value, 0);
        if (Math.abs(expected - total.value) > 0.01) {
          appliedFixes.push(
            `[${slide.id}] Waterfall 합계 자동 검산: ${total.value} → ${expected}`,
          );
          total.value = expected;
        }
        let running = base.value;
        let minPeak = base.value;
        for (const b of slide.data.bars) {
          if (b.kind === "positive" || b.kind === "negative") {
            running += b.value;
            minPeak = Math.min(minPeak, running);
          }
        }
        if (minPeak <= slide.data.axisFloor) {
          slide.data.axisFloor = Math.max(0, Math.floor(minPeak * 0.8));
          appliedFixes.push(`[${slide.id}] Waterfall Y축 하한(axisFloor) 자동 보정 (${slide.data.axisFloor})`);
        }
      }
    }

    // Harvey Ball weight normalization to 100
    if (slide.kind === "harvey-matrix") {
      const sum = slide.data.criteria.reduce((s, c) => s + c.weight, 0);
      if (sum > 0 && Math.abs(sum - 100) > 0.01) {
        let acc = 0;
        slide.data.criteria.forEach((c, idx) => {
          if (idx === slide.data.criteria.length - 1) {
            c.weight = Math.max(1, Math.round(100 - acc));
          } else {
            c.weight = Math.max(1, Math.round((c.weight / sum) * 100));
            acc += c.weight;
          }
        });
        appliedFixes.push(`[${slide.id}] Harvey Ball 가중치 합계 100% 정규화`);
      }
    }

    // Funnel monotonicity clamp
    if (slide.kind === "funnel") {
      for (let i = 1; i < slide.data.stages.length; i++) {
        const prev = slide.data.stages[i - 1];
        const curr = slide.data.stages[i];
        if (curr.value > prev.value) {
          const oldVal = curr.value;
          curr.value = prev.value;
          appliedFixes.push(
            `[${slide.id}] Funnel 역전 단계 '${curr.label}' 보정 (${oldVal} → ${curr.value})`,
          );
        }
      }
    }

    // Gantt bounds clamp
    if (slide.kind === "gantt") {
      const maxP = slide.data.periods.length;
      for (const t of slide.data.tasks) {
        if (t.start + t.duration > maxP) {
          t.start = Math.min(t.start, Math.max(0, maxP - 0.5));
          t.duration = Math.max(0.5, Number((maxP - t.start).toFixed(1)));
          appliedFixes.push(`[${slide.id}] Gantt 과제 '${t.name}' 일정 범위 보정`);
        }
      }
    }

    // Snap layoutOverrides to 4px grid
    if (slide.layoutOverrides) {
      let snapped = 0;
      for (const ov of Object.values(slide.layoutOverrides)) {
        if (ov.dx !== undefined && ov.dx % 4 !== 0) {
          ov.dx = snap4(ov.dx);
          snapped++;
        }
        if (ov.dy !== undefined && ov.dy % 4 !== 0) {
          ov.dy = snap4(ov.dy);
          snapped++;
        }
      }
      if (snapped > 0) {
        appliedFixes.push(`[${slide.id}] 수동 좌표 ${snapped}건 4px 그리드 정렬`);
      }
    }

    // Resolve overlapping draggable nodes by resetting offending layoutOverrides
    if (slide.layoutOverrides && Object.keys(slide.layoutOverrides).length > 0) {
      const rendered = renderSlideSvg(slide, finalTokens);
      const nodes = rendered.bboxes.filter((b) => b.kind === "node");
      let hasOverlap = false;
      for (let i = 0; i < nodes.length && !hasOverlap; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (ox > 0 && oy > 0) {
            hasOverlap = true;
            break;
          }
        }
      }
      if (hasOverlap) {
        slide.layoutOverrides = undefined;
        appliedFixes.push(`[${slide.id}] 겹친 노드 수동 오버라이드 초기화로 충돌 해소`);
      }
    }

    return slide;
  });

  const validatedDeck = DeckIRSchema.parse(next);
  const afterQa = validateDeck(validatedDeck);

  return {
    deck: validatedDeck,
    appliedFixes,
    beforeQa,
    afterQa,
  };
}
