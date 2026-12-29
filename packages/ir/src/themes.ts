import { z } from "zod";

export const BrandTokensSchema = z.object({
  canvas: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  paper: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  surface: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  navy: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  ink: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  muted: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  soft: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  border: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accentTint: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  alert: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  alertTint: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  positive: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  positiveTint: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  link: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  fontSans: z.string().min(1),
  fontMono: z.string().min(1),
  fontSerif: z.string().min(1),
});

export type BrandTokens = z.infer<typeof BrandTokensSchema>;

export const ThemeIdSchema = z.enum([
  "consulting-kr",
  "consulting-samsung",
  "consulting-sk",
  "consulting-charcoal",
  "editorial-light",
  "editorial-dark",
  "terminal",
]);

export type ThemeId = z.infer<typeof ThemeIdSchema>;

const KR_SANS = "'Pretendard', 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
const EN_SANS = "'Geist', 'Pretendard', 'Noto Sans KR', system-ui, sans-serif";
const MONO = "'Geist Mono', ui-monospace, monospace";
const SERIF = "'Instrument Serif', serif";

const CONSULTING_KR_BASE: BrandTokens = {
  canvas: "#eef1f5",
  paper: "#ffffff",
  surface: "#f6f8fb",
  navy: "#0f2440",
  ink: "#1c2430",
  muted: "#526072",
  soft: "#8a96a8",
  border: "#d5dde8",
  accent: "#1d5bbf",
  accentTint: "#edf3fc",
  alert: "#c83e2b",
  alertTint: "#fdf1ef",
  positive: "#1b7a58",
  positiveTint: "#edf8f3",
  link: "#1d5bbf",
  fontSans: KR_SANS,
  fontMono: MONO,
  fontSerif: KR_SANS,
};

export const THEMES: Record<ThemeId, { id: ThemeId; label: string; category: "consulting" | "editorial" | "terminal"; tokens: BrandTokens }> = {
  "consulting-kr": {
    id: "consulting-kr",
    label: "글로벌 컨설팅 (네이비)",
    category: "consulting",
    tokens: CONSULTING_KR_BASE,
  },
  "consulting-samsung": {
    id: "consulting-samsung",
    label: "테크 · 블루",
    category: "consulting",
    tokens: {
      ...CONSULTING_KR_BASE,
      navy: "#0d2552",
      accent: "#1428a0",
      accentTint: "#eef1fb",
      link: "#1428a0",
    },
  },
  "consulting-sk": {
    id: "consulting-sk",
    label: "에너지 · 레드",
    category: "consulting",
    tokens: {
      ...CONSULTING_KR_BASE,
      navy: "#1c2430",
      accent: "#c42026",
      accentTint: "#fdf0f0",
      link: "#c42026",
    },
  },
  "consulting-charcoal": {
    id: "consulting-charcoal",
    label: "모던 차콜",
    category: "consulting",
    tokens: {
      ...CONSULTING_KR_BASE,
      navy: "#1c2430",
      accent: "#0f4c81",
      accentTint: "#eef4f9",
      link: "#0f4c81",
    },
  },
  "editorial-light": {
    id: "editorial-light",
    label: "Editorial Light",
    category: "editorial",
    tokens: {
      canvas: "#ececec",
      paper: "#f5f5f5",
      surface: "#ececec",
      navy: "#2d3142",
      ink: "#2d3142",
      muted: "#4f5d75",
      soft: "#687285",
      border: "#bfc0c0",
      accent: "#c45124",
      accentTint: "#f9ece6",
      alert: "#b5352b",
      alertTint: "#f8e9e8",
      positive: "#226b4e",
      positiveTint: "#e7f3ee",
      link: "#2e5aa8",
      fontSans: EN_SANS,
      fontMono: MONO,
      fontSerif: SERIF,
    },
  },
  "editorial-dark": {
    id: "editorial-dark",
    label: "Editorial Dark",
    category: "editorial",
    tokens: {
      canvas: "#232635",
      paper: "#2d3142",
      surface: "#393e53",
      navy: "#1f2230",
      ink: "#f5f5f5",
      muted: "#c6cad1",
      soft: "#9ca5b8",
      border: "#52586e",
      accent: "#f08a59",
      accentTint: "#4a3936",
      alert: "#f28172",
      alertTint: "#473135",
      positive: "#6fd1a9",
      positiveTint: "#28423f",
      link: "#7da6e6",
      fontSans: EN_SANS,
      fontMono: MONO,
      fontSerif: SERIF,
    },
  },
  terminal: {
    id: "terminal",
    label: "Terminal CLI",
    category: "terminal",
    tokens: {
      canvas: "#0a0a0a",
      paper: "#141414",
      surface: "#1b1b1b",
      navy: "#1b1b1b",
      ink: "#f5f5f5",
      muted: "#a3a3a3",
      soft: "#737373",
      border: "#2b2b2b",
      accent: "#ff6a47",
      accentTint: "#2c1914",
      alert: "#ff6a47",
      alertTint: "#2c1914",
      positive: "#4fd19a",
      positiveTint: "#132920",
      link: "#7aa8f8",
      fontSans: MONO,
      fontMono: MONO,
      fontSerif: MONO,
    },
  },
};

export const THEME_LIST = Object.values(THEMES);

export function resolveTheme(
  themeId: ThemeId,
  customTokens?: Partial<BrandTokens>,
): BrandTokens {
  const base = THEMES[themeId].tokens;
  if (!customTokens) return { ...base };
  return {
    ...base,
    ...Object.fromEntries(
      Object.entries(customTokens).filter(([, v]) => v !== undefined),
    ),
  } as BrandTokens;
}
