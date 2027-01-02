import { z } from "zod";
import { BrandTokensSchema, ThemeIdSchema } from "./themes.js";
import {
  AnsoffMatrixDataSchema,
  BalancedScorecardDataSchema,
  BcgGrowthShareDataSchema,
  BusinessModelCanvasDataSchema,
  CustomerJourneyDataSchema,
  ErrcGridDataSchema,
  GeMcKinsey9BoxDataSchema,
  McKinsey7SDataSchema,
  PestelAnalysisDataSchema,
  PorterFiveForcesDataSchema,
  RaciMatrixDataSchema,
  SwotMatrixDataSchema,
} from "./schema-consulting-frames.js";

import {
  AgendaSlideDataSchema,
  CoverSlideDataSchema,
  ExecSummaryDataSchema,
  FishboneIshikawaDataSchema,
  KanoModelDataSchema,
  KraljicMatrixDataSchema,
  LeanCanvasDataSchema,
  OkrCascadeDataSchema,
  SectionDividerDataSchema,
  StakeholderMatrixDataSchema,
  ThreeHorizonsDataSchema,
  VrioMatrixDataSchema,
} from "./schema-wave3.js";

export * from "./schema-consulting-frames.js";
export * from "./schema-wave3.js";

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
  speakerNotes: z.string().optional(),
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

export const SlideMasterSchema = z.object({
  companyName: z.string().optional(),
  confidentiality: z
    .enum(["NONE", "INTERNAL", "CONFIDENTIAL", "대외비", "사내한"])
    .default("NONE"),
  pptxFontFace: z
    .enum(["Malgun Gothic", "Pretendard", "NanumGothic", "Calibri"])
    .default("Malgun Gothic"),
  footerRightPrefix: z.string().optional(),
});

export type SlideMaster = z.infer<typeof SlideMasterSchema>;

export const FlowchartDataSchema = z.object({
  nodes: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        sublabel: z.string().optional(),
        shape: z.enum(["start", "process", "decision", "end"]),
        focal: z.boolean().optional(),
        col: z.number().int().min(0).max(5),
        row: z.number().int().min(0).max(3),
      }),
    )
    .min(2)
    .max(12),
  edges: z.array(
    z.object({
      from: z.string().min(1),
      to: z.string().min(1),
      label: z.string().optional(),
      style: z.enum(["default", "accent", "alert"]).optional(),
    }),
  ),
});

export const SequenceDataSchema = z.object({
  actors: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        role: z.string().optional(),
        focal: z.boolean().optional(),
      }),
    )
    .min(2)
    .max(6),
  messages: z
    .array(
      z.object({
        from: z.string().min(1),
        to: z.string().min(1),
        label: z.string().min(1),
        style: z.enum(["sync", "async", "return", "accent"]).optional(),
      }),
    )
    .min(1)
    .max(10),
});

export const GanttDataSchema = z.object({
  periods: z.array(z.string().min(1)).min(3).max(12),
  todayIndex: z.number().min(0).optional(),
  tasks: z
    .array(
      z.object({
        id: z.string().min(1),
        group: z.string().min(1),
        name: z.string().min(1),
        start: z.number().min(0),
        duration: z.number().positive(),
        tone: z.enum(["navy", "accent", "positive", "muted"]).optional(),
        milestone: z.boolean().optional(),
      }),
    )
    .min(1)
    .max(10),
});

export const OrgChartDataSchema = z.object({
  root: z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    role: z.string().min(1),
    headcount: z.string().optional(),
    focal: z.boolean().optional(),
  }),
  units: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        role: z.string().min(1),
        headcount: z.string().optional(),
        focal: z.boolean().optional(),
        teams: z
          .array(
            z.object({
              name: z.string().min(1),
              desc: z.string().optional(),
              headcount: z.string().optional(),
            }),
          )
          .max(4),
      }),
    )
    .min(2)
    .max(4),
});

export const BarChartDataSchema = z.object({
  orientation: z.enum(["horizontal", "vertical"]).default("horizontal"),
  unit: z.string().min(1),
  targetValue: z.number().optional(),
  targetLabel: z.string().optional(),
  items: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.number(),
        sublabel: z.string().optional(),
        focal: z.boolean().optional(),
      }),
    )
    .min(2)
    .max(10),
});

export const LoopDataSchema = z.object({
  hub: z.object({
    title: z.string().min(1),
    subtitle: z.string().min(1),
  }),
  stations: z
    .array(
      z.object({
        num: z.string().min(1),
        title: z.string().min(1),
        desc: z.string().min(1),
        focal: z.boolean().optional(),
        writebackLabel: z.string().optional(),
      }),
    )
    .min(3)
    .max(6),
});

