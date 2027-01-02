import { z } from "zod";

/**
 * ===== Executive Structural Slides (4 kinds) =====
 */

/** 34. Cover Slide (보고서 표지) */
export const CoverSlideDataSchema = z.object({
  eyebrow: z.string().min(1),
  mainTitle: z.string().min(1),
  subtitle: z.string().min(1),
  presenter: z.string().min(1),
  date: z.string().min(1),
  highlights: z.array(z.string().min(1)).max(3).optional(),
});

/** 35. Agenda / Table of Contents (보고서 목차) */
export const AgendaSlideDataSchema = z.object({
  title: z.string().default("목차 (Agenda)"),
  sections: z
    .array(
      z.object({
        num: z.string().min(1),
        title: z.string().min(1),
        desc: z.string().min(1),
        pages: z.string().min(1),
        focal: z.boolean().optional(),
      }),
    )
    .min(3)
    .max(6),
});

/** 36. Section Divider (섹션 간지) */
export const SectionDividerDataSchema = z.object({
  sectionNumber: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  keyQuestions: z.array(z.string().min(1)).min(2).max(3),
});

/** 37. Executive Summary (임원 요약 · SCQA) */
export const ExecSummaryDataSchema = z.object({
  headlineMetric: z.object({
    label: z.string().min(1),
    value: z.string().min(1),
    delta: z.string().min(1),
  }),
  scqa: z.object({
    situation: z.string().min(1),
    complication: z.string().min(1),
    answer: z.string().min(1),
  }),
  pillars: z
    .array(
      z.object({
        title: z.string().min(1),
        impact: z.string().min(1),
        detail: z.string().min(1),
        focal: z.boolean().optional(),
      }),
    )
    .min(3)
    .max(3),
});

/**
 * ===== Wave 3 Consulting Frameworks (6 kinds: 38 -> 43) =====
 */

/** 38. Kano Customer Satisfaction Model */
export const KanoModelDataSchema = z.object({
  delighters: z.array(z.string().min(1)).min(2).max(4),
  performance: z.array(z.string().min(1)).min(2).max(4),
  basicNeeds: z.array(z.string().min(1)).min(2).max(4),
  priorityNote: z.string().optional(),
});

/** 39. Kraljic Procurement Portfolio Matrix (2x2 Supply Risk x Profit Impact) */
const KraljicQuadSchema = z.object({
  title: z.string().min(1),
  strategy: z.string().min(1),
  items: z.array(z.string().min(1)).min(2).max(3),
  focal: z.boolean().optional(),
});

export const KraljicMatrixDataSchema = z.object({
  strategic: KraljicQuadSchema,
  bottleneck: KraljicQuadSchema,
  leverage: KraljicQuadSchema,
  nonCritical: KraljicQuadSchema,
});

/** 40. Lean Canvas (Ash Maurya 9-Block Startup / New Venture Validation) */
const LeanBlockSchema = z.object({
  title: z.string().min(1),
  items: z.array(z.string().min(1)).min(1).max(3),
  focal: z.boolean().optional(),
});

export const LeanCanvasDataSchema = z.object({
  problem: LeanBlockSchema,
  solution: LeanBlockSchema,
  keyMetrics: LeanBlockSchema,
  uvp: LeanBlockSchema,
  unfairAdvantage: LeanBlockSchema,
  channels: LeanBlockSchema,
  customerSegments: LeanBlockSchema,
  costStructure: LeanBlockSchema,
  revenueStreams: LeanBlockSchema,
});

/** 41. McKinsey Three Horizons of Growth */
export const ThreeHorizonsDataSchema = z.object({
  horizons: z
    .array(
      z.object({
        code: z.enum(["H1", "H2", "H3"]),
        title: z.string().min(1),
        timeframe: z.string().min(1),
        investmentShare: z.string().min(1),
        focus: z.string().min(1),
        initiatives: z.array(z.string().min(1)).min(2).max(3),
        focal: z.boolean().optional(),
      }),
    )
    .length(3),
});

/** 42. VRIO Core Capability Matrix */
export const VrioMatrixDataSchema = z.object({
  resources: z
    .array(
      z.object({
        name: z.string().min(1),
        valuable: z.boolean(),
        rare: z.boolean(),
        inimitable: z.boolean(),
        organized: z.boolean(),
        implication: z.string().min(1),
        advantage: z.enum(["sustained", "temporary", "parity", "disadvantage"]),
      }),
    )
    .min(3)
    .max(6),
});

/** 43. Ishikawa Fishbone Root-Cause Analysis */
export const FishboneIshikawaDataSchema = z.object({
  problemStatement: z.string().min(1),
  categories: z
    .array(
      z.object({
        name: z.string().min(1),
        causes: z.array(z.string().min(1)).min(2).max(3),
        focal: z.boolean().optional(),
      }),
    )
    .length(6),
});

/** 44. Stakeholder Power-Interest Matrix (이해관계자 매트릭스) */
const StakeholderItemSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  stance: z.enum(["supportive", "neutral", "resistant"]),
});

const StakeholderQuadSchema = z.object({
  title: z.string().min(1),
  strategy: z.string().min(1),
  stakeholders: z.array(StakeholderItemSchema).min(1).max(3),
  focal: z.boolean().optional(),
});

export const StakeholderMatrixDataSchema = z.object({
  manageClosely: StakeholderQuadSchema,
  keepSatisfied: StakeholderQuadSchema,
  keepInformed: StakeholderQuadSchema,
  monitor: StakeholderQuadSchema,
});

/** 45. OKR Strategy Cascade Tree (OKR · 전략 캐스케이딩) */
export const OkrCascadeDataSchema = z.object({
  companyObjective: z.object({
    title: z.string().min(1),
    period: z.string().min(1),
    owner: z.string().min(1),
  }),
  keyResults: z
    .array(
      z.object({
        code: z.string().min(1),
        metric: z.string().min(1),
        target: z.string().min(1),
        progress: z.number().min(0).max(100),
        owner: z.string().min(1),
        initiatives: z.array(z.string().min(1)).min(2).max(3),
        focal: z.boolean().optional(),
      }),
    )
    .min(3)
    .max(4),
});

export type CoverSlideData = z.infer<typeof CoverSlideDataSchema>;
export type AgendaSlideData = z.infer<typeof AgendaSlideDataSchema>;
export type SectionDividerData = z.infer<typeof SectionDividerDataSchema>;
export type ExecSummaryData = z.infer<typeof ExecSummaryDataSchema>;
export type KanoModelData = z.infer<typeof KanoModelDataSchema>;
export type KraljicMatrixData = z.infer<typeof KraljicMatrixDataSchema>;
export type LeanCanvasData = z.infer<typeof LeanCanvasDataSchema>;
export type ThreeHorizonsData = z.infer<typeof ThreeHorizonsDataSchema>;
export type VrioMatrixData = z.infer<typeof VrioMatrixDataSchema>;
export type FishboneIshikawaData = z.infer<typeof FishboneIshikawaDataSchema>;
export type StakeholderMatrixData = z.infer<typeof StakeholderMatrixDataSchema>;
export type OkrCascadeData = z.infer<typeof OkrCascadeDataSchema>;
