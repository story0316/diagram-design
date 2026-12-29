export type IconCategory =
  | "cloud"
  | "data"
  | "erp"
  | "security"
  | "finance"
  | "manufacturing"
  | "ai"
  | "governance";

export interface DomainIcon {
  id: string;
  label: string;
  category: IconCategory;
  /** Pure SVG inner elements on a 24x24 viewBox (stroke/fill use currentColor) */
  paths: string;
}

/**
 * Curated PPT-safe enterprise domain icon pack (32 icons across 8 domains).
 * Zero external assets, zero SVG filters, 100% browser- and Node-safe.
 */
export const DOMAIN_ICONS: ReadonlyArray<DomainIcon> = [
  // Cloud (4)
  {
    id: "cloud-core",
    label: "클라우드 인프라",
    category: "cloud",
    paths: '<path d="M6.5 18h11a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.7 8.4 3.8 3.8 0 0 0 6.5 18Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  },
  {
    id: "cloud-api",
    label: "API 게이트웨이",
    category: "cloud",
    paths: '<rect x="3" y="6" width="6" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="15" y="6" width="6" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 10h6M9 14h6" stroke="currentColor" stroke-width="1.8"/>',
  },
  {
    id: "cloud-mesh",
    label: "마이크로서비스 메쉬",
    category: "cloud",
    paths: '<circle cx="6" cy="6" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="6" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="18" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 6h7M7.2 8.2l3.6 7.6M16.8 8.2l-3.6 7.6" stroke="currentColor" stroke-width="1.6"/>',
  },
  {
    id: "cloud-edge",
    label: "엣지 컴퓨팅",
    category: "cloud",
    paths: '<rect x="6" y="6" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" stroke="currentColor" stroke-width="1.6"/>',
  },

  // Data (4)
  {
    id: "data-lake",
    label: "데이터 레이크하우스",
    category: "data",
    paths: '<ellipse cx="12" cy="6" rx="7" ry="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  },
  {
    id: "data-stream",
    label: "실시간 스트리밍",
    category: "data",
    paths: '<path d="M3 8h11l-2.5-2.5M21 16H10l2.5 2.5M3 12h18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  {
    id: "data-bi",
    label: "BI 애널리틱스",
    category: "data",
    paths: '<path d="M4 19h16M7 16v-5M12 16V7M17 16v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  },
  {
    id: "data-catalog",
    label: "데이터 카탈로그",
    category: "data",
    paths: '<rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 9h8M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  },

  // ERP / Enterprise Systems (4)
  {
    id: "erp-core",
    label: "ERP 코어",
    category: "erp",
    paths: '<rect x="3" y="4" width="8" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="8" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="13" width="18" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  },
  {
    id: "erp-crm",
    label: "CRM 고객 플랫폼",
    category: "erp",
    paths: '<circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 18c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="9" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 14c2.2.3 4 1.6 4.5 4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  },
  {
    id: "erp-scm",
    label: "SCM 공급망",
    category: "erp",
    paths: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7" cy="18" r="1.8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="18" r="1.8" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  },
  {
    id: "erp-hr",
    label: "인사·조직 플랫폼",
    category: "erp",
    paths: '<rect x="9" y="3" width="6" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="16" width="6" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="15" y="16" width="6" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v4M6 11h12M6 11v5M18 11v5" stroke="currentColor" stroke-width="1.6"/>',
  },

  // Security (4)
  {
    id: "sec-shield",
    label: "제로트러스트 보안",
    category: "security",
    paths: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },
  {
    id: "sec-lock",
    label: "접근 통제 · IAM",
    category: "security",
    paths: '<rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  },
  {
    id: "sec-audit",
    label: "감사 로그 · 컴플라이언스",
    category: "security",
    paths: '<path d="M6 3h9l4 4v14H6V3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },
  {
    id: "sec-key",
    label: "암호화 키 관리",
    category: "security",
    paths: '<circle cx="8" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 12h9M17 12v3M20 12v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },

  // Finance (4)
  {
    id: "fin-roi",
    label: "ROI · 손익 개선",
    category: "finance",
    paths: '<path d="M4 17l5-5 4 3 7-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 7h4v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  },
  {
    id: "fin-cost",
    label: "원가 절감",
    category: "finance",
    paths: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v10M9 10c0-1 1.3-1.8 3-1.8s3 .8 3 1.8-1.3 1.8-3 1.8-3 .8-3 1.8 1.3 1.8 3 1.8 3-.8 3-1.8" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  },
  {
    id: "fin-budget",
    label: "예산 배분",
    category: "finance",
    paths: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 4v8h8" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  },
  {
    id: "fin-bank",
    label: "재무 · 자금 관리",
    category: "finance",
    paths: '<path d="M3 9l9-5 9 5H3ZM5 10v8M10 10v8M14 10v8M19 10v8M3 19h18" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  },

  // Manufacturing (4)
  {
    id: "mfg-factory",
    label: "스마트 팩토리",
    category: "manufacturing",
    paths: '<path d="M3 20V10l6 3V10l6 3V6h6v14H3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  },
  {
    id: "mfg-mes",
    label: "MES 생산 실행",
    category: "manufacturing",
    paths: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },
  {
    id: "mfg-iot",
    label: "설비 IoT 센서",
    category: "manufacturing",
    paths: '<circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M7.5 16.5a6.5 6.5 0 0 1 0-9M16.5 7.5a6.5 6.5 0 0 1 0 9M4.5 19.5a10.5 10.5 0 0 1 0-15M19.5 4.5a10.5 10.5 0 0 1 0 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  },
  {
    id: "mfg-quality",
    label: "품질 · 비전 검사",
    category: "manufacturing",
    paths: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  },

  // AI (4)
  {
    id: "ai-llm",
    label: "생성형 AI · LLM",
    category: "ai",
    paths: '<path d="M12 3l2 5.5L19.5 10 14 12l-2 5.5L10 12 4.5 10 10 8.5 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  },
  {
    id: "ai-agent",
    label: "AI 에이전트",
    category: "ai",
    paths: '<rect x="5" y="7" width="14" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3v4M9 12h.01M15 12h.01M9 15h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },
  {
    id: "ai-vector",
    label: "벡터 검색 · RAG",
    category: "ai",
    paths: '<circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5M8.5 11h5M11 8.5v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },
  {
    id: "ai-mlops",
    label: "MLOps 파이프라인",
    category: "ai",
    paths: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 4v5h-5l1.6-1.6A5.5 5.5 0 0 0 6.5 12M20 12a8 8 0 0 1-13.7 5.6L4 20v-5h5l-1.6 1.6A5.5 5.5 0 0 0 17.5 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  },

  // Governance (4)
  {
    id: "gov-target",
    label: "전략 목표 · KPI",
    category: "governance",
    paths: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  },
  {
    id: "gov-flag",
    label: "마일스톤 · 관문",
    category: "governance",
    paths: '<path d="M5 20V4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  },
  {
    id: "gov-board",
    label: "경영진 보고",
    category: "governance",
    paths: '<rect x="3" y="4" width="18" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 20l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  },
  {
    id: "gov-check",
    label: "품질 게이트 승인",
    category: "governance",
    paths: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 12.2l2.3 2.3 4.8-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  },
];

export const DOMAIN_ICON_MAP: ReadonlyMap<string, DomainIcon> = new Map(
  DOMAIN_ICONS.map((icon) => [icon.id, icon]),
);

export function getDomainIcon(id?: string): DomainIcon | undefined {
  return id ? DOMAIN_ICON_MAP.get(id) : undefined;
}

/**
 * Render a domain icon positioned at (x, y) with given square size and color.
 * Returns empty string if icon id is unknown.
 */
export function renderDomainIconSvg(
  id: string | undefined,
  x: number,
  y: number,
  size: number,
  color: string,
): string {
  const icon = getDomainIcon(id);
  if (!icon) return "";
  const scale = Number((size / 24).toFixed(4));
  const styled = icon.paths.replaceAll("currentColor", color);
  return `<g data-icon="${icon.id}" transform="translate(${x},${y}) scale(${scale})">${styled}</g>`;
}
