import React, { useState } from "react";
import { SlideSpecSchema, type SlideSpec } from "@diagram-design/ir";

interface SlideDataEditorProps {
  slide: SlideSpec;
  kindLabel: string;
  onChange: (nextSlide: SlideSpec) => void;
}

const FIELD_LABELS: Record<string, string> = {
  // Structural & common
  eyebrow: "상단 배지",
  mainTitle: "메인 타이틀",
  subtitle: "부제목",
  presenter: "보고자 · 조직",
  date: "보고 일자",
  highlights: "핵심 하이라이트",
  title: "제목",
  desc: "설명",
  description: "설명",
  summary: "요약",
  detail: "세부 내용",
  pages: "페이지",
  num: "번호",
  sectionNumber: "섹션 번호",
  keyQuestions: "핵심 질문",
  headlineMetric: "핵심 성과 지표",
  scqa: "SCQA 스토리라인",
  situation: "S · 현황 (Situation)",
  complication: "C · 과제 (Complication)",
  answer: "A · 해답 (Answer)",
  pillars: "전략 추진 축",
  impact: "기대 임팩트",
  label: "항목명",
  sublabel: "보조 라벨",
  name: "이름",
  value: "수치",
  delta: "변화량",
  unit: "단위",
  focal: "핵심 강조",
  items: "세부 항목",
  bullets: "핵심 포인트",
  sections: "목차 구성",
  // SWOT / TOWS
  strengths: "S · 강점 (Strengths)",
  weaknesses: "W · 약점 (Weaknesses)",
  opportunities: "O · 기회 (Opportunities)",
  threats: "T · 위협 (Threats)",
  towsStrategies: "TOWS 전략 대안",
  code: "코드",
  text: "내용",
  // GE 9-Box & BCG
  xAxisLabel: "가로축 이름",
  yAxisLabel: "세로축 이름",
  xLevels: "가로축 단계",
  yLevels: "세로축 단계",
  units: "사업부 / 포트폴리오",
  attractiveness: "시장 매력도 (0~3)",
  strength: "사업 경쟁력 (0~3)",
  revenueLabel: "매출 라벨",
  size: "버블 크기",
  zone: "투자 전략 구분",
  zoneLabels: "전략 영역 라벨",
  products: "제품 / 사업부",
  growthRate: "시장 성장률 (%)",
  relativeShare: "상대 시장점유율",
  quadrant: "BCG 사분면",
  // Porter 5 Forces
  rivalry: "기존 경쟁자 간 경쟁",
  newEntrants: "신규 진입자 위협",
  substitutes: "대체재 위협",
  buyerPower: "구매자 교섭력",
  supplierPower: "공급자 교섭력",
  level: "위협 강도",
  score: "점수 (1~5)",
  drivers: "핵심 동인",
  // Ansoff & Kraljic
  marketPenetration: "시장 침투",
  productDevelopment: "제품 개발",
  marketDevelopment: "시장 개척",
  diversification: "다각화",
  strategic: "전략 품목 (Strategic)",
  bottleneck: "병목 품목 (Bottleneck)",
  leverage: "레버리지 품목 (Leverage)",
  nonCritical: "일반 품목 (Non-Critical)",
  strategy: "권고 전략",
  riskLevel: "리스크 수준",
  // 7S & PESTEL
  sharedValues: "공유 가치 (Shared Values)",
  elements: "6대 구성 요소",
  enLabel: "영문명",
  group: "구분",
  status: "정렬 상태",
  alignmentNote: "정렬 진단 메모",
  factors: "거시환경 6대 요인",
  points: "핵심 이슈",
  action: "대응 전략",
  // BMC & Lean Canvas
  keyPartners: "핵심 파트너",
  keyActivities: "핵심 활동",
  keyResources: "핵심 자원",
  valuePropositions: "가치 제안 (VP)",
  customerRelationships: "고객 관계",
  channels: "유통 채널",
  customerSegments: "고객 세그먼트",
  costStructure: "비용 구조",
  revenueStreams: "수익원",
  problem: "고객 문제 (Problem)",
  solution: "솔루션 (Solution)",
  keyMetrics: "핵심 지표 (Key Metrics)",
  uvp: "고유 가치 제안 (UVP)",
  unfairAdvantage: "경쟁 우위 (Unfair Advantage)",
  // BSC & ERRC & RACI & Journey
  perspectives: "4대 관점 (BSC)",
  objective: "전략 목표",
  kpi: "핵심 KPI",
  target: "목표치",
  initiative: "실행 과제",
  eliminate: "제거 (Eliminate)",
  reduce: "감소 (Reduce)",
  raise: "증가 (Raise)",
  create: "창조 (Create)",
  roles: "참여 조직 · 역할",
  tasks: "핵심 산출물 · 과업",
  phase: "단계",
  deliverable: "산출물",
  assignments: "RACI 배정",
  stages: "단계 구성",
  touchpoint: "고객 접점",
  customerAction: "고객 행동",
  emotion: "감정 점수 (-2~+2)",
  painPoint: "불편 요인 (Pain Point)",
  opportunity: "개선 기회",
  // Kano, 3 Horizons, VRIO, Fishbone
  delighters: "매력적 속성 (Delighters)",
  performance: "일원적 속성 (Performance)",
  basicNeeds: "당연적 속성 (Must-be)",
  priorityNote: "우선순위 권고",
  horizons: "3 Horizons 성장 단계",
  timeframe: "추진 기간",
  investmentShare: "투자 비중",
  focus: "핵심 초점",
  initiatives: "핵심 이니셔티브",
  resources: "핵심 역량 · 자원",
  valuable: "V (가치)",
  rare: "R (희소)",
  inimitable: "I (모방불가)",
  organized: "O (조직화)",
  implication: "전략적 시사점",
  advantage: "경쟁 우위 판정",
  problemStatement: "핵심 문제 (Effect)",
  categories: "원인 카테고리 (6M)",
  causes: "세부 원인",
  // Core 21 kinds
  asIs: "As-Is (현행)",
  toBe: "To-Be (목표)",
  bridgeTitle: "전환 과제",
  bars: "워터폴 항목",
  axisFloor: "Y축 기준선",
  metrics: "KPI 지표 카드",
  columns: "비교 열",
  rows: "비교 행",
  risks: "리스크 항목",
  tiers: "피라미드 계층",
  circles: "시너지 영역",
  centerTitle: "중앙 교집합 제목",
  centerSubtitle: "중앙 부제",
  outcomeBanner: "기대 성과 배너",
  nodes: "노드 목록",
  edges: "연결선",
  milestones: "마일스톤",
  lanes: "스윔레인 조직",
  steps: "단계 목록",
  criteria: "평가 기준",
  options: "비교 대안",
  primary: "본원적 활동",
  support: "지원 활동",
  root: "최상위 과제",
  branches: "하위 분기",
  // Stakeholder Matrix (#44) & OKR Cascade (#45)
  manageClosely: "핵심 집중 관리 (Manage Closely)",
  keepSatisfied: "만족 유지 (Keep Satisfied)",
  keepInformed: "지속 정보 공유 (Keep Informed)",
  monitor: "최소 모니터링 (Monitor)",
  stakeholders: "이해관계자 목록",
  role: "역할 · 책임",
  stance: "태도 · 지지 여부",
  companyObjective: "전사 최상위 목표 (Objective)",
  period: "적용 기간",
  owner: "담당 오너",
  keyResults: "핵심 결과 (Key Results)",
  metric: "핵심 결과 지표",
  progress: "달성률 (%)",
};