export const BrandLockSchema = z.object({
  enabled: z.boolean().default(false),
  orgName: z.string().optional(),
  lockTheme: ThemeIdSchema.optional(),
  allowedColors: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).optional(),
});

export type BrandLock = z.infer<typeof BrandLockSchema>;

export const TimelineDataSchema = z.object({
  phases: z
    .array(
      z.object({
        id: z.string().min(1),
        period: z.string().min(1),
        title: z.string().min(1),
        milestone: z.string().min(1),
        kpi: z.string().optional(),
        icon: z.string().optional(),
        focal: z.boolean().optional(),
        items: z.array(z.string().min(1)).min(1).max(4),
      }),
    )
    .min(3)
    .max(5),
});

export const FunnelDataSchema = z.object({
  unit: z.string().min(1),
  stages: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        value: z.number().positive(),
        sublabel: z.string().optional(),
        conversionNote: z.string().optional(),
        focal: z.boolean().optional(),
      }),
    )
    .min(3)
    .max(6),
});

export const SwimlaneDataSchema = z.object({
  lanes: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        role: z.string().optional(),
        focal: z.boolean().optional(),
      }),
    )
    .min(2)
    .max(4),
  steps: z
    .array(
      z.object({
        id: z.string().min(1),
        laneId: z.string().min(1),
        col: z.number().int().min(0).max(4),
        title: z.string().min(1),
        sublabel: z.string().optional(),
        icon: z.string().optional(),
        focal: z.boolean().optional(),
      }),
    )
    .min(2)
    .max(12),
  handoffs: z.array(
    z.object({
      from: z.string().min(1),
      to: z.string().min(1),
      label: z.string().optional(),
      style: z.enum(["default", "accent"]).optional(),
    }),
  ),
});

export const KpiDashboardDataSchema = z.object({
  periodLabel: z.string().min(1),
  kpis: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        value: z.string().min(1),
        unit: z.string().optional(),
        delta: z.string().min(1),
        status: z.enum(["positive", "warn", "alert", "neutral"]).default("positive"),
        progress: z.number().min(0).max(100),
        target: z.string().optional(),
        icon: z.string().optional(),
        focal: z.boolean().optional(),
      }),
    )
    .min(3)
    .max(6),
  summaryBanner: z.object({
    title: z.string().min(1),
    desc: z.string().min(1),
  }),
});

export const ComparisonTableDataSchema = z.object({
  columns: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        sublabel: z.string().optional(),
        recommended: z.boolean().optional(),
      }),
    )
    .min(2)
    .max(4),
  rows: z
    .array(
      z.object({
        feature: z.string().min(1),
        category: z.string().optional(),
        cells: z
          .array(
            z.object({
              status: z.enum(["full", "partial", "none", "text"]),
              text: z.string().min(1),
            }),
          )
          .min(2)
          .max(4),
      }),
    )
    .min(3)
    .max(7),
  summaryNote: z.string().optional(),
});

export const RiskHeatmapDataSchema = z.object({
  xAxisLabel: z.string().default("재무 · 사업 영향도 (Impact)"),
  yAxisLabel: z.string().default("발생 가능성 (Likelihood)"),
  levels: z.tuple([z.string(), z.string(), z.string()]).default(["낮음 (Low)", "중간 (Med)", "높음 (High)"]),
  risks: z
    .array(
      z.object({
        id: z.string().min(1),
        code: z.string().min(1),
        title: z.string().min(1),
        mitigation: z.string().min(1),
        impact: z.union([z.literal(1), z.literal(2), z.literal(3)]),
        likelihood: z.union([z.literal(1), z.literal(2), z.literal(3)]),
        focal: z.boolean().optional(),
      }),
    )
    .min(3)
    .max(8),
});

export const PyramidHierarchyDataSchema = z.object({
  tiers: z
    .array(
      z.object({
        id: z.string().min(1),
        levelTag: z.string().min(1),
        title: z.string().min(1),
        subtitle: z.string().min(1),
        kpi: z.string().min(1),
        focal: z.boolean().optional(),
      }),
    )
    .min(3)
    .max(5),
});

