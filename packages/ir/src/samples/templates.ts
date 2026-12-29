import type { DiagramKind, SlideSpec } from "../schema.js";
import { CONSULTING_KR_SAMPLE_DECK } from "./consulting-kr-deck.js";

const EXTRA_TEMPLATES: Record<
  "flowchart" | "sequence" | "gantt" | "org-chart" | "bar-chart" | "loop",
  SlideSpec
> = {
  flowchart: {
    id: "slide-08-flowchart",
    format: "slide-16x9",
    kind: "flowchart",
    chrome: {
      kicker: "08 · AI 도입 거버넌스 | 전사 AI 과제 승인 프로세스",
      badge: "PROCESS FLOWCHART",
      actionTitle:
        "보안·ROI 사전 게이트를 표준화하여, 저위험 과제는 5일 내 신속 승인하고 고위험 과제만 위원회 집중 심의",
      highlightPhrase: "저위험 과제는 5일 내 신속 승인",
      takeaways: [
        { lead: "패스트트랙 도입:", text: "PII 미포함·연 예산 1억 미만 과제는 CoE 전결로 5영업일 내 착수 허용." },
        { lead: "보안 자동 검증:", text: "민감 데이터 연계 과제는 아키텍처·보안팀 합동 체크리스트 통과 필수." },
        { lead: "사후 KPI 추적:", text: "오픈 후 90일 시점 실사용률과 절감 효과를 자동 점검해 확산 여부 결정." },
      ],
      source: "전사 AI 거버넌스 운영규정(안) v1.2",
      note: "영업일 기준 SLA",
      pageNumber: "08",
    },
    data: {
      nodes: [
        { id: "start", label: "현업 과제 제안", sublabel: "표준 템플릿", shape: "start", col: 0, row: 0 },
        { id: "triage", label: "데이터·보안 분류", sublabel: "PII / 민감도", shape: "decision", focal: true, col: 1, row: 0 },
        { id: "fast", label: "CoE 패스트트랙", sublabel: "5영업일 승인", shape: "process", focal: true, col: 2, row: 0 },
        { id: "review", label: "보안·DX 위원회", sublabel: "격주 정밀 심의", shape: "process", col: 2, row: 1 },
        { id: "pilot", label: "파일럿 구축·운영", sublabel: "6~12주 검증", shape: "process", col: 3, row: 0 },
        { id: "scale", label: "전사 확산 완료", sublabel: "KPI 정착", shape: "end", col: 4, row: 0 },
      ],
      edges: [
        { from: "start", to: "triage", label: "접수" },
        { from: "triage", to: "fast", label: "저위험", style: "accent" },
        { from: "triage", to: "review", label: "민감데이터", style: "alert" },
        { from: "fast", to: "pilot", label: "승인", style: "accent" },
        { from: "review", to: "pilot", label: "조건부 승인" },
        { from: "pilot", to: "scale", label: "KPI 달성", style: "accent" },
      ],
    },
  },
  sequence: {
    id: "slide-09-sequence",
    format: "slide-16x9",
    kind: "sequence",
    chrome: {
      kicker: "09 · AI 보안 아키텍처 | 생성형 AI 질의·응답 보안 시퀀스",
      badge: "SEQUENCE DIAGRAM",
      actionTitle:
        "모든 임직원 AI 질의가 보안 게이트웨이의 PII 마스킹과 권한 검증을 경유하여, 데이터 유출 리스크 0% 달성",
      highlightPhrase: "데이터 유출 리스크 0% 달성",
      takeaways: [
        { lead: "권한 연동 검색(RBAC):", text: "사용자 직급·부서 권한에 맞는 사내 문서만 벡터 DB에서 검색." },
        { lead: "이중 PII 필터링:", text: "외부 LLM 호출 전 주민번호·계좌·원가 기밀을 자동 비식별화." },
        { lead: "전수 감사 로깅:", text: "질의·출처·응답 이력을 감사 DB에 자동 저장해 규제 대응 완료." },
      ],
      source: "정보보안실 · AI 플랫폼 아키텍처 설계서(2026.12)",
      note: "평균 End-to-End 응답시간 1.8초 기준",
      pageNumber: "09",
    },
    data: {
      actors: [
        { id: "user", name: "임직원", role: "Web / Teams" },
        { id: "gw", name: "AI 보안 게이트웨이", role: "RBAC · PII", focal: true },
        { id: "rag", name: "사내 벡터 DB", role: "SSOT 지식" },
        { id: "llm", name: "프라이빗 LLM", role: "추론 엔진", focal: true },
        { id: "audit", name: "감사 로그 DB", role: "규제 준수" },
      ],
      messages: [
        { from: "user", to: "gw", label: "1. 자연어 질의 (SSO 토큰 포함)", style: "sync" },
        { from: "gw", to: "rag", label: "2. 권한 필터링 기반 문서 검색", style: "sync" },
        { from: "rag", to: "gw", label: "3. 인가된 근거 청크 반환", style: "return" },
        { from: "gw", to: "llm", label: "4. PII 마스킹 프롬프트 + 근거 전송", style: "accent" },
        { from: "llm", to: "gw", label: "5. 출처 인용 포함 응답 생성", style: "return" },
        { from: "gw", to: "audit", label: "6. 비동기 감사로그 기록", style: "async" },
        { from: "gw", to: "user", label: "7. 최종 검증 응답 전달 (1.8s)", style: "accent" },
      ],
    },
  },
  gantt: {
    id: "slide-10-gantt",
    format: "slide-16x9",
    kind: "gantt",
    chrome: {
      kicker: "10 · 1차년도 상세 실행계획 | 워크스트림별 간트 일정표",
      badge: "GANTT SCHEDULE",
      actionTitle:
        "2026년 하반기~2027년 상반기 6개 분기 내 4대 워크스트림을 병렬 추진하여, 6개월 차 첫 Quick-Win 조기 오픈",
      highlightPhrase: "6개월 차 첫 Quick-Win 조기 오픈",
      takeaways: [
        { lead: "병렬 트랙 실행:", text: "플랫폼 기반 구축과 Q1 고객상담/RFP 파일럿을 병렬 진행해 기간 4개월 단축." },
        { lead: "명확한 Stage-Gate:", text: "26.4Q 말 1차 파일럿 효과 검증 후 27년 공장 확산 예산 집행." },
        { lead: "실시간 CSV 연동:", text: "Studio 데이터 바인딩 탭에서 일정 CSV를 붙여넣어 즉시 간트 갱신 가능." },
      ],
      source: "DX 추진단 PMO 상세 마스터 일정(2026.12)",
      note: "빨간 점선은 현재 기준 시점",
      pageNumber: "10",
    },
    data: {
      periods: ["26.3Q", "26.4Q", "27.1Q", "27.2Q", "27.3Q", "27.4Q"],
      todayIndex: 1.2,
      tasks: [
        { id: "t1", group: "기반 플랫폼", name: "하이브리드 레이크하우스 구축", start: 0, duration: 2.2, tone: "navy" },
        { id: "t2", group: "기반 플랫폼", name: "보안 게이트웨이 · RBAC 적용", start: 0.6, duration: 1.6, tone: "navy" },
        { id: "t3", group: "Q1 파일럿", name: "고객센터 AI · RFP 자동화 오픈", start: 0.5, duration: 1.5, tone: "accent" },
        { id: "t4", group: "Q1 파일럿", name: "Stage-Gate 1 성과 심의", start: 2.0, duration: 0.3, tone: "accent", milestone: true },
        { id: "t5", group: "현장 확산", name: "국내 3개 공장 설비 예지보전", start: 2.0, duration: 2.4, tone: "positive" },
        { id: "t6", group: "현장 확산", name: "글로벌 SCM 수요예측 · BI 통합", start: 3.0, duration: 2.6, tone: "positive" },
        { id: "t7", group: "변화관리", name: "전사 AI CoE 운영 · 시민개발자 육성", start: 1.0, duration: 5.0, tone: "muted" },
      ],
    },
  },
  "org-chart": {
    id: "slide-11-org-chart",
    format: "slide-16x9",
    kind: "org-chart",
    chrome: {
      kicker: "11 · 추진 거버넌스 | 전사 DX·AI 추진단 목표 조직 체계",
      badge: "GOVERNANCE ORG CHART",
      actionTitle:
        "CEO 직속 DX 추진위원회 아래 ‘전사 AI CoE(6명)’를 허브로 신설하여, 플랫폼·현업·보안의 일원화 실행 체계 구축",
      highlightPhrase: "‘전사 AI CoE(6명)’를 허브로 신설",
      takeaways: [
        { lead: "강력한 스폰서십:", text: "CEO 주재 분기 위원회가 사업부 간 데이터 공유 및 예산 재배치를 직접 의결." },
        { lead: "핵심 인력 집중:", text: "부서별 분산 채용 대신 중앙 CoE(6명)가 공통 모델·프롬프트 표준을 리드." },
        { lead: "현업 공동 책임:", text: "각 사업부 DX 챔피언이 파일럿 KPI와 현업 정착을 CoE와 공동 수행." },
      ],
      source: "HR 혁신팀 · DX 추진단 조직설계안(2026.12)",
      note: "1차년도 정규 정원 기준 (총 18명 겸임 포함)",
      pageNumber: "11",
    },
    data: {
      root: {
        id: "ceo-dx",
        title: "CEO 직속 DX 추진위원회",
        role: "전략 의결 · 분기 Stage-Gate 심의",
        headcount: "임원 7명",
      },
      units: [
        {
          id: "coe",
          title: "전사 AI CoE (핵심 허브)",
          role: "AI 모델 · 아키텍처 표준 리드",
          headcount: "전담 6명",
          focal: true,
          teams: [
            { name: "ML/LLM 엔지니어링", desc: "RAG · 에이전트 구축", headcount: "3명" },
            { name: "AI 프로덕트·PMO", desc: "과제 ROI · 변화관리", headcount: "3명" },
          ],
        },
        {
          id: "data-plat",
          title: "데이터 플랫폼 팀",
          role: "레이크하우스 · CDC 파이프라인",
          headcount: "전담 5명",
          teams: [
            { name: "데이터 엔지니어링", desc: "ERP/MES 자동 수집", headcount: "3명" },
            { name: "BI · 마스터데이터", desc: "SSOT 시맨틱 모델", headcount: "2명" },
          ],
        },
        {
          id: "biz-champ",
          title: "사업부 DX 챔피언",
          role: "현업 과제 실행 · 확산 정착",
          headcount: "겸임 4명",
          teams: [
            { name: "생산·SCM 트랙", desc: "설비 예지보전 · 재고", headcount: "2명" },
            { name: "영업·CS·재무 트랙", desc: "RFP · 상담 · 결산 AI", headcount: "2명" },
          ],
        },
        {
          id: "sec-gov",
          title: "AI 보안·법무 TF",
          role: "RBAC · PII · 규제 준수",
          headcount: "겸임 3명",
          teams: [
            { name: "정보보안 아키텍처", desc: "게이트웨이 · 감사로그", headcount: "2명" },
            { name: "법무·컴플라이언스", desc: "저작권 · 개인정보 심의", headcount: "1명" },
          ],
        },
      ],
    },
  },
  "bar-chart": {
    id: "slide-12-bar-chart",
    format: "slide-16x9",
    kind: "bar-chart",
    chrome: {
      kicker: "12 · 과제별 재무 임팩트 | 사업부별 연간 기대효과 비교",
      badge: "DATA-BOUND BAR CHART",
      actionTitle:
        "상위 2개 핵심 과제(설비 예지보전·영업 RFP AI)가 전체 기대효과 282억 원 중 66%(187억 원)를 차지",
      highlightPhrase: "전체 기대효과 282억 원 중 66%(187억 원)",
      takeaways: [
        { lead: "파레토 집중 효과:", text: "6개 영역 중 상위 2개 과제가 목표 기준선(50억)을 크게 상회하며 성과 견인." },
        { lead: "전사 확산 균형:", text: "CS·재무·물류 과제는 초기 구축비가 낮아 1차년도 빠른 ROI 회수에 기여." },
        { lead: "실시간 CSV 바인딩:", text: "Studio 우측 데이터 탭에 엑셀/CSV를 붙여넣으면 막대와 수치가 즉시 갱신됨." },
      ],
      source: "재무기획팀 과제별 기대효과 산출 모델(2026.12)",
      note: "정상화 시점(2028년) 연간 총 효익 기준 (플랫폼비 차감 전)",
      pageNumber: "12",
    },
    data: {
      orientation: "horizontal",
      unit: "억 원",
      targetValue: 50,
      targetLabel: "핵심 투자 기준선 (50억)",
      items: [
        { label: "설비 예지보전 · 품질 AI", value: 98, sublabel: "생산본부 · 비가동률 -25%", focal: true },
        { label: "영업 RFP · 제안서 AI", value: 89, sublabel: "영업본부 · 수주율 +18%", focal: true },
        { label: "고객센터 AI 어시스턴트", value: 32, sublabel: "CS혁신팀 · 응대 -45%" },
        { label: "재무 결산 · 보고 자동화", value: 28, sublabel: "재무/DX · 월 420시간 절감" },
        { label: "글로벌 SCM 수요예측", value: 21, sublabel: "SCM팀 · 안전재고 -12%" },
        { label: "출고·배차 물류 최적화", value: 14, sublabel: "물류팀 · 물류비 -8%" },
      ],
    },
  },
  loop: {
    id: "slide-13-loop",
    format: "slide-16x9",
    kind: "loop",
    chrome: {
      kicker: "13 · 중장기 경쟁우위 | 자가 강화형(Self-Improving) 데이터·AI 플라이휠",
      badge: "AI FLYWHEEL LOOP",
      actionTitle:
        "현업 활용 피드백이 중앙 지식 허브(SSOT)에 지속 환류되는 선순환 루프를 구축해, 경쟁사 모방 불가한 AI 격차 확보",
      highlightPhrase: "경쟁사 모방 불가한 AI 격차 확보",
      takeaways: [
        { lead: "복리형 데이터 자산:", text: "임직원·설비에서 발생하는 모든 검증 피드백이 중앙 SSOT 허브에 자동 축적." },
        { lead: "점선 라이트백(Write-back):", text: "단순 조회에 그치지 않고 현업 수정 결과를 모델 재학습에 환류해 정확도 지속 상승." },
        { lead: "전사 확산 가속:", text: "응답 정확도 향상 → 현업 활용률 증가 → 신규 데이터 유입의 자가 강화 구조 완성." },
      ],
      source: "DX 전략팀 중장기 AI 역량 모델(2026.12)",
      note: "점선 화살표는 중앙 공유 허브로의 피드백 환류(Write-back) 경로",
      pageNumber: "13",
    },
    data: {
      hub: {
        title: "전사 SSOT 지식 허브",
        subtitle: "레이크하우스 · 벡터 DB · 피드백",
      },
      stations: [
        { num: "01", title: "표준 데이터 자동 수집", desc: "ERP·MES·CRM 실시간 적재", writebackLabel: "정제 적재" },
        { num: "02", title: "AI 모델 · 코파일럿 추론", desc: "업무 맞춤형 예측·초안 생성", focal: true, writebackLabel: "근거 조회" },
        { num: "03", title: "현업 의사결정 · 실행", desc: "영업·생산·재무 KPI 즉시 개선", writebackLabel: "성과 기록" },
        { num: "04", title: "피드백 검증 · 재학습", desc: "전문가 수정 이력 자동 환류", focal: true, writebackLabel: "품질 환류" },
      ],
    },
  },
};

