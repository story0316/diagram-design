import { resolveTheme, type BrandTokens, type DeckIR } from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";

export interface FigmaVariableToken {
  name: string;
  type: "COLOR" | "STRING";
  value: string;
}

export interface FigmaFrameNode {
  id: string;
  type: "RECTANGLE" | "TEXT" | "VECTOR";
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fillHex?: string;
  strokeHex?: string;
  text?: string;
  fontSize?: number;
  svgMarkup?: string;
}

export interface FigmaSlideFrame {
  id: string;
  name: string;
  kind: string;
  width: number;
  height: number;
  backgroundHex: string;
  svgStage: string;
  children: FigmaFrameNode[];
}

export interface FigmaHandoffPayload {
  schema: "diagram-design.figma-handoff/1.0";
  generatedAt: string;
  deckTitle: string;
  theme: string;
  brandLockEnabled: boolean;
  variableCollection: {
    name: string;
    mode: string;
    tokens: FigmaVariableToken[];
  };
  frames: FigmaSlideFrame[];
}

/**
 * Compile a DeckIR into a Figma Plugin Handoff JSON payload containing:
 *  - W3C/Figma Variable collection mapped from resolved BrandTokens
 *  - 16:9 slide frames (1280x720) with chrome text nodes, bounding boxes, and PPT-safe vector SVG stage
 *
 * Consumed directly by `integrations/figma-plugin/code.ts`.
 */
export function exportDeckToFigmaHandoff(deck: DeckIR): FigmaHandoffPayload {
  const tokens: BrandTokens = resolveTheme(deck.theme, deck.customTokens);

  const colorKeys: Array<keyof BrandTokens> = [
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

  const variableTokens: FigmaVariableToken[] = [
    ...colorKeys.map((k) => ({
      name: `color/${k}`,
      type: "COLOR" as const,
      value: tokens[k],
    })),
    { name: "font/sans", type: "STRING", value: tokens.fontSans },
    { name: "font/mono", type: "STRING", value: tokens.fontMono },
    { name: "master/company", type: "STRING", value: deck.master?.companyName ?? "" },
    { name: "master/confidentiality", type: "STRING", value: deck.master?.confidentiality ?? "NONE" },
  ];

  const frames: FigmaSlideFrame[] = deck.slides.map((slide, idx) => {
    const rendered = renderSlideSvg(slide, tokens);
    const children: FigmaFrameNode[] = [
      {
        id: `${slide.id}-topbar`,
        type: "RECTANGLE",
        name: "Top Brand Rule",
        x: 0,
        y: 0,
        width: 1280,
        height: 4,
        fillHex: tokens.navy,
      },
      {
        id: `${slide.id}-kicker`,
        type: "TEXT",
        name: "Kicker",
        x: 40,
        y: 20,
        width: 820,
        height: 20,
        fillHex: tokens.accent,
        text: slide.chrome?.kicker ?? `${String(idx + 1).padStart(2, "0")} · ${slide.kind}`,
        fontSize: 12,
      },
      {
        id: `${slide.id}-title`,
        type: "TEXT",
        name: "Action Title",
        x: 40,
        y: 46,
        width: 1200,
        height: 48,
        fillHex: tokens.navy,
        text: slide.chrome?.actionTitle ?? slide.id,
        fontSize: 20,
      },
      {
        id: `${slide.id}-stage-vector`,
        type: "VECTOR",
        name: `Diagram Stage (${slide.kind})`,
        x: 40,
        y: 112,
        width: 1200,
        height: 440,
        svgMarkup: rendered.svg,
      },
      ...rendered.bboxes.map((box) => ({
        id: `${slide.id}-box-${box.id}`,
        type: "RECTANGLE" as const,
        name: box.label ?? box.id,
        x: 40 + box.x,
        y: 112 + box.y,
        width: box.w,
        height: box.h,
        fillHex: box.focal ? tokens.accentTint : tokens.surface,
        strokeHex: box.focal ? tokens.accent : tokens.border,
      })),
    ];

    return {
      id: slide.id,
      name: `${String(idx + 1).padStart(2, "0")} · ${slide.chrome?.badge ?? slide.kind}`,
      kind: slide.kind,
      width: 1280,
      height: 720,
      backgroundHex: tokens.paper,
      svgStage: rendered.svg,
      children,
    };
  });

  return {
    schema: "diagram-design.figma-handoff/1.0",
    generatedAt: new Date().toISOString(),
    deckTitle: deck.title,
    theme: deck.theme,
    brandLockEnabled: Boolean(deck.brandLock?.enabled),
    variableCollection: {
      name: deck.master?.companyName ? `${deck.master.companyName} Design Tokens` : "Diagram Design Tokens",
      mode: deck.theme,
      tokens: variableTokens,
    },
    frames,
  };
}
