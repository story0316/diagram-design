import { resolveTheme, type BrandTokens, type DeckIR, type SlideSpec } from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import { auditBrandLock } from "./brand-lock.js";
import { auditConsultantRules } from "./consultant-check.js";
import { auditThemeContrast, type QaFinding } from "./contrast.js";
import { auditGeometry } from "./geometry.js";
import { auditSlideMath } from "./math-check.js";

export interface QaReport {
  score: number;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  findings: QaFinding[];
}

function summarize(findings: QaFinding[]): QaReport {
  const errorCount = findings.filter((f) => f.severity === "error").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  const infoCount = findings.filter((f) => f.severity === "info").length;
  const score = Math.max(0, 100 - errorCount * 15 - warningCount * 5);
  return { score, errorCount, warningCount, infoCount, findings };
}

export function validateSlide(slide: SlideSpec, tokens: BrandTokens): QaReport {
  const rendered = renderSlideSvg(slide, tokens);
  const findings: QaFinding[] = [
    ...auditThemeContrast(tokens),
    ...auditGeometry(slide, rendered),
    ...auditSlideMath(slide),
    ...auditConsultantRules(slide),
  ];
  return summarize(findings);
}

export function validateDeck(deck: DeckIR): QaReport {
  const tokens = resolveTheme(deck.theme, deck.customTokens);
  const findings: QaFinding[] = [
    ...auditThemeContrast(tokens),
    ...auditBrandLock(deck),
  ];
  for (const slide of deck.slides) {
    const rendered = renderSlideSvg(slide, tokens);
    findings.push(...auditGeometry(slide, rendered));
    findings.push(...auditSlideMath(slide));
    findings.push(...auditConsultantRules(slide));
  }
  return summarize(findings);
}
