import type { SlideSpec } from "@diagram-design/ir";
import type { QaFinding } from "./contrast.js";

/**
 * Senior Consulting Methodology QA Checks:
 * - RACI governance rule: every task row should have exactly one "A" (Accountable).
 */
export function auditConsultantRules(slide: SlideSpec): QaFinding[] {
  const findings: QaFinding[] = [];

  if (slide.kind === "raci-matrix") {
    for (const row of slide.data.tasks) {
      const aCount = row.assignments.filter((a) => a === "A").length;
      if (aCount !== 1) {
        findings.push({
          id: `consultant-raci-a-${row.id}`,
          category: "brand",
          severity: "warning",
          slideId: slide.id,
          elementId: row.id,
          message: `RACI '${row.deliverable}' 항목의 최종 승인자(A)가 ${aCount}명입니다. 거버넌스 원칙상 각 산출물당 A는 정확히 1명이어야 합니다.`,
          suggestion: "최종 의사결정 책임자(A)를 1명으로 지정하세요.",
        });
      }
    }
  }

  return findings;
}