export const VennSynergyDataSchema = z.object({
  centerTitle: z.string().min(1),
  centerSubtitle: z.string().min(1),
  circles: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        subtitle: z.string().min(1),
        bullets: z.array(z.string().min(1)).min(1).max(3),
        focal: z.boolean().optional(),
      }),
    )
    .min(2)
    .max(3),
  outcomeBanner: z.string().optional(),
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
  SlideBaseSchema.extend({
    kind: z.literal("flowchart"),
    data: FlowchartDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("sequence"),
    data: SequenceDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("gantt"),
    data: GanttDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("org-chart"),
    data: OrgChartDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("bar-chart"),
    data: BarChartDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("loop"),
    data: LoopDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("timeline"),
    data: TimelineDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("funnel"),
    data: FunnelDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("swimlane"),
    data: SwimlaneDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("kpi-dashboard"),
    data: KpiDashboardDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("comparison-table"),
    data: ComparisonTableDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("risk-heatmap"),
    data: RiskHeatmapDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("pyramid-hierarchy"),
    data: PyramidHierarchyDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("venn-synergy"),
    data: VennSynergyDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("swot-matrix"),
    data: SwotMatrixDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("ge-mckinsey-9box"),
    data: GeMcKinsey9BoxDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("porter-five-forces"),
    data: PorterFiveForcesDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("ansoff-matrix"),
    data: AnsoffMatrixDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("bcg-growth-share"),
    data: BcgGrowthShareDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("mckinsey-7s"),
    data: McKinsey7SDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("pestel-analysis"),
    data: PestelAnalysisDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("business-model-canvas"),
    data: BusinessModelCanvasDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("balanced-scorecard"),
    data: BalancedScorecardDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("errc-grid"),
    data: ErrcGridDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("raci-matrix"),
    data: RaciMatrixDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("customer-journey"),
    data: CustomerJourneyDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("cover-slide"),
    data: CoverSlideDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("agenda-slide"),
    data: AgendaSlideDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("section-divider"),
    data: SectionDividerDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("exec-summary"),
    data: ExecSummaryDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("kano-model"),
    data: KanoModelDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("kraljic-matrix"),
    data: KraljicMatrixDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("lean-canvas"),
    data: LeanCanvasDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("three-horizons"),
    data: ThreeHorizonsDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("vrio-matrix"),
    data: VrioMatrixDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("fishbone-ishikawa"),
    data: FishboneIshikawaDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("stakeholder-matrix"),
    data: StakeholderMatrixDataSchema,
  }),
  SlideBaseSchema.extend({
    kind: z.literal("okr-cascade"),
    data: OkrCascadeDataSchema,
  }),
]);

export type SlideSpec = z.infer<typeof SlideSpecSchema>;
export type DiagramKind = SlideSpec["kind"];

export type DiagramGroup =
  | "strategy"
  | "market"
  | "org"
  | "architecture"
  | "data"
  | "structure";