const ENUM_OPTIONS: Record<string, Array<{ value: string; label: string }>> = {
  zone: [
    { value: "invest", label: "집중 투자 (Invest)" },
    { value: "select", label: "선택 육성 (Select)" },
    { value: "harvest", label: "수확·철수 (Harvest)" },
  ],
  size: [
    { value: "sm", label: "소 (Small)" },
    { value: "md", label: "중 (Medium)" },
    { value: "lg", label: "대 (Large)" },
  ],
  level: [
    { value: "high", label: "높음 (High)" },
    { value: "medium", label: "중간 (Medium)" },
    { value: "low", label: "낮음 (Low)" },
  ],
  impact: [
    { value: "positive", label: "기회 · 긍정" },
    { value: "neutral", label: "중립" },
    { value: "risk", label: "리스크 · 압력" },
  ],
  status: [
    { value: "aligned", label: "정렬 (Aligned)" },
    { value: "gap", label: "격차 (Gap)" },
    { value: "priority", label: "우선 개선 (Priority)" },
  ],
  advantage: [
    { value: "sustained", label: "지속적 경쟁우위" },
    { value: "temporary", label: "일시적 경쟁우위" },
    { value: "parity", label: "경쟁 동등성" },
    { value: "disadvantage", label: "경쟁 열위" },
  ],
  quadrant: [
    { value: "star", label: "Star (스타)" },
    { value: "cash-cow", label: "Cash Cow (캐시카우)" },
    { value: "question", label: "Question Mark (물음표)" },
    { value: "dog", label: "Dog (도그)" },
  ],
  stance: [
    { value: "supportive", label: "지지 (Champion)" },
    { value: "neutral", label: "중립 (Neutral)" },
    { value: "resistant", label: "저항 · 설득필요" },
  ],
};

