import { DeckIRSchema, type DeckIR, type DiagramKind, type SlideSpec } from "./schema.js";
import { createTemplateSlide } from "./samples/templates.js";
import type { ThemeId } from "./themes.js";

export interface StorylineOptions {
  theme?: ThemeId;
  companyName?: string;
  confidentiality?: "NONE" | "INTERNAL" | "CONFIDENTIAL" | "대외비" | "사내한";
  maxSlides?: number;
  /** Optional Gemini API key to enhance storyline via Gemini Helium Interactions API */
  geminiApiKey?: string;
  /** Gemini model name (defaults to gemini-helium) */
  geminiModel?: string;
}

export interface StorylineResult {
  deck: DeckIR;
  mode: "deterministic" | "gemini-helium";
  selectedKinds: DiagramKind[];
  rationale: string[];
}

interface ParsedBrief {
  title: string;
  bullets: string[];
  hasFinance: boolean;
  hasComparison: boolean;
  hasRisk: boolean;
  hasTimeline: boolean;
  hasArch: boolean;
  hasFunnel: boolean;
  hasKpi: boolean;
  hasSynergy: boolean;
  hasStrategy: boolean;
  baseNum?: number;
  targetNum?: number;
  companyName?: string;
  detectedTheme: ThemeId;
}

function parseBrief(brief: string): ParsedBrief {
  const lines = brief
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean);

  const raw = brief.trim();
  const lower = raw.toLowerCase();
  const title = lines[0]?.slice(0, 60) || "전략 기획 보고서";

  // Extract "A -> B" numeric progression (e.g. "300억 -> 450억", "1200 -> 1650")
  const arrowNum = raw.match(/(\d[\d,]*)\s*(?:억|만|%|원|건)?\s*(?:→|->|~|에서)\s*(\d[\d,]*)/);
  const baseNum = arrowNum ? Number(arrowNum[1].replace(/,/g, "")) : undefined;
  const targetNum = arrowNum ? Number(arrowNum[2].replace(/,/g, "")) : undefined;

  const companyMatch = raw.match(/(?:회사명|기업|고객사|company)\s*[:=]\s*([^\n,;]+)/i);

  let detectedTheme: ThemeId = "consulting-kr";
  if (lower.includes("삼성") || lower.includes("samsung")) detectedTheme = "consulting-samsung";
  else if (lower.includes("sk") || lower.includes("에너지")) detectedTheme = "consulting-sk";
  else if (lower.includes("차콜") || lower.includes("모던")) detectedTheme = "consulting-charcoal";

  return {
    title,
    bullets: lines.slice(1),
    hasFinance: /매출|영업이익|원가|절감|투자|roi|손익|예산|억|waterfall|워터폴/i.test(raw),
    hasComparison: /비교|경쟁|대안|벤치마크|솔루션|vs|comparison/i.test(raw),
    hasRisk: /리스크|위험|보안|규제|이슈|대응|risk/i.test(raw),
    hasTimeline: /일정|단계|로드맵|분기|개월|마일스톤|추진|timeline|phase/i.test(raw),
    hasArch: /아키텍처|플랫폼|시스템|클라우드|데이터|api|레이크|architecture/i.test(raw),
    hasFunnel: /퍼널|전환|영업|파이프라인|수주|고객|리드|funnel/i.test(raw),
    hasKpi: /kpi|목표|달성률|지표|성과|스코어카드|dashboard/i.test(raw),
    hasSynergy: /시너지|융합|결합|교집합|생태계|venn|synergy/i.test(raw),
    hasStrategy: /비전|전략|피라미드|계층|체계|pyramid/i.test(raw),
    baseNum,
    targetNum,
    companyName: companyMatch?.[1]?.trim(),
    detectedTheme,
  };
}

/**
 * Deterministic Korean/English Executive Storyline Compiler.
 * Converts freeform planning notes, meeting memos, or numeric goals into a validated
 * multi-slide DeckIR with consulting action titles, exact Waterfall math, and 100/100 QA layout.
 */
