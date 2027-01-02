import {
  CONSULTING_FRAMES_12_DECK,
  EXECUTIVE_BOARD_DECK,
  MASTER_45_SAMPLE_DECK,
  WAVE3_12_DECK,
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
    id: "executive-board",
    tag: "이사회 완결팩",
    title: "이사회 보고서 완결 8종",
    subtitle: "표지 · 목차 · SCQA 요약 · SWOT · 9-Box · 재무 브리지 · RACI · KPI",
    slideCount: EXECUTIVE_BOARD_DECK.slides.length,
    deck: EXECUTIVE_BOARD_DECK,
    featuredIndex: 2,
  },
  {
    id: "master-45",
    tag: "45종 풀 덱",
    title: "엔터프라이즈 45종 마스터 덱",
    subtitle: "표지·목차부터 MBA 전략·이해관계자·OKR·아키텍처 45종 전 유형 수록",
    slideCount: MASTER_45_SAMPLE_DECK.slides.length,
    deck: MASTER_45_SAMPLE_DECK,
    featuredIndex: 0,
  },
  {
    id: "consulting-frames-12",
    tag: "MBA 전략 12종",
    title: "글로벌 컨설팅 프레임 12종",
    subtitle: "SWOT, GE 9-Box, BCG, Porter 5 Forces, 7S, PESTEL, BMC, BSC, ERRC",
    slideCount: CONSULTING_FRAMES_12_DECK.slides.length,
    deck: CONSULTING_FRAMES_12_DECK,
    featuredIndex: 1,
  },
  {
    id: "wave3-12",
    tag: "신규 12종",
    title: "표지·요약 + 신규 프레임 12종",
    subtitle: "Kano, Kraljic, Lean Canvas, 3 Horizons, VRIO, Fishbone, 이해관계자, OKR",
    slideCount: WAVE3_12_DECK.slides.length,
    deck: WAVE3_12_DECK,
    featuredIndex: 11,
  },
  {
    id: "living-arch",
    tag: "자동 추출",
    title: "리포지토리 아키텍처 맵",
    subtitle: "모노레포 모듈 의존성에서 자동 추출된 실시간 시스템 구조도",
    slideCount: LIVING_ARCH_RESULT.deck.slides.length,
    deck: LIVING_ARCH_RESULT.deck,
    featuredIndex: 0,
  },
];