function labelFor(key: string): string {
  return FIELD_LABELS[key] ?? key;
}

function setAtPath(obj: unknown, path: Array<string | number>, nextVal: unknown): unknown {
  if (path.length === 0) return nextVal;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const idx = Number(head);
    const copy = [...obj];
    copy[idx] = setAtPath(copy[idx], rest, nextVal);
    return copy;
  }
  if (obj && typeof obj === "object") {
    return {
      ...(obj as Record<string, unknown>),
      [String(head)]: setAtPath((obj as Record<string, unknown>)[String(head)], rest, nextVal),
    };
  }
  return obj;
}

function itemSummary(item: unknown, idx: number): string {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    const r = item as Record<string, unknown>;
    const candidate =
      r.title ?? r.name ?? r.label ?? r.deliverable ?? r.metric ?? r.code ?? r.num ?? r.phase ?? r.id;
    if (typeof candidate === "string" && candidate.trim()) {
      return `${idx + 1}. ${candidate}`;
    }
  }
  return `항목 ${idx + 1}`;
}

function cloneObjectRow(template: unknown, nextIdx: number): unknown {
  const copy = JSON.parse(JSON.stringify(template)) as Record<string, unknown>;
  if (copy && typeof copy === "object" && !Array.isArray(copy)) {
    if (typeof copy.id === "string") {
      copy.id = `${copy.id.replace(/-\d+$/, "")}-${nextIdx + 1}`;
    }
    if (typeof copy.focal === "boolean") {
      copy.focal = false;
    }
    if (typeof copy.num === "string" && /^\d+$/.test(copy.num)) {
      copy.num = String(nextIdx + 1).padStart(copy.num.length, "0");
    }
    if (typeof copy.code === "string" && /^(KR|R|P|T)\s*\d+$/i.test(copy.code.trim())) {
      const prefix = copy.code.replace(/\d+$/, "");
      copy.code = `${prefix}${nextIdx + 1}`;
    }
    const primaryKey = ["name", "title", "label", "deliverable", "metric"].find(
      (k) => typeof copy[k] === "string",
    );
    if (primaryKey) {
      const base = String(copy[primaryKey]).replace(/\s*\(신규.*\)$/, "");
      copy[primaryKey] = `${base} (신규)`;
    }
  }
  return copy;
}

