import type { BrandTokens, DeckIR, SlideMaster, SlideSpec } from "@diagram-design/ir";
import { resolveTheme } from "@diagram-design/ir";
import { escapeHtml } from "./grid.js";
import { renderSlideSvg } from "./renderer-svg.js";

function renderActionTitleHtml(title: string, highlightPhrase?: string): string {
  if (!highlightPhrase || !title.includes(highlightPhrase)) {
    return escapeHtml(title);
  }
  const idx = title.indexOf(highlightPhrase);
  const before = title.slice(0, idx);
  const after = title.slice(idx + highlightPhrase.length);
  return `${escapeHtml(before)}<span class="highlight">${escapeHtml(highlightPhrase)}</span>${escapeHtml(after)}`;
}

export function renderSlideBodyHtml(
  slide: SlideSpec,
  tokens: BrandTokens,
  master?: SlideMaster,
): string {
  const { svg } = renderSlideSvg(slide, tokens);
  const chrome = slide.chrome;

  if (slide.format === "editorial") {
    return `<article class="editorial">
  <p class="eyebrow">${escapeHtml(chrome?.kicker ?? slide.kind)}</p>
  <h1>${renderActionTitleHtml(chrome?.actionTitle ?? slide.id, chrome?.highlightPhrase)}</h1>
  <div class="svg-stage">${svg}</div>
</article>`;
  }

  const takeawaysHtml =
    chrome?.takeaways && chrome.takeaways.length > 0
      ? `<aside class="takeaway-strip">
  <div class="takeaway-label">KEY TAKEAWAY</div>
  <div class="takeaway-items" style="grid-template-columns: repeat(${chrome.takeaways.length}, 1fr);">
    ${chrome.takeaways.map((tk) => `<div><strong>${escapeHtml(tk.lead)}</strong> ${escapeHtml(tk.text)}</div>`).join("\n    ")}
  </div>
</aside>`
      : "";

  const footerLeft = [
    chrome?.source ? `Source: ${chrome.source}` : "",
    chrome?.note ? `Note: ${chrome.note}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const confBadge =
    master?.confidentiality && master.confidentiality !== "NONE"
      ? `<span class="badge-conf">${escapeHtml(master.confidentiality)}</span>`
      : "";

  const rightFooter = [
    master?.companyName ?? "",
    master?.footerRightPrefix ?? "",
    chrome?.pageNumber ?? "",
  ]
    .filter(Boolean)
    .join(" · ");

  return `<article class="slide">
  <header class="slide-header">
    <div class="header-meta">
      <span class="kicker">${escapeHtml(chrome?.kicker ?? "")}</span>
      <span class="badges">${confBadge}${chrome?.badge ? `<span class="badge">${escapeHtml(chrome.badge)}</span>` : ""}</span>
    </div>
    <h1 class="action-title">${renderActionTitleHtml(chrome?.actionTitle ?? slide.id, chrome?.highlightPhrase)}</h1>
  </header>
  <section class="slide-body">${svg}</section>
  ${takeawaysHtml}
  <footer class="slide-footer">
    <span>${escapeHtml(footerLeft)}</span>
    <span class="page-num">${escapeHtml(rightFooter)}</span>
  </footer>
</article>`;
}

export function getSlideCss(tokens: BrandTokens): string {
  return `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: ${tokens.fontSans};
  background: ${tokens.canvas};
  color: ${tokens.ink};
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  padding: 24px;
  word-break: keep-all;
}
.slide {
  width: 1280px;
  min-height: 720px;
  background: ${tokens.paper};
  border: 1px solid ${tokens.border};
  border-top: 4px solid ${tokens.navy};
  display: flex;
  flex-direction: column;
  padding: 28px 40px 20px;
  page-break-after: always;
}
.slide-header { padding-bottom: 14px; border-bottom: 1px solid ${tokens.border}; margin-bottom: 14px; }
.header-meta { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.kicker { font-size: 11px; font-weight: 600; color: ${tokens.accent}; letter-spacing: -0.01em; }
.badges { display: inline-flex; align-items: center; gap: 6px; }
.badge { font-family: ${tokens.fontMono}; font-size: 10px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: ${tokens.navy}; background: ${tokens.surface}; border: 1px solid ${tokens.border}; padding: 3px 8px; border-radius: 4px; }
.badge-conf { font-family: ${tokens.fontMono}; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; color: ${tokens.alert}; background: ${tokens.alertTint}; border: 1px solid ${tokens.alert}; padding: 3px 8px; border-radius: 4px; }
.action-title { font-size: 20px; font-weight: 700; line-height: 1.35; letter-spacing: -0.03em; color: ${tokens.navy}; }
.action-title .highlight { color: ${tokens.accent}; }
.slide-body { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; }
.slide-body svg { width: 100%; height: auto; display: block; }
.takeaway-strip { margin-top: 12px; background: ${tokens.surface}; border: 1px solid ${tokens.border}; border-left: 4px solid ${tokens.navy}; border-radius: 4px; padding: 12px 16px; display: grid; grid-template-columns: 128px 1fr; gap: 16px; align-items: center; }
.takeaway-label { font-family: ${tokens.fontMono}; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; color: ${tokens.navy}; }
.takeaway-items { display: grid; gap: 16px; font-size: 12px; line-height: 1.45; color: ${tokens.ink}; }
.takeaway-items strong { color: ${tokens.navy}; font-weight: 700; }
.slide-footer { margin-top: 12px; padding-top: 10px; border-top: 1px solid ${tokens.border}; display: flex; align-items: center; justify-content: space-between; font-size: 10px; color: ${tokens.muted}; }
.page-num { font-family: ${tokens.fontMono}; font-weight: 600; color: ${tokens.navy}; font-variant-numeric: tabular-nums; }
.editorial { max-width: 1200px; width: 100%; background: ${tokens.paper}; padding: 40px; border: 1px solid ${tokens.border}; }
.editorial .eyebrow { font-family: ${tokens.fontMono}; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: ${tokens.muted}; margin-bottom: 8px; }
.editorial h1 { font-family: ${tokens.fontSerif}; font-size: 28px; font-weight: 400; color: ${tokens.ink}; margin-bottom: 24px; }
.editorial svg { width: 100%; height: auto; display: block; }
@media print { body { background: ${tokens.paper}; padding: 0; gap: 0; } .slide { border: none; border-top: 4px solid ${tokens.navy}; } }`;
}

export function renderSlideHtml(
  slide: SlideSpec,
  tokens: BrandTokens,
  master?: SlideMaster,
): string {
  const title = slide.chrome?.actionTitle ?? slide.id;
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />
  <style>${getSlideCss(tokens)}</style>
</head>
<body>
${renderSlideBodyHtml(slide, tokens, master)}
</body>
</html>
`;
}

export function renderDeckHtml(deck: DeckIR): string {
  const tokens = resolveTheme(deck.theme, deck.customTokens);
  const slidesHtml = deck.slides
    .map((s) => renderSlideBodyHtml(s, tokens, deck.master))
    .join("\n");
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(deck.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />
  <style>${getSlideCss(tokens)}</style>
</head>
<body>
${slidesHtml}
</body>
</html>
`;
}
