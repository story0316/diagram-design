import type { DeckIR, DiagramKind, SlideSpec } from "../schema.js";
import { CONSULTING_KR_SAMPLE_DECK } from "./consulting-kr-deck.js";
import { CONSULTING_FRAME_TEMPLATES } from "./consulting-frames.js";
import { WAVE3_TEMPLATES } from "./wave3-templates.js";

const EXTRA_TEMPLATES: Record<
  | "flowchart"
  | "sequence"
  | "gantt"
  | "org-chart"
  | "bar-chart"
  | "loop"
  | "timeline"
  | "funnel"
  | "swimlane"
  | "kpi-dashboard"
  | "comparison-table"
  | "risk-heatmap"
  | "pyramid-hierarchy"
  | "venn-synergy",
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
  timeline: {
    id: "slide-14-timeline",
    format: "slide-16x9",
    kind: "timeline",
    chrome: {
      kicker: "14 · 중장기 DX 마일스톤 | 4단계 추진 관문 및 핵심 KPI",
      badge: "EXECUTIVE TIMELINE",
      actionTitle:
        "기반 구축(M1~M6)에서 자율 AI 운영(M19~M24)까지 4단계 관문(Stage-Gate)을 설정해 리스크를 단계적으로 통제",
      highlightPhrase: "4단계 관문(Stage-Gate)을 설정해 리스크를 단계적으로 통제",
      takeaways: [
        { lead: "선행 Quick-Win:", text: "2단계(M7~M12)에 영업·설비 파일럿을 조기 배포해 현업 체감 성과 확보." },
        { lead: "관문별 예산 집행:", text: "각 마일스톤 KPI 달성 여부 점검 후 차기 단계 CAPEX를 조건부 승인." },
        { lead: "자율 운영 안착:", text: "24개월 차 전사 데이터 카탈로그 100% 연동 및 AI 에이전트 상시 운영 완성." },
      ],
      source: "DX 추진단 PMO 마스터 일정안(2026.12)",
      note: "각 단계 하단 마일스톤 달성 시 경영위원회 Stage-Gate 승인 진행",
      pageNumber: "14",
    },
    data: {
      phases: [
        {
          id: "p1",
          period: "Phase 1 · M1~M6",
          title: "데이터 기반 구축",
          milestone: "레이크하우스 개통",
          kpi: "핵심 3대 DB 연동",
          icon: "data-lake",
          items: ["ERP·MES·CRM 표준 스키마", "제로트러스트 보안 게이트", "데이터 카탈로그 v1 오픈"],
        },
        {
          id: "p2",
          period: "Phase 2 · M7~M12",
          title: "핵심 AI 파일럿",
          milestone: "2대 킬러 앱 출시",
          kpi: "연간 65억 조기 회수",
          icon: "ai-llm",
          focal: true,
          items: ["설비 예지보전 AI 적용", "영업 RFP 코파일럿 오픈", "현업 프롬프트 CoE 운영"],
        },
        {
          id: "p3",
          period: "Phase 3 · M13~M18",
          title: "전사 업무 확산",
          milestone: "6대 본부 전면 배포",
          kpi: "MAU 80% 돌파",
          icon: "mfg-factory",
          items: ["재무 결산·CS 자동화 통합", "SCM 수요예측 모델 고도화", "사내 AI 리터러시 인증"],
        },
        {
          id: "p4",
          period: "Phase 4 · M19~M24",
          title: "자율 AI 고도화",
          milestone: "자가 학습 플라이휠",
          kpi: "영업이익 +440억",
          icon: "fin-roi",
          focal: true,
          items: ["멀티 에이전트 자동 결재", "해외 법인 글로벌 롤아웃", "지속 MLOps 거버넌스 내재화"],
        },
      ],
    },
  },
  funnel: {
    id: "slide-15-funnel",
    format: "slide-16x9",
    kind: "funnel",
    chrome: {
      kicker: "15 · B2B 영업 파이프라인 진단 | AI 제안 자동화 도입 전후 전환 퍼널",
      badge: "CONVERSION FUNNEL",
      actionTitle:
        "견적·RFP 대응 단계(이탈률 56%)가 최대 병목으로, AI 제안 자동화 도입 시 최종 수주율을 12% → 18%로 1.5배 제고 가능",
      highlightPhrase: "견적·RFP 대응 단계(이탈률 56%)가 최대 병목",
      takeaways: [
        { lead: "핵심 이탈 구간:", text: "기술 검증 이후 RFP 작성 지연(평균 14일)으로 유망 리드의 절반 이상이 이탈." },
        { lead: "AI 개선 레버:", text: "과거 수주 제안서 RAG 검색과 원가 자동 산출로 대응 리드타임을 3일로 단축." },
        { lead: "매출 직결 효과:", text: "연간 1,200건 리드 기준 수주 72건 추가 확보 → 연 89억 원 순증 효과 기대." },
      ],
      source: "영업본부 CRM 파이프라인 실적 분석(2026.01~12)",
      note: "전체 리드 1,200건 기준 단계별 누적 전환율(%) 자동 산출",
      pageNumber: "15",
    },
    data: {
      unit: "건",
      stages: [
        { id: "f1", label: "01. 인바운드·발굴 리드", value: 1200, sublabel: "마케팅·파트너 유입", conversionNote: "기준 100%" },
        { id: "f2", label: "02. 유효 영업기회 (SQL)", value: 780, sublabel: "예산·일정 검증 완료", conversionNote: "전환 65.0%" },
        { id: "f3", label: "03. 기술 검증 · PoC 통과", value: 520, sublabel: "아키텍처 적합성 승인", conversionNote: "전환 66.7%" },
        { id: "f4", label: "04. RFP 제안 · 견적 제출", value: 230, sublabel: "핵심 병목 구간 (대응 지연)", conversionNote: "이탈 -55.8%", focal: true },
        { id: "f5", label: "05. 최종 계약 · 수주 확정", value: 144, sublabel: "목표 AI 적용 시 216건(+50%)", conversionNote: "누적 12.0%", focal: true },
      ],
    },
  },
  swimlane: {
    id: "slide-16-swimlane",
    format: "slide-16x9",
    kind: "swimlane",
    chrome: {
      kicker: "16 · 전사 협업 프로세스 | AI 신규 과제 승인 및 배포 스윔레인(Swimlane)",
      badge: "CROSS-FUNCTIONAL SWIMLANE",
      actionTitle:
        "현업·DX CoE·정보보안 3개 조직 간 표준 핸드오프 프로토콜을 정립해, 과제 착수부터 배포까지 4주 이내 완결",
      highlightPhrase: "3개 조직 간 표준 핸드오프 프로토콜을 정립",
      takeaways: [
        { lead: "책임 경계 명확화:", text: "요구 정의(현업) · 모델 구현(DX CoE) · 보안 게이트(정보보안) 역할을 단일 레인으로 분리." },
        { lead: "병렬 사전 심의:", text: "데이터 마스킹 기준을 2주차 설계 단계에 선제 투입해 배포 직전 반려를 제거." },
        { lead: "자동 감사 기록:", text: "모든 핸드오프 승인 이력이 CI/CD 파이프라인에 연동되어 컴플라이언스 상시 충족." },
      ],
      source: "DX 거버넌스 운영 규정 v2.1(2026.12)",
      note: "파란 화살표는 핵심 보안·배포 승인 핸드오프 경로 표시",
      pageNumber: "16",
    },
    data: {
      lanes: [
        { id: "lane-biz", name: "현업 사업부", role: "요구 정의 · UAT", focal: false },
        { id: "lane-coe", name: "DX · AI CoE", role: "데이터 · 모델 구현", focal: true },
        { id: "lane-sec", name: "정보보안 · 법무", role: "컴플라이언스 심의", focal: false },
      ],
      steps: [
        { id: "s1", laneId: "lane-biz", col: 0, title: "과제 발의 · KPI 정의", sublabel: "W1 · ROI 산출", icon: "gov-target" },
        { id: "s2", laneId: "lane-coe", col: 1, title: "데이터셋 · RAG 설계", sublabel: "W2 · SSOT 연동", icon: "data-lake", focal: true },
        { id: "s3", laneId: "lane-sec", col: 1, title: "개인정보 · 보안 사전심의", sublabel: "W2 · PII 마스킹", icon: "sec-shield" },
        { id: "s4", laneId: "lane-coe", col: 2, title: "모델 튜닝 · 품질 평가", sublabel: "W3 · 정확도 검증", icon: "ai-mlops" },
        { id: "s5", laneId: "lane-sec", col: 3, title: "최종 보안 게이트 승인", sublabel: "W4 · 감사로그 확인", icon: "gov-check" },
        { id: "s6", laneId: "lane-biz", col: 3, title: "현업 배포 · 성과 추적", sublabel: "W4 · 실시간 KPI", icon: "fin-roi", focal: true },
      ],
      handoffs: [
        { from: "s1", to: "s2", label: "과제 승인" },
        { from: "s2", to: "s3", label: "보안 검토", style: "accent" },
        { from: "s3", to: "s4", label: "마스킹 통과", style: "accent" },
        { from: "s4", to: "s5", label: "배포 요청" },
        { from: "s5", to: "s6", label: "최종 오픈", style: "accent" },
      ],
    },
  },
  "kpi-dashboard": {
    id: "slide-17-kpi-dashboard",
    format: "slide-16x9",
    kind: "kpi-dashboard",
    chrome: {
      kicker: "17 · 경영진 컨트롤타워 | 전사 DX 핵심 성과지표(KPI) 스코어카드",
      badge: "EXECUTIVE KPI SCORECARD",
      actionTitle:
        "2026 Q4 기준 6대 핵심 KPI 중 5개 지표가 목표치를 초과 달성했으며, 보안·거버넌스 준수율 99.4% 유지",
      highlightPhrase: "6대 핵심 KPI 중 5개 지표가 목표치를 초과 달성",
      takeaways: [
        { lead: "재무 성과 가시화:", text: "연환산 원가 절감 184억 원으로 1차년도 목표(160억) 대비 115% 초과 달성." },
        { lead: "현업 채택률 상승:", text: "AI 코파일럿 주간 활성 사용자(WAU)가 78%까지 올라 전사 일상 업무로 안착." },
        { lead: "집중 관리 지표:", text: "해외 법인 데이터 동기화율(72%)은 Q1 네트워크 증설을 통해 95%로 상향 예정." },
      ],
      source: "전사 DX 컨트롤타워 실시간 집계(2026.12.29 기준)",
      note: "녹색: 목표 달성(>=90%) · 황색: 주의(70~89%) · 적색: 즉시 조치 필요(<70%)",
      pageNumber: "17",
    },
    data: {
      periodLabel: "2026 Q4 실적 현황 (목표 대비 달성률)",
      kpis: [
        {
          id: "k1",
          label: "연환산 재무 효익",
          value: "184",
          unit: "억 원",
          delta: "+15% vs 목표",
          status: "positive",
          progress: 96,
          target: "목표 160억",
          icon: "fin-roi",
          focal: true,
        },
        {
          id: "k2",
          label: "AI 코파일럿 WAU",
          value: "78.4",
          unit: "%",
          delta: "+22%p QoQ",
          status: "positive",
          progress: 92,
          target: "목표 75%",
          icon: "ai-agent",
          focal: true,
        },
        {
          id: "k3",
          label: "설비 비가동률 단축",
          value: "-24.8",
          unit: "%",
          delta: "연 112시간 절감",
          status: "positive",
          progress: 95,
          target: "목표 -20%",
          icon: "mfg-factory",
        },
        {
          id: "k4",
          label: "데이터 통합률 (SSOT)",
          value: "88.0",
          unit: "%",
          delta: "+14%p QoQ",
          status: "positive",
          progress: 88,
          target: "목표 90%",
          icon: "data-lake",
        },
        {
          id: "k5",
          label: "보안 · 감사 준수율",
          value: "99.4",
          unit: "%",
          delta: "중대 사고 0건",
          status: "positive",
          progress: 99,
          target: "목표 99%",
          icon: "sec-shield",
        },
        {
          id: "k6",
          label: "해외법인 실시간 동기화",
          value: "72.0",
          unit: "%",
          delta: "목표 대비 -8%p",
          status: "warn",
          progress: 72,
          target: "목표 80%",
          icon: "cloud-core",
        },
      ],
      summaryBanner: {
        title: "경영위원회 권고 조치",
        desc: "국내 6대 본부 성과는 계획 초과 달성 중 — Q1 해외 3개 거점 전용선 증설 및 브랜드 락(Brand Lock) 전사 적용 승인 요청",
      },
    },
  },
  "comparison-table": {
    id: "slide-18-comparison-table",
    format: "slide-16x9",
    kind: "comparison-table",
    chrome: {
      kicker: "18 · 플랫폼 도입 대안 비교 | 사내 구축 vs 하이브리드 AI 플랫폼 vs 외산 SaaS",
      badge: "COMPETITIVE COMPARISON",
      actionTitle:
        "하이브리드 DX 플랫폼(추천)은 보안 통제·편집 가능 PPTX·Brand Lock을 모두 충족하면서 외산 SaaS 대비 TCO를 38% 절감",
      highlightPhrase: "외산 SaaS 대비 TCO를 38% 절감",
      takeaways: [
        { lead: "보안·데이터 주권:", text: "사내 VPC 내 추론 및 감사로그 완전 통제로 대외비·개인정보 유출 원천 차단." },
        { lead: "네이티브 PPTX 호환:", text: "단순 이미지 캡처가 아닌 편집 가능 OOXML 도형·차트를 즉시 출력해 실무 재작업 제거." },
        { lead: "구축 속도 균형:", text: "완전 자체 개발(14개월) 대비 3개월 내 조기 오픈 가능해 1차년도 ROI 극대화." },
      ],
      source: "IT아키텍처팀 · 구매팀 솔루션 RFP 비교표(2026.12)",
      note: "● 완전 지원 · ◐ 부분 지원 · ✕ 미지원",
      pageNumber: "18",
    },
    data: {
      columns: [
        { id: "c1", name: "전면 자체 개발", sublabel: "In-House · 14개월" },
        { id: "c2", name: "하이브리드 DX 플랫폼", sublabel: "권고안 · 3개월", recommended: true },
        { id: "c3", name: "글로벌 범용 SaaS", sublabel: "외산 구독 · 즉시" },
      ],
      rows: [
        {
          feature: "한국어 컨설팅 도식 · 4px 정밀 레이아웃",
          cells: [
            { status: "partial", text: "직접 구현 필요" },
            { status: "full", text: "21종 내장 · QA 100%" },
            { status: "none", text: "영문 중심 · 줄바꿈 깨짐" },
          ],
        },
        {
          feature: "편집 가능 네이티브 PPTX · Native 차트",
          cells: [
            { status: "partial", text: "고비용 개발" },
            { status: "full", text: "OOXML 도형·차트 지원" },
            { status: "partial", text: "래스터 PNG 삽입 위주" },
          ],
        },
        {
          feature: "사내 VPC 배포 · Brand Lock 거버넌스",
          cells: [
            { status: "full", text: "완전 통제" },
            { status: "full", text: "VPC + Brand Lock 내장" },
            { status: "none", text: "퍼블릭 클라우드 전용" },
          ],
        },
        {
          feature: "AI 에이전트 MCP · GitOps CI 연동",
          cells: [
            { status: "none", text: "별도 어댑터 개발" },
            { status: "full", text: "14종 MCP + PR 봇 기본" },
            { status: "partial", text: "제한적 웹훅만 제공" },
          ],
        },
        {
          feature: "3년 총소유비용 (TCO · 500명 기준)",
          cells: [
            { status: "text", text: "24.5억 원" },
            { status: "full", text: "11.2억 원 (최적)" },
            { status: "text", text: "18.1억 원 (구독 증가)" },
          ],
        },
      ],
      summaryNote: "하이브리드 DX 플랫폼 채택 시 보안·품질·비용 3대 축 모두 1순위 — 즉시 파일럿 착수 권고",
    },
  },
  "risk-heatmap": {
    id: "slide-19-risk-heatmap",
    format: "slide-16x9",
    kind: "risk-heatmap",
    chrome: {
      kicker: "19 · 리스크 거버넌스 | 전사 DX 추진 핵심 리스크 매트릭스 및 완화 대책",
      badge: "ENTERPRISE RISK HEATMAP",
      actionTitle:
        "고위험 2대 리스크(데이터 유출 R1 · 현업 채택 지연 R2)에 선제 통제를 배치해 전체 잔여 리스크를 중·하 수준으로 억제",
      highlightPhrase: "고위험 2대 리스크(데이터 유출 R1 · 현업 채택 지연 R2)",
      takeaways: [
        { lead: "기술적 선제 차단:", text: "PII 자동 마스킹 프록시와 VPC 격리로 생성형 AI 외부 유출 가능성을 원천 봉쇄." },
        { lead: "변화관리 내재화:", text: "현업 챔피언(CoE) 30명 지정과 인센티브 KPI 연계로 도입 초기 저항 해소." },
        { lead: "상시 모니터링:", text: "월간 경영위원회에서 5대 리스크 지표와 완화 진척률을 자동 리포팅." },
      ],
      source: "전사 리스크관리위원회 · 정보보안팀(2026.12)",
      note: "우상단 적색 영역은 착수 전 필수 통제(Blocker) 적용 대상",
      pageNumber: "19",
    },
    data: {
      xAxisLabel: "재무 · 사업 영향도 (Impact)",
      yAxisLabel: "발생 가능성 (Likelihood)",
      levels: ["낮음 (Low)", "중간 (Med)", "높음 (High)"],
      risks: [
        {
          id: "r1",
          code: "R1",
          title: "민감·대외비 데이터 외부 유출",
          mitigation: "VPC 프라이빗 엔드포인트 + PII 마스킹 + 감사로그",
          impact: 3,
          likelihood: 3,
          focal: true,
        },
        {
          id: "r2",
          code: "R2",
          title: "현업 부서 AI 도구 채택 지연",
          mitigation: "본부별 AI 챔피언 30명 배치 + 실무 워크숍 의무화",
          impact: 3,
          likelihood: 2,
          focal: true,
        },
        {
          id: "r3",
          code: "R3",
          title: "레거시 ERP/MES 데이터 품질 결함",
          mitigation: "적재 전 자동 스키마·결측치 검증 파이프라인 적용",
          impact: 2,
          likelihood: 3,
        },
        {
          id: "r4",
          code: "R4",
          title: "LLM API 비용 예상 초과",
          mitigation: "경량 모델 라우팅 + 부서별 토큰 쿼터 알람 설정",
          impact: 2,
          likelihood: 2,
        },
        {
          id: "r5",
          code: "R5",
          title: "브랜드 가이드라인 이탈 보고서 확산",
          mitigation: "전사 Brand Lock 활성화 + CI 자동 QA 게이트 적용",
          impact: 1,
          likelihood: 2,
        },
      ],
    },
  },
  "pyramid-hierarchy": {
    id: "slide-20-pyramid-hierarchy",
    format: "slide-16x9",
    kind: "pyramid-hierarchy",
    chrome: {
      kicker: "20 · 전략 체계도 | AI-Native 엔터프라이즈 4계층 가치 피라미드",
      badge: "STRATEGIC PYRAMID",
      actionTitle:
        "단단한 데이터·보안 기반(L4) 위에 자동화 플랫폼(L3)과 킬러 AI 앱(L2)을 적층해, 최종 영업이익 10.6%(L1) 달성",
      highlightPhrase: "최종 영업이익 10.6%(L1) 달성",
      takeaways: [
        { lead: "하향식 목표 정렬:", text: "최상단 기업 비전과 재무 목표가 하위 플랫폼·인프라 KPI까지 단일 축으로 연결." },
        { lead: "기반 선행 투자:", text: "L4 데이터 표준화·보안 거버넌스 없이는 L2 AI 앱의 전사 확산이 불가능." },
        { lead: "계층별 오너십:", text: "L1(경영진) · L2(사업본부) · L3(DX CoE) · L4(IT/보안) 명확한 책임 분담." },
      ],
      source: "전략기획실 중장기 마스터플랜(2026.12)",
      note: "상단으로 갈수록 사업 가치(Outcome), 하단으로 갈수록 기술 기반(Foundation)",
      pageNumber: "20",
    },
    data: {
      tiers: [
        {
          id: "t1",
          levelTag: "L1 · VISION",
          title: "글로벌 Top-Tier AI 제조기업",
          subtitle: "영업이익률 10.6% · 업계 선도 생산성 달성",
          kpi: "영업이익 +440억",
          focal: true,
        },
        {
          id: "t2",
          levelTag: "L2 · VALUE APPS",
          title: "현업 킬러 AI 애플리케이션",
          subtitle: "설비 예지보전 · 영업 RFP 자동화 · 경영진 코파일럿",
          kpi: "WAU 80% · ROI 18개월",
          focal: true,
        },
        {
          id: "t3",
          levelTag: "L3 · PLATFORM",
          title: "통합 AI · 데이터 플랫폼",
          subtitle: "레이크하우스 · RAG 벡터 허브 · MLOps · MCP 에이전트",
          kpi: "응답 SLA < 1.5초",
        },
        {
          id: "t4",
          levelTag: "L4 · FOUNDATION",
          title: "거버넌스 · 보안 · 인재 기반",
          subtitle: "제로트러스트 VPC · Brand Lock · 전사 AI CoE 체계",
          kpi: "보안 준수 99.5%",
        },
      ],
    },
  },
  "venn-synergy": {
    id: "slide-21-venn-synergy",
    format: "slide-16x9",
    kind: "venn-synergy",
    chrome: {
      kicker: "21 · 핵심 경쟁력 융합 | 3대 역량 교집합 기반 차세대 DX 시너지 모델",
      badge: "SYNERGY VENN MODEL",
      actionTitle:
        "도메인 현장 노하우·통합 데이터 자산·생성형 AI 자동화의 3중 교집합에서 모방 불가능한 초격차 경쟁력 창출",
      highlightPhrase: "3중 교집합에서 모방 불가능한 초격차 경쟁력 창출",
      takeaways: [
        { lead: "단일 기술의 한계:", text: "범용 AI 모델만 도입하면 경쟁사도 즉시 복제 가능해 지속 우위가 불가." },
        { lead: "독점 데이터 결합:", text: "20년 축적 제조 설비·영업 수주 데이터를 표준 SSOT로 정제해 AI 정확도 차별화." },
        { lead: "실행 시너지:", text: "3대 역량이 결합된 지점에서 의사결정 속도 3배 향상 및 신규 B2B 서비스 확장." },
      ],
      source: "DX 전략팀 핵심역량 분석(2026.12)",
      note: "중앙 교집합이 전사 최우선 투자 영역(Core Strategic Sweet Spot)",
      pageNumber: "21",
    },
    data: {
      centerTitle: "초격차 DX 시너지",
      centerSubtitle: "AI-NATIVE MOAT",
      circles: [
        {
          id: "v1",
          title: "제조·영업 도메인 역량",
          subtitle: "20년 현장 노하우",
          bullets: ["설비 고장 패턴·공정 숙련 지식", "글로벌 고객사 B2B 제안·원가 역량"],
        },
        {
          id: "v2",
          title: "전사 SSOT 데이터 자산",
          subtitle: "실시간 정제 허브",
          bullets: ["ERP·MES·CRM 100% 표준 스키마 연동", "피드백 환류(Write-back) 복리 데이터"],
          focal: true,
        },
        {
          id: "v3",
          title: "생성형 AI · 에이전트",
          subtitle: "자율 실행·자동화",
          bullets: ["RAG 근거 기반 제안서·보고서 자동 생성", "Brand Lock · QA 게이트 무결성 보장"],
          focal: true,
        },
      ],
      outcomeBanner: "3대 역량 융합 목표: 의사결정 리드타임 -70% · 연간 순효익 +282억 원 실현",
    },
  },
};

