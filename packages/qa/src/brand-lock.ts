import { resolveTheme, type BrandTokens, type DeckIR } from "@diagram-design/ir";
import type { QaFinding } from "./contrast.js";

const COLOR_TOKEN_KEYS: ReadonlyArray<keyof BrandTokens> = [
  "canvas",
  "paper",
  "surface",
  "ink",
  "navy",
  "accent",
  "accentTint",
  "positive",
  "positiveTint",
  "alert",
  "alertTint",
  "link",
  "muted",
  "border",
  "soft",
];

/**
 * Audit a DeckIR against its enterprise Brand Lock policy.
 * When `brandLock.enabled` is true:
 *  - If `lockTheme` is set, `deck.theme` must match it.
 *  - Any custom color token override must belong to the approved palette
 *    (base locked theme colors + `brandLock.allowedColors`).
 */
export function auditBrandLock(deck: DeckIR): QaFinding[] {
  const lock = deck.brandLock;
  if (!lock?.enabled) return [];

  const findings: QaFinding[] = [];
  const org = lock.orgName || "Enterprise CI";

  if (lock.lockTheme && deck.theme !== lock.lockTheme) {
    findings.push({
      id: "brand-lock-theme-drift",
      category: "brand",
      severity: "error",
      message: `Brand Lock 위반 (${org}): 승인된 테마 '${lock.lockTheme}' 대신 '${deck.theme}'가 적용되었습니다.`,
      suggestion: `테마를 '${lock.lockTheme}'로 되돌리거나 Brand Lock 정책을 업데이트하세요.`,
    });
  }

  const baseTheme = resolveTheme(lock.lockTheme ?? deck.theme);
  const allowed = new Set<string>();
  for (const k of COLOR_TOKEN_KEYS) {
    const val = baseTheme[k];
    if (typeof val === "string" && val.startsWith("#")) {
      allowed.add(val.toLowerCase());
    }
  }
  for (const hex of lock.allowedColors ?? []) {
    allowed.add(hex.toLowerCase());
  }

  if (deck.customTokens) {
    for (const [key, val] of Object.entries(deck.customTokens)) {
      if (typeof val === "string" && val.startsWith("#")) {
        if (!allowed.has(val.toLowerCase())) {
          findings.push({
            id: `brand-lock-color-${key}`,
            category: "brand",
            severity: "error",
            message: `Brand Lock 위반 (${org}): 비인가 색상 토큰 ${key}=${val}이 감지되었습니다.`,
            suggestion: `승인된 CI 팔레트 색상만 사용하거나 Brand Lock 허용 목록에 등록하세요.`,
          });
        }
      }
    }
  }

  return findings;
}
