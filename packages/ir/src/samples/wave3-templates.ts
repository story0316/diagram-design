import type { SlideSpec } from "../schema.js";

export type Wave3Kind =
  | "cover-slide"
  | "agenda-slide"
  | "section-divider"
  | "exec-summary"
  | "kano-model"
  | "kraljic-matrix"
  | "lean-canvas"
  | "three-horizons"
  | "vrio-matrix"
  | "fishbone-ishikawa"
  | "stakeholder-matrix"
  | "okr-cascade";

export const WAVE3_TEMPLATES: Record<Wave3Kind, SlideSpec> = {
  "cover-slide": {
    id: "slide-34-cover",
    kind: "cover-slide",
    format: "slide-16x9",
    chrome: {
      kicker: "BOARD STRATEGY REPORT · 2026–2028",
      actionTitle: "차세대 AI·데이터 전환(DX) 중장기 마스터플랜",
      highlightPhrase: "AI·데이터 전환(DX)",
      badge: "COVER",
      pageNumber: "00",
      speakerNotes: "이사회 오프닝: 본 보고서는 향후 3개년 전사 DX 투자 방향과 기대 재무 성과를 요약합니다.",
    },
    data: {
      eyebrow: "EXECUTIVE MASTERPLAN · CONFIDENTIAL",
      mainTitle: "전사 AI·데이터 플랫폼 전환 및\n신성장 포트폴리오 전략",
      subtitle: "2026~2028 중장기 경영혁신 및 실행 로드맵",
      presenter: "ACME KOREA DX 전략기획실 · DX 추진단",
      date: "2027. 01 · 이사회 보고용",
      highlights: ["영업이익 +240억 개선", "반복매출(ARR) 25% 전환", "12개월 내 투자 회수"],
    },
  },

  "agenda-slide": {
    id: "slide-35-agenda",
    kind: "agenda-slide",
    format: "slide-16x9",
    chrome: {
      kicker: "AGENDA | 보고서 전체 구성",
      actionTitle: "현황 진단에서 포트폴리오 재편, 3개년 실행·거버넌스까지 4개 장으로 보고",
      highlightPhrase: "4개 장으로 보고",
      badge: "AGENDA",
      pageNumber: "01",
      speakerNotes: "오늘 보고는 30분 진행 예정이며 2장 포트폴리오 재배분과 4장 투자 승인 안건에 집중하겠습니다.",
    },
    data: {
      title: "Executive Agenda",
      sections: [
        { num: "01", title: "임원 요약 및 현황 진단", desc: "SCQA 핵심 결론, SWOT·PESTEL 외부환경 및 As-Is 병목 진단", pages: "P.02–06" },
        { num: "02", title: "사업 포트폴리오 및 성장 전략", desc: "GE 9-Box · BCG 매트릭스 · Ansoff · 3 Horizons 자원 재배분", pages: "P.07–14", focal: true },
        { num: "03", title: "목표 비즈니스 모델 및 아키텍처", desc: "BMC 9블록, 고객 여정(CJM), 표준 레이크하우스 기술 구조", pages: "P.15–22" },
        { num: "04", title: "실행 로드맵 · 재무 효과 · 거버넌스", desc: "3단계 마스터플랜, 영업이익 브리지(+240억), RACI·리스크 통제", pages: "P.23–30", focal: true },
      ],
    },
  },

  "section-divider": {
    id: "slide-36-section-divider",
    kind: "section-divider",
    format: "slide-16x9",
    chrome: {
      kicker: "SECTION 02 | PORTFOLIO & GROWTH",
      actionTitle: "02. 사업 포트폴리오 재편 및 핵심 성장축 선정",
      highlightPhrase: "사업 포트폴리오 재편",
      badge: "SECTION",
      pageNumber: "07",
      speakerNotes: "2장에서는 7개 사업부를 시장 매력도와 경쟁력 기준으로 재분류하고 투자 우선순위를 확정합니다.",
    },
    data: {
      sectionNumber: "02",
      title: "사업 포트폴리오 재편 및\n신성장 전략",
      subtitle: "한정된 투자 재원을 고성장·고수익 핵심 사업에 집중 배분하기 위한 기준과 실행안",
      keyQuestions: [
        "어느 사업부에 전사 CapEx의 68%를 집중 투자해야 하는가?",
        "Cash Cow 잉여현금을 Star·신사업으로 순환시키는 원칙은 무엇인가?",
        "3년 내 반복 구독 매출(ARR) 비중을 25%까지 끌어올릴 실행 레버는?",
      ],
    },
  },

  "exec-summary": {
    id: "slide-37-exec-summary",
    kind: "exec-summary",
    format: "slide-16x9",
    chrome: {
      kicker: "EXECUTIVE SUMMARY | SCQA 1-PAGE 결론",
      actionTitle: "전사 SSOT 데이터 전환과 2대 성장축 집중 투자를 통해, 2028년 영업이익 1,440억(+240억) 달성",
      highlightPhrase: "2028년 영업이익 1,440억(+240억) 달성",
      badge: "EXEC SUMMARY",
      pageNumber: "02",
      source: "전략기획실 · 재무기획팀 공동 시뮬레이션 (2026.12)",
      speakerNotes: "결론부터 말씀드리면 총 85억 투자로 11개월 내 회수하며 2028년 영업이익률 10.6%를 달성합니다.",
      takeaways: [
        { lead: "투자 승인 요청:", text: "1차년도 플랫폼·AI 파일럿 예산 85억 원 승인 (Stage-Gate 분기 집행)." },
        { lead: "핵심 KPI 약정:", text: "경영보고 리드타임 5일→4시간 단축, 설비 비가동 -28%, ARR 비중 25%." },
        { lead: "리스크 통제:", text: "온프레미스 RBAC·PII 마스킹 선행 적용으로 보안 사고 0건 보장." },
      ],
    },
    data: {
      headlineMetric: {
        label: "2028 목표 영업이익 개선",
        value: "+240억 원",
        delta: "OPM 8.4% → 10.6% (+2.2%p) · Payback 11개월",
      },
      scqa: {
        situation: "글로벌 제조·B2B 시장에서 AI 기반 예지보전과 실시간 경영 의사결정이 핵심 경쟁력으로 부상",
        complication: "사업부별 사일로 데이터와 수작업 집계로 월마감 D+5 지연 및 저수익 범용 제품 마진 하락 심화",
        answer: "전사 단일 레이크하우스(SSOT) 구축 + AI 플랫폼·ESS 2대 성장축 집중 투자로 수익 구조 혁신",
      },
      pillars: [
        { title: "데이터·AI 기반 구축", impact: "연 +95억 절감", detail: "ERP·MES·CRM 표준 연동 및 AI 코파일럿 전사 확산", focal: true },
        { title: "2대 성장축 집중 투자", impact: "ARR 비중 25%", detail: "GE 9-Box 기반 CapEx 68%를 AI 플랫폼·ESS에 재배분" },
        { title: "실행 거버넌스 내재화", impact: "QA 100 · 보안 0건", detail: "CEO 직속 DX 추진단·RACI 단일책임·Stage-Gate 운영" },
      ],
    },
  },

  "kano-model": {
    id: "slide-38-kano-model",
    kind: "kano-model",
    format: "slide-16x9",
    chrome: {
      kicker: "38 · 제품 우선순위 | Kano 고객만족 모델",
      actionTitle: "기본 품질(무결성·보안)을 100% 충족한 뒤, 매력적 요소(AI 자동 기획·원클릭 QA)로 경쟁 격차를 창출",
      highlightPhrase: "매력적 요소(AI 자동 기획·원클릭 QA)로 경쟁 격차를 창출",
      badge: "KANO MODEL",
      pageNumber: "38",
      source: "엔터프라이즈 고객 120명 기능 선호도 Kano 서베이",
      takeaways: [
        { lead: "기본 요소 (Must-Be):", text: "PPTX 깨짐 방지·한국어 폰트 안전·보안 미충족 시 즉시 도입 탈락." },
        { lead: "성능 요소 (One-Dim):", text: "템플릿 다양성(43종)·렌더링 속도·Excel 연동은 높을수록 만족도 비례 상승." },
        { lead: "매력 요소 (Delighter):", text: "⌘K 자연어 편집·원클릭 QA 자동 교정·코드→아키텍처 자동화로 강한 추천 유도." },
      ],
    },
    data: {
      delighters: [
        "⌘K 자연어 스마트 패치 & AI 5장 스토리라인 자동 생성",
        "원클릭 QA 자동 교정 (명암비·수치 검산 100점)",
        "리포지토리 코드 → Living Architecture 자동 추출",
      ],
      performance: [
        "43종 MBA·컨설팅·아키텍처 도식 템플릿 커버리지",
        "네이티브 Excel 차트 편집 가능 PPTX 무손실 내보내기",
        "기업 CI(.potx) 자동 추출 및 Brand Lock 통제",
      ],
      basicNeeds: [
        "한국어 어절(keep-all) 깨짐 없는 4px 정밀 레이아웃",
        "오프라인/사내망 무오류 동작 및 데이터 비전송 보안",
        "실행 취소(Undo/Redo) 및 브라우저 자동 저장 안정성",
      ],
      priorityNote: "제품 로드맵 배분 원칙: 기본 요소 100% 무결성 유지 → 성능 요소 분기 고도화 → 매력 요소로 프리미엄 요금제 정당화",
    },
  },

  "kraljic-matrix": {
    id: "slide-39-kraljic-matrix",
    kind: "kraljic-matrix",
    format: "slide-16x9",
    chrome: {
      kicker: "39 · 공급망·구매 전략 | Kraljic Procurement Matrix",
      actionTitle: "공급 리스크와 수익 영향도 기준으로 구매 품목을 4분면 재편해, 전략 품목 장기계약 및 레버리지 원가 -9% 달성",
      highlightPhrase: "전략 품목 장기계약 및 레버리지 원가 -9% 달성",
      badge: "KRALJIC MATRIX",
      pageNumber: "39",
      source: "글로벌 SCM·구매본부 연간 구매액 2,400억 원 포트폴리오 분석",
      takeaways: [
        { lead: "전략 품목 (장기 파트너십):", text: "AI GPU·핵심 반도체는 3년 장기공급계약(LTA) 및 복수벤더 확보." },
        { lead: "레버리지 품목 (경쟁 입찰):", text: "클라우드 스토리지·표준 SaaS는 통합 발주 역경매로 단가 -9% 절감." },
        { lead: "병목 품목 (안전재고·대체):", text: "특수 센서는 표준화 설계 변경 및 안전재고 60일 상향으로 중단 방지." },
      ],
    },
    data: {
      bottleneck: {
        title: "병목 품목 (Bottleneck)",
        strategy: "공급 연속성 확보 · 대체 설계",
        items: ["특수 고정밀 광학 센서 (단일 벤더)", "레거시 전용 PLC 제어 모듈", "대응: 안전재고 60일 + 대체 스펙 인증"],
      },
      strategic: {
        title: "전략 품목 (Strategic)",
        strategy: "장기 전략 파트너십 · 공동개발",
        focal: true,
        items: ["고성능 AI GPU 서버 · 프론티어 모델 API", "차세대 ESS 핵심 셀 · 전력변환 모듈", "대응: 3년 LTA + 멀티클라우드 이중화"],
      },
      nonCritical: {
        title: "일반 품목 (Non-Critical)",
        strategy: "자동 발주 · 프로세스 효율화",
        items: ["표준 MRO 소모품 · 사무용 IT 주변기기", "일반 포장재 · 국내 정형 물류", "대응: e-카탈로그 자동화(공수 -65%)"],
      },
      leverage: {
        title: "레버리지 품목 (Leverage)",
        strategy: "통합 물량 협상 · 경쟁 입찰",
        focal: true,
        items: ["범용 클라우드 컴퓨팅 · 네트워크 회선", "표준 철강·알루미늄 가공 프레임", "대응: 전사 통합 입찰로 원가 -9% 절감"],
      },
    },
  },

  "lean-canvas": {
    id: "slide-40-lean-canvas",
    kind: "lean-canvas",
    format: "slide-16x9",
    chrome: {
      kicker: "40 · 신사업 검증 | Lean Canvas (Ash Maurya 9 Blocks)",
      actionTitle: "임원 보고서 수작업 병목(Problem)을 결정론적 IR·QA 엔진(Unfair Advantage)으로 해결해 6개월 내 PMF 검증",
      highlightPhrase: "결정론적 IR·QA 엔진(Unfair Advantage)으로 해결",
      badge: "LEAN CANVAS",
      pageNumber: "40",
      source: "사내 벤처 · 신사업 린 검증 보드 v1.2",
      takeaways: [
        { lead: "핵심 가설 (Problem–UVP):", text: "깨지지 않는 한국어 PPTX 자동 생성이 기존 범용 AI 슬라이드 대비 5배 높은 유료 전환 유도." },
        { lead: "모방 불가 해자:", text: "4px 한국어 메트릭·직교 라우터·원클릭 QA 교정·43종 MBA 스키마 통합 IP." },
        { lead: "핵심 지표 (North Star):", text: "주간 활성 PPTX 내보내기 팀 수 및 30일 유료 유지율(목표 88%)." },
      ],
    },
    data: {
      problem: {
        title: "1. 핵심 문제 (Problem)",
        items: ["임원 보고서 도식 정렬에 평균 2.5일 소모", "기존 AI 슬라이드는 수정 불가·한글 깨짐", "부서별 CI 불일치 및 수치 오기재 리스크"],
      },
      solution: {
        title: "4. 해결책 (Solution)",
        items: ["43종 MBA·아키텍처 4px 자동 컴파일", "웹 노코드 편집 + 네이티브 편집 PPTX", "Brand Lock + 실시간 QA 100점 자동 교정"],
      },
      keyMetrics: {
        title: "8. 핵심 지표 (Key Metrics)",
        items: ["주간 PPTX 내보내기 건수 (WAE)", "무료 체험 → 팀 유료 전환율 (목표 14%)", "순매출유지율 NRR 118%"],
      },
      uvp: {
        title: "3. 고유 가치제안 (UVP)",
        focal: true,
        items: ["“기획안 5줄로 5분 만에 임원 보고용", "깨짐 없는 네이티브 PPTX 완성”", "43종 전략 프레임워크 + QA 100점 보장"],
      },
      unfairAdvantage: {
        title: "9. 경쟁 우위 (Unfair Adv.)",
        items: ["한/영 글자폭 4px 결정론적 레이아웃 IP", "OOXML 네이티브 차트·.potx 추출 엔진", "MCP 14종 에이전트·GitOps 생태계 선점"],
      },
      channels: {
        title: "5. 유입 채널 (Channels)",
        items: ["무료 웹 갤러리·링크 공유 PLG 바이럴", "컨설팅·전략기획 커뮤니티 리드 확보", "엔터프라이즈 B2B 보안 PoC 영업"],
      },
      customerSegments: {
        title: "2. 목표 고객 (Segments)",
        items: ["대기업 전략기획·DX·경영관리 팀", "경영 컨설팅 펌 주니어~매니저", "IT 솔루션 아키텍트·PMO"],
      },
      costStructure: {
        title: "7. 비용 구조 (Cost Structure)",
        items: ["엔지니어링·디자인 R&D (60%) · 정적 호스팅/API 인프라 (15%) · B2B 마케팅 (25%)"],
      },
      revenueStreams: {
        title: "6. 수익 모델 (Revenue)",
        focal: true,
        items: ["Pro 월 $29/석 · Enterprise 연 $18,000+ (Brand Lock·온프레미스·API 포함)"],
      },
    },
  },

  "three-horizons": {
    id: "slide-41-three-horizons",
    kind: "three-horizons",
    format: "slide-16x9",
    chrome: {
      kicker: "41 · 중장기 성장 지평 | McKinsey Three Horizons",
      actionTitle: "H1 핵심사업 방어(65%)와 H2 AI 플랫폼 육성(25%), H3 자율 에이전트 옵션(10%)의 3단계 성장 포트폴리오 균형",
      highlightPhrase: "H1(65%) · H2(25%) · H3(10%) 3단계 성장 포트폴리오 균형",
      badge: "THREE HORIZONS",
      pageNumber: "41",
      source: "2026~2030 중장기 성장 지평 자원 배분안",
      takeaways: [
        { lead: "Horizon 1 (단기 현금창출):", text: "핵심 제조·설비 원가 -12% 효율화와 AI 자동화로 현금창출력 극대화." },
        { lead: "Horizon 2 (중기 성장엔진):", text: "산업용 AI 플랫폼·구독 SaaS를 3년 내 매출 비중 25% 주력축으로 육성." },
        { lead: "Horizon 3 (장기 미래옵션):", text: "자율공정 멀티에이전트·탄소 마켓플레이스 등 10% 소규모 실물옵션 검증." },
      ],
    },
    data: {
      horizons: [
        {
          code: "H1",
          title: "핵심 사업 방어 · 효율화",
          timeframe: "0 ~ 12개월 (단기)",
          investmentShare: "투자 비중 65%",
          focus: "수익성 극대화 및 현금 창출",
          initiatives: [
            "전사 ERP·MES 표준화 및 월마감 D+5 → 4시간 단축",
            "설비 예지보전 AI 확산으로 비가동 손실 -28% 절감",
            "주력 50대 고객사 교차판매로 매출·OPM 방어",
          ],
        },
        {
          code: "H2",
          title: "신성장 사업 스케일업",
          timeframe: "12 ~ 36개월 (중기)",
          investmentShare: "투자 비중 25%",
          focus: "구독형 AI 플랫폼 ARR 25% 달성",
          focal: true,
          initiatives: [
            "산업용 AI 코파일럿·ESS 통합 솔루션 상용화",
            "동남아·북미 한국계 제조법인 글로벌 확장",
            "클라우드 마켓플레이스·SI 파트너 생태계 구축",
          ],
        },
        {
          code: "H3",
          title: "미래 옵션 · 파괴적 혁신",
          timeframe: "36개월+ (장기)",
          investmentShare: "투자 비중 10%",
          focus: "차세대 게임체인저 실물옵션 검증",
          focal: true,
          initiatives: [
            "무인 자율공정 멀티에이전트(Autonomous Ops) R&D",
            "글로벌 공급망 Scope 3 탄소 데이터 거래 플랫폼",
            "버티컬 AI 스타트업 CVC 전략 투자 및 M&A 옵션",
          ],
        },
      ],
    },
  },

  "vrio-matrix": {
    id: "slide-42-vrio-matrix",
    kind: "vrio-matrix",
    format: "slide-16x9",
    chrome: {
      kicker: "42 · 핵심역량 진단 | VRIO Competitive Advantage",
      actionTitle: "공정 원천데이터와 결정론적 레이아웃·QA 엔진 2대 자산만이 지속적 경쟁우위(Sustained)를 충족해 핵심 투자 대상",
      highlightPhrase: "지속적 경쟁우위(Sustained)를 충족해 핵심 투자 대상",
      badge: "VRIO MATRIX",
      pageNumber: "42",
      source: "전사 핵심역량 및 전략자산 평가 워크숍 (2026)",
      takeaways: [
        { lead: "지속적 우위 (4/4 충족):", text: "20년 공정 원천데이터와 4px 결정론적 컴파일·QA 엔진에 핵심 특허·투자 집중." },
        { lead: "조직화 보완 시급:", text: "글로벌 고객 네트워크는 가치·희소성이 높으나 CRM 통합(O) 미흡으로 즉시 보완." },
        { lead: "경쟁 균형 자산:", text: "범용 클라우드 인프라·표준 SI 인력은 자체 소유보다 파트너 활용이 유리." },
      ],
    },
    data: {
      resources: [
        {
          name: "12개 사업장 20년 공정·설비 원천 데이터",
          valuable: true,
          rare: true,
          inimitable: true,
          organized: true,
          implication: "독점 학습데이터 해자 · 특허 보호",
          advantage: "sustained",
        },
        {
          name: "4px 결정론적 도식·QA·PPTX 엔진 IP",
          valuable: true,
          rare: true,
          inimitable: true,
          organized: true,
          implication: "45종 표준 스키마 · 무결성 독보적 우위",
          advantage: "sustained",
        },
        {
          name: "글로벌 Tier-1 고객사 50곳 신뢰 관계",
          valuable: true,
          rare: true,
          inimitable: true,
          organized: false,
          implication: "전사 통합 CRM·CSM 조직화 즉시 보완",
          advantage: "temporary",
        },
        {
          name: "사내 AI CoE 전문 엔지니어링 팀",
          valuable: true,
          rare: true,
          inimitable: false,
          organized: true,
          implication: "핵심 인재 유지 보상·도메인 결합 강화",
          advantage: "temporary",
        },
        {
          name: "클라우드 인프라 및 범용 LLM API",
          valuable: true,
          rare: false,
          inimitable: false,
          organized: true,
          implication: "멀티 벤더 최적화로 원가 효율 관리",
          advantage: "parity",
        },
      ],
    },
  },

  "fishbone-ishikawa": {
    id: "slide-43-fishbone-ishikawa",
    kind: "fishbone-ishikawa",
    format: "slide-16x9",
    chrome: {
      kicker: "43 · 근본원인 분석 | Ishikawa Fishbone (6M)",
      actionTitle: "경영보고 D+5 지연의 근본원인은 데이터 단절(System)과 수작업 재집계(Process) 2대 축에 74%가 집중",
      highlightPhrase: "데이터 단절(System)과 수작업 재집계(Process) 2대 축에 74%가 집중",
      badge: "FISHBONE (6M)",
      pageNumber: "43",
      source: "전사 업무 프로세스 PI 실사 및 현업 FGI (2026.11)",
      takeaways: [
        { lead: "핵심 원인 1 (시스템·데이터):", text: "ERP·MES·CRM 간 기준정보 코드 불일치로 매월 180시간 수동 대사 발생." },
        { lead: "핵심 원인 2 (프로세스):", text: "이메일 엑셀 취합 및 수작업 PPT 차트 재작성으로 보고 리드타임 5일 소요." },
        { lead: "해결 레버:", text: "표준 SSOT 레이크하우스 + CSV 자동 바인딩 스튜디오 도입으로 4시간 내 단축." },
      ],
    },
    data: {
      problemStatement: "월마감 경영보고\nD+5 지연 및\n수치 불일치",
      categories: [
        { name: "시스템 (System)", focal: true, causes: ["ERP·MES·CRM 실시간 API 미연동", "부서별 독립 DB 사일로 고착화"] },
        { name: "프로세스 (Process)", focal: true, causes: ["이메일 엑셀 수작업 취합·재대사", "PPT 도식·차트 수동 복사/정렬"] },
        { name: "데이터 (Data)", causes: ["사업부별 품목·원가 코드 상이", "품질 검증 규칙 부재로 오기재"] },
        { name: "인력 (People)", causes: ["데이터 분석·AI 활용 숙련도 편차", "현업 담당자 잦은 순환보직"] },
        { name: "거버넌스 (Policy)", causes: ["전사 표준 보고 양식·CI 통제 미흡", "데이터 접근권한 승인 절차 지연"] },
        { name: "도구 (Tools)", causes: ["BI 대시보드와 PPT 보고서 단절", "버전 관리 없는 로컬 파일 공유"] },
      ],
    },
  },

  "stakeholder-matrix": {
    id: "slide-44-stakeholder-matrix",
    kind: "stakeholder-matrix",
    format: "slide-16x9",
    chrome: {
      kicker: "44 · 변화관리 거버넌스 | Stakeholder Power-Interest Matrix",
      actionTitle: "경영진·사업본부장(핵심 관리)의 주간 합의와 생산현장 반장단(저항 설득)의 조기 파일럿 참여가 DX 성패를 좌우",
      highlightPhrase: "핵심 관리 주간 합의 · 저항 그룹 조기 파일럿 참여",
      badge: "STAKEHOLDER MAP",
      pageNumber: "44",
      source: "전사 DX 변화관리(Change Management) 이해관계자 진단 (2026.12)",
      speakerNotes:
        "핵심 관리(Manage Closely) 분면의 생산본부장과 공장장 그룹이 초기 저항 성향을 보이고 있습니다. 1단계 Quick-Win 파일럿의 KPI 보상을 현장 인센티브와 직결시켜 지지층으로 전환하는 것이 최우선 과제입니다.",
      takeaways: [
        { lead: "핵심 집중 관리 (Manage Closely):", text: "CEO·CFO·생산본부장과 격주 Steering Committee 운영 및 KPI 공동 책임화." },
        { lead: "만족 유지 (Keep Satisfied):", text: "정보보안실·법무팀에는 AI 보안 게이트웨이 감사 로그를 월간 리포트로 선제 공유." },
        { lead: "지속 공유 (Keep Informed):", text: "현업 실무 리더·CoE 챔피언 대상 월간 데모데이 및 우수 활용 사례 포상." },
      ],
    },
    data: {
      keepSatisfied: {
        title: "만족 유지 (Keep Satisfied)",
        strategy: "핵심 리스크·규제 이슈 사전 협의 및 월간 브리핑",
        stakeholders: [
          { name: "정보보안실 · CISO", role: "데이터 유출·권한 통제", stance: "neutral" },
          { name: "재무 · 법무 컴플라이언스", role: "예산 심의 · AI 규제 검토", stance: "neutral" },
          { name: "이사회 감사위원회", role: "대규모 투자 집행 감독", stance: "supportive" },
        ],
      },
      manageClosely: {
        title: "핵심 집중 관리 (Manage Closely)",
        strategy: "주간 의사결정 참여 · KPI 공동 설계 · 맞춤형 변화관리",
        focal: true,
        stakeholders: [
          { name: "CEO · CSO 전략총괄", role: "전사 스폰서 · 예산 최종 승인", stance: "supportive" },
          { name: "생산 · 제조본부장", role: "현장 공정 전환 핵심 의사결정", stance: "resistant" },
          { name: "영업 · 사업부문장", role: "AI 제안·고객 데이터 연계 주도", stance: "supportive" },
        ],
      },
      monitor: {
        title: "최소 모니터링 (Monitor)",
        strategy: "분기별 사내 포털 공지 및 주요 마일스톤 안내",
        stakeholders: [
          { name: "외부 일반 협력사", role: "표준 인터페이스 공지 대상", stance: "neutral" },
          { name: "비핵심 지원 부서", role: "2차년도 확산 대상 조직", stance: "neutral" },
        ],
      },
      keepInformed: {
        title: "지속 정보 공유 (Keep Informed)",
        strategy: "월간 타운홀 · CoE 워크숍 · 현장 챔피언 육성",
        stakeholders: [
          { name: "현업 실무 TF · 데이터 챔피언", role: "파일럿 검증 및 현장 확산", stance: "supportive" },
          { name: "공장 설비·품질 반장단", role: "일일 작업방식 변경 당사자", stance: "resistant" },
          { name: "IT 운영 · SI 개발팀", role: "레거시 연동 및 SLA 유지", stance: "supportive" },
        ],
      },
    },
  },

  "okr-cascade": {
    id: "slide-45-okr-cascade",
    kind: "okr-cascade",
    format: "slide-16x9",
    chrome: {
      kicker: "45 · 전략 실행 정렬 | OKR Strategy Cascade Tree",
      actionTitle: "전사 AI-Native 전환 목표(Objective)를 3대 핵심결과(KR)와 9개 분기 실행과제로 수직 정렬해 실행 누수 차단",
      highlightPhrase: "3대 핵심결과(KR)와 9개 분기 실행과제로 수직 정렬",
      badge: "OKR CASCADE",
      pageNumber: "45",
      source: "FY26 전사 전략 기획실 OKR 정렬 워크숍 (2026.12)",
      speakerNotes:
        "전사 최상위 Objective 아래 수익성(KR1), 의사결정 속도(KR2), 현장 AI 내재화(KR3) 3대 핵심 결과를 매핑했습니다. 현재 KR2의 진척률이 48%로 가장 낮아 2분기 집중 리소스 투입이 필요합니다.",
      takeaways: [
        { lead: "KR1 수익 임팩트 (72%):", text: "제조 불량률 -22%·원가 절감으로 연간 순효익 +282억 원 달성 궤도 진입." },
        { lead: "KR2 리드타임 혁신 (48%):", text: "월마감 보고 D+5 → 4시간 단축을 위해 SSOT 데이터 마트 연동 가속화 필요." },
        { lead: "KR3 조직 내재화 (65%):", text: "전 임직원 AI 스튜디오 주간 활성률(WAU) 70% 목표, 부서별 챔피언 배치 완료." },
      ],
    },
    data: {
      companyObjective: {
        title: "AI-Native 데이터 기반 의사결정 체계 완성을 통한 업계 최고 수준 수익성·속도 달성",
        period: "FY26 · 연간 전사 OKR",
        owner: "CEO / DX 추진단",
      },
      keyResults: [
        {
          code: "KR 1",
          metric: "AI 기반 운영 원가 절감 및 신규 매출 순효익 창출",
          target: "연 +282억 원",
          progress: 72,
          owner: "CFO · 제조본부",
          focal: true,
          initiatives: [
            "핵심 4개 공장 예지보전 AI 확산 및 비가동 -28%",
            "원자재 구매 수요예측 모델 적용으로 재고 -15%",
            "고부가 구독형 AI 솔루션 25개 고객사 전환",
          ],
        },
        {
          code: "KR 2",
          metric: "경영 보고서 작성 및 월마감 의사결정 리드타임 단축",
          target: "D+5 → 4시간",
          progress: 48,
          owner: "전략기획 · IT본부",
          initiatives: [
            "ERP·MES·CRM 통합 SSOT Lakehouse 100% 연동",
            "45종 표준 도식 + CSV 자동 바인딩 스튜디오 전사 배포",
            "임원 보고서 Brand Lock · QA 100점 자동 게이트 적용",
          ],
        },
        {
          code: "KR 3",
          metric: "현업 AI 코파일럿 주간 활성 사용자(WAU) 및 역량 내재화",
          target: "전사 WAU 70%+",
          progress: 65,
          owner: "HR · AI CoE",
          initiatives: [
            "부서별 AI·데이터 챔피언 60명 선발 및 실전 부트캠프",
            "현업 우수 AI 자동화 과제 분기 포상 및 인센티브 연계",
            "PII 무유출 프라이빗 AI 게이트웨이 전 임직원 오픈",
          ],
        },
      ],
    },
  },
};