export function createTemplateSlide(kind: DiagramKind, id?: string): SlideSpec {
  const fromBase = CONSULTING_KR_SAMPLE_DECK.slides.find((s) => s.kind === kind);
  const src = fromBase ?? EXTRA_TEMPLATES[kind as keyof typeof EXTRA_TEMPLATES];
  const copy = JSON.parse(JSON.stringify(src)) as SlideSpec;
  if (id) copy.id = id;
  return copy;
}

export const EXTENDED_13_SAMPLE_DECK = {
  ...CONSULTING_KR_SAMPLE_DECK,
  title: "전사 데이터·AI 전환(DX) 마스터플랜 풀 덱 (13종 전 유형)",
  master: {
    companyName: "ACME KOREA DX",
    confidentiality: "대외비" as const,
    pptxFontFace: "Malgun Gothic" as const,
    footerRightPrefix: "DX MASTERPLAN",
  },
  slides: [
    ...CONSULTING_KR_SAMPLE_DECK.slides,
    EXTRA_TEMPLATES.flowchart,
    EXTRA_TEMPLATES.sequence,
    EXTRA_TEMPLATES.gantt,
    EXTRA_TEMPLATES["org-chart"],
    EXTRA_TEMPLATES["bar-chart"],
    EXTRA_TEMPLATES.loop,
  ],
};
