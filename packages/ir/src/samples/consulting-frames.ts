import type { SlideSpec } from "../schema.js";

export type ConsultingFrameKind =
  | "swot-matrix"
  | "ge-mckinsey-9box"
  | "porter-five-forces"
  | "ansoff-matrix"
  | "bcg-growth-share"
  | "mckinsey-7s"
  | "pestel-analysis"
  | "business-model-canvas"
  | "balanced-scorecard"
  | "errc-grid"
  | "raci-matrix"
  | "customer-journey";

export const CONSULTING_FRAME_TEMPLATES: Record<ConsultingFrameKind, SlideSpec> = {
  "swot-matrix": {
    id: "slide-22-swot-matrix",
    kind: "swot-matrix",
    format: "slide-16x9",
    chrome: {
      kicker: "22 · 전략 진단 | SWOT & TOWS 교차 전략",
      actionTitle:
        "제조·데이터 핵심 강점과 글로벌 AI 전환 수요를 결합해, 고부가 B2B 플랫폼 시장을 선점하는 SO 공격 전략 추진",
      highlightPhrase: "고부가 B2B 플랫폼 시장을 선점하는 SO 공격 전략",
      badge: "SWOT & TOWS",
      pageNumber: "22",
      source: "전사 전략기획실 내외부 환경 진단 (2026.12)",
      takeaways: [
        { lead: "SO 공격 확장:", text: "20년 공정 데이터와 AI 예지보전 역량을 결합해 글로벌 Tier-1 OEM 구독형 솔루션 출시." },
        { lead: "WO 역량 보완:", text: "클라우드 파트너십·AI CoE 집중 채용으로 내부 MLOps 인력 부족을 12개월 내 해소." },
        { lead: "ST 방어 우위:", text: "온프레미스 하이브리드 보안 아키텍처로 글로벌 SaaS 경쟁사의 데이터 주권 리스크 차별화." },
      ],
    },
    data: {
      strengths: {
        title: "강점 (Strengths · 내부)",
        items: [
          "국내외 12개 주력 사업장 공정·설비 원천 데이터 보유",
          "글로벌 B2B 상위 50대 고객사 장기 신뢰 관계 (재계약률 94%)",
          "연간 1,200억+ 영업현금흐름 기반 자체 투자 여력 확보",
        ],
      },
      weaknesses: {
        title: "약점 (Weaknesses · 내부)",
        items: [
          "사업부별 ERP·MES 코드 체계 상이로 전사 데이터 통합 지연",
          "생성형 AI·MLOps 전문 엔지니어 인력 비중 2.1%로 부족",
          "하드웨어 일회성 납품 비중 82% — 반복 구독 매출(ARR) 미흡",
        ],
      },
      opportunities: {
        title: "기회 (Opportunities · 외부)",
        items: [
          "글로벌 제조업 AI 예지보전·자율공정 시장 연평균 +29% 성장",
          "EU CBAM·공급망 ESG 탄소 추적 의무화로 데이터 플랫폼 수요 급증",
          "대기업·중견기업의 온프레미스 보안형 AI 코파일럿 도입 확대",
        ],
      },
      threats: {
        title: "위협 (Threats · 외부)",
        items: [
          "글로벌 빅테크 클라우드 벤더의 산업 특화 AI 패키지 공세",
          "중국·동남아 후발 제조사의 원가 15~20% 저가 수주 경쟁 심화",
          "생성형 AI 보안 사고 및 개인정보·산업기술 유출 규제 강화",
        ],
      },
      towsStrategies: [
        { code: "SO", text: "공정 원천데이터 + AI 수요 → 구독형 예지보전 플랫폼 상용화" },
        { code: "WO", text: "AI CoE·표준 SSOT 구축으로 사일로 해소 및 ARR 비중 25% 확대" },
        { code: "ST", text: "보안 내재화 하이브리드 AI로 빅테크 대비 엔터프라이즈 신뢰 차별화" },
        { code: "WT", text: "저수익 단순 하청 비중 축소 및 자동화 원가 -12% 방어" },
      ],
    },
  },

  "ge-mckinsey-9box": {
    id: "slide-23-ge-mckinsey-9box",
    kind: "ge-mckinsey-9box",
    format: "slide-16x9",
    chrome: {
      kicker: "23 · 사업 포트폴리오 | GE-McKinsey 9-Box 매트릭스",
      actionTitle:
        "시장 매력도와 사업 경쟁력을 9개 셀로 재평가해, AI 플랫폼·친환경 에너지 2대 성장축에 전사 자원의 68%를 집중 배분",
      highlightPhrase: "2대 성장축에 전사 자원의 68%를 집중 배분",
      badge: "GE-MCKINSEY 9-BOX",
      pageNumber: "23",
      source: "전략기획실 사업부 포트폴리오 진단 (매출 규모 비례 버블)",
      takeaways: [
        { lead: "집중 투자 (좌상단 3셀):", text: "산업용 AI 플랫폼·에너지 저장장치(ESS)에 CapEx 68% 집중 배분." },
        { lead: "선택 육성 (대각선 3셀):", text: "정밀부품·스마트 물류는 수익성 12% 이상 세그먼트만 선별 고도화." },
        { lead: "수확·구조조정 (우하단 3셀):", text: "범용 레거시 하드웨어는 현금 회수 후 비핵심 라인 단계적 매각." },
      ],
    },
    data: {
      xAxisLabel: "사업부 경쟁력 (Business Unit Strength)",
      yAxisLabel: "산업 매력도 (Industry Attractiveness)",
      xLevels: ["강함 (Strong)", "보통 (Average)", "약함 (Weak)"],
      yLevels: ["높음 (High)", "중간 (Medium)", "낮음 (Low)"],
      units: [
        { id: "u1", name: "산업 AI 플랫폼", strength: 2.65, attractiveness: 2.7, revenueLabel: "420억", size: "lg", zone: "invest" },
        { id: "u2", name: "친환경 ESS", strength: 2.35, attractiveness: 2.45, revenueLabel: "580억", size: "lg", zone: "invest" },
        { id: "u3", name: "자율공정 SW", strength: 1.7, attractiveness: 2.65, revenueLabel: "190억", size: "md", zone: "invest" },
        { id: "u4", name: "정밀 핵심부품", strength: 2.55, attractiveness: 1.55, revenueLabel: "640억", size: "lg", zone: "select" },
        { id: "u5", name: "스마트 물류", strength: 1.5, attractiveness: 1.6, revenueLabel: "310억", size: "md", zone: "select" },
        { id: "u6", name: "글로벌 SI 용역", strength: 1.4, attractiveness: 0.7, revenueLabel: "220억", size: "sm", zone: "harvest" },
        { id: "u7", name: "범용 레거시 HW", strength: 0.55, attractiveness: 0.45, revenueLabel: "290억", size: "md", zone: "harvest" },
      ],
      zoneLabels: {
        invest: "집중 투자 · 성장 (Invest / Grow)",
        select: "선택적 육성 · 수익성 방어 (Select / Hold)",
        harvest: "현금 수확 · 구조조정 (Harvest / Divest)",
      },
    },
  },

  "porter-five-forces": {
    id: "slide-24-porter-five-forces",
    kind: "porter-five-forces",
    format: "slide-16x9",
    chrome: {
      kicker: "24 · 산업구조 분석 | Porter's Five Forces",
      actionTitle:
        "기존 경쟁과 구매자 교섭력이 높은 반면 전환비용 기반 해자를 구축할 경우, 업계 평균 대비 +4.5%p 초과 마진 방어 가능",
      highlightPhrase: "업계 평균 대비 +4.5%p 초과 마진 방어",
      badge: "PORTER 5 FORCES",
      pageNumber: "24",
      source: "글로벌 산업용 SaaS·DX 시장 구조 분석 (2026)",
      takeaways: [
        { lead: "핵심 압력 (경쟁·구매자):", text: "대기업 고객의 단가 인하 압력과 글로벌 벤더 간 수주 경쟁이 가장 높음." },
        { lead: "방어 해자 (전환비용):", text: "ERP·MES 직결 표준 스키마와 고객 맞춤 AI 모델 내재화로 이탈률 <3% 유지." },
        { lead: "공급자 리스크 완화:", text: "멀티 LLM 라우팅(Gemini/오픈웨이트)으로 단일 모델 종속 및 원가 급등 차단." },
      ],
    },
    data: {
      rivalry: {
        title: "산업 내 기존 경쟁강도",
        level: "high",
        score: 4,
        drivers: [
          "글로벌 클라우드·SI 대형사 간 AI DX 수주 경쟁 격화",
          "도메인 특화 데이터 미보유 시 단순 가격 경쟁으로 전락",
        ],
      },
      newEntrants: {
        title: "신규 진입자의 위협",
        level: "medium",
        score: 3,
        drivers: [
          "생성형 AI 스타트업의 빠른 프로토타입 진입 증가",
          "대기업 보안 인증·레거시 ERP 연동 노하우는 높은 진입장벽",
        ],
      },
      substitutes: {
        title: "대체재의 위협",
        level: "medium",
        score: 3,
        drivers: [
          "고객사 자체 사내 IT팀의 오픈소스 LLM 직접 구축 시도",
          "유지보수·QA 거버넌스 총소유비용(TCO) 부담으로 전문 플랫폼 회귀",
        ],
      },
      supplierPower: {
        title: "공급자의 교섭력",
        level: "medium",
        score: 3,
        drivers: [
          "GPU 인프라 및 프론티어 모델 API 가격 정책 의존성",
          "멀티 모델 라우팅·경량 모델 혼합으로 원가 교섭력 확보",
        ],
      },
      buyerPower: {
        title: "구매자의 교섭력",
        level: "high",
        score: 4,
        drivers: [
          "대기업 발주처의 PoC 무상 요구 및 라이선스 할인 압력",
          "ROI 입증(공수 -60%) 및 워크플로 내재화로 가격 방어",
        ],
      },
      verdict: "종합 산업 매력도: 중상 (3.4 / 5.0) — 도메인 데이터 해자 및 전환비용 구축 기업에 초과수익 집중",
    },
  },

  "ansoff-matrix": {
    id: "slide-25-ansoff-matrix",
    kind: "ansoff-matrix",
    format: "slide-16x9",
    chrome: {
      kicker: "25 · 성장 전략 | Ansoff Product-Market Matrix",
      actionTitle:
        "기존 고객 AI 업셀링(시장 침투)과 차세대 클라우드 플랫폼(제품 개발)을 투트랙으로 추진해 3년 내 매출 +65% 달성",
      highlightPhrase: "투트랙으로 추진해 3년 내 매출 +65% 달성",
      badge: "ANSOFF MATRIX",
      pageNumber: "25",
      source: "2026~2028 중장기 성장 전략 마스터플랜",
      takeaways: [
        { lead: "단기 핵심 (침투 40%):", text: "기존 50대 고객사 대상 AI 애드온 업셀링으로 저위험 즉시 매출 확보." },
        { lead: "중기 동력 (제품개발 35%):", text: "구독형 AI 예지보전·코파일럿 신제품 출시로 반복매출(ARR) 전환." },
        { lead: "장기 옵션 (개척·다각화 25%):", text: "동남아·북미 현지 파트너십 진출 및 ESG 탄소 플랫폼 신사업 검증." },
      ],
    },
    data: {
      xHeader: ["기존 제품 · 서비스 (Existing)", "신규 제품 · 서비스 (New)"],
      yHeader: ["기존 시장 (Existing)", "신규 시장 (New)"],
      penetration: {
        title: "1. 시장 침투 (Market Penetration)",
        badge: "LOW RISK · 최우선",
        riskLevel: "low",
        targetShare: "목표 기여 40%",
        focal: true,
        initiatives: [
          "기존 50대 주력 고객사 전 사업장 라이선스 확장 (Cross-sell)",
          "AI 자동화 모듈 번들링으로 고객당 평균단가(ARPU) +28% 제고",
          "전담 CSM 조직 신설로 연간 순매출유지율(NRR) 118% 달성",
        ],
      },
      productDev: {
        title: "2. 제품 개발 (Product Development)",
        badge: "MEDIUM RISK · 핵심동력",
        riskLevel: "medium",
        targetShare: "목표 기여 35%",
        focal: true,
        initiatives: [
          "구독형 AI 예지보전·경영 코파일럿 2.0 상용화 출시",
          "노코드 33종 컨설팅·아키텍처 자동화 스튜디오 결합",
          "온프레미스·프라이빗 클라우드 보안 패키지 제품화",
        ],
      },
      marketDev: {
        title: "3. 시장 개척 (Market Development)",
        badge: "MEDIUM RISK · 글로벌",
        riskLevel: "medium",
        targetShare: "목표 기여 15%",
        initiatives: [
          "베트남·인도네시아·북미 한국계 제조법인 우선 진출",
          "글로벌 SI·클라우드 마켓플레이스 공동 판매 채널 구축",
          "중견 제조·유통 기업 대상 경량 SaaS 스타터 플랜 런칭",
        ],
      },
      diversification: {
        title: "4. 다각화 (Diversification)",
        badge: "HIGH RISK · 미래옵션",
        riskLevel: "high",
        targetShare: "목표 기여 10%",
        initiatives: [
          "공급망 Scope 3 탄소 배출 자동 산정·CBAM 대응 플랫폼",
          "금융·헬스케어 등 고규제 산업 특화 AI 거버넌스 솔루션",
          "전략적 M&A·CVC 투자를 통한 버티컬 AI 스타트업 편입",
        ],
      },
    },
  },

  "bcg-growth-share": {
    id: "slide-26-bcg-growth-share",
    kind: "bcg-growth-share",
    format: "slide-16x9",
    chrome: {
      kicker: "26 · 현금흐름 포트폴리오 | BCG Growth-Share Matrix",
      actionTitle:
        "Cash Cow 2개 주력 사업의 잉여현금(연 480억)을 Star·유망 Question Mark에 재투자하는 자가순환 포트폴리오 구축",
      highlightPhrase: "잉여현금(연 480억)을 Star·유망 Question Mark에 재투자",
      badge: "BCG MATRIX",
      pageNumber: "26",
      source: "재무기획팀 사업부별 시장성장률·상대적 시장점유율 분석 (2026)",
      takeaways: [
        { lead: "Cash Cow 현금 창출:", text: "핵심 설비·정밀부품에서 연간 480억 원 잉여현금(FCF) 안정 확보." },
        { lead: "Star 초격차 유지:", text: "AI 플랫폼·스마트 ESS에 재투자해 시장 1위 점유율 공고화." },
        { lead: "Question Mark 선별:", text: "탄소 SaaS는 18개월 내 Star 전환 검증, Dog 사업은 단계적 정리." },
      ],
    },
    data: {
      xAxisLabel: "상대적 시장점유율 (높음 ◀ 1.0x ▶ 낮음)",
      yAxisLabel: "시장 성장률 (연평균 %)",
      quadrantLabels: {
        star: "STAR · 스타 (집중 투자)",
        question: "QUESTION MARK · 물음표 (선별 육성)",
        cashCow: "CASH COW · 캐시카우 (현금 창출)",
        dog: "DOG · 도그 (수확 / 철수)",
      },
      units: [
        { id: "b1", name: "산업 AI 플랫폼", share: 0.22, growth: 0.82, revenueLabel: "420억", size: "lg", quadrant: "star" },
        { id: "b2", name: "스마트 ESS", share: 0.36, growth: 0.68, revenueLabel: "350억", size: "md", quadrant: "star" },
        { id: "b3", name: "ESG 탄소 SaaS", share: 0.72, growth: 0.84, revenueLabel: "110억", size: "sm", quadrant: "question" },
        { id: "b4", name: "로보틱스 자동화", share: 0.64, growth: 0.64, revenueLabel: "160억", size: "md", quadrant: "question" },
        { id: "b5", name: "정밀 핵심부품", share: 0.18, growth: 0.28, revenueLabel: "780억", size: "lg", quadrant: "cashCow" },
        { id: "b6", name: "B2B 유지보수", share: 0.34, growth: 0.18, revenueLabel: "410억", size: "md", quadrant: "cashCow" },
        { id: "b7", name: "범용 레거시 HW", share: 0.78, growth: 0.16, revenueLabel: "190억", size: "sm", quadrant: "dog" },
      ],
      cashFlowNote: "현금 순환 원칙: Cash Cow 잉여현금(480억/년) → Star 성장투자(60%) + Question Mark 검증(25%) + 주주환원(15%)",
    },
  },

  "mckinsey-7s": {
    id: "slide-27-mckinsey-7s",
    kind: "mckinsey-7s",
    format: "slide-16x9",
    chrome: {
      kicker: "27 · 조직 정렬 진단 | McKinsey 7S Framework",
      actionTitle:
        "전략·구조(Hard S) 대비 시스템·역량·문화(Soft S)의 정렬 격차를 해소해야 DX 실행 속도를 2배 이상 끌어올릴 수 있음",
      highlightPhrase: "시스템·역량·문화(Soft S)의 정렬 격차를 해소",
      badge: "MCKINSEY 7S",
      pageNumber: "27",
      source: "전사 조직진단 서베이 (N=1,240명) 및 임원 워크숍 결과",
      takeaways: [
        { lead: "정렬 완료 (Strategy/Structure):", text: "전사 AI 전환 비전과 CEO 직속 DX 추진단 조직 편제는 완료." },
        { lead: "우선 개선 (Systems/Skills):", text: "표준 데이터 파이프라인 구축과 현업 시민개발자(Citizen Dev) 육성 시급." },
        { lead: "공유가치 중심 정렬:", text: "'데이터 기반 신속 실행' 핵심가치를 인사평가·보상 체계에 직결." },
      ],
    },
    data: {
      sharedValues: {
        id: "shared-values",
        label: "공유가치",
        enLabel: "Shared Values",
        group: "core",
        summary: "데이터 기반 의사결정 · 고객 집착 · 신속한 실험",
        status: "aligned",
      },
      elements: [
        { id: "strategy", label: "전략", enLabel: "Strategy", group: "hard", summary: "AI-Native 플랫폼 및 ARR 25% 전환", status: "aligned" },
        { id: "structure", label: "조직구조", enLabel: "Structure", group: "hard", summary: "CEO 직속 DX 추진단 + 사업부 Squad", status: "aligned" },
        { id: "systems", label: "시스템", enLabel: "Systems", group: "hard", summary: "전사 SSOT 레이크하우스 · 자동 QA", status: "priority" },
        { id: "style", label: "리더십", enLabel: "Style", group: "soft", summary: "지시형 → 데이터·실험 코칭형 전환", status: "gap" },
        { id: "staff", label: "인력구성", enLabel: "Staff", group: "soft", summary: "AI CoE 핵심인재 45명 집중 확보", status: "priority" },
        { id: "skills", label: "핵심역량", enLabel: "Skills", group: "soft", summary: "전 임직원 AI 활용 인증 75% 달성", status: "gap" },
      ],
      alignmentNote: "정렬 진단 범례: Hard S (전략·구조·시스템) ↔ Soft S (리더십·인력·역량) 간 6대 연계 축 동시 정렬 필수",
    },
  },

  "pestel-analysis": {
    id: "slide-28-pestel-analysis",
    kind: "pestel-analysis",
    format: "slide-16x9",
    chrome: {
      kicker: "28 · 거시환경 분석 | PESTEL 6대 외부 동인",
      actionTitle:
        "기술(AI 가속)·환경(탄소 규제)이 강력한 신규 수요를 창출하는 반면, 규제·거시금리 변동성에 대비한 선제 대응 체계 필수",
      highlightPhrase: "기술(AI 가속)·환경(탄소 규제)이 강력한 신규 수요를 창출",
      badge: "PESTEL ANALYSIS",
      pageNumber: "28",
      source: "경영연구소 2026~2028 글로벌 거시환경 전망",
      takeaways: [
        { lead: "핵심 순풍 (T·Env):", text: "생성형 AI 생산성 혁신과 글로벌 탄소 추적 의무화가 당사 플랫폼 수요 견인." },
        { lead: "핵심 리스크 (P·L):", text: "AI 기본법·개인정보 규제·관세 장벽 강화에 대비한 보안·컴플라이언스 내재화." },
        { lead: "거시 대응 (E·S):", text: "고금리 환경 속 ROI 12개월 이내 빠른 회수형 구독 가격 모델 제시." },
      ],
    },
    data: {
      factors: [
        {
          code: "P",
          title: "정치 · 정책",
          impact: "neutral",
          points: ["미·EU 자국 제조 리쇼어링 보조금 확대", "국가 전략기술 AI·반도체 R&D 세액공제"],
          action: "북미·EU 현지 거점 연계 정책자금 활용",
        },
        {
          code: "E",
          title: "경제 · 거시",
          impact: "risk",
          points: ["고금리 장기화로 기업 IT 일시불 CapEx 위축", "환율 변동성 및 원자재 조달 원가 압박"],
          action: "초기 투자 부담 낮춘 월 구독(OpEx) 모델 전환",
        },
        {
          code: "S",
          title: "사회 · 인구",
          impact: "positive",
          points: ["숙련 현장 인력 고령화 및 구인난 심화", "MZ 세대 디지털·AI 협업 도구 선호 확산"],
          action: "숙련 노하우 AI 코파일럿 자산화 수요 공략",
        },
        {
          code: "T",
          title: "기술 · 혁신",
          impact: "positive",
          points: ["멀티모달·에이전트 AI 추론 비용 연 -60% 하락", "클라우드-엣지 하이브리드 아키텍처 성숙"],
          action: "자율형 업무 에이전트·실시간 QA 엔진 선제 탑재",
        },
        {
          code: "Env",
          title: "환경 · ESG",
          impact: "positive",
          points: ["EU CBAM 탄소국경세 본격 시행 (2026~)", "글로벌 OEM 공급망 Scope 3 데이터 공시 의무"],
          action: "공정 에너지·탄소 추적 모듈 기본 패키징",
        },
        {
          code: "L",
          title: "법률 · 규제",
          impact: "risk",
          points: ["EU AI Act 및 국내 AI 기본법 고위험 규제 시행", "산업기술 유출·개인정보 마스킹 감사 강화"],
          action: "RBAC·PII 자동 마스킹·감사로그 기본 내장",
        },
      ],
    },
  },

  "business-model-canvas": {
    id: "slide-29-business-model-canvas",
    kind: "business-model-canvas",
    format: "slide-16x9",
    chrome: {
      kicker: "29 · 사업모델 설계 | Business Model Canvas (9 Blocks)",
      actionTitle:
        "표준 도식·AI 플랫폼의 핵심 가치제안을 중심으로, B2B 엔터프라이즈 구독(ARR)과 파트너 생태계 기반 고마진 모델 확립",
      highlightPhrase: "B2B 엔터프라이즈 구독(ARR)과 파트너 생태계 기반 고마진 모델",
      badge: "BUSINESS MODEL CANVAS",
      pageNumber: "29",
      source: "신사업 추진단 비즈니스 모델 블루프린트 v2.0",
      takeaways: [
        { lead: "차별적 가치제안 (VP):", text: "깨짐 없는 4px 정밀 도식 + 실시간 QA 자동 교정 + 네이티브 편집 PPTX." },
        { lead: "수익 구조 고도화:", text: "Seat 구독(65%) + 엔터프라이즈 보안/CI 팩(25%) + API 사용량(10%) 다변화." },
        { lead: "확장 레버리지:", text: "클라우드 마켓플레이스·컨설팅 펌 제휴로 영업획득비용(CAC) 35% 절감." },
      ],
    },
    data: {
      keyPartners: {
        title: "핵심 파트너 (KP)",
        items: ["글로벌 클라우드(GCP·AWS)", "전략 컨설팅 펌·SI 제휴", "기업 ERP·BI 벤더 연동"],
      },
      keyActivities: {
        title: "핵심 활동 (KA)",
        items: ["결정론적 레이아웃·QA 엔진 고도화", "기업 CI/Brand Lock 거버넌스", "AI 에이전트(MCP) 생태계 확장"],
      },
      keyResources: {
        title: "핵심 자원 (KR)",
        items: ["33종 컨설팅 도식 IR 엔진 IP", "한/영 타이포 메트릭·PPTX 컴파일러", "도메인 특화 템플릿·아이콘 자산"],
      },
      valuePropositions: {
        title: "가치 제안 (VP)",
        focal: true,
        items: [
          "임원 보고서 제작 시간 -80% 단축",
          "WCAG·수치 검산 자동 QA 100점 보장",
          "네이티브 편집 가능 PPTX·Figma 무손실 출력",
          "기업 CI 100% 강제 통제 (Brand Lock)",
        ],
      },
      customerRelationships: {
        title: "고객 관계 (CR)",
        items: ["전담 엔터프라이즈 온보딩 CSM", "셀프서브 웹 스튜디오 + 템플릿 허브", "분기별 경영진 QBR 성과 리뷰"],
      },
      channels: {
        title: "유통 채널 (CH)",
        items: ["웹 통합 포털 (PLG 무료 체험)", "대기업 직접 B2B 제안 영업", "MCP/IDE 플러그인·마켓플레이스"],
      },
      customerSegments: {
        title: "고객 세그먼트 (CS)",
        items: ["대기업 전략기획·DX 추진단", "경영 컨설팅 펌·리서치 애널리스트", "엔터프라이즈 솔루션 아키텍트"],
      },
      costStructure: {
        title: "비용 구조 (Cost Structure)",
        items: ["핵심 R&D·AI/엔지니어링 인건비 (52%)", "클라우드 추론·호스팅 인프라 (18%)", "B2B 영업·파트너 인센티브 (20%)"],
      },
      revenueStreams: {
        title: "수익원 (Revenue Streams)",
        focal: true,
        items: ["팀/엔터프라이즈 연간 구독 ARR (65%)", "기업 전용 Brand Lock·온프레미스 팩 (25%)", "Headless REST API / MCP 종량 과금 (10%)"],
      },
    },
  },

  "balanced-scorecard": {
    id: "slide-30-balanced-scorecard",
    kind: "balanced-scorecard",
    format: "slide-16x9",
    chrome: {
      kicker: "30 · 전략 실행관리 | Balanced Scorecard (BSC 4대 관점)",
      actionTitle:
        "학습·역량 투자가 내부 프로세스 자동화와 고객 가치 혁신으로 이어져, 2028년 영업이익률 10.6%를 달성하는 인과 전략지도",
      highlightPhrase: "2028년 영업이익률 10.6%를 달성하는 인과 전략지도",
      badge: "BALANCED SCORECARD",
      pageNumber: "30",
      source: "경영관리실 전사 BSC 성과지표 체계 (2026~2028)",
      takeaways: [
        { lead: "인과 정렬 (Bottom-Up):", text: "AI CoE 역량 확보 → 보고·운영 리드타임 -70% → 고객 NRR 118% → OPM +2.2%p." },
        { lead: "선행·후행 균형:", text: "재무 후행지표(OPM)뿐 아니라 프로세스·인재 선행지표를 월간 대시보드로 추적." },
        { lead: "보상 연계:", text: "4대 관점 가중치(재무 35 · 고객 25 · 프로세스 25 · 학습 15)를 본부장 KPI에 직결." },
      ],
    },
    data: {
      perspectives: [
        {
          id: "bsc-fin",
          name: "재무 관점",
          enName: "FINANCIAL",
          tone: "navy",
          objectives: [
            { title: "수익성 극대화", kpi: "영업이익률 10.6% (+2.2%p)", focal: true },
            { title: "반복매출(ARR) 확대", kpi: "구독 매출 비중 25% 달성" },
            { title: "투자 자본효율(ROIC)", kpi: "DX 투자 회수기간 < 12개월" },
          ],
        },
        {
          id: "bsc-cust",
          name: "고객 관점",
          enName: "CUSTOMER",
          tone: "accent",
          objectives: [
            { title: "핵심 고객 유지·확장", kpi: "순매출유지율(NRR) 118%", focal: true },
            { title: "제안·응대 속도 혁신", kpi: "RFP 회신 리드타임 -60%" },
            { title: "엔터프라이즈 신뢰도", kpi: "고객 NPS 68점 이상" },
          ],
        },
        {
          id: "bsc-proc",
          name: "내부 프로세스",
          enName: "INTERNAL PROCESS",
          tone: "positive",
          objectives: [
            { title: "전사 데이터 SSOT 정합성", kpi: "기준정보 일치율 99.8%" },
            { title: "설비 예지보전 자동화", kpi: "비가동 손실 시간 -28%" },
            { title: "보안·QA 무결성 게이트", kpi: "보안 위반 0건 · QA 98점+" },
          ],
        },
        {
          id: "bsc-learn",
          name: "학습과 성장",
          enName: "LEARNING & GROWTH",
          tone: "muted",
          objectives: [
            { title: "AI CoE 핵심인재 확보", kpi: "전담 엔지니어 45명 육성" },
            { title: "전사 AI 리터러시 확산", kpi: "임직원 활용 인증률 75%" },
            { title: "데이터 기반 협업 문화", kpi: "월간 활성 스튜디오 팀 90%" },
          ],
        },
      ],
    },
  },

  "errc-grid": {
    id: "slide-31-errc-grid",
    kind: "errc-grid",
    format: "slide-16x9",
    chrome: {
      kicker: "31 · 가치 혁신 | Blue Ocean ERRC 4액션 프레임워크",
      actionTitle:
        "수작업 PPT 정렬과 일회성 SI 관행을 제거·감소하고, 실시간 QA·네이티브 자동화를 창조해 비용 절감과 차별화를 동시 달성",
      highlightPhrase: "비용 절감과 차별화를 동시 달성",
      badge: "BLUE OCEAN ERRC",
      pageNumber: "31",
      source: "블루오션 전략 워크숍 · 가치곡선 재설계 (2026)",
      takeaways: [
        { lead: "원가 절감축 (제거·감소):", text: "수작업 픽셀 정렬·중복 디자인 검수 공수를 없애 프로젝트 원가 -42% 절감." },
        { lead: "가치 도약축 (증가·창조):", text: "4px 결정론적 정밀도·Brand Lock·Living Architecture로 신규 비경쟁 시장 개척." },
        { lead: "전략 집중도:", text: "모든 기능을 다 넣지 않고 임원 보고서 완성도에 직결된 4대 요소에 자원 집중." },
      ],
    },
    data: {
      eliminate: {
        title: "제거 (Eliminate)",
        subtitle: "업계 관행 중 과감히 없앨 요소",
        items: [
          "도형·화살표 수작업 픽셀 노가다 및 줄 맞춤 재작업",
          "이미지로 박혀 수정 불가능한 AI 생성 슬라이드",
          "부서마다 제각각인 비표준 색상·폰트·푸터 양식",
        ],
      },
      reduce: {
        title: "감소 (Reduce)",
        subtitle: "업계 표준 이하로 대폭 축소할 요소",
        items: [
          "보고서 초안 작성~임원 리뷰 반복 리드타임 (5일 → 4시간)",
          "외주 디자인 에이전시 의뢰 비용 및 보안 유출 리스크",
          "복잡한 전문 툴 학습 장벽 (메뉴·옵션 노이즈 70% 축소)",
        ],
      },
      raise: {
        title: "증가 (Raise)",
        subtitle: "업계 표준 이상으로 끌어올릴 요소",
        items: [
          "한국어 어절 줄바꿈·표·차트 가독성 및 4px 기하학 정밀도",
          "재무 워터폴·가중치 매트릭스·명암비 자동 검수 정확도",
          "PowerPoint 네이티브 Excel 차트·Figma 토큰 호환성",
        ],
      },
      create: {
        title: "창조 (Create)",
        subtitle: "업계에 없던 신규 가치 창출 요소",
        items: [
          "단일 IR 기반 33종 컨설팅·아키텍처 멀티타깃 동시 컴파일",
          "조직 CI 강제 통제(Brand Lock) + 원클릭 QA 자동 교정",
          "코드베이스 PR과 동기화되는 GitOps Living Architecture",
        ],
      },
      valueInnovationNote: "가치 혁신 목표: 저비용(제작 공수 -80%) + 고차별화(임원 보고서 품질 100/100) 동시 실현",
    },
  },

  "raci-matrix": {
    id: "slide-32-raci-matrix",
    kind: "raci-matrix",
    format: "slide-16x9",
    chrome: {
      kicker: "32 · 실행 거버넌스 | RACI 역할 및 책임 매트릭스",
      actionTitle:
        "핵심 산출물 6건마다 단일 최종책임자(A)와 실무주관(R)을 명확히 지정해, 부서 간 의사결정 지연과 책임 공백을 원천 차단",
      highlightPhrase: "단일 최종책임자(A)와 실무주관(R)을 명확히 지정",
      badge: "RACI GOVERNANCE",
      pageNumber: "32",
      source: "DX 추진단 PMO 거버넌스 운영규정 v1.3",
      takeaways: [
        { lead: "단일 책임 원칙 (1 Row = 1 A):", text: "모든 핵심 마일스톤에 최종 승인권자(A)를 1명만 지정해 의사결정 속도 확보." },
        { lead: "보안·품질 사전 내재화:", text: "정보보안팀을 아키텍처·출시 단계의 필수 협의(C)로 포함해 사후 반려 방지." },
        { lead: "현업 공동 실행:", text: "파일럿 확산 단계에서 현업 사업부가 직접 실행(R)을 주도해 채택률 극대화." },
      ],
    },
    data: {
      roles: ["DX 추진단", "AI CoE", "IT/보안팀", "현업 사업부", "경영진(CEO)"],
      tasks: [
        { id: "r1", phase: "Phase 1", deliverable: "전사 DX 마스터플랜 · KPI 확정", assignments: ["R", "C", "C", "C", "A"] },
        { id: "r2", phase: "Phase 1", deliverable: "표준 데이터 레이크하우스 구축", assignments: ["C", "R", "A", "I", "I"] },
        { id: "r3", phase: "Phase 2", deliverable: "AI 코파일럿 · 자동화 모델 개발", assignments: ["A", "R", "C", "C", "I"] },
        { id: "r4", phase: "Phase 2", deliverable: "RBAC · PII 보안 인증 및 감사 통과", assignments: ["C", "C", "A", "I", "I"] },
        { id: "r5", phase: "Phase 3", deliverable: "사업부 현장 파일럿 · 교육 확산", assignments: ["A", "C", "I", "R", "I"] },
        { id: "r6", phase: "Phase 3", deliverable: "분기 Stage-Gate ROI 성과 심의", assignments: ["R", "C", "I", "C", "A"] },
      ],
      governanceNote: "R: 실행담당 (Responsible) · A: 최종책임/승인 (Accountable, 행당 1개) · C: 사전협의 (Consulted) · I: 결과공유 (Informed)",
    },
  },

  "customer-journey": {
    id: "slide-33-customer-journey",
    kind: "customer-journey",
    format: "slide-16x9",
    chrome: {
      kicker: "33 · 고객 경험 설계 | B2B Customer Journey Map",
      actionTitle:
        "도입 검증(PoC)과 초기 온보딩 구간의 감정 저점(2/5)을 셀프서브 템플릿·자동 연동으로 해소해, 계약 전환율 +34% 제고",
      highlightPhrase: "도입 검증(PoC)과 초기 온보딩 구간의 감정 저점(2/5)을 해소",
      badge: "CUSTOMER JOURNEY",
      pageNumber: "33",
      source: "B2B 엔터프라이즈 고객 인터뷰 (N=38개사) · CX 분석",
      takeaways: [
        { lead: "핵심 병목 구간 (탐색→도입):", text: "보안 심의 및 데이터 연동 대기(평균 3주)에서 고객 이탈 62% 발생." },
        { lead: "최우선 개선 과제:", text: "브라우저 즉시 체험 샌드박스 + 표준 보안 백서 패키지로 PoC 기간 3일 단축." },
        { lead: "확산 플라이휠:", text: "첫 임원 보고서 성공 체험 후 타 본부 자발적 추천(NPS 68)으로 계정 확장." },
      ],
    },
    data: {
      persona: "대기업 전략기획팀장 · DX 추진 PM (김현우 부장)",
      stages: [
        {
          id: "cj1",
          name: "1. 인지 · 탐색",
          touchpoint: "웹 포털 · 갤러리 체험",
          emotion: 4,
          painPoint: "기존 툴과 품질 차이를 빠르게 체감하기 어려움",
          opportunity: "로그인 없이 33종 라이브 템플릿 즉시 미리보기",
        },
        {
          id: "cj2",
          name: "2. PoC · 보안검토",
          touchpoint: "보안 체크리스트 · 시범 덱",
          emotion: 2,
          painPoint: "사내 보안 승인·네트워크 연동 절차에 3주 소요",
          opportunity: "오프라인 단독 실행 + 표준 보안 아키텍처 팩 제공",
          focal: true,
        },
        {
          id: "cj3",
          name: "3. 초기 온보딩",
          touchpoint: "기업 CI .potx 임포트",
          emotion: 3,
          painPoint: "자사 PPT 템플릿 색상·폰트 수동 세팅 번거로움",
          opportunity: ".potx 파일 드래그 1회로 Brand Lock 자동 완성",
          focal: true,
        },
        {
          id: "cj4",
          name: "4. 실무 활용",
          touchpoint: "스튜디오 · PPTX 내보내기",
          emotion: 5,
          painPoint: "막판 임원 피드백 시 도형·수치 재정렬 스트레스",
          opportunity: "⌘K 스마트 패치 + 원클릭 QA 자동 교정으로 5분 마감",
        },
        {
          id: "cj5",
          name: "5. 전사 확산",
          touchpoint: "팀 공유 · QBR 리포트",
          emotion: 5,
          painPoint: "타 본부 확산 시 거버넌스·라이선스 관리 복잡",
          opportunity: "중앙 Brand Lock 통제 및 성과 ROI 리포트 자동화",
        },
      ],
    },
  },
};
