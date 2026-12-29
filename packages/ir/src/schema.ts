import { z } from "zod";
import { BrandTokensSchema, ThemeIdSchema } from "./themes.js";

export const SlideChromeSchema = z.object({
  kicker: z.string().min(1),
  badge: z.string().optional(),
  actionTitle: z.string().min(1),
  highlightPhrase: z.string().optional(),
  takeaways: z
    .array(
      z.object({
        lead: z.string().min(1),
        text: z.string().min(1),
      }),
    )
    .max(4)
    .optional(),
  source: z.string().optional(),
  note: z.string().optional(),
  pageNumber: z.string().optional(),
});

export type SlideChrome = z.infer<typeof SlideChromeSchema>;

export const LayoutOverrideSchema = z.object({
  dx: z.number().optional(),
  dy: z.number().optional(),
  dw: z.number().optional(),
  dh: z.number().optional(),
});

export type LayoutOverride = z.infer<typeof LayoutOverrideSchema>;

export const AsIsToBeDataSchema = z.object({
  leftTitle: z.string().min(1),
  leftBadge: z.string().min(1),
  rightTitle: z.string().min(1),
  rightBadge: z.string().min(1),
  leftSources: z
    .array(z.object({ name: z.string().min(1), sub: z.string() }))
    .min(1)
    .max(4),
  leftPainPoint: z.object({
    tag: z.string().min(1),
    title: z.string().min(1),
    sub: z.string(),
  }),
  leftProcess: z.object({
    title: z.string().min(1),
    sub: z.string(),
  }),
  leftImpact: z.string().min(1),
  centerDrivers: z
    .array(
      z.object({
        num: z.string().min(1),
        title: z.string().min(1),
        sub: z.string(),
        tone: z.enum(["accent", "positive"]).optional(),
      }),
    )
    .min(1)
    .max(3),
  rightTop: z.object({
    title: z.string().min(1),
    sub: z.string(),
  }),
  rightCore: z.object({
    tag: z.string().min(1),
    title: z.string().min(1),
    sub: z.string(),
  }),
  rightApps: z
    .array(
      z.object({
        title: z.string().min(1),
        sub: z.string(),
        tone: z.enum(["navy", "positive"]).optional(),
      }),
    )
    .min(1)
    .max(3),
  rightGovernance: z.string().min(1),
  arrowLabels: z
    .object({
      left: z.string().optional(),
      right: z.string().optional(),
    })
    .optional(),
});

export const QuadrantDataSchema = z.object({
  xAxis: z.object({ left: z.string().min(1), right: z.string().min(1) }),
  yAxis: z.object({ top: z.string().min(1), bottom: z.string().min(1) }),
  quadrants: z
    .array(
      z.object({
        id: z.enum(["q1", "q2", "q3", "q4"]),
        tag: z.string().min(1),
        title: z.string().min(1),
        subtitle: z.string().optional(),
        focal: z.boolean().optional(),
        items: z.array(z.string().min(1)).max(6),
        footerNote: z.string().optional(),
      }),
    )
    .length(4),
  sidebar: z
    .object({
      title: z.string().min(1),
      bars: z
        .array(
          z.object({
            label: z.string().min(1),
            shareText: z.string().min(1),
            percent: z.number().min(0).max(100),
            tone: z.enum(["accent", "navy", "muted"]),
          }),
        )
        .min(1)
        .max(4),
      metrics: z
        .array(
          z.object({
            label: z.string().min(1),
            value: z.string().min(1),
            tone: z.enum(["navy", "positive"]).optional(),
          }),
        )
        .max(2),
      payback: z
        .object({
          label: z.string().min(1),
          value: z.string().min(1),
        })
        .optional(),
    })
    .optional(),
});

export const RoadmapWaterfallDataSchema = z.object({
  roadmapTitle: z.string().min(1),
  phases: z
    .array(
      z.object({
        tag: z.string().min(1),
        title: z.string().min(1),
        focal: z.boolean().optional(),
        items: z.array(z.string().min(1)).min(1).max(5),
        gateLabel: z.string().min(1),
        gateMetric: z.string().min(1),
        gateValue: z.string().min(1),
        tone: z.enum(["accent", "muted", "positive"]).optional(),
      }),
    )
    .min(2)
    .max(4),
  governanceText: z.string().min(1),
  waterfallTitle: z.string().min(1),
  unit: z.string().min(1),
  summaryPill: z.string().min(1),
  axisFloor: z.number(),
  axisNote: z.string().optional(),
  bars: z
    .array(
      z.object({
        label: z.string().min(1),
        sublabel: z.string(),
        value: z.number(),
        kind: z.enum(["base", "positive", "negative", "total"]),
      }),
    )
    .min(3)
    .max(8),
});

export const ValueChainDataSchema = z.object({
  supportActivities: z
    .array(
      z.object({
        name: z.string().min(1),
        desc: z.string().min(1),
        status: z.string().min(1),
      }),
    )
    .min(1)
    .max(5),
  primaryActivities: z
    .array(
      z.object({
        num: z.string().min(1),
        name: z.string().min(1),
        focal: z.boolean().optional(),
        focusTag: z.string().optional(),
        headline: z.string().min(1),
        bullets: z.array(z.string().min(1)).max(4),
        metric: z.string().min(1),
        metricTone: z.enum(["accent", "positive", "muted"]).optional(),
      }),
    )
    .min(3)
    .max(6),
  margin: z.object({
    title: z.string().min(1),
    value: z.string().min(1),
    subvalue: z.string().min(1),
    focusNote: z.string().min(1),
  }),
});