export function createTemplateSlide(kind: DiagramKind, id?: string): SlideSpec {
  const fromBase = CONSULTING_KR_SAMPLE_DECK.slides.find((s) => s.kind === kind);
  const src =
    fromBase ??
    EXTRA_TEMPLATES[kind as keyof typeof EXTRA_TEMPLATES] ??
    CONSULTING_FRAME_TEMPLATES[kind as keyof typeof CONSULTING_FRAME_TEMPLATES] ??
    WAVE3_TEMPLATES[kind as keyof typeof WAVE3_TEMPLATES];
  const copy = JSON.parse(JSON.stringify(src)) as SlideSpec;
  if (id) copy.id = id;
  return copy;
}

export const EXTENDED_13_SAMPLE_DECK: DeckIR = {
  ...CONSULTING_KR_SAMPLE_DECK,
  title: "전사 데이터·AI 전환(DX) 마스터플랜 풀 덱 (13종 전 유형)",
  master: {
    companyName: "ACME KOREA DX",
    confidentiality: "대외비",
    pptxFontFace: "Malgun Gothic",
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

export const ENTERPRISE_17_SAMPLE_DECK: DeckIR = {
  ...EXTENDED_13_SAMPLE_DECK,
  title: "엔터프라이즈 DX 마스터플랜 통합 덱 (17종 전 유형 · Brand Lock)",
  brandLock: {
    enabled: false,
    orgName: "ACME KOREA DX",
    lockTheme: "consulting-kr",
  },
  slides: [
    ...EXTENDED_13_SAMPLE_DECK.slides,
    EXTRA_TEMPLATES.timeline,
    EXTRA_TEMPLATES.funnel,
    EXTRA_TEMPLATES.swimlane,
    EXTRA_TEMPLATES["kpi-dashboard"],
  ],
};

export const MASTER_21_SAMPLE_DECK: DeckIR = {
  ...ENTERPRISE_17_SAMPLE_DECK,
  title: "마스터 엔터프라이즈 전략 덱 (21종 전 유형 · AI Storyline · Native Chart)",
  slides: [
    ...ENTERPRISE_17_SAMPLE_DECK.slides,
    EXTRA_TEMPLATES["comparison-table"],
    EXTRA_TEMPLATES["risk-heatmap"],
    EXTRA_TEMPLATES["pyramid-hierarchy"],
    EXTRA_TEMPLATES["venn-synergy"],
  ],
};

export const CONSULTING_FRAMES_12_DECK: DeckIR = {
  ...ENTERPRISE_17_SAMPLE_DECK,
  title: "MBA · 글로벌 컨설팅 전략 프레임워크 12종 컬렉션 (SWOT · 9-Box · BCG · Porter · BMC)",
  slides: [
    CONSULTING_FRAME_TEMPLATES["swot-matrix"],
    CONSULTING_FRAME_TEMPLATES["ge-mckinsey-9box"],
    CONSULTING_FRAME_TEMPLATES["porter-five-forces"],
    CONSULTING_FRAME_TEMPLATES["ansoff-matrix"],
    CONSULTING_FRAME_TEMPLATES["bcg-growth-share"],
    CONSULTING_FRAME_TEMPLATES["mckinsey-7s"],
    CONSULTING_FRAME_TEMPLATES["pestel-analysis"],
    CONSULTING_FRAME_TEMPLATES["business-model-canvas"],
    CONSULTING_FRAME_TEMPLATES["balanced-scorecard"],
    CONSULTING_FRAME_TEMPLATES["errc-grid"],
    CONSULTING_FRAME_TEMPLATES["raci-matrix"],
    CONSULTING_FRAME_TEMPLATES["customer-journey"],
  ],
};

export const WAVE3_10_DECK: DeckIR = {
  ...ENTERPRISE_17_SAMPLE_DECK,
  title: "경영진 보고서 구조 4종 + Wave 3 전략 프레임 6종 컬렉션",
  slides: [
    WAVE3_TEMPLATES["cover-slide"],
    WAVE3_TEMPLATES["agenda-slide"],
    WAVE3_TEMPLATES["section-divider"],
    WAVE3_TEMPLATES["exec-summary"],
    WAVE3_TEMPLATES["kano-model"],
    WAVE3_TEMPLATES["kraljic-matrix"],
    WAVE3_TEMPLATES["lean-canvas"],
    WAVE3_TEMPLATES["three-horizons"],
    WAVE3_TEMPLATES["vrio-matrix"],
    WAVE3_TEMPLATES["fishbone-ishikawa"],
  ],
};

export const WAVE3_12_DECK: DeckIR = {
  ...ENTERPRISE_17_SAMPLE_DECK,
  title: "경영진 구조 4종 + 신규 전략·거버넌스 프레임 8종 컬렉션",
  slides: [
    ...WAVE3_10_DECK.slides,
    WAVE3_TEMPLATES["stakeholder-matrix"],
    WAVE3_TEMPLATES["okr-cascade"],
  ],
};

export const EXECUTIVE_BOARD_DECK: DeckIR = {
  ...ENTERPRISE_17_SAMPLE_DECK,
  title: "이사회 보고서 완결팩 (표지 · 목차 · 핵심요약 · 전략 · 재무 · 거버넌스)",
  slides: [
    WAVE3_TEMPLATES["cover-slide"],
    WAVE3_TEMPLATES["agenda-slide"],
    WAVE3_TEMPLATES["exec-summary"],
    CONSULTING_FRAME_TEMPLATES["swot-matrix"],
    CONSULTING_FRAME_TEMPLATES["ge-mckinsey-9box"],
    CONSULTING_KR_SAMPLE_DECK.slides[2],
    CONSULTING_FRAME_TEMPLATES["raci-matrix"],
    EXTRA_TEMPLATES["kpi-dashboard"],
  ],
};

export const MASTER_33_SAMPLE_DECK: DeckIR = {
  ...MASTER_21_SAMPLE_DECK,
  title: "마스터 엔터프라이즈 · 경영전략 프레임워크 33종 풀 덱",
  slides: [
    ...MASTER_21_SAMPLE_DECK.slides,
    ...CONSULTING_FRAMES_12_DECK.slides,
  ],
};

export const MASTER_43_SAMPLE_DECK: DeckIR = {
  ...MASTER_33_SAMPLE_DECK,
  title: "마스터 엔터프라이즈 · 경영전략 프레임워크 43종 풀 덱",
  slides: [
    ...WAVE3_10_DECK.slides.slice(0, 4),
    ...MASTER_33_SAMPLE_DECK.slides,
    ...WAVE3_10_DECK.slides.slice(4),
  ],
};

export const MASTER_45_SAMPLE_DECK: DeckIR = {
  ...MASTER_33_SAMPLE_DECK,
  title: "마스터 엔터프라이즈 · 경영전략 프레임워크 45종 풀 덱",
  slides: [
    ...WAVE3_12_DECK.slides.slice(0, 4),
    ...MASTER_33_SAMPLE_DECK.slides,
    ...WAVE3_12_DECK.slides.slice(4),
  ],
};

export interface ConsultingPackPreset {
  id: string;
  label: string;
  tag: string;
  summary: string;
  scqa: { s: string; c: string; q: string; a: string };
  brief: string;
  kinds: DiagramKind[];
}

export const CONSULTING_PACK_PRESETS: ConsultingPackPreset[] = [
  {
    id: "strategy-diagnosis",
    label: "전사 전략 진단 팩",
    tag: "5장 · SCQA",
    summary: "외부환경(PESTEL) → 산업구조(5 Forces) → 내부역량(SWOT/VRIO) → 실행요약",
    scqa: {
      s: "기존 주력 사업의 시장 성숙과 글로벌 AI 경쟁 심화",
      c: "원가 압박과 신규 고객 이탈로 영업이익률 2년 연속 하락",
      q: "어디서 차별화 우위를 확보하고 자원을 재배분할 것인가?",
      a: "고부가 AI·구독 영역 집중 투자 및 저수익 사업 단계적 효율화",
    },
    brief: "전사 중장기 전략 진단 및 성장 포트폴리오 재편\n- 영업이익 1,200억 -> 1,680억 성장\n- 외부 거시환경·산업경쟁력·핵심역량(VRIO) 진단\n- 전략 옵션 우선순위 및 24개월 실행 로드맵",
    kinds: ["exec-summary", "pestel-analysis", "porter-five-forces", "swot-matrix", "vrio-matrix"],
  },
  {
    id: "new-venture-bmc",
    label: "신사업 기획 · BMC 팩",
    tag: "5장 · 신사업",
    summary: "린 캔버스 → 고객 니즈(Kano) → 비즈니스 모델(BMC) → 가치혁신(ERRC) → 3 Horizons",
    scqa: {
      s: "B2B 엔터프라이즈 AI 자동화 시장 연평균 34% 고성장",
      c: "초기 PMF 검증 전 과도한 개발비 투입 리스크 존재",
      q: "최소 리스크로 초기 유료 고객을 확보하고 확장할 모델은?",
      a: "Kano 매력속성 중심 MVP 출시 및 SaaS 구독형 BMC 단계적 확산",
    },
    brief: "AI B2B 신사업 사업화 및 수익모델 설계\n- 초기 ARR 40억 -> 3년차 240억 달성\n- 고객 문제·린 캔버스·Kano 차별 기능 정의\n- ERRC 가치곡선 및 3 Horizons 성장 경로",
    kinds: ["lean-canvas", "kano-model", "business-model-canvas", "errc-grid", "three-horizons"],
  },
  {
    id: "portfolio-restructure",
    label: "포트폴리오 구조조정 팩",
    tag: "5장 · M&A/투자",
    summary: "핵심요약 → GE 9-Box → BCG 매트릭스 → 재무 워터폴 → RACI 거버넌스",
    scqa: {
      s: "8개 사업부 전반에 자본·인력이 분산되어 투자 효율 저하",
      c: "저성장·저수익 사업부가 전사 현금흐름의 35%를 잠식",
      q: "어떤 사업에 집중 투자하고 어떤 사업을 매각·철수할 것인가?",
      a: "상위 2개 핵심 성장축에 CAPEX 75% 집중, 하위 사업 구조조정 단행",
    },
    brief: "그룹 사업 포트폴리오 리밸런싱 및 자본 배분 전략\n- 전사 EBITDA 800억 -> 1,240억 개선\n- GE 9-Box · BCG 매트릭스 기반 투자/수확 의사결정\n- 구조조정 실행 RACI 및 분기별 KPI 추적",
    kinds: ["exec-summary", "ge-mckinsey-9box", "bcg-growth-share", "roadmap-waterfall", "raci-matrix"],
  },
  {
    id: "dx-isp-masterplan",
    label: "DX · ISP 마스터플랜 팩",
    tag: "6장 · IT/DX",
    summary: "표지 → As-Is/To-Be → 목표 아키텍처 → 근본원인(Fishbone) → 간트 로드맵 → KPI",
    scqa: {
      s: "사일로화된 레거시 ERP/MES로 실시간 의사결정 불가",
      c: "수작업 리포팅과 데이터 불일치로 연간 140억 원 기회손실 발생",
      q: "최소 업무 중단으로 전사 AI-Native 데이터 플랫폼으로 전환하려면?",
      a: "클라우드 Lakehouse 구축 및 3단계 마일스톤 기반 점진적 전환",
    },
    brief: "전사 데이터·AI 전환(DX) ISP 마스터플랜\n- 운영 효율화 연간 100억 -> 380억 순효익\n- 레거시 병목 진단(Fishbone) 및 목표 클라우드 아키텍처\n- 18개월 단계별 구축 로드맵 및 KPI 컨트롤타워",
    kinds: ["cover-slide", "as-is-to-be", "architecture", "fishbone-ishikawa", "gantt", "kpi-dashboard"],
  },
  {
    id: "board-brief",
    label: "이사회 핵심 요약 팩",
    tag: "5장 · 이사회",
    summary: "표지 → 목차 → Executive Summary → 재무 임팩트 → KPI 대시보드",
    scqa: {
      s: "FY27 연간 경영계획 및 핵심 투자 안건 이사회 승인 필요",
      c: "매크로 변동성 대비 투자 회수(ROI)와 리스크 통제 근거 요구",
      q: "이사회가 즉시 승인할 수 있는 핵심 성과와 리스크 가드레일은?",
      a: "투자 대비 순현재가치(NPV) +282억 확보 및 Stage-Gate 집행 통제",
    },
    brief: "FY27 이사회 정기 보고 — 핵심 전략 및 투자 승인 안건\n- 영업이익 1,400억 -> 1,820억 목표\n- 핵심 의사결정 안건·재무 브리지·전사 KPI 요약",
    kinds: ["cover-slide", "agenda-slide", "exec-summary", "roadmap-waterfall", "kpi-dashboard"],
  },
];

export function buildConsultingPackDeck(
  presetId: string,
  opts?: { theme?: DeckIR["theme"]; companyName?: string; maxSlides?: number },
): DeckIR {
  const preset = CONSULTING_PACK_PRESETS.find((p) => p.id === presetId) ?? CONSULTING_PACK_PRESETS[0];
  const limit = opts?.maxSlides ? Math.max(3, Math.min(8, opts.maxSlides)) : preset.kinds.length;
  const kinds = preset.kinds.slice(0, limit);
  const slides = kinds.map((k, idx) => {
    const s = createTemplateSlide(k, `pack-${preset.id}-${String(idx + 1).padStart(2, "0")}-${k}`);
    if (s.chrome) {
      s.chrome.pageNumber = String(idx + 1).padStart(2, "0");
    }
    return s;
  });
  return {
    version: "1.0",
    title: `${preset.label} — ${preset.summary.slice(0, 36)}`,
    theme: opts?.theme ?? "consulting-kr",
    master: {
      companyName: opts?.companyName ?? "ENTERPRISE STRATEGY",
      confidentiality: "대외비",
      pptxFontFace: "Malgun Gothic",
      footerRightPrefix: "EXECUTIVE DECK",
    },
    slides,
  };
}