export const DIAGRAM_KINDS: ReadonlyArray<{
  kind: DiagramKind;
  label: string;
  description: string;
  category: "consulting" | "architecture" | "data";
  group: DiagramGroup;
  useCase: string;
}> = [
  { kind: "cover-slide", label: "보고서 표지 (Cover)", description: "임원 보고서 메인 타이틀·핵심 수치 요약", category: "consulting", group: "structure", useCase: "임원 보고 오프닝" },
  { kind: "agenda-slide", label: "보고서 목차 (Agenda)", description: "장별 흐름·페이지 범위·핵심 챕터 강조", category: "consulting", group: "structure", useCase: "보고서 구성 안내" },
  { kind: "section-divider", label: "섹션 간지 (Divider)", description: "챕터 전환 및 핵심 질문 3가지 제시", category: "consulting", group: "structure", useCase: "챕터 전환" },
  { kind: "exec-summary", label: "임원 요약 (SCQA)", description: "핵심 결론·재무 효과·3대 실행축 1장 요약", category: "consulting", group: "structure", useCase: "이사회 1장 요약" },
  { kind: "as-is-to-be", label: "As-Is → To-Be", description: "현행 병목과 목표 플랫폼 대비", category: "consulting", group: "strategy", useCase: "현황 진단" },
  { kind: "quadrant", label: "2×2 포트폴리오", description: "우선순위 매트릭스 및 투자 배분", category: "consulting", group: "strategy", useCase: "우선순위 선정" },
  { kind: "roadmap-waterfall", label: "로드맵 & Waterfall", description: "단계별 추진계획 및 손익 브리지", category: "consulting", group: "data", useCase: "재무 효과 입증" },
  { kind: "value-chain", label: "가치사슬 (Value Chain)", description: "지원·본원적 활동과 마진 매핑", category: "consulting", group: "strategy", useCase: "원가·가치 분석" },
  { kind: "issue-tree", label: "MECE 로직트리", description: "목표 분해 및 조직별 KPI 연결", category: "consulting", group: "strategy", useCase: "문제 구조 분해" },
  { kind: "harvey-matrix", label: "Harvey Ball 대안평가", description: "가중 기준별 최적 대안 비교", category: "consulting", group: "strategy", useCase: "의사결정 대안 비교" },
  { kind: "architecture", label: "시스템 아키텍처", description: "존·노드·직교 커넥터 토폴로지", category: "architecture", group: "architecture", useCase: "IT 구조 설계" },
  { kind: "flowchart", label: "프로세스 플로우차트", description: "의사결정 분기 및 승인 흐름", category: "architecture", group: "architecture", useCase: "업무 흐름 설계" },
  { kind: "sequence", label: "시퀀스 다이어그램", description: "시스템 간 시간순 메시지 흐름", category: "architecture", group: "architecture", useCase: "API 연동 설계" },
  { kind: "gantt", label: "간트 일정표 (Gantt)", description: "워크스트림별 일정·마일스톤", category: "data", group: "data", useCase: "일정·마일스톤 관리" },
  { kind: "org-chart", label: "거버넌스 조직도", description: "추진단·본부·CoE 역할 계층", category: "consulting", group: "org", useCase: "조직·추진체계" },
  { kind: "bar-chart", label: "데이터 막대 차트", description: "CSV 바인딩 성과·KPI 비교", category: "data", group: "data", useCase: "정량 성과 비교" },
  { kind: "loop", label: "플라이휠 루프 (Loop)", description: "중앙 공유 허브 선순환 구조", category: "consulting", group: "market", useCase: "성장 선순환" },
  { kind: "timeline", label: "마일스톤 타임라인", description: "단계별 핵심 관문과 KPI 로드맵", category: "consulting", group: "org", useCase: "중장기 로드맵" },
  { kind: "funnel", label: "전환 퍼널 (Funnel)", description: "단계별 전환율·이탈 병목 분석", category: "data", group: "data", useCase: "전환 병목 분석" },
  { kind: "swimlane", label: "부서 간 스윔레인", description: "조직 레인별 역할·핸드오프 프로세스", category: "architecture", group: "architecture", useCase: "부서 협업 프로세스" },
  { kind: "kpi-dashboard", label: "경영진 KPI 스코어카드", description: "핵심 지표 타일·목표 달성률 대시보드", category: "data", group: "data", useCase: "KPI 성과 점검" },
  { kind: "comparison-table", label: "경쟁·대안 비교표", description: "기능·비용·보안 체크 매트릭스", category: "consulting", group: "market", useCase: "경쟁사 비교" },
  { kind: "risk-heatmap", label: "리스크 히트맵 (3×3)", description: "발생가능성×영향도 리스크·대응안", category: "consulting", group: "org", useCase: "리스크 통제" },
  { kind: "pyramid-hierarchy", label: "전략 피라미드", description: "비전·전략·실행·기반 계층 구조", category: "consulting", group: "strategy", useCase: "비전·전략 정렬" },
  { kind: "venn-synergy", label: "시너지 벤다이어그램", description: "핵심 역량 교집합·융합 가치 도식", category: "consulting", group: "strategy", useCase: "융합 시너지" },
  { kind: "swot-matrix", label: "SWOT & TOWS 분석", description: "강점·약점·기회·위협 및 교차 대응전략", category: "consulting", group: "strategy", useCase: "내외부 전략 진단" },
  { kind: "ge-mckinsey-9box", label: "GE-McKinsey 9-Box", description: "시장매력도×사업경쟁력 3×3 포트폴리오", category: "consulting", group: "strategy", useCase: "사업 포트폴리오" },
  { kind: "porter-five-forces", label: "Porter 5 Forces", description: "산업 경쟁강도·진입·대체·교섭력 구조", category: "consulting", group: "market", useCase: "산업 경쟁 분석" },
  { kind: "ansoff-matrix", label: "Ansoff 성장 매트릭스", description: "시장침투·제품개발·시장개척·다각화", category: "consulting", group: "strategy", useCase: "성장 전략" },
  { kind: "bcg-growth-share", label: "BCG 성장-점유율 매트릭스", description: "Star·Cash Cow·Question Mark·Dog", category: "consulting", group: "strategy", useCase: "현금흐름 포트폴리오" },
  { kind: "mckinsey-7s", label: "McKinsey 7S 조직정렬", description: "공유가치 중심 Hard S·Soft S 연계 진단", category: "consulting", group: "org", useCase: "조직 정렬 진단" },
  { kind: "pestel-analysis", label: "PESTEL 거시환경 분석", description: "정치·경제·사회·기술·환경·법률 6대 동인", category: "consulting", group: "market", useCase: "거시환경 분석" },
  { kind: "business-model-canvas", label: "비즈니스 모델 캔버스 (BMC)", description: "Osterwalder 9블록 사업모델 설계도", category: "consulting", group: "market", useCase: "신사업 모델 설계" },
  { kind: "balanced-scorecard", label: "Balanced Scorecard (BSC)", description: "재무·고객·프로세스·학습 4대 관점 전략지도", category: "consulting", group: "org", useCase: "전략 KPI 정렬" },
  { kind: "errc-grid", label: "블루오션 ERRC 그리드", description: "제거·감소·증가·창조 4액션 가치혁신", category: "consulting", group: "market", useCase: "가치 혁신" },
  { kind: "raci-matrix", label: "RACI 역할 책임표", description: "산출물별 실행(R)·책임(A)·협의(C)·공유(I)", category: "consulting", group: "org", useCase: "책임·권한 정의" },
  { kind: "customer-journey", label: "고객 여정 지도 (CJM)", description: "단계별 접점·감정곡선·페인포인트·기회", category: "consulting", group: "market", useCase: "고객 경험 개선" },
  { kind: "kano-model", label: "Kano 고객만족 모델", description: "기본·성능·매력 3곡선 기반 기능 우선순위", category: "consulting", group: "market", useCase: "제품 우선순위" },
  { kind: "kraljic-matrix", label: "Kraljic 구매 매트릭스", description: "공급리스크×수익영향 4분면 조달 전략", category: "consulting", group: "strategy", useCase: "구매·SCM 전략" },
  { kind: "lean-canvas", label: "Lean Canvas (9블록)", description: "문제·해결·UVP·핵심지표 신사업 검증 보드", category: "consulting", group: "market", useCase: "신사업 PMF 검증" },
  { kind: "three-horizons", label: "McKinsey 3 Horizons", description: "H1 방어·H2 스케일업·H3 미래옵션 성장지평", category: "consulting", group: "strategy", useCase: "중장기 성장지평" },
  { kind: "vrio-matrix", label: "VRIO 핵심역량 분석", description: "가치·희소·모방난이·조직화 경쟁우위 판정", category: "consulting", group: "strategy", useCase: "핵심역량 평가" },
  { kind: "fishbone-ishikawa", label: "Ishikawa 피시본 (6M)", description: "6대 영역 근본원인 구조화 다이어그램", category: "consulting", group: "org", useCase: "근본원인 분석" },
  { kind: "stakeholder-matrix", label: "이해관계자 매트릭스", description: "권력×관심도 4분면별 변화관리·소통 전략", category: "consulting", group: "org", useCase: "거버넌스·실행" },
  { kind: "okr-cascade", label: "OKR 전략 캐스케이딩", description: "전사 Objective → 핵심결과(KR) → 실행과제 정렬", category: "consulting", group: "strategy", useCase: "이사회 보고" },
];