export const IssueTreeDataSchema = z.object({
  root: z.object({
    tag: z.string().min(1),
    title: z.string().min(1),
    value: z.string().min(1),
    numericValue: z.number().optional(),
  }),
  axes: z
    .array(
      z.object({
        tag: z.string().min(1),
        title: z.string().min(1),
        value: z.string().min(1),
        numericValue: z.number().optional(),
        focal: z.boolean().optional(),
        drivers: z
          .array(
            z.object({
              title: z.string().min(1),
              desc: z.string().min(1),
              value: z.string().min(1),
              numericValue: z.number().optional(),
              actionTitle: z.string().min(1),
              actionDesc: z.string().min(1),
              ownerSchedule: z.string().min(1),
            }),
          )
          .min(1)
          .max(3),
      }),
    )
    .min(2)
    .max(3),
  verificationNote: z.string().optional(),
});

export const HarveyMatrixDataSchema = z.object({
  options: z
    .array(
      z.object({
        name: z.string().min(1),
        sub: z.string().min(1),
        recommended: z.boolean().optional(),
        summaryNote: z.string().min(1),
      }),
    )
    .min(2)
    .max(4),
  criteria: z
    .array(
      z.object({
        name: z.string().min(1),
        weight: z.number().positive(),
        scores: z
          .array(
            z.object({
              level: z.union([
                z.literal(25),
                z.literal(50),
                z.literal(75),
                z.literal(100),
              ]),
              text: z.string().min(1),
            }),
          )
          .min(2)
          .max(4),
        rationale: z.string().min(1),
      }),
    )
    .min(2)
    .max(8),
  recommendationBanner: z.object({
    title: z.string().min(1),
    desc: z.string().min(1),
  }),
});

export const ArchitectureDataSchema = z.object({
  zones: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        colStart: z.number().int().min(0).max(5),
        colEnd: z.number().int().min(0).max(5),
        rowStart: z.number().int().min(0).max(3),
        rowEnd: z.number().int().min(0).max(3),
      }),
    )
    .optional(),
  nodes: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        sublabel: z.string().optional(),
        tag: z.string().optional(),
        kind: z.enum([
          "focal",
          "backend",
          "store",
          "external",
          "input",
          "optional",
          "security",
        ]),
        col: z.number().int().min(0).max(5),
        row: z.number().int().min(0).max(3),
      }),
    )
    .min(1)
    .max(12),
  edges: z.array(
    z.object({
      from: z.string().min(1),
      to: z.string().min(1),
      label: z.string().optional(),
      style: z.enum(["default", "accent", "link"]).optional(),
      dashed: z.boolean().optional(),
    }),
  ),
});

const SlideBaseSchema = z.object({
  id: z.string().min(1),
  format: z.enum(["slide-16x9", "editorial"]).default("slide-16x9"),
  chrome: SlideChromeSchema.optional(),
  layoutOverrides: z.record(z.string(), LayoutOverrideSchema).optional(),
});

export const SlideSpecSchema = z.discriminatedUnion("kind", [
  SlideBaseSchema.extend({
    kind: z.literal("as-is-to-be"),
    data: AsIsToBeDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("quadrant"),
    data: QuadrantDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("roadmap-waterfall"),
    data: RoadmapWaterfallDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("value-chain"),
    data: ValueChainDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("issue-tree"),
    data: IssueTreeDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("harvey-matrix"),
    data: HarveyMatrixDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("architecture"),
    data: ArchitectureDataSchema,
  }),
]);

export type SlideSpec = z.infer<typeof SlideSpecSchema>;
export type DiagramKind = SlideSpec["kind"];

export const DIAGRAM_KINDS: ReadonlyArray<{
  kind: DiagramKind;
  label: string;
  description: string;
  category: "consulting" | "architecture";
}> = [
  { kind: "as-is-to-be", label: "As-Is → To-Be", description: "현행 병목과 목표 플랫폼 대비", category: "consulting" },
  { kind: "quadrant", label: "2×2 포트폴리오", description: "우선순위 매트릭스 및 투자 배분", category: "consulting" },
  { kind: "roadmap-waterfall", label: "로드맵 & Waterfall", description: "단계별 추진계획 및 손익 브리지", category: "consulting" },
  { kind: "value-chain", label: "가치사슬 (Value Chain)", description: "지원·본원적 활동과 마진 매핑", category: "consulting" },
  { kind: "issue-tree", label: "MECE 로직트리", description: "목표 분해 및 조직별 KPI 연결", category: "consulting" },
  { kind: "harvey-matrix", label: "Harvey Ball 대안평가", description: "가중 기준별 최적 대안 비교", category: "consulting" },
  { kind: "architecture", label: "시스템 아키텍처", description: "존·노드·직교 커넥터 토폴로지", category: "architecture" },
];

export const DeckIRSchema = z.object({
  version: z.literal("1.0"),
  title: z.string().min(1),
  theme: ThemeIdSchema,
  customTokens: BrandTokensSchema.partial().optional(),
  slides: z.array(SlideSpecSchema).min(1),
});

export type DeckIR = z.infer<typeof DeckIRSchema>;
export type AsIsToBeData = z.infer<typeof AsIsToBeDataSchema>;
export type QuadrantData = z.infer<typeof QuadrantDataSchema>;
export type RoadmapWaterfallData = z.infer<typeof RoadmapWaterfallDataSchema>;
export type ValueChainData = z.infer<typeof ValueChainDataSchema>;
export type IssueTreeData = z.infer<typeof IssueTreeDataSchema>;
export type HarveyMatrixData = z.infer<typeof HarveyMatrixDataSchema>;
export type ArchitectureData = z.infer<typeof ArchitectureDataSchema>;
