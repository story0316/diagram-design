import { z } from "zod";

/**
 * 22. SWOT Analysis & TOWS Strategic Response Matrix
 */
export const SwotMatrixDataSchema = z.object({
  strengths: z.object({
    title: z.string().default("강점 (Strengths)"),
    items: z.array(z.string().min(1)).min(2).max(5),
  }),
  weaknesses: z.object({
    title: z.string().default("약점 (Weaknesses)"),
    items: z.array(z.string().min(1)).min(2).max(5),
  }),
  opportunities: z.object({
    title: z.string().default("기회 (Opportunities)"),
    items: z.array(z.string().min(1)).min(2).max(5),
  }),
  threats: z.object({
    title: z.string().default("위협 (Threats)"),
    items: z.array(z.string().min(1)).min(2).max(5),
  }),
  towsStrategies: z
    .array(
      z.object({
        code: z.enum(["SO", "WO", "ST", "WT"]),
        text: z.string().min(1),
      }),
    )
    .max(4)
    .optional(),
});

/**
 * 23. GE-McKinsey / BCG 9-Box Portfolio Matrix (3x3 Industry Attractiveness x Business Strength)
 */
export const GeMcKinsey9BoxDataSchema = z.object({
  xAxisLabel: z.string().min(1),
  yAxisLabel: z.string().min(1),
  xLevels: z.tuple([z.string(), z.string(), z.string()]),
  yLevels: z.tuple([z.string(), z.string(), z.string()]),
  units: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        strength: z.number().min(0.1).max(3.0), // 3.0 = left/strong, 0.1 = right/weak
        attractiveness: z.number().min(0.1).max(3.0), // 3.0 = top/high, 0.1 = bottom/low
        revenueLabel: z.string().min(1),
        size: z.enum(["sm", "md", "lg"]),
        zone: z.enum(["invest", "select", "harvest"]),
      }),
    )
    .min(2)
    .max(10),
  zoneLabels: z
    .object({
      invest: z.string().default("집중 투자 · 성장"),
      select: z.string().default("선택적 육성 · 유지"),
      harvest: z.string().default("수확 · 구조조정"),
    })
    .optional(),
});

/**
 * 24. Porter's Five Forces Industry Structure Analysis
 */
const PorterForceSchema = z.object({
  title: z.string().min(1),
  level: z.enum(["high", "medium", "low"]),
  score: z.number().int().min(1).max(5),
  drivers: z.array(z.string().min(1)).min(1).max(3),
});

export const PorterFiveForcesDataSchema = z.object({
  rivalry: PorterForceSchema,
  newEntrants: PorterForceSchema,
  substitutes: PorterForceSchema,
  supplierPower: PorterForceSchema,
  buyerPower: PorterForceSchema,
  verdict: z.string().optional(),
});

/**
 * 25. Ansoff Growth Strategy Matrix (2x2 Product x Market)
 */
const AnsoffCellSchema = z.object({
  title: z.string().min(1),
  badge: z.string().min(1),
  riskLevel: z.enum(["low", "medium", "high"]),
  targetShare: z.string().min(1),
  initiatives: z.array(z.string().min(1)).min(2).max(4),
  focal: z.boolean().optional(),
});

export const AnsoffMatrixDataSchema = z.object({
  xHeader: z.tuple([z.string(), z.string()]),
  yHeader: z.tuple([z.string(), z.string()]),
  penetration: AnsoffCellSchema,
  productDev: AnsoffCellSchema,
  marketDev: AnsoffCellSchema,
  diversification: AnsoffCellSchema,
});

/**
 * 26. BCG Growth-Share Portfolio Matrix (Star / Question Mark / Cash Cow / Dog)
 */
export const BcgGrowthShareDataSchema = z.object({
  xAxisLabel: z.string().min(1),
  yAxisLabel: z.string().min(1),
  quadrantLabels: z.object({
    star: z.string().default("Star (스타 · 집중 성장)"),
    question: z.string().default("Question Mark (물음표 · 선별 투자)"),
    cashCow: z.string().default("Cash Cow (캐시카우 · 현금 창출)"),
    dog: z.string().default("Dog (도그 · 효율화/철수)"),
  }),
  units: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        share: z.number().min(0.05).max(0.95), // 0 = left (high share), 1 = right (low share)
        growth: z.number().min(0.05).max(0.95), // 1 = top (high growth), 0 = bottom (low growth)
        revenueLabel: z.string().min(1),
        size: z.enum(["sm", "md", "lg"]),
        quadrant: z.enum(["star", "question", "cashCow", "dog"]),
      }),
    )
    .min(3)
    .max(10),
  cashFlowNote: z.string().optional(),
});

/**
 * 27. McKinsey 7S Organizational Alignment Framework
 */
const SevenSNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  enLabel: z.string().min(1),
  group: z.enum(["hard", "soft", "core"]),
  summary: z.string().min(1),
  status: z.enum(["aligned", "gap", "priority"]),
});

export const McKinsey7SDataSchema = z.object({
  sharedValues: SevenSNodeSchema,
  elements: z.array(SevenSNodeSchema).length(6),
  alignmentNote: z.string().optional(),
});

