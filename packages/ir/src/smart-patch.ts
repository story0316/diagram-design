import type { DeckIR, DiagramKind } from "./schema.js";
import type { PatchOp } from "./patch.js";
import { createTemplateSlide } from "./samples/templates.js";

export interface SmartPatchPlan {
  ops: PatchOp[];
  summary: string;
}

const KIND_KEYWORDS: Array<{ kind: DiagramKind; keywords: string[]; label: string }> = [
  { kind: "flowchart", keywords: ["플로우차트", "흐름도", "flowchart", "승인 프로세스"], label: "프로세스 플로우차트" },
  { kind: "sequence", keywords: ["시퀀스", "sequence", "메시지 흐름"], label: "시퀀스 다이어그램" },
  { kind: "gantt", keywords: ["간트", "gantt", "일정표"], label: "간트 일정표" },
  { kind: "org-chart", keywords: ["조직도", "거버넌스", "org-chart", "org chart"], label: "거버넌스 조직도" },
  { kind: "bar-chart", keywords: ["막대", "바 차트", "bar-chart", "bar chart"], label: "데이터 막대 차트" },
  { kind: "loop", keywords: ["루프", "플라이휠", "선순환", "loop", "flywheel"], label: "플라이휠 루프" },
  { kind: "value-chain", keywords: ["가치사슬", "value-chain", "value chain"], label: "가치사슬" },
  { kind: "issue-tree", keywords: ["로직트리", "이슈트리", "issue-tree", "mece"], label: "MECE 로직트리" },
  { kind: "harvey-matrix", keywords: ["하비볼", "대안평가", "harvey"], label: "Harvey Ball 대안평가" },
  { kind: "quadrant", keywords: ["2x2", "2×2", "포트폴리오", "매트릭스", "quadrant"], label: "2×2 포트폴리오" },
  { kind: "roadmap-waterfall", keywords: ["워터폴", "로드맵", "브리지", "waterfall"], label: "로드맵 & Waterfall" },
  { kind: "as-is-to-be", keywords: ["as-is", "to-be", "현황 대비"], label: "As-Is → To-Be" },
  { kind: "architecture", keywords: ["아키텍처", "architecture", "토폴로지"], label: "시스템 아키텍처" },
  { kind: "timeline", keywords: ["타임라인", "timeline", "마일스톤"], label: "마일스톤 타임라인" },
  { kind: "funnel", keywords: ["퍼널", "funnel", "전환율"], label: "전환 퍼널" },
  { kind: "swimlane", keywords: ["스윔레인", "swimlane", "협업 프로세스"], label: "부서 간 스윔레인" },
  { kind: "kpi-dashboard", keywords: ["kpi", "스코어카드", "대시보드", "dashboard"], label: "경영진 KPI 스코어카드" },
  { kind: "comparison-table", keywords: ["비교표", "경쟁 비교", "comparison"], label: "경쟁·대안 비교표" },
  { kind: "risk-heatmap", keywords: ["리스크", "히트맵", "위험 매트릭스", "risk"], label: "리스크 히트맵" },
  { kind: "pyramid-hierarchy", keywords: ["피라미드", "계층", "pyramid"], label: "전략 피라미드" },
  { kind: "venn-synergy", keywords: ["벤다이어그램", "시너지", "교집합", "venn"], label: "시너지 벤다이어그램" },
  { kind: "swot-matrix", keywords: ["swot", "tows", "스왓", "강점 약점"], label: "SWOT & TOWS 전략" },
  { kind: "ge-mckinsey-9box", keywords: ["9box", "9-box", "9 matrix", "9매트릭스", "ge-mckinsey", "나인박스"], label: "GE-McKinsey 9-Box" },
  { kind: "porter-five-forces", keywords: ["porter", "5 forces", "5포스", "파이브 포스", "산업구조"], label: "Porter 5 Forces" },
  { kind: "ansoff-matrix", keywords: ["ansoff", "앤소프", "안소프", "성장 매트릭스"], label: "Ansoff 성장 전략" },
  { kind: "bcg-growth-share", keywords: ["bcg", "캐시카우", "스타", "성장 점유율"], label: "BCG 성장-점유율 매트릭스" },
  { kind: "mckinsey-7s", keywords: ["7s", "맥킨지 7s", "mckinsey 7s", "조직정렬"], label: "McKinsey 7S" },
  { kind: "pestel-analysis", keywords: ["pestel", "pest", "페스텔", "거시환경"], label: "PESTEL 거시환경 분석" },
  { kind: "business-model-canvas", keywords: ["bmc", "비즈니스 모델", "business model", "9블록"], label: "비즈니스 모델 캔버스" },
  { kind: "balanced-scorecard", keywords: ["bsc", "균형성과표", "balanced scorecard", "전략지도"], label: "Balanced Scorecard (BSC)" },
  { kind: "errc-grid", keywords: ["errc", "블루오션", "blue ocean", "제거 감소"], label: "블루오션 ERRC 그리드" },
  { kind: "raci-matrix", keywords: ["raci", "책임표", "역할 분담"], label: "RACI 역할 책임표" },
  { kind: "customer-journey", keywords: ["고객 여정", "customer journey", "cx", "여정 지도"], label: "고객 여정 지도" },
  { kind: "cover-slide", keywords: ["표지", "커버", "cover"], label: "보고서 표지" },
  { kind: "agenda-slide", keywords: ["목차", "아젠다", "agenda"], label: "보고서 목차" },
  { kind: "section-divider", keywords: ["간지", "섹션", "divider"], label: "섹션 간지" },
  { kind: "exec-summary", keywords: ["임원 요약", "요약", "scqa", "executive summary"], label: "임원 요약 (SCQA)" },
  { kind: "kano-model", keywords: ["kano", "카노", "고객만족"], label: "Kano 고객만족 모델" },
  { kind: "kraljic-matrix", keywords: ["kraljic", "크랄직", "구매 매트릭스"], label: "Kraljic 구매 매트릭스" },
  { kind: "lean-canvas", keywords: ["lean canvas", "린 캔버스", "린캔버스"], label: "Lean Canvas" },
  { kind: "three-horizons", keywords: ["3 horizons", "three horizons", "3지평", "성장 지평"], label: "McKinsey 3 Horizons" },
  { kind: "vrio-matrix", keywords: ["vrio", "핵심역량"], label: "VRIO 핵심역량 분석" },
  { kind: "fishbone-ishikawa", keywords: ["fishbone", "ishikawa", "피시본", "생선뼈", "근본원인"], label: "Ishikawa 피시본" },
  { kind: "stakeholder-matrix", keywords: ["이해관계자", "stakeholder", "파워 관심도", "power interest"], label: "이해관계자 매트릭스" },
  { kind: "okr-cascade", keywords: ["okr", "목표 핵심결과", "캐스케이딩", "cascade"], label: "OKR 전략 캐스케이딩" },
];