export function generateDeckFromBrief(
  brief: string,
  opts: StorylineOptions = {},
): StorylineResult {
  const parsed = parseBrief(brief);
  const maxSlides = Math.max(3, Math.min(8, opts.maxSlides ?? 5));
  const theme: ThemeId = opts.theme ?? parsed.detectedTheme;

  const chosen: Array<{ kind: DiagramKind; reason: string }> = [
    { kind: "as-is-to-be", reason: "현행 과제 진단 및 목표 상태(To-Be) 대비로 도입부 구성" },
  ];

  if (parsed.hasStrategy) {
    chosen.push({ kind: "pyramid-hierarchy", reason: "비전·전략·실행·기반 4계층 전략 체계 시각화" });
  }
  if (parsed.hasFinance || (parsed.baseNum !== undefined && parsed.targetNum !== undefined)) {
    chosen.push({ kind: "roadmap-waterfall", reason: "기준→목표 재무 임팩트 및 단계별 손익 브리지 검산 구성" });
  }
  if (parsed.hasComparison) {
    chosen.push({ kind: "comparison-table", reason: "대안·경쟁 솔루션별 핵심 역량 비교표 매핑" });
  }
  if (parsed.hasArch) {
    chosen.push({ kind: "architecture", reason: "목표 시스템·데이터 플랫폼 아키텍처 토폴로지 반영" });
  }
  if (parsed.hasFunnel) {
    chosen.push({ kind: "funnel", reason: "단계별 전환율 및 병목 이탈 구간 퍼널 분석" });
  }
  if (parsed.hasSynergy) {
    chosen.push({ kind: "venn-synergy", reason: "핵심 역량 간 교집합 시너지 구조 도출" });
  }
  if (parsed.hasRisk) {
    chosen.push({ kind: "risk-heatmap", reason: "발생가능성×영향도 리스크 히트맵 및 완화 대책 배치" });
  }
  if (parsed.hasTimeline) {
    chosen.push({ kind: "timeline", reason: "단계별 마일스톤 및 Stage-Gate 추진 일정 구성" });
  }
  if (parsed.hasKpi) {
    chosen.push({ kind: "kpi-dashboard", reason: "경영진 컨트롤타워 핵심 KPI 스코어카드 요약" });
  }

  // Ensure a rich executive arc (at least 4 slides) if brief was very short
  const defaults: Array<{ kind: DiagramKind; reason: string }> = [
    { kind: "roadmap-waterfall", reason: "기본 재무 임팩트 브리지 슬라이드 보강" },
    { kind: "timeline", reason: "기본 추진 마일스톤 타임라인 보강" },
    { kind: "risk-heatmap", reason: "기본 리스크 및 대응 거버넌스 보강" },
    { kind: "kpi-dashboard", reason: "기본 경영진 KPI 스코어카드 마무리" },
  ];
  for (const d of defaults) {
    if (chosen.length >= maxSlides) break;
    if (!chosen.some((c) => c.kind === d.kind)) {
      chosen.push(d);
    }
  }

  const finalSelection = chosen.slice(0, maxSlides);
  const slides: SlideSpec[] = finalSelection.map((entry, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const slide = createTemplateSlide(entry.kind, `story-${num}-${entry.kind}`);
    if (slide.chrome) {
      slide.chrome.pageNumber = num;
      slide.chrome.kicker = `${num} · ${parsed.title} | ${slide.chrome.badge ?? entry.kind.toUpperCase()}`;
      if (idx === 0) {
        slide.chrome.actionTitle = `${parsed.title}: 현행 병목을 해소하고 단계적 전환으로 가시적 경영 성과를 달성`;
        slide.chrome.highlightPhrase = "가시적 경영 성과를 달성";
      } else if (parsed.bullets[idx - 1]) {
        const bullet = parsed.bullets[idx - 1];
        slide.chrome.actionTitle = bullet.length >= 16 ? bullet : `${parsed.title} — ${bullet}`;
        slide.chrome.highlightPhrase = undefined;
      }
    }

    // Reconcile Waterfall numbers automatically when brief specifies "base -> target"
    if (
      slide.kind === "roadmap-waterfall" &&
      parsed.baseNum !== undefined &&
      parsed.targetNum !== undefined &&
      parsed.targetNum > parsed.baseNum
    ) {
      const diff = parsed.targetNum - parsed.baseNum;
      const g1 = Math.round(diff * 0.45);
      const g2 = Math.round(diff * 0.4);
      const g3 = Math.round(diff * 0.3);
      const cost = parsed.baseNum + g1 + g2 + g3 - parsed.targetNum;
      const bars = slide.data.bars;
      if (bars.length >= 6) {
        bars[0].value = parsed.baseNum;
        bars[1].value = g1;
        bars[2].value = g2;
        bars[3].value = g3;
        bars[4].value = -cost;
        bars[5].value = parsed.targetNum;
        slide.data.axisFloor = Math.max(0, Math.floor(parsed.baseNum * 0.8));
      }
      if (slide.chrome) {
        slide.chrome.actionTitle = `${parsed.title}: 기준 ${parsed.baseNum.toLocaleString("en-US")}에서 목표 ${parsed.targetNum.toLocaleString("en-US")}(+${diff.toLocaleString("en-US")})로 순증 달성`;
        slide.chrome.highlightPhrase = `목표 ${parsed.targetNum.toLocaleString("en-US")}(+${diff.toLocaleString("en-US")})`;
      }
    }

    return slide;
  });

  const deck = DeckIRSchema.parse({
    version: "1.0",
    title: parsed.title,
    theme,
    master: {
      companyName: opts.companyName ?? parsed.companyName ?? "ENTERPRISE STRATEGY",
      confidentiality: opts.confidentiality ?? "대외비",
      pptxFontFace: "Malgun Gothic",
      footerRightPrefix: "EXECUTIVE BRIEF",
    },
    slides,
  });

  return {
    deck,
    mode: "deterministic",
    selectedKinds: finalSelection.map((c) => c.kind),
    rationale: finalSelection.map((c, i) => `${i + 1}. [${c.kind}] ${c.reason}`),
  };
}

