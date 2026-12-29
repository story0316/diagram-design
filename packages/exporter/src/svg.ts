import type { BrandTokens, SlideSpec } from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";

export function exportSlideSvg(
  slide: SlideSpec,
  tokens: BrandTokens,
  options?: { figmaGrouped?: boolean },
): string {
  const { svg } = renderSlideSvg(slide, tokens);
  const content = options?.figmaGrouped
    ? svg.replace(
        "<svg ",
        `<svg id="${slide.id}" data-kind="${slide.kind}" `,
      )
    : svg;
  return `<?xml version="1.0" encoding="UTF-8"?>\n${content}\n`;
}
