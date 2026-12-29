import { resolveTheme, type BrandTokens } from "@diagram-design/ir";
import { auditThemeContrast, contrastRatio, remediateContrast, type QaFinding } from "./contrast.js";

export interface BrandMapping {
  role: keyof BrandTokens;
  sourceKey: string;
  rawValue: string;
  finalValue: string;
  adjusted: boolean;
}

export interface BrandExtractResult {
  tokens: Partial<BrandTokens>;
  mappings: BrandMapping[];
  findings: QaFinding[];
}

const HEX_VALUE_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function normalizeHex(hex: string): string {
  const clean = hex.trim().toLowerCase();
  if (clean.length === 4) {
    return (
      "#" +
      clean
        .slice(1)
        .split("")
        .map((c) => c + c)
        .join("")
    );
  }
  return clean;
}

function mapKeyToRole(rawKey: string): keyof BrandTokens | null {
  const k = rawKey.toLowerCase();
  if (k.includes("font") && k.includes("mono")) return "fontMono";
  if (k.includes("font") && k.includes("serif")) return "fontSerif";
  if (k.includes("font") && (k.includes("sans") || k.includes("body") || k.includes("primary"))) return "fontSans";
  if (k.includes("canvas") || k.includes("backdrop")) return "canvas";
  if (k.includes("surface") || k.includes("card") || k.includes("paper-2")) return "surface";
  if (k.includes("paper") || k.includes("background") || k.endsWith("-bg") || k === "bg") return "paper";
  if (k.includes("navy") || k.includes("header-dark")) return "navy";
  if (k.includes("accent") || k.includes("primary") || k.includes("cta")) return "accent";
  if (k.includes("muted") || k.includes("subtle") || k.includes("secondary")) return "muted";
  if (k.includes("border") || k.includes("rule") || k.includes("divider")) return "border";
  if (k.includes("alert") || k.includes("danger") || k.includes("error")) return "alert";
  if (k.includes("positive") || k.includes("success")) return "positive";
  if (k.includes("ink") || k.includes("foreground") || k.includes("text")) return "ink";
  return null;
}

function finalizeBrandExtraction(
  detected: Partial<BrandTokens>,
  mappings: BrandMapping[],
): BrandExtractResult {
  const base = resolveTheme("consulting-kr", detected);
  const findings: QaFinding[] = [];

  const adjustRole = (role: "ink" | "muted", bgHex: string) => {
    const val = base[role];
    if (contrastRatio(val, bgHex) < 4.5) {
      const fixed = remediateContrast(val, bgHex, 4.5);
      detected[role] = fixed;
      base[role] = fixed;
      const existing = mappings.find((m) => m.role === role);
      if (existing) {
        existing.finalValue = fixed;
        existing.adjusted = true;
      }
      findings.push({
        id: `brand-remediate-${role}`,
        category: "brand",
        severity: "info",
        message: `Auto-adjusted "${role}" from ${val} to ${fixed} to meet WCAG AA (4.5:1) against ${bgHex}`,
      });
    }
  };

  adjustRole("ink", base.paper);
  adjustRole("muted", base.paper);

  if (contrastRatio("#ffffff", base.accent) < 4.5) {
    const fixedAccent = remediateContrast(base.accent, "#ffffff", 4.5);
    const prev = base.accent;
    detected.accent = fixedAccent;
    base.accent = fixedAccent;
    const existing = mappings.find((m) => m.role === "accent");
    if (existing) {
      existing.finalValue = fixedAccent;
      existing.adjusted = true;
    }
    findings.push({
      id: "brand-remediate-accent",
      category: "brand",
      severity: "info",
      message: `Auto-adjusted "accent" from ${prev} to ${fixedAccent} so white text inside badges/buttons passes WCAG AA (4.5:1)`,
    });
  }

  findings.push(...auditThemeContrast(base));
  return { tokens: detected, mappings, findings };
}

export function extractBrandKitFromCss(cssText: string): BrandExtractResult {
  const detected: Partial<BrandTokens> = {};
  const mappings: BrandMapping[] = [];
  const varRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;}\n]+)/g;

  for (const match of cssText.matchAll(varRe)) {
    const key = match[1].trim();
    const rawVal = match[2].trim();
    const role = mapKeyToRole(key);
    if (!role) continue;

    if (role.startsWith("font")) {
      detected[role] = rawVal;
      mappings.push({ role, sourceKey: key, rawValue: rawVal, finalValue: rawVal, adjusted: false });
    } else if (HEX_VALUE_RE.test(rawVal)) {
      const norm = normalizeHex(rawVal);
      detected[role] = norm;
      mappings.push({ role, sourceKey: key, rawValue: rawVal, finalValue: norm, adjusted: false });
    }
  }

  return finalizeBrandExtraction(detected, mappings);
}

function flattenJsonTokens(
  node: unknown,
  prefix: string,
  out: Array<{ key: string; value: string }>,
): void {
  if (!node || typeof node !== "object") return;
  const obj = node as Record<string, unknown>;
  if (typeof obj.value === "string") {
    out.push({ key: prefix, value: obj.value });
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") {
      out.push({ key: path, value: v });
    } else if (v && typeof v === "object") {
      flattenJsonTokens(v, path, out);
    }
  }
}

export function extractBrandKitFromTokensJson(jsonText: string): BrandExtractResult {
  const parsed = JSON.parse(jsonText) as unknown;
  const leaves: Array<{ key: string; value: string }> = [];
  flattenJsonTokens(parsed, "", leaves);

  const detected: Partial<BrandTokens> = {};
  const mappings: BrandMapping[] = [];

  for (const leaf of leaves) {
    const role = mapKeyToRole(leaf.key);
    if (!role) continue;
    if (role.startsWith("font")) {
      detected[role] = leaf.value;
      mappings.push({ role, sourceKey: leaf.key, rawValue: leaf.value, finalValue: leaf.value, adjusted: false });
    } else if (HEX_VALUE_RE.test(leaf.value)) {
      const norm = normalizeHex(leaf.value);
      detected[role] = norm;
      mappings.push({ role, sourceKey: leaf.key, rawValue: leaf.value, finalValue: norm, adjusted: false });
    }
  }

  return finalizeBrandExtraction(detected, mappings);
}
