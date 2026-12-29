import type { SlideSpec } from "@diagram-design/ir";
import { computeHarveyTotals } from "@diagram-design/layout";
import type { QaFinding } from "./contrast.js";

export function auditSlideMath(slide: SlideSpec): QaFinding[] {
  const findings: QaFinding[] = [];

  if (slide.kind === "roadmap-waterfall") {
    const bars = slide.data.bars;
    const base = bars.find((b) => b.kind === "base");
    const total = bars.find((b) => b.kind === "total");
    if (base && total) {
      const deltaSum = bars
        .filter((b) => b.kind === "positive" || b.kind === "negative")
        .reduce((acc, b) => acc + b.value, 0);
      const expected = base.value + deltaSum;
      if (Math.abs(expected - total.value) > 0.01) {
        findings.push({
          id: `math-waterfall-${slide.id}`,
          category: "math",
          severity: "error",
          slideId: slide.id,
          message: `Waterfall reconciliation mismatch: base(${base.value}) + deltas(${deltaSum}) = ${expected}, but total bar is ${total.value}`,
          suggestion: `Update total bar to ${expected} or correct delta values`,
        });
      }
    }
  }

  if (slide.kind === "harvey-matrix") {
    const weightSum = slide.data.criteria.reduce((s, c) => s + c.weight, 0);
    if (Math.abs(weightSum - 100) > 0.01) {
      findings.push({
        id: `math-harvey-weight-${slide.id}`,
        category: "math",
        severity: "error",
        slideId: slide.id,
        message: `Harvey Ball criteria weights sum to ${weightSum}%, expected 100%`,
      });
    }
    const totals = computeHarveyTotals(slide.data);
    const maxScore = Math.max(...totals.map((t) => t.weightedScore));
    const rec = totals.find((t) => t.recommended);
    if (rec && rec.weightedScore < maxScore) {
      findings.push({
        id: `math-harvey-rec-${slide.id}`,
        category: "math",
        severity: "warning",
        slideId: slide.id,
        message: `Recommended option "${rec.name}" (${rec.weightedScore}) scores lower than top option (${maxScore})`,
      });
    }
  }

  if (slide.kind === "issue-tree") {
    const { root, axes } = slide.data;
    if (
      root.numericValue !== undefined &&
      axes.every((a) => a.numericValue !== undefined)
    ) {
      const axisSum = axes.reduce((s, a) => s + (a.numericValue ?? 0), 0);
      if (Math.abs(axisSum - root.numericValue) > 0.01) {
        findings.push({
          id: `math-tree-root-${slide.id}`,
          category: "math",
          severity: "error",
          slideId: slide.id,
          message: `MECE Issue Tree Level-1 sum (${axisSum}) does not match root target (${root.numericValue})`,
        });
      }
    }
    for (const axis of axes) {
      if (
        axis.numericValue !== undefined &&
        axis.drivers.every((d) => d.numericValue !== undefined)
      ) {
        const drvSum = axis.drivers.reduce((s, d) => s + (d.numericValue ?? 0), 0);
        if (Math.abs(drvSum - axis.numericValue) > 0.01) {
          findings.push({
            id: `math-tree-axis-${slide.id}-${axis.tag}`,
            category: "math",
            severity: "error",
            slideId: slide.id,
            message: `MECE Issue Tree axis "${axis.title}" (${axis.numericValue}) does not equal driver sum (${drvSum})`,
          });
        }
      }
    }
  }

  if (slide.kind === "gantt") {
    const maxP = slide.data.periods.length;
    for (const task of slide.data.tasks) {
      if (task.start + task.duration > maxP + 0.01) {
        findings.push({
          id: `math-gantt-bounds-${slide.id}-${task.id}`,
          category: "math",
          severity: "warning",
          slideId: slide.id,
          elementId: task.id,
          message: `Gantt task "${task.name}" extends past timeline end (${(task.start + task.duration).toFixed(1)} > ${maxP})`,
        });
      }
    }
  }

  if (slide.kind === "funnel") {
    for (let i = 1; i < slide.data.stages.length; i++) {
      const prev = slide.data.stages[i - 1];
      const curr = slide.data.stages[i];
      if (curr.value > prev.value) {
        findings.push({
          id: `math-funnel-monotonic-${slide.id}-${curr.id}`,
          category: "math",
          severity: "warning",
          slideId: slide.id,
          elementId: curr.id,
          message: `Funnel stage "${curr.label}" (${curr.value}) exceeds previous stage "${prev.label}" (${prev.value})`,
          suggestion: "Ensure funnel stage counts decrease monotonically top-to-bottom",
        });
      }
    }
  }

  return findings;
}
