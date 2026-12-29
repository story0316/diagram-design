import type { SlideMaster } from "./schema.js";
import type { BrandTokens } from "./themes.js";

export interface PotxThemeExtraction {
  themeName: string;
  tokens: Partial<BrandTokens>;
  master: Partial<SlideMaster>;
  palette: string[];
  fonts: {
    majorLatin?: string;
    minorLatin?: string;
    majorEastAsia?: string;
    minorEastAsia?: string;
  };
  warnings: string[];
}

function normalizeHex6(raw: string): string | undefined {
  const m = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(m)) return `#${m.toLowerCase()}`;
  return undefined;
}

function extractColorSlot(xml: string, slot: string): string | undefined {
  const blockRe = new RegExp(`<a:${slot}[^>]*>([\\s\\S]*?)</a:${slot}>`, "i");
  const m = xml.match(blockRe);
  if (!m) return undefined;
  const inner = m[1];
  const srgb = inner.match(/<a:srgbClr[^>]*val="([0-9a-fA-F]{6})"/i);
  if (srgb) return normalizeHex6(srgb[1]);
  const sys = inner.match(/<a:sysClr[^>]*lastClr="([0-9a-fA-F]{6})"/i);
  if (sys) return normalizeHex6(sys[1]);
  return undefined;
}

function extractFontBlock(xml: string, tag: "majorFont" | "minorFont"): {
  latin?: string;
  ea?: string;
} {
  const blockRe = new RegExp(`<a:${tag}[^>]*>([\\s\\S]*?)</a:${tag}>`, "i");
  const m = xml.match(blockRe);
  if (!m) return {};
  const inner = m[1];
  const latin = inner.match(/<a:latin[^>]*typeface="([^"]+)"/i)?.[1];
  const ea = inner.match(/<a:ea[^>]*typeface="([^"]+)"/i)?.[1];
  return {
    latin: latin && !latin.startsWith("+") ? latin : undefined,
    ea: ea && !ea.startsWith("+") ? ea : undefined,
  };
}

function hexLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function mixWithWhite(hex: string, ratio: number): string {
  const r = Math.round(parseInt(hex.slice(1, 3), 16) * (1 - ratio) + 255 * ratio);
  const g = Math.round(parseInt(hex.slice(3, 5), 16) * (1 - ratio) + 255 * ratio);
  const b = Math.round(parseInt(hex.slice(5, 7), 16) * (1 - ratio) + 255 * ratio);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function mapPptxFontFace(
  ea?: string,
  latin?: string,
): SlideMaster["pptxFontFace"] {
  const joined = `${ea ?? ""} ${latin ?? ""}`.toLowerCase();
  if (joined.includes("pretendard")) return "Pretendard";
  if (joined.includes("nanum")) return "NanumGothic";
  if (joined.includes("calibri") && !ea) return "Calibri";
  return "Malgun Gothic";
}

/**
 * Parse PowerPoint OOXML `ppt/theme/theme1.xml` directly into BrandTokens + SlideMaster hints.
 * 100% browser- and Node-safe with zero filesystem dependencies.
 */
export function parseOoxmlThemeXml(xml: string): PotxThemeExtraction {
  const warnings: string[] = [];
  const themeName =
    xml.match(/<a:theme[^>]*name="([^"]+)"/i)?.[1]?.trim() ||
    xml.match(/<a:clrScheme[^>]*name="([^"]+)"/i)?.[1]?.trim() ||
    "Corporate POTX Theme";

  const dk1 = extractColorSlot(xml, "dk1");
  const lt1 = extractColorSlot(xml, "lt1");
  const dk2 = extractColorSlot(xml, "dk2");
  const lt2 = extractColorSlot(xml, "lt2");
  const accent1 = extractColorSlot(xml, "accent1");
  const accent2 = extractColorSlot(xml, "accent2");
  const accent3 = extractColorSlot(xml, "accent3");
  const accent4 = extractColorSlot(xml, "accent4");
  const accent5 = extractColorSlot(xml, "accent5");
  const accent6 = extractColorSlot(xml, "accent6");

  const palette = Array.from(
    new Set(
      [dk1, lt1, dk2, lt2, accent1, accent2, accent3, accent4, accent5, accent6].filter(
        (c): c is string => Boolean(c),
      ),
    ),
  );

  if (palette.length === 0) {
    throw new Error("유효한 OOXML 테마 색상(<a:clrScheme>)을 찾을 수 없습니다.");
  }

  const navy = dk2 ?? dk1 ?? "#0f2440";
  const accent = accent1 ?? "#1d5bbf";
  const paper = lt1 && hexLuminance(lt1) > 0.7 ? lt1 : "#ffffff";
  const surface = lt2 && hexLuminance(lt2) > 0.7 ? lt2 : "#f5f7fa";
  const ink = dk1 && hexLuminance(dk1) < 0.3 ? dk1 : "#1e293b";
  const positive = accent3 ?? accent2 ?? "#2e7d32";
  const alert = accent2 && accent2 !== positive ? accent2 : "#b83227";

  const major = extractFontBlock(xml, "majorFont");
  const minor = extractFontBlock(xml, "minorFont");
  const pptxFontFace = mapPptxFontFace(minor.ea ?? major.ea, minor.latin ?? major.latin);

  if (!accent1) {
    warnings.push("accent1 슬롯이 없어 기본 강조색(#1d5bbf)을 사용했습니다.");
  }

  const tokens: Partial<BrandTokens> = {
    paper,
    surface,
    ink,
    navy,
    accent,
    accentTint: mixWithWhite(accent, 0.88),
    positive,
    positiveTint: mixWithWhite(positive, 0.88),
    alert,
    alertTint: mixWithWhite(alert, 0.9),
  };

  return {
    themeName,
    tokens,
    master: {
      companyName: themeName.toUpperCase().slice(0, 32),
      pptxFontFace,
    },
    palette,
    fonts: {
      majorLatin: major.latin,
      minorLatin: minor.latin,
      majorEastAsia: major.ea,
      minorEastAsia: minor.ea,
    },
    warnings,
  };
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("현재 런타임에서 deflate-raw 압축 해제를 지원하지 않습니다.");
  }
  const ds = new DecompressionStream("deflate-raw");
  const writer = ds.writable.getWriter();
  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);
  const writePromise = writer.write(copy).then(() => writer.close());
  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.byteLength;
  }
  await writePromise;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const ch of chunks) {
    out.set(ch, offset);
    offset += ch.byteLength;
  }
  return out;
}

/**
 * Pure TypeScript ZIP reader (browser- & Node-safe) that extracts `ppt/theme/theme1.xml`
 * from a binary `.potx` or `.pptx` file and parses its corporate theme tokens.
 */
export async function extractThemeFromPotxBytes(
  bytes: Uint8Array,
): Promise<PotxThemeExtraction> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder("utf-8");

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  const minPos = Math.max(0, bytes.byteLength - 65557);
  for (let i = bytes.byteLength - 22; i >= minPos; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error("유효한 .potx/.pptx ZIP 아카이브가 아닙니다.");
  }

  const cdEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let idx = 0; idx < cdEntries; idx++) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const method = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);
    const name = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));

    if (/^ppt\/theme\/theme\d+\.xml$/i.test(name)) {
      if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
        throw new Error("손상된 ZIP 로컬 헤더입니다.");
      }
      const lNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
      const rawSlice = bytes.subarray(dataStart, dataStart + compSize);

      let xmlBytes: Uint8Array;
      if (method === 0) {
        xmlBytes = rawSlice;
      } else if (method === 8) {
        xmlBytes = await inflateRaw(rawSlice);
      } else {
        throw new Error(`지원하지 않는 ZIP 압축 방식: ${method}`);
      }
      const xmlText = decoder.decode(xmlBytes);
      return parseOoxmlThemeXml(xmlText);
    }

    cdOffset += 46 + nameLen + extraLen + commentLen;
  }

  throw new Error("아카이브 내부에서 ppt/theme/theme1.xml을 찾을 수 없습니다.");
}

export function decodeBase64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(clean, "base64"));
  }
  const binary = atob(clean);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}
