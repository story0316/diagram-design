import {
  CONSULTING_FRAMES_12_DECK,
  CONSULTING_KR_SAMPLE_DECK,
  ENTERPRISE_17_SAMPLE_DECK,
  MASTER_33_SAMPLE_DECK,
  type DeckIR,
} from "@diagram-design/ir";
import { buildArchitectureFromManifests, type RepoPackageManifest } from "@diagram-design/exporter/repo-arch";

export const WORKSPACE_MANIFESTS: ReadonlyArray<RepoPackageManifest> = [
  {
    name: "@diagram-design/ir",
    path: "packages/ir",
    dependencies: [],
    layer: "package",
  },
  {
    name: "@diagram-design/layout",
    path: "packages/layout",
    dependencies: ["@diagram-design/ir"],
    layer: "package",
  },
  {
    name: "@diagram-design/qa",
    path: "packages/qa",
    dependencies: ["@diagram-design/ir", "@diagram-design/layout"],
    layer: "package",
  },
  {
    name: "@diagram-design/exporter",
    path: "packages/exporter",
    dependencies: ["@diagram-design/ir", "@diagram-design/layout"],
    layer: "package",
  },
  {
    name: "@diagram-design/mcp-server",
    path: "packages/mcp-server",
    dependencies: [
      "@diagram-design/ir",
      "@diagram-design/layout",
      "@diagram-design/qa",
      "@diagram-design/exporter",
    ],
    layer: "service",
  },
  {
    name: "@diagram-design/api",
    path: "apps/api",
    dependencies: [
      "@diagram-design/ir",
      "@diagram-design/layout",
      "@diagram-design/qa",
      "@diagram-design/exporter",
    ],
    layer: "app",
  },
  {
    name: "@diagram-design/studio",
    path: "apps/studio",
    dependencies: [
      "@diagram-design/ir",
      "@diagram-design/layout",
      "@diagram-design/qa",
      "@diagram-design/exporter",
    ],
    layer: "app",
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
    id: "master-33",
    tag: "마스터 풀 덱",
    title: "엔터프라이즈 33종 풀 덱",
    subtitle: "MBA 경영전략·컨설팅·아키텍처·데이터·KPI 33종 전 유형 수록",
    slideCount: MASTER_33_SAMPLE_DECK.slides.length,
    deck: MASTER_33_SAMPLE_DECK,
    featuredIndex: 0,
  },
  {
    id: "consulting-frames-12",
    tag: "경영전략 12종",
    title: "MBA · 전략 프레임워크 12종",
    subtitle: "SWOT, GE 9-Box, BCG, Porter 5 Forces, 7S, PESTEL, BMC, BSC, ERRC",
    slideCount: CONSULTING_FRAMES_12_DECK.slides.length,
    deck: CONSULTING_FRAMES_12_DECK,
    featuredIndex: 1,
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