export function SlideDataEditor({
  slide,
  kindLabel,
  onChange,
}: SlideDataEditorProps): React.ReactElement {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [validationErr, setValidationErr] = useState<string | null>(null);

  function canCommitData(path: Array<string | number>, nextValue: unknown): boolean {
    const nextData = setAtPath(slide.data, path, nextValue);
    const candidate = { ...slide, data: nextData } as SlideSpec;
    return SlideSpecSchema.safeParse(candidate).success;
  }

  function commitData(path: Array<string | number>, nextValue: unknown): void {
    const nextData = setAtPath(slide.data, path, nextValue);
    const candidate = { ...slide, data: nextData } as SlideSpec;
    const check = SlideSpecSchema.safeParse(candidate);
    if (check.success) {
      setValidationErr(null);
      onChange(check.data);
    } else {
      // Allow intermediate edits (e.g. clearing input while typing) only when non-empty isn't violated
      setValidationErr("입력값을 확인하세요 (빈 값 또는 허용 범위 초과)");
    }
  }

  function toggleSection(pathKey: string, defaultOpen: boolean): void {
    setOpenSections((prev) => ({
      ...prev,
      [pathKey]: !(prev[pathKey] ?? defaultOpen),
    }));
  }

  function renderNode(
    key: string,
    val: unknown,
    path: Array<string | number>,
    depth: number,
  ): React.ReactNode {
    const pathKey = path.join(".");

    // Skip purely internal IDs and complex edge routing arrays in quick form
    if (key === "id" || key === "edges" || key === "zones" || key === "connections") {
      return null;
    }

    // String field (with optional enum select)
    if (typeof val === "string") {
      const enumOpts = ENUM_OPTIONS[key];
      if (enumOpts) {
        return (
          <div key={pathKey} className="sde-field">
            <label className="sde-label">{labelFor(key)}</label>
            <select
              className="sde-input"
              data-testid={`sde-input-${pathKey}`}
              value={val}
              onChange={(e) => commitData(path, e.target.value)}
            >
              {enumOpts.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        );
      }
      const isLong = val.length > 34 || key === "detail" || key === "summary" || key === "implication" || key === "problemStatement";
      return (
        <div key={pathKey} className="sde-field">
          <label className="sde-label">{labelFor(key)}</label>
          {isLong ? (
            <textarea
              className="sde-textarea"
              data-testid={`sde-input-${pathKey}`}
              rows={2}
              value={val}
              onChange={(e) => {
                if (e.target.value.trim().length > 0) commitData(path, e.target.value);
              }}
            />
          ) : (
            <input
              type="text"
              className="sde-input"
              data-testid={`sde-input-${pathKey}`}
              value={val}
              onChange={(e) => {
                if (e.target.value.trim().length > 0) commitData(path, e.target.value);
              }}
            />
          )}
        </div>
      );
    }

    // Number field
    if (typeof val === "number") {
      return (
        <div key={pathKey} className="sde-field sde-inline">
          <label className="sde-label">{labelFor(key)}</label>
          <input
            type="number"
            step="any"
            className="sde-input sde-num"
            data-testid={`sde-input-${pathKey}`}
            value={val}
            onChange={(e) => {
              const num = Number(e.target.value);
              if (!Number.isNaN(num)) commitData(path, num);
            }}
          />
        </div>
      );
    }

    // Boolean toggle
    if (typeof val === "boolean") {
      return (
        <label key={pathKey} className="sde-checkbox-row">
          <input
            type="checkbox"
            data-testid={`sde-check-${pathKey}`}
            checked={val}
            onChange={(e) => commitData(path, e.target.checked)}
          />
          <span>{labelFor(key)}</span>
        </label>
      );
    }

    // Array of strings (bullets, items, RACI assignments, etc.)
    if (Array.isArray(val) && val.every((x) => typeof x === "string")) {
      const strArr = val as string[];
      if (key === "assignments") {
        return (
          <div key={pathKey} className="sde-field">
            <label className="sde-label">{labelFor(key)}</label>
            <div className="sde-raci-row">
              {strArr.map((code, idx) => (
                <select
                  key={`${pathKey}.${idx}`}
                  className="sde-raci-select"
                  value={code}
                  onChange={(e) => {
                    const next = [...strArr];
                    next[idx] = e.target.value;
                    commitData(path, next);
                  }}
                >
                  {["R", "A", "C", "I", "-"].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ))}
            </div>
          </div>
        );
      }

      const canAddStr = strArr.length < 6 && canCommitData(path, [...strArr, "새 항목 내용"]);
      return (
        <div key={pathKey} className="sde-list-group">
          <div className="sde-list-head">
            <span className="sde-label">
              {labelFor(key)} ({strArr.length})
            </span>
            {canAddStr && (
              <button
                type="button"
                className="sde-mini-add"
                onClick={() => commitData(path, [...strArr, "새 항목 내용"])}
              >
                + 추가
              </button>
            )}
          </div>
          {strArr.map((item, idx) => {
            const canDelStr =
              strArr.length > 1 && canCommitData(path, strArr.filter((_, i) => i !== idx));
            return (
              <div key={`${pathKey}.${idx}`} className="sde-list-row">
                <input
                  type="text"
                  className="sde-input"
                  data-testid={`sde-input-${pathKey}.${idx}`}
                  value={item}
                  onChange={(e) => {
                    if (e.target.value.trim().length === 0) return;
                    const next = [...strArr];
                    next[idx] = e.target.value;
                    commitData(path, next);
                  }}
                />
                {canDelStr && (
                  <button
                    type="button"
                    className="sde-mini-del"
                    title="항목 삭제"
                    onClick={() => {
                      const next = strArr.filter((_, i) => i !== idx);
                      commitData(path, next);
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    // Array of objects (with schema-safe + 행 추가, ↑/↓ reorder, × delete)
    if (Array.isArray(val)) {
      const arr = val as unknown[];
      const topFieldCount = Object.keys(slide.data as Record<string, unknown>).filter(
        (k) => k !== "id" && k !== "edges" && k !== "zones" && k !== "connections",
      ).length;
      const defaultOpen = depth === 0 && (arr.length <= 4 || topFieldCount <= 2);
      const isOpen = openSections[pathKey] ?? defaultOpen;
      const nextAdded =
        arr.length > 0 && arr.length < 10
          ? [...arr, cloneObjectRow(arr[arr.length - 1], arr.length)]
          : null;
      const canAddRow = Boolean(nextAdded && canCommitData(path, nextAdded));

      function handleAddRow(e: React.MouseEvent): void {
        e.stopPropagation();
        if (!nextAdded) return;
        commitData(path, nextAdded);
        const newIdx = nextAdded.length - 1;
        setOpenSections((prev) => ({
          ...prev,
          [pathKey]: true,
          [`${pathKey}.${newIdx}`]: true,
        }));
      }

      function handleMoveRow(e: React.MouseEvent, fromIdx: number, delta: -1 | 1): void {
        e.stopPropagation();
        const toIdx = fromIdx + delta;
        if (toIdx < 0 || toIdx >= arr.length) return;
        const copy = [...arr];
        const [moved] = copy.splice(fromIdx, 1);
        copy.splice(toIdx, 0, moved);
        commitData(path, copy);
      }

      function handleDeleteRow(e: React.MouseEvent, idx: number): void {
        e.stopPropagation();
        const next = arr.filter((_, i) => i !== idx);
        commitData(path, next);
      }

      return (
        <div key={pathKey} className="sde-card">
          <div className="sde-card-head-row">
            <button
              type="button"
              className="sde-card-head"
              onClick={() => toggleSection(pathKey, defaultOpen)}
            >
              <span>
                {labelFor(key)} ({val.length})
              </span>
              <span className="sde-chevron">{isOpen ? "▾" : "▸"}</span>
            </button>
            {canAddRow && (
              <button
                type="button"
                className="sde-mini-add sde-card-add-btn"
                data-testid={`sde-add-row-${pathKey}`}
                onClick={handleAddRow}
              >
                + 행 추가
              </button>
            )}
          </div>
          {isOpen && (
            <div className="sde-card-body">
              {val.map((el, idx) => {
                const subKey = `${pathKey}.${idx}`;
                const subOpen = openSections[subKey] ?? idx === 0;
                const canDeleteRow =
                  val.length > 1 && canCommitData(path, val.filter((_, i) => i !== idx));
                return (
                  <div key={subKey} className="sde-subcard" data-testid={`sde-row-${subKey}`}>
                    <div className="sde-subcard-head-row">
                      <button
                        type="button"
                        className="sde-subcard-head"
                        onClick={() => toggleSection(subKey, idx === 0)}
                      >
                        <span className="sde-subcard-title">{itemSummary(el, idx)}</span>
                        <span className="sde-chevron">{subOpen ? "▾" : "▸"}</span>
                      </button>
                      <div className="sde-row-actions">
                        {idx > 0 && (
                          <button
                            type="button"
                            className="sde-row-btn"
                            title="위로 이동"
                            data-testid={`sde-move-up-${subKey}`}
                            onClick={(e) => handleMoveRow(e, idx, -1)}
                          >
                            ↑
                          </button>
                        )}
                        {idx < val.length - 1 && (
                          <button
                            type="button"
                            className="sde-row-btn"
                            title="아래로 이동"
                            data-testid={`sde-move-down-${subKey}`}
                            onClick={(e) => handleMoveRow(e, idx, 1)}
                          >
                            ↓
                          </button>
                        )}
                        {canDeleteRow && (
                          <button
                            type="button"
                            className="sde-row-btn danger"
                            title="행 삭제"
                            data-testid={`sde-del-row-${subKey}`}
                            onClick={(e) => handleDeleteRow(e, idx)}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                    {subOpen && el && typeof el === "object" && (
                      <div className="sde-subcard-body">
                        {Object.entries(el as Record<string, unknown>).map(([k, v]) =>
                          renderNode(k, v, [...path, idx, k], depth + 1),
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // Nested object
    if (val && typeof val === "object") {
      const defaultOpen = depth === 0 && path.length <= 1;
      const isOpen = openSections[pathKey] ?? defaultOpen;
      return (
        <div key={pathKey} className="sde-card">
          <button
            type="button"
            className="sde-card-head"
            onClick={() => toggleSection(pathKey, defaultOpen)}
          >
            <span>{labelFor(key)}</span>
            <span className="sde-chevron">{isOpen ? "▾" : "▸"}</span>
          </button>
          {isOpen && (
            <div className="sde-card-body">
              {Object.entries(val as Record<string, unknown>).map(([k, v]) =>
                renderNode(k, v, [...path, k], depth + 1),
              )}
            </div>
          )}
        </div>
      );
    }

    return null;
  }

  return (
    <div className="sde-root" data-testid="slide-data-editor">
      <div className="sde-header-banner">
        <strong>{kindLabel}</strong>
        <span>항목 직접 편집</span>
      </div>
      {validationErr && <div className="sde-warn">{validationErr}</div>}
      <div className="sde-fields-stack">
        {Object.entries(slide.data as Record<string, unknown>).map(([key, val]) =>
          renderNode(key, val, [key], 0),
        )}
      </div>
    </div>
  );
}