/**
 * Deterministic natural-language / quick command planner converting Korean or English
 * instructions into validated PatchOp[] mutations without breaking layoutOverrides.
 */
export function planSmartPatch(
  deck: DeckIR,
  activeSlideId: string,
  prompt: string,
): SmartPatchPlan {
  const raw = prompt.trim();
  const lower = raw.toLowerCase();
  const ops: PatchOp[] = [];
  const actions: string[] = [];

  // 1. Theme / Corporate CI detection
  if (lower.includes("삼성") || lower.includes("samsung") || lower.includes("테크 블루")) {
    ops.push({ op: "set-theme", theme: "consulting-samsung" });
    actions.push("테마를 '테크 · 블루'로 전환");
  } else if (lower.includes("sk") || lower.includes("레드") || lower.includes("빨강")) {
    ops.push({ op: "set-theme", theme: "consulting-sk" });
    actions.push("테마를 '에너지 · 레드'로 전환");
  } else if (lower.includes("차콜") || lower.includes("charcoal")) {
    ops.push({ op: "set-theme", theme: "consulting-charcoal" });
    actions.push("테마를 '모던 차콜'로 전환");
  } else if (lower.includes("다크") || lower.includes("dark")) {
    ops.push({ op: "set-theme", theme: "editorial-dark" });
    actions.push("테마를 'Editorial Dark'로 전환");
  } else if (lower.includes("터미널") || lower.includes("terminal")) {
    ops.push({ op: "set-theme", theme: "terminal" });
    actions.push("테마를 'Terminal CLI'로 전환");
  } else if (lower.includes("컨설팅 기본") || lower.includes("네이비") || lower.includes("consulting-kr")) {
    ops.push({ op: "set-theme", theme: "consulting-kr" });
    actions.push("테마를 '글로벌 컨설팅(네이비)'로 전환");
  }

  // 2. Confidentiality / Master / Brand Lock settings
  if (raw.includes("대외비")) {
    ops.push({ op: "set-master", master: { confidentiality: "대외비" } });
    actions.push("마스터 기밀등급을 '대외비'로 설정");
  } else if (lower.includes("confidential")) {
    ops.push({ op: "set-master", master: { confidentiality: "CONFIDENTIAL" } });
    actions.push("마스터 기밀등급을 'CONFIDENTIAL'로 설정");
  } else if (raw.includes("사내한")) {
    ops.push({ op: "set-master", master: { confidentiality: "사내한" } });
    actions.push("마스터 기밀등급을 '사내한'으로 설정");
  }

  if (raw.includes("브랜드 락 해제") || lower.includes("unlock brand")) {
    ops.push({ op: "set-brand-lock", brandLock: { enabled: false } });
    actions.push("브랜드 락(Brand Lock) 해제");
  } else if (raw.includes("브랜드 락") || lower.includes("brand lock")) {
    ops.push({
      op: "set-brand-lock",
      brandLock: {
        enabled: true,
        lockTheme: deck.theme,
        orgName: deck.master?.companyName ?? "ENTERPRISE CI",
      },
    });
    actions.push(`브랜드 락(Brand Lock) 활성화 (${deck.theme})`);
  }

  const companyMatch = raw.match(/(?:회사명|company)\s*[:=]\s*([^\n,;]+)/i);
  if (companyMatch) {
    const companyName = companyMatch[1].trim();
    ops.push({ op: "set-master", master: { companyName } });
    actions.push(`마스터 회사명을 '${companyName}'으로 설정`);
  }

  // 3. Action title update
  const titleMatch = raw.match(/(?:제목|타이틀|title)\s*[:=]\s*([^\n]+)/i);
  if (titleMatch) {
    const actionTitle = titleMatch[1].trim();
    ops.push({ op: "update-chrome", slideId: activeSlideId, chrome: { actionTitle } });
    actions.push("현재 슬라이드 액션 타이틀 변경");
  }

  // 4. Auto-reconcile Waterfall total on active slide (or any waterfall slide)
  if (raw.includes("합계 보정") || raw.includes("검산") || lower.includes("reconcile")) {
    const wfSlide =
      deck.slides.find((s) => s.id === activeSlideId && s.kind === "roadmap-waterfall") ??
      deck.slides.find((s) => s.kind === "roadmap-waterfall");
    if (wfSlide && wfSlide.kind === "roadmap-waterfall") {
      const cloned = JSON.parse(JSON.stringify(wfSlide)) as typeof wfSlide;
      const baseBar = cloned.data.bars.find((b) => b.kind === "base");
      const totalBar = cloned.data.bars.find((b) => b.kind === "total");
      if (baseBar && totalBar) {
        const deltaSum = cloned.data.bars
          .filter((b) => b.kind === "positive" || b.kind === "negative")
          .reduce((acc, b) => acc + b.value, 0);
        totalBar.value = baseBar.value + deltaSum;
        ops.push({ op: "replace-slide", slideId: wfSlide.id, slide: cloned });
        actions.push(`Waterfall 합계를 ${totalBar.value}로 자동 보정`);
      }
    }
  }

  // 5. Add new slide by diagram kind
  if (raw.includes("추가") || lower.includes("add ")) {
    for (const entry of KIND_KEYWORDS) {
      if (entry.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
        const newId = `slide-${entry.kind}-${deck.slides.length + 1}`;
        const slide = createTemplateSlide(entry.kind, newId);
        if (slide.chrome) {
          slide.chrome.pageNumber = String(deck.slides.length + 1).padStart(2, "0");
        }
        ops.push({ op: "add-slide", slide });
        actions.push(`'${entry.label}' 슬라이드 추가`);
        break;
      }
    }
  }

  if (ops.length === 0) {
    throw new Error(
      "인식된 패치 명령이 없습니다. 예: '테마를 삼성 블루로 바꾸고 대외비 설정', '간트 추가', '제목: 신규 타이틀', '합계 보정'",
    );
  }

  return { ops, summary: actions.join(" · ") };
}
