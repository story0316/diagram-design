import type { DeckIR } from "../schema.js";

export const CONSULTING_KR_SAMPLE_DECK: DeckIR = {
  version: "1.0",
  title: "전사 데이터·AI 전환(DX) 마스터플랜 임원 보고서",
  theme: "consulting-kr",
  slides: [
    {
      id: "slide-01-as-is-to-be",
      format: "slide-16x9",
      kind: "as-is-to-be",
      chrome: {
        kicker: "01 · DX 추진 전략 | 현황 진단 및 목표 아키텍처",
        badge: "AS-IS vs TO-BE",
        actionTitle:
          "부서별 사일로와 수작업 파일 연동을 통합 데이터·AI 플랫폼으로 전환하여, 경영보고 리드타임을 5일에서 4시간으로 단축",
        highlightPhrase: "경영보고 리드타임을 5일에서 4시간으로 단축",
        takeaways: [
          {
            lead: "수작업 병목 제거:",
            text: "엑셀 취합·이메일 전달을 CDC/API 자동 수집으로 전환해 월 420시간의 단순 공수 해소.",
          },
          {
            lead: "단일 기준(SSOT) 확립:",
            text: "부서별 상이하던 원가·재고 지표를 시맨틱 레이어로 통합해 경영회의 의사결정 속도 제고.",
          },
          {
            lead: "보안 내재화 AI 기반:",
            text: "RBAC·PII 마스킹을 플랫폼 레벨에 일괄 적용해 임직원 대상 생성형 AI 안전 확산 기반 확보.",
          },
        ],
        source: "전사 IT 현황 실사(2026.11), DX 추진단 ISP 분석",
        note: "국내 본사 및 3개 주력 사업장 월마감 프로세스 기준",
        pageNumber: "01",
      },
      data: {
        leftTitle: "AS-IS · 현행 분절형 수작업 구조",
        leftBadge: "LEGACY",
        rightTitle: "TO-BE · 전사 통합 데이터·AI 플랫폼",
        rightBadge: "TARGET 2027",
        leftSources: [
          { name: "ERP · 재무", sub: "SAP · 일 배치" },
          { name: "MES · 생산", sub: "공장별 로컬 DB" },
          { name: "CRM · 영업", sub: "개별 SaaS · CSV" },
        ],
        leftPainPoint: {
          tag: "PAIN POINT",
          title: "담당자별 엑셀 수작업 취합 · 공유폴더 관리",
          sub: "버전 관리 불가 · 기준정보(코드) 불일치로 재작업 빈발",
        },
        leftProcess: {
          title: "부서별 개별 집계표 및 수기 PPT 작성",
          sub: "경영회의 전 수치 대사(Reconciliation)에 평균 2.5일 소요",
        },
        leftImpact: "현행 성과 한계: 월마감 경영보고 D+5 지연 · AI 활용 불가",
        centerDrivers: [
          {
            num: "01 · 수집 자동화",
            title: "CDC · API 표준 연동",
            sub: "수작업 공수 월 420시간 절감",
            tone: "accent",
          },
          {
            num: "02 · 단일 진실 (SSOT)",
            title: "표준 마스터 · 품질 검증",
            sub: "부서 간 지표 정합성 99.8%",
            tone: "accent",
          },
          {
            num: "03 · 의사결정 가속",
            title: "실시간 BI + AI 코파일럿",
            sub: "D+5 → 4시간 (-90%)",
            tone: "positive",
          },
        ],
        rightTop: {
          title: "표준 데이터 수집 허브 (ERP · MES · CRM 자동 연계)",
          sub: "Kafka CDC · REST API · 표준 마스터 코드(MDM) 자동 매핑",
        },
        rightCore: {
          tag: "CORE PLATFORM",
          title: "전사 통합 레이크하우스 & 시맨틱 레이어 (SSOT)",
          sub: "Bronze→Silver→Gold 자동 품질 검증 · 벡터 DB 통합 색인",
        },
        rightApps: [
          {
            title: "실시간 경영 BI 대시보드",
            sub: "일별 손익·수율 자동 갱신",
            tone: "navy",
          },
          {
            title: "생성형 AI 경영 코파일럿",
            sub: "자연어 질의 · 이상징후 요약",
            tone: "positive",
          },
        ],
        rightGovernance:
          "통합 보안 · 거버넌스: 역할 기반 접근통제(RBAC) · PII 마스킹 · 감사로그",
        arrowLabels: {
          left: "엑셀·이메일 수작업",
          right: "CDC / REALTIME",
        },
      },
    },
    {
      id: "slide-02-quadrant",
      format: "slide-16x9",
      kind: "quadrant",
      chrome: {
        kicker: "02 · AI 전환 포트폴리오 | 전사 과제 우선순위 평가",
        badge: "2×2 PORTFOLIO MATRIX",
        actionTitle:
          "전사 11개 생성형 AI 후보 과제 중 ‘고임팩트·단기 실행’ 4대 핵심 과제에 1차년도 투자 예산의 65%를 집중 배분",
        highlightPhrase: "1차년도 투자 예산의 65%를 집중 배분",
        takeaways: [
          {
            lead: "선택과 집중 원칙:",
            text: "백화점식 파일럿을 지양하고 데이터 준비도가 검증된 Q1 4개 과제에 핵심 인력·예산 65% 집중.",
          },
          {
            lead: "선행 데이터 정비 병행:",
            text: "Q2(R&D·SCM)는 1차년도에 데이터 표준화만 선행 착수하여 2차년도 스케일업 리스크 최소화.",
          },
          {
            lead: "거버넌스 이원화:",
            text: "Q1·Q2는 전사 AI CoE가 직접 주도하고, Q3는 보안 승인 SaaS를 통해 현업 부서 자율 확산.",
          },
        ],
        source: "전사 사업부별 AI 과제 수요조사(2026.12), 재무기획팀 ROI 산출",
        note: "재무효과는 정상화 시점(2028년) 연간 기준",
        pageNumber: "02",
      },
      data: {
        xAxis: { left: "실행 난이도 높음", right: "실행 용이 (단기)" },
        yAxis: { top: "재무 · 전략 임팩트 높음", bottom: "재무 · 전략 임팩트 낮음" },
        quadrants: [
          {
            id: "q2",
            tag: "Q2 · STRATEGIC BET",
            title: "전략적 중장기 육성",
            subtitle: "선행 데이터 정비 후 2차년도 본사업 추진",
            items: ["⑤ 신소재·R&D 탐색 AI", "⑥ 글로벌 SCM 수요예측"],
          },
          {
            id: "q1",
            tag: "Q1 · PRIORITY FOCUS",
            title: "즉시 집중 투자 (6개월 내 가시 성과)",
            focal: true,
            items: [
              "① 고객센터 AI 어시스턴트",
              "② RFP·보고서 자동화",
              "③ 핵심 설비 예지보전",
              "④ 재무 결산 이상탐지",
            ],
            footerNote: "1차년도 예산 65% 배정 · 연간 기대효과 ₩98억",
          },
          {
            id: "q4",
            tag: "Q4 · DEPRIORITIZE",
            title: "보류 · 재검토",
            subtitle: "투자 대비 효익 낮음 — 현행 시스템 유지",
            items: ["⑩ 레거시 포털 UI 개편", "⑪ 단순 정형 RPA 대체"],
          },
          {
            id: "q3",
            tag: "Q3 · SELF-SERVICE",
            title: "현업 자율 확산 (표준 SaaS 활용)",
            subtitle: "별도 개발 최소화 · 전사 라이선스 기반 빠르게 보급",
            items: ["⑦ 사내 규정·HR 챗봇", "⑧ 회의록 자동 요약", "⑨ 다국어 기술문서 번역"],
          },
        ],
        sidebar: {
          title: "1차년도 투자 배분 및 기대 ROI",
          bars: [
            { label: "Q1 · 즉시 집중 투자 (4개)", shareText: "65% (₩32.5억)", percent: 65, tone: "accent" },
            { label: "Q2 · 전략적 중장기 (2개)", shareText: "25% (₩12.5억)", percent: 25, tone: "navy" },
            { label: "Q3 · 현업 자율 확산 (3개)", shareText: "10% (₩5.0억)", percent: 10, tone: "muted" },
          ],
          metrics: [
            { label: "총 1차 투자 규모", value: "₩50억", tone: "navy" },
            { label: "연간 기대 재무효과", value: "₩148억", tone: "positive" },
          ],
          payback: { label: "목표 회수 기간 (Payback)", value: "11개월 · ROI 2.9x" },
        },
      },
    },
    {
      id: "slide-03-roadmap-waterfall",
      format: "slide-16x9",
      kind: "roadmap-waterfall",
      chrome: {
        kicker: "03 · 실행 마스터플랜 및 재무 효과 | 단계별 로드맵 · 손익 브리지",
        badge: "ROADMAP & WATERFALL",
        actionTitle:
          "3단계 점진적 확산을 통해 2028년 영업이익 +240억 원(+1.8%p) 개선 달성, 1차년도 Quick-Win으로 초기 투자비 자체 회수",
        highlightPhrase: "+240억 원(+1.8%p) 개선 달성",
        takeaways: [
          {
            lead: "자기조달형 투자 구조:",
            text: "1차년도 Quick-Win 절감액(+52억)으로 초기 구축비 부담을 상쇄하며 2차년도 확산 재원 확보.",
          },
          {
            lead: "매출·원가 양축 개선:",
            text: "단순 비용 절감(+95억)을 넘어 AI 영업·설비 최적화(+187억)로 수익 구조 자체를 고도화.",
          },
          {
            lead: "Stage-Gate 리스크 통제:",
            text: "분기별 KPI 심의 체계를 통해 현업 활용률이 저조한 과제는 즉시 범위를 조정.",
          },
        ],
        source: "경영기획실 중기 재무계획(2026~2028), 컨설팅 팀 시뮬레이션",
        note: "보수적 시나리오 기준(달성률 80% 가정)",
        pageNumber: "03",
      },
      data: {
        roadmapTitle: "3개년 단계별 추진 마스터플랜 (2026~2028)",
        phases: [
          {
            tag: "PHASE 1 · 2026 H2",
            title: "기반 구축 & Quick-Win",
            focal: true,
            items: [
              "통합 레이크하우스 착수",
              "Q1 4대 AI 파일럿 오픈",
              "전사 AI CoE 조직 신설",
              "RBAC·보안 가이드 제정",
            ],
            gateLabel: "GATE KPI",
            gateMetric: "리드타임 5일→1일",
            gateValue: "초기 절감 +₩52억",
            tone: "accent",
          },
          {
            tag: "PHASE 2 · 2027",
            title: "핵심 사업부 확산",
            items: [
              "국내 3개 공장 설비 AI 확산",
              "SCM 수요예측 모델 가동",
              "실시간 경영 BI 전사 적용",
              "현업 AI 시민개발자 육성",
            ],
            gateLabel: "GATE KPI",
            gateMetric: "설비 비가동률 -25%",
            gateValue: "누적 효과 +₩148억",
            tone: "muted",
          },
          {
            tag: "PHASE 3 · 2028",
            title: "전사 내재화 · 고도화",
            items: [
              "해외 법인 통합 플랫폼 확장",
              "자율형 AI 에이전트 적용",
              "R&D 신소재 탐색 고도화",
              "성과 연동형 MLOps 자동화",
            ],
            gateLabel: "TARGET KPI",
            gateMetric: "전사 AI 활용률 75%",
            gateValue: "연간 순효과 +₩240억",
            tone: "positive",
          },
        ],
        governanceText:
          "분기별 CEO 주재 DX 위원회 Stage-Gate 심의 → KPI 미달 과제 즉시 조정·재배치",
        waterfallTitle: "영업이익 개선 브리지 (2026 기준 → 2028 목표)",
        unit: "단위: 억 원",
        summaryPill: "순 영업이익 개선: +240억 원 (OPM +1.8%p)",
        axisFloor: 900,
        axisNote: "* 세로축 900억 원 기준선 (1,200 + 95 + 115 + 72 - 42 = 1,440억 원)",
        bars: [
          { label: "2026 기준", sublabel: "(OPM 8.4%)", value: 1200, kind: "base" },
          { label: "업무 자동화", sublabel: "운영비 절감", value: 95, kind: "positive" },
          { label: "영업·CS AI", sublabel: "전환율 상승", value: 115, kind: "positive" },
          { label: "예지보전·SCM", sublabel: "수율·재고", value: 72, kind: "positive" },
          { label: "플랫폼 비용", sublabel: "상각·운영비", value: -42, kind: "negative" },
          { label: "2028 목표", sublabel: "(OPM 10.2%)", value: 1440, kind: "total" },
        ],
      },
    },
    {
      id: "slide-04-value-chain",
      format: "slide-16x9",
      kind: "value-chain",
      chrome: {
        kicker: "04 · 가치사슬(Value Chain) 진단 | AI/DX 혁신 포인트 매핑",
        badge: "VALUE CHAIN",
        actionTitle:
          "전사 가치사슬 9개 영역 중 ‘생산·운영’과 ‘마케팅·영업’에 AI 역량을 집중 투입하여, 목표 영업이익 개선의 78%를 창출",
        highlightPhrase: "목표 영업이익 개선의 78%를 창출",
        takeaways: [
          {
            lead: "본원적 활동 집중:",
            text: "전사 9개 기능에 균등 배분하지 않고, 정량 파급력이 큰 생산·운영(41%)과 마케팅·영업(37%)에 우선 집중.",
          },
          {
            lead: "지원 활동의 선행 역할:",
            text: "재무·인프라(통합 데이터)와 HR(AI CoE)이 본원적 활동의 AI 확산을 뒷받침하는 기반 역할 수행.",
          },
          {
            lead: "CS 단기 가시성과 연계:",
            text: "고객서비스 AI 어시스턴트(+32억)는 6개월 내 즉각적 체감 성과를 창출해 전사 변화관리 모멘텀 확보.",
          },
        ],
        source: "사업부별 원가·손익 구조 분석(2026.12), Porter Value Chain 기반 DX 진단",
        note: "기여도는 총 효익(+282억) 대비 비중 기준",
        pageNumber: "04",
      },
      data: {
        supportActivities: [
          { name: "기업 인프라 · 재무", desc: "통합 레이크하우스 기반 실시간 손익 BI · 재무 결산 이상탐지 자동화", status: "기반 구축" },
          { name: "인적자원관리 (HR)", desc: "전사 AI CoE 신설 · 현업 시민개발자 육성 · 사내 규정·HR 챗봇 보급", status: "자율 확산" },
          { name: "기술개발 (R&D)", desc: "신소재 탐색 AI 시뮬레이션 · 특허/기술문서 지식그래프 검색 고도화", status: "중장기 육성" },
          { name: "구매 · 조달", desc: "글로벌 원자재 시황 예측 · 협력사 납기 리스크 조기경보 알림", status: "2차년도 적용" },
        ],
        primaryActivities: [
          {
            num: "1.",
            name: "입고 · 물류",
            headline: "SCM 수요예측 연계",
            bullets: ["안전재고 동적 산정", "입고 검수 자동화"],
            metric: "재고 회전율 +12%",
            metricTone: "muted",
          },
          {
            num: "2.",
            name: "생산 · 운영 ★",
            focal: true,
            focusTag: "FOCUS · 41%",
            headline: "설비 예지보전 AI",
            bullets: ["비가동률 -25% 절감", "비전 품질 불량 탐지"],
            metric: "기대효과 +₩98억",
            metricTone: "accent",
          },
          {
            num: "3.",
            name: "출고 · 배송",
            headline: "물류 배차 최적화",
            bullets: ["AI 경로·적재 최적화", "납기 지연 사전 안내"],
            metric: "물류비 -8% 절감",
            metricTone: "muted",
          },
          {
            num: "4.",
            name: "마케팅 · 영업 ★",
            focal: true,
            focusTag: "FOCUS · 37%",
            headline: "RFP · 제안서 AI",
            bullets: ["B2B 수주 전환율 +18%", "고객 이탈 조기 경보"],
            metric: "기대효과 +₩89억",
            metricTone: "accent",
          },
          {
            num: "5.",
            name: "고객서비스 (CS)",
            headline: "AI 상담 어시스턴트",
            bullets: ["응대 시간 -45% 단축", "VOC 자동 분류·요약"],
            metric: "기대효과 +₩32억",
            metricTone: "positive",
          },
        ],
        margin: {
          title: "이익 마진",
          value: "+₩240억",
          subvalue: "OPM +1.8%p",
          focusNote: "집중 영역 2곳 · 78% 기여",
        },
      },
    },
    {
      id: "slide-05-issue-tree",
      format: "slide-16x9",
      kind: "issue-tree",
      chrome: {
        kicker: "05 · 수익성 개선 과제 분해 | MECE Issue & Value Driver Tree",
        badge: "MECE LOGIC TREE",
        actionTitle:
          "2028년 영업이익 +240억 원 목표를 ‘매출 성장(48%) · 원가/운영 효율(52%)’로 MECE 분해하여, 4대 가치동인 및 책임 조직별 실행 과제로 직결",
        highlightPhrase: "4대 가치동인 및 책임 조직별 실행 과제로 직결",
        takeaways: [
          {
            lead: "중복·누락 없는 목표 분해:",
            text: "전사 목표(+240억)를 4개 상호배타적 가치동인으로 분해하고 조직별 책임 KPI를 1:1 매핑.",
          },
          {
            lead: "매출·비용 균형 포트폴리오:",
            text: "매출 성장(48%)과 원가 절감(52%)의 균형 구성으로 경기 변동에 따른 하방 리스크 완충.",
          },
          {
            lead: "2026 H2 조기 성과 창출:",
            text: "상단 2개 Top-line 과제(영업·CS)를 선행 착수하여 1차년도 내 현업 체감 성과 및 ROI 조기 입증.",
          },
        ],
        source: "경영기획실 · 각 사업부 KPI 워크숍 합의안(2026.12)",
        note: "과제 간 중복 효과 제거(Net Basis) 기준",
        pageNumber: "05",
      },
      data: {
        root: {
          tag: "2028 TARGET",
          title: "영업이익 순개선",
          value: "+₩240억 (100%)",
          numericValue: 240,
        },
        axes: [
          {
            tag: "AXIS A · TOP-LINE (48%)",
            title: "AI 기반 매출 성장",
            value: "+₩115억 원",
            numericValue: 115,
            focal: true,
            drivers: [
              {
                title: "① B2B 수주 전환율 제고",
                desc: "제안 응답 속도·품질 동시 개선",
                value: "+₩65억",
                numericValue: 65,
                actionTitle: "RFP 분석 · 제안서 자동 생성 AI 도입",
                actionDesc: "수주 전환율 +18% · 제안 작성 리드타임 -60% 단축",
                ownerSchedule: "영업본부 · 2026 H2",
              },
              {
                title: "② 고객 이탈 방지 · 업셀",
                desc: "CS 응답 품질 및 재계약률 제고",
                value: "+₩50억",
                numericValue: 50,
                actionTitle: "고객센터 AI 어시스턴트 & 이탈 예측 모델",
                actionDesc: "상담 처리시간 -45% · VIP 고객 해지율 -2.1%p 개선",
                ownerSchedule: "CS혁신팀 · 2026 H2",
              },
            ],
          },
          {
            tag: "AXIS B · BOTTOM-LINE (52%)",
            title: "원가 · 운영 효율화",
            value: "+₩125억 (순효익)",
            numericValue: 125,
            drivers: [
              {
                title: "③ 제조 수율 · 재고 최적화",
                desc: "돌발 정지 축소 · 안전재고 감축",
                value: "+₩72억",
                numericValue: 72,
                actionTitle: "핵심 설비 예지보전 · 글로벌 SCM 수요예측",
                actionDesc: "국내 3개 공장 비가동률 -25% · 안전재고 12% 절감",
                ownerSchedule: "생산/SCM · 2027",
              },
              {
                title: "④ 간접비·업무 자동화 (순)",
                desc: "자동화 +95억 - 플랫폼비 42억",
                value: "+₩53억",
                numericValue: 53,
                actionTitle: "전사 레이크하우스 · 재무 결산/보고 자동화",
                actionDesc: "수작업 월 420시간 해소 · 보고 리드타임 D+5 → 4시간",
                ownerSchedule: "DX추진단 · 2026~27",
              },
            ],
          },
        ],
        verificationNote:
          "MECE 검증: 매출 성장(+115억) + 원가/운영 순효율(+125억 = 설비·재고 +72억 + 업무자동화 +95억 - 플랫폼비 42억) = 순 영업이익 개선 +240억 원",
      },
    },
    {
      id: "slide-06-harvey-matrix",
      format: "slide-16x9",
      kind: "harvey-matrix",
      chrome: {
        kicker: "06 · 아키텍처 대안 비교 | 가중 평가 매트릭스 (Harvey Ball)",
        badge: "OPTION EVALUATION",
        actionTitle:
          "보안·TCO·구축속도 6대 기준을 종합 평가한 결과, ‘하이브리드 레이크하우스(B안)’가 최적 대안(4.5/5.0)으로 도출",
        highlightPhrase: "‘하이브리드 레이크하우스(B안)’가 최적 대안(4.5/5.0)으로 도출",
        takeaways: [
          {
            lead: "보안과 속도의 균형:",
            text: "B안(4.5점)은 민감 원천 데이터를 사내에 통제하면서도 6개월 내 AI 파일럿 가동이 가능한 유일한 대안.",
          },
          {
            lead: "초기 CapEx 43% 절감:",
            text: "A안(₩88억) 대비 B안(₩50억)은 GPU 인프라 과잉 투자를 방지하고 사용량 기반 탄력 확장 가능.",
          },
          {
            lead: "실용적 혼합 적용:",
            text: "범용 생산성 영역(회의록·번역 등 Q3 과제)은 C안(SaaS)을 제한 병용해 중복 개발 비용 최소화.",
          },
        ],
        source: "IT아키텍처위원회 벤더 RFI 비교(2026.12), 보안팀·재무기획팀 합동 평가",
        note: "가중평균(5점 만점) 기준",
        pageNumber: "06",
      },
      data: {
        options: [
          { name: "A안 · 전면 자체 구축", sub: "ON-PREMISE ONLY", summaryNote: "비용·일정 부담 과다" },
          { name: "B안 · 하이브리드", sub: "HYBRID LAKEHOUSE", recommended: true, summaryNote: "최종 권고안 (Optimal)" },
          { name: "C안 · 전면 SaaS", sub: "PUBLIC SAAS ONLY", summaryNote: "보안·MES 연동 제약" },
        ],
        criteria: [
          {
            name: "1. 데이터 보안 · 규제 준수",
            weight: 25,
            scores: [
              { level: 100, text: "사내 망 분리" },
              { level: 100, text: "핵심 DB 사내" },
              { level: 50, text: "외부 반출 우려" },
            ],
            rationale: "민감 원천을 사내 유지하면서 AI만 프라이빗 클라우드 연동",
          },
          {
            name: "2. 3년 총소유비용 (TCO)",
            weight: 20,
            scores: [
              { level: 25, text: "₩88억 (고비용)" },
              { level: 75, text: "₩50억 (적정)" },
              { level: 100, text: "₩38억 (최저)" },
            ],
            rationale: "A안은 GPU CapEx 과다; B안은 탄력 과금으로 43% 절감",
          },
          {
            name: "3. 구축 속도 · 조기 성과",
            weight: 20,
            scores: [
              { level: 25, text: "14~18개월" },
              { level: 75, text: "6개월 파일럿" },
              { level: 100, text: "3개월 즉시" },
            ],
            rationale: "매니지드 레이크하우스 활용으로 2026 H2 Quick-Win 가능",
          },
          {
            name: "4. ERP·MES 연동 유연성",
            weight: 15,
            scores: [
              { level: 100, text: "완전 커스텀" },
              { level: 100, text: "표준 CDC·API" },
              { level: 50, text: "커넥터 제약" },
            ],
            rationale: "C안은 공장별 자체 MES·커스텀 SAP 실시간 연동에 한계",
          },
          {
            name: "5. 운영·인력 확보 용이성",
            weight: 10,
            scores: [
              { level: 25, text: "전문인력 15명+" },
              { level: 75, text: "CoE 6명 운영" },
              { level: 100, text: "최소 2~3명" },
            ],
            rationale: "A안은 인프라·MLOps 전문인력 채용 리스크 과다",
          },
          {
            name: "6. 해외 법인 확장성",
            weight: 10,
            scores: [
              { level: 50, text: "거점별 증설" },
              { level: 100, text: "멀티리전 표준" },
              { level: 75, text: "리전별 제약" },
            ],
            rationale: "2028년 해외 법인 확산 시 GDPR 데이터 주권 대응 최적",
          },
        ],
        recommendationBanner: {
          title: "최종 권고: B안 채택 + Q3 업무만 C안 병행",
          desc: "핵심 데이터는 B안 구축, 일반 사무(번역·요약)는 SaaS 병용",
        },
      },
    },
    {
      id: "slide-07-architecture",
      format: "slide-16x9",
      kind: "architecture",
      chrome: {
        kicker: "07 · 목표 기술 아키텍처 | 하이브리드 레이크하우스 상세 토폴로지",
        badge: "SYSTEM ARCHITECTURE",
        actionTitle:
          "원천 시스템과 소비 채널을 표준 CDC·API로 결합하고, 중앙 시맨틱 레이어와 보안 게이트웨이를 통해 전사 단일 데이터 체계를 구현",
        highlightPhrase: "중앙 시맨틱 레이어와 보안 게이트웨이",
        takeaways: [
          {
            lead: "결합도 최소화:",
            text: "원천(ERP/MES)과 소비 앱(BI/AI) 사이에 수집 허브와 레이크하우스를 배치해 시스템 변경 영향 차단.",
          },
          {
            lead: "직교 라우팅 · 레이아웃 고정:",
            text: "노드를 Studio에서 이동하면 layoutOverrides에 기록되어 AI 재수정 시에도 사용자 배치가 보존됨.",
          },
          {
            lead: "엔터프라이즈 보안 내장:",
            text: "모든 AI 질의가 보안 게이트웨이를 통과하며 PII 마스킹 및 감사 로그가 자동 기록됨.",
          },
        ],
        source: "클라우드 아키텍처 설계안 v1.0(2026.12)",
        note: "Studio에서 노드를 클릭·이동해 실시간 커넥터 재라우팅을 확인할 수 있습니다",
        pageNumber: "07",
      },
      data: {
        zones: [
          { id: "zone-core", label: "DATA PLATFORM CORE", colStart: 1, colEnd: 2, rowStart: 0, rowEnd: 1 },
          { id: "zone-consume", label: "AI & BI APPS", colStart: 3, colEnd: 3, rowStart: 0, rowEnd: 1 },
        ],
        nodes: [
          { id: "erp", name: "ERP · SAP", sublabel: "on-prem:rfc", tag: "SRC", kind: "input", col: 0, row: 0 },
          { id: "mes", name: "MES · 공장DB", sublabel: "oracle:1521", tag: "SRC", kind: "input", col: 0, row: 1 },
          { id: "cdc", name: "CDC 수집 허브", sublabel: "kafka:9092", tag: "INGEST", kind: "backend", col: 1, row: 0 },
          { id: "lakehouse", name: "통합 레이크하우스", sublabel: "iceberg · ssot", tag: "CORE", kind: "focal", col: 2, row: 0 },
          { id: "vector", name: "벡터 DB · 색인", sublabel: "rag:embeddings", tag: "STORE", kind: "store", col: 2, row: 1 },
          { id: "bi", name: "경영 BI 대시보드", sublabel: "realtime:sql", tag: "APP", kind: "backend", col: 3, row: 0 },
          { id: "copilot", name: "AI 경영 코파일럿", sublabel: "llm:gateway", tag: "AI", kind: "focal", col: 3, row: 1 },
        ],
        edges: [
          { from: "erp", to: "cdc", label: "CDC", style: "link" },
          { from: "mes", to: "cdc", label: "JDBC", style: "link" },
          { from: "cdc", to: "lakehouse", label: "STREAM", style: "accent" },
          { from: "lakehouse", to: "vector", label: "INDEX", style: "default" },
          { from: "lakehouse", to: "bi", label: "SQL", style: "accent" },
          { from: "vector", to: "copilot", label: "RAG", style: "link", dashed: true },
        ],
      },
    },
  ],
};
