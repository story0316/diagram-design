import type { BrandTokens, DeckIR, SlideSpec } from "@diagram-design/ir";
import { renderDeckHtml, renderSlideHtml } from "@diagram-design/layout";

export function exportSlideHtml(slide: SlideSpec, tokens: BrandTokens): string {
  return renderSlideHtml(slide, tokens);
}

export function exportDeckHtml(deck: DeckIR): string {
  return renderDeckHtml(deck);
}