/**
 * Optional Gemini Helium Interactions API Structured Output enhancer.
 * Calls `POST https://generativelanguage.googleapis.com/v1/interactions` with `model: "gemini-helium"`
 * and JSON Schema `response_format` when `opts.geminiApiKey` is supplied, then validates against
 * `DeckIRSchema` with deterministic fallback so execution never fails offline.
 */
export async function generateDeckWithGeminiFallback(
  brief: string,
  opts: StorylineOptions = {},
): Promise<StorylineResult> {
  const baseline = generateDeckFromBrief(brief, opts);
  const apiKey = opts.geminiApiKey?.trim();
  if (!apiKey || typeof fetch === "undefined") {
    return baseline;
  }

  const model = opts.geminiModel ?? "gemini-helium";
  const responseSchema = {
    type: "object",
    properties: {
      deckTitle: { type: "string" },
      slides: {
        type: "array",
        items: {
          type: "object",
          properties: {
            kind: { type: "string" },
            actionTitle: { type: "string" },
            kicker: { type: "string" },
            takeawayLead: { type: "string" },
            takeawayText: { type: "string" },
          },
          required: ["kind", "actionTitle"],
        },
      },
    },
    required: ["deckTitle", "slides"],
  };

  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1/interactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        model,
        input: [
          "You are an executive Korean strategy consultant.",
          "Convert the following brief into a structured slide storyline JSON matching the schema.",
          `Available diagram kinds: ${baseline.selectedKinds.join(", ")}.`,
          `Brief:\n${brief}`,
        ].join("\n\n"),
        response_format: responseSchema,
        store: false,
      }),
    });

    if (!res.ok) return baseline;
    const payload = (await res.json()) as {
      output_text?: string;
      outputs?: Array<{ text?: string }>;
      steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
    };

    const rawJson =
      payload.output_text ??
      payload.outputs?.find((o) => o.text)?.text ??
      payload.steps
        ?.filter((s) => s.type === "model_output")
        .flatMap((s) => s.content ?? [])
        .find((c) => c.type === "text")?.text;

    if (!rawJson) return baseline;
    const aiPlan = JSON.parse(rawJson) as {
      deckTitle?: string;
      slides?: Array<{
        kind?: string;
        actionTitle?: string;
        kicker?: string;
        takeawayLead?: string;
        takeawayText?: string;
      }>;
    };

    const mergedDeck: DeckIR = JSON.parse(JSON.stringify(baseline.deck));
    if (aiPlan.deckTitle) mergedDeck.title = aiPlan.deckTitle;
    if (Array.isArray(aiPlan.slides)) {
      aiPlan.slides.forEach((s, i) => {
        const target = mergedDeck.slides[i];
        if (!target || !target.chrome) return;
        if (s.actionTitle) target.chrome.actionTitle = s.actionTitle;
        if (s.kicker) target.chrome.kicker = s.kicker;
        if (s.takeawayLead && s.takeawayText && target.chrome.takeaways?.[0]) {
          target.chrome.takeaways[0] = { lead: s.takeawayLead, text: s.takeawayText };
        }
      });
    }

    return {
      deck: DeckIRSchema.parse(mergedDeck),
      mode: "gemini-helium",
      selectedKinds: baseline.selectedKinds,
      rationale: [...baseline.rationale, `Gemini (${model}) Structured Output 스토리라인 고도화 적용`],
    };
  } catch {
    return baseline;
  }
}