export const DeckIRSchema = z.object({
  version: z.literal("1.0"),
  title: z.string().min(1),
  theme: ThemeIdSchema,
  master: SlideMasterSchema.optional(),
  brandLock: BrandLockSchema.optional(),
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
export type FlowchartData = z.infer<typeof FlowchartDataSchema>;
export type SequenceData = z.infer<typeof SequenceDataSchema>;
export type GanttData = z.infer<typeof GanttDataSchema>;
export type OrgChartData = z.infer<typeof OrgChartDataSchema>;
export type BarChartData = z.infer<typeof BarChartDataSchema>;
export type LoopData = z.infer<typeof LoopDataSchema>;
export type TimelineData = z.infer<typeof TimelineDataSchema>;
export type FunnelData = z.infer<typeof FunnelDataSchema>;
export type SwimlaneData = z.infer<typeof SwimlaneDataSchema>;
export type KpiDashboardData = z.infer<typeof KpiDashboardDataSchema>;
export type ComparisonTableData = z.infer<typeof ComparisonTableDataSchema>;
export type RiskHeatmapData = z.infer<typeof RiskHeatmapDataSchema>;
export type PyramidHierarchyData = z.infer<typeof PyramidHierarchyDataSchema>;
export type VennSynergyData = z.infer<typeof VennSynergyDataSchema>;
