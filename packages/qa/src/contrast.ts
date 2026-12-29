import type { BrandTokens } from "@diagram-design/ir";

export interface QaFinding {
  id: string;
  category: "contrast" | "geometry" | "math" | "budget" | "brand";
  severity: "error" | "warning" | "info";
  slideId?: string;
  elementId?: string;
  message: string;
  suggestion?: string;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
}

export function remediateContrast(
  fgHex: string,
  bgHex: string,
  targetRatio = 4.5,
): string {
  if (contrastRatio(fgHex, bgHex) >= targetRatio) return fgHex.toLowerCase();
  const bgLum = relativeLuminance(bgHex);
  const darken = bgLum > 0.4;
  let [r, g, b] = hexToRgb(fgHex);

  for (let i = 0; i < 60; i++) {
    const step = darken ? 0.92 : 1.08;
    if (darken) {
      r *= step;
      g *= step;
      b *= step;
    } else {
      r = Math.min(255, r + (255 - r) * 0.12);
      g = Math.min(255, g + (255 - g) * 0.12);
      b = Math.min(255, b + (255 - b) * 0.12);
    }
    const candidate = rgbToHex(r, g, b);
    if (contrastRatio(candidate, bgHex) >= targetRatio) {
      return candidate;
    }
  }
  return darken ? "#111827" : "#f8fafc";
}

export function auditThemeContrast(tokens: BrandTokens): QaFinding[] {
  const findings: QaFinding[] = [];
  const checks: Array<{
    id: string;
    label: string;
    fg: string;
    bg: string;
    min: number;
  }> = [
    { id: "ink-on-paper", label: "ink on paper", fg: tokens.ink, bg: tokens.paper, min: 4.5 },
    { id: "ink-on-surface", label: "ink on surface", fg: tokens.ink, bg: tokens.surface, min: 4.5 },
    { id: "muted-on-paper", label: "muted on paper", fg: tokens.muted, bg: tokens.paper, min: 4.5 },
    { id: "white-on-navy", label: "white text on navy", fg: "#ffffff", bg: tokens.navy, min: 4.5 },
    { id: "white-on-accent", label: "white text on accent", fg: "#ffffff", bg: tokens.accent, min: 4.5 },
  ];

  for (const c of checks) {
    const ratio = contrastRatio(c.fg, c.bg);
    if (ratio < c.min) {
      const fixed =
        c.fg === "#ffffff"
          ? remediateContrast(c.bg, "#ffffff", c.min)
          : remediateContrast(c.fg, c.bg, c.min);
      findings.push({
        id: `contrast-${c.id}`,
        category: "contrast",
        severity: ratio < 3.0 ? "error" : "warning",
        message: `WCAG AA contrast failure for ${c.label}: ${ratio.toFixed(2)}:1 (min ${c.min}:1)`,
        suggestion: `Adjust to ${fixed} for >= ${c.min}:1 contrast`,
      });
    }
  }

  return findings;
}
