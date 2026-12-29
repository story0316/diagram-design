/**
 * Deterministic Hangul / Latin / CJK glyph width metrics for SVG box sizing
 * and QA overflow detection (no DOM Canvas required — works identically in
 * Node, MCP, CLI, and Browser).
 */
export function measureTextWidth(
  text: string,
  fontSize: number,
  isMono = false,
): number {
  if (!text) return 0;
  let units = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 32;
    if (
      (cp >= 0xac00 && cp <= 0xd7a3) || // Hangul Syllables
      (cp >= 0x3131 && cp <= 0x318e) || // Hangul Compatibility Jamo
      (cp >= 0x1100 && cp <= 0x11ff) || // Hangul Jamo
      (cp >= 0x4e00 && cp <= 0x9fff) || // CJK Unified Ideographs
      (cp >= 0xff00 && cp <= 0xffef) // Fullwidth forms
    ) {
      units += isMono ? 1.05 : 0.94;
    } else if (ch === " ") {
      units += isMono ? 0.6 : 0.28;
    } else if (cp >= 0x41 && cp <= 0x5a) {
      // Latin uppercase
      units += isMono ? 0.62 : 0.68;
    } else if (cp >= 0x30 && cp <= 0x39) {
      // Digits (tabular)
      units += isMono ? 0.62 : 0.56;
    } else if (".,:;|!ilI'`·•".includes(ch)) {
      units += isMono ? 0.52 : 0.28;
    } else if ("mwMW₩%@&".includes(ch)) {
      units += isMono ? 0.66 : 0.88;
    } else {
      units += isMono ? 0.62 : 0.52;
    }
  }
  return Math.ceil(units * fontSize);
}

/** Word-aware Hangul wrapping (`keep-all` semantics). */
export function wrapKoreanText(
  text: string,
  maxWidth: number,
  fontSize: number,
  maxLines = 4,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureTextWidth(candidate, fontSize) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      if (lines.length === maxLines) return lines;
      current = "";
    }
    // Single word exceeds maxWidth: split by character
    if (measureTextWidth(word, fontSize) > maxWidth) {
      let chunk = "";
      for (const ch of word) {
        if (chunk && measureTextWidth(chunk + ch, fontSize) > maxWidth) {
          lines.push(chunk);
          if (lines.length === maxLines) return lines;
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      current = chunk;
    } else {
      current = word;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

export function checkTextFit(
  text: string,
  boxWidth: number,
  fontSize: number,
  paddingX = 16,
  isMono = false,
): { fits: boolean; measured: number; available: number } {
  const measured = measureTextWidth(text, fontSize, isMono);
  const available = Math.max(0, boxWidth - paddingX);
  return { fits: measured <= available, measured, available };
}