/**
 * 28. PESTEL Macro-Environmental Analysis (6 Pillars)
 */
export const PestelAnalysisDataSchema = z.object({
  factors: z
    .array(
      z.object({
        code: z.enum(["P", "E", "S", "T", "Env", "L"]),
        title: z.string().min(1),
        impact: z.enum(["positive", "neutral", "risk"]),
        points: z.array(z.string().min(1)).min(2).max(4),
        action: z.string().min(1),
      }),
    )
    .length(6),
});

/**
 * 29. Business Model Canvas (Osterwalder 9-Block Grid)
 */
const BmcBlockSchema = z.object({
  title: z.string().min(1),
  items: z.array(z.string().min(1)).min(1).max(4),
  focal: z.boolean().optional(),
});

export const BusinessModelCanvasDataSchema = z.object({
  keyPartners: BmcBlockSchema,
  keyActivities: BmcBlockSchema,
  keyResources: BmcBlockSchema,
  valuePropositions: BmcBlockSchema,
  customerRelationships: BmcBlockSchema,
  channels: BmcBlockSchema,
  customerSegments: BmcBlockSchema,
  costStructure: BmcBlockSchema,
  revenueStreams: BmcBlockSchema,
});

/**
 * 30. Balanced Scorecard (BSC 4-Perspective Strategy Map)
 */
export const BalancedScorecardDataSchema = z.object({
  perspectives: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        enName: z.string().min(1),
        tone: z.enum(["navy", "accent", "positive", "muted"]),
        objectives: z
          .array(
            z.object({
              title: z.string().min(1),
              kpi: z.string().min(1),
              focal: z.boolean().optional(),
            }),
          )
          .min(2)
          .max(4),
      }),
    )
    .length(4),
});

/**
 * 31. Blue Ocean ERRC 4-Actions Grid
 */
export const ErrcGridDataSchema = z.object({
  eliminate: z.object({
    title: z.string().default("제거 (Eliminate)"),
    subtitle: z.string().default("업계 관행 중 과감히 없앨 요소"),
    items: z.array(z.string().min(1)).min(2).max(4),
  }),
  reduce: z.object({
    title: z.string().default("감소 (Reduce)"),
    subtitle: z.string().default("업계 표준 이하로 대폭 축소할 요소"),
    items: z.array(z.string().min(1)).min(2).max(4),
  }),
  raise: z.object({
    title: z.string().default("증가 (Raise)"),
    subtitle: z.string().default("업계 표준 이상으로 끌어올릴 요소"),
    items: z.array(z.string().min(1)).min(2).max(4),
  }),
  create: z.object({
    title: z.string().default("창조 (Create)"),
    subtitle: z.string().default("업계에 없던 신규 가치 창출 요소"),
    items: z.array(z.string().min(1)).min(2).max(4),
  }),
  valueInnovationNote: z.string().optional(),
});

/**
 * 32. RACI Governance Responsibility Matrix
 */
export const RaciMatrixDataSchema = z.object({
  roles: z.array(z.string().min(1)).min(3).max(6),
  tasks: z
    .array(
      z.object({
        id: z.string().min(1),
        phase: z.string().min(1),
        deliverable: z.string().min(1),
        assignments: z.array(z.enum(["R", "A", "C", "I", "-"])).min(3).max(6),
      }),
    )
    .min(3)
    .max(8),
  governanceNote: z.string().optional(),
});

/**
 * 33. Customer Journey Map (Stages + Touchpoints + Emotion Curve + Pain/Opportunity)
 */
export const CustomerJourneyDataSchema = z.object({
  persona: z.string().min(1),
  stages: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        touchpoint: z.string().min(1),
        emotion: z.number().int().min(1).max(5), // 1 = frustrated, 5 = delighted
        painPoint: z.string().min(1),
        opportunity: z.string().min(1),
        focal: z.boolean().optional(),
      }),
    )
    .min(4)
    .max(6),
});

export type SwotMatrixData = z.infer<typeof SwotMatrixDataSchema>;
export type GeMcKinsey9BoxData = z.infer<typeof GeMcKinsey9BoxDataSchema>;
export type PorterFiveForcesData = z.infer<typeof PorterFiveForcesDataSchema>;
export type AnsoffMatrixData = z.infer<typeof AnsoffMatrixDataSchema>;
export type BcgGrowthShareData = z.infer<typeof BcgGrowthShareDataSchema>;
export type McKinsey7SData = z.infer<typeof McKinsey7SDataSchema>;
export type PestelAnalysisData = z.infer<typeof PestelAnalysisDataSchema>;
export type BusinessModelCanvasData = z.infer<typeof BusinessModelCanvasDataSchema>;
export type BalancedScorecardData = z.infer<typeof BalancedScorecardDataSchema>;
export type ErrcGridData = z.infer<typeof ErrcGridDataSchema>;
export type RaciMatrixData = z.infer<typeof RaciMatrixDataSchema>;
export type CustomerJourneyData = z.infer<typeof CustomerJourneyDataSchema>;
