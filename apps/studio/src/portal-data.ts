import {
  CONSULTING_KR_SAMPLE_DECK,
  ENTERPRISE_17_SAMPLE_DECK,
  EXTENDED_13_SAMPLE_DECK,
  MASTER_21_SAMPLE_DECK,
  type DeckIR,
} from "@diagram-design/ir";
import {
  buildArchitectureFromManifests,
  type RepoPackageManifest,
} from "@diagram-design/exporter/repo-arch";

export const WORKSPACE_MANIFESTS: ReadonlyArray<RepoPackageManifest> = [
  {
    name: "@diagram-design/studio",
    path: "apps/studio",
    layer: "app",
    description: "통합 웹 포털 · 21종 갤러리 · 3-Way 인터랙티브 스튜디오",
    dependencies: [
      "@diagram-design/ir",
      "@diagram-design/layout",
      "@diagram-design/qa",
      "@diagram-design/exporter",
    ],
  },
  {
    name: "@diagram-design/api",
    path: "apps/api",
    layer: "app",
    description: "헤드리스 REST API (렌더·QA·Auto-Fix·스토리라인·POTX·PPTX)",
    dependencies: [
      "@diagram-design/ir",
      "@diagram-design/layout",
      "@diagram-design/qa",
      "@diagram-design/exporter",
    ],
  },
  {
    name: "@diagram-design/mcp-server",
    path: "packages/mcp-server",
    layer: "service",
    description: "공식 stdio MCP 서버 (14개 AI 에이전트 디자인 도구)",
    dependencies: [
      "@diagram-design/ir",
      "@diagram-design/layout",
      "@diagram-design/qa",
      "@diagram-design/exporter",
    ],
  },
  {
    name: "@diagram-design/exporter",
    path: "packages/exporter",
    layer: "package",
    description: "편집 가능 PPTX · Native OOXML 차트 · Figma Handoff · Repo-to-IR",
    dependencies: ["@diagram-design/ir", "@diagram-design/layout"],
  },
  {
    name: "@diagram-design/qa",
    path: "packages/qa",
    layer: "package",
    description: "WCAG AA 명암비 · Brand Lock · 기하학/수치 검산 · 원클릭 Auto-Fix",
    dependencies: ["@diagram-design/ir", "@diagram-design/layout"],
  },
  {
    name: "@diagram-design/layout",
    path: "packages/layout",
    layer: "package",
    description: "4px 그리드 · 한/영 폭 메트릭 · r=8 직교 라우터 · 21종 SVG 컴파일러",
    dependencies: ["@diagram-design/ir"],
  },
  {
    name: "@diagram-design/ir",
    path: "packages/ir",
    layer: "package",
    description: "21종 Zod IR 스키마 · 7종 테마 · 32종 아이콘 · POTX · 스토리라인",
    dependencies: [],
  },
];

export const LIVING_ARCH_RESULT = buildArchitectureFromManifests({
  repoName: "diagram-design",
  branch: "main",
  packages: [...WORKSPACE_MANIFESTS],
});

export interface PresetDeckCard {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  slideCount: number;
  deck: DeckIR;
  featuredIndex: number;
}

export const PRESET_DECKS: ReadonlyArray<PresetDeckCard> = [
  {
    id: "master-21",
    tag: "마스터 풀 덱",
    title: "엔터프라이즈 21종 풀 덱",
    subtitle: "전략·아키텍처·데이터·리스크·비교표·피라미드 전 유형 수록",
    slideCount: MASTER_21_SAMPLE_DECK.slides.length,
    deck: MASTER_21_SAMPLE_DECK,
    featuredIndex: 0,
  },
  {
    id: "enterprise-17",
    tag: "브랜드 잠금",
    title: "엔터프라이즈 DX 거버넌스 덱",
    subtitle: "타임라인·퍼널·스윔레인·KPI 대시보드와 기업 CI 잠금",
    slideCount: ENTERPRISE_17_SAMPLE_DECK.slides.length,
    deck: ENTERPRISE_17_SAMPLE_DECK,
    featuredIndex: 16,
  },
  {
    id: "extended-13",
    tag: "데이터 연동",
    title: "실시간 데이터 · 마스터 13종",
    subtitle: "CSV 연동 막대차트·간트·조직도·플라이휠과 대외비 마스터",
    slideCount: EXTENDED_13_SAMPLE_DECK.slides.length,
    deck: EXTENDED_13_SAMPLE_DECK,
    featuredIndex: 11,
  },
  {
    id: "consulting-7",
    tag: "임원 보고 표준",
    title: "컨설팅 핵심 보고서 7종",
    subtitle: "As-Is/To-Be, 2×2 포트폴리오, 수익 브리지, 가치사슬, 로직트리",
    slideCount: CONSULTING_KR_SAMPLE_DECK.slides.length,
    deck: CONSULTING_KR_SAMPLE_DECK,
    featuredIndex: 2,
  },
  {
    id: "living-arch",
    tag: "자동 추출",
    title: "리포지토리 아키텍처 맵",
    subtitle: "모노레포 모듈 의존성에서 자동 정리된 실시간 시스템 구조도",
    slideCount: LIVING_ARCH_RESULT.deck.slides.length,
    deck: LIVING_ARCH_RESULT.deck,
    featuredIndex: 0,
  },
];
