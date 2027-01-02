# Consulting Framework Factory Loop

> **Continuous, Deterministic Expansion Loop for Executive & MBA Diagram Frames**

Every new consulting framework added to **Diagram Design Platform** runs through a 6-step repeatable factory loop verified automatically by [`scripts/framework-loop-check.ts`](../../scripts/framework-loop-check.ts).

---

## 1. 6-Step Repeatable Loop (Per Wave of 6 Frameworks)

1. **Schema Spec (`packages/ir/src/schema-consulting-frames.ts`)**  
   Define a strict Zod schema enforcing executive information density (clear item caps, axis bounds, focal highlights).
2. **Korean Executive Template (`packages/ir/src/samples/consulting-frames.ts`)**  
   Create a realistic Korean corporate consulting slide with Action Title, Accent Highlight, 3 Takeaways, and Source.
3. **Deterministic 4px SVG Compiler (`packages/layout/src/renderer-svg-consulting-frames.ts`)**  
   Compile to `1200×440` SVG on a 4px grid using Hangul `keep-all` text wrapping (`wrapKoreanText`) and `BrandTokens` (7 Corporate CIs).
4. **Native Editable PPTX Compiler (`packages/exporter/src/pptx-consulting-frames.ts`)**  
   Compile to editable PowerPoint shapes/tables/ellipses (never raster screenshots).
5. **Smart Patch & Studio Portal (`packages/ir/src/smart-patch.ts`, `apps/studio`)**  
   Register Korean/English `⌘K` keywords and surface automatically in the live Template Gallery and Master Preset Deck.
6. **Automated Loop Quality Gate (`pnpm tsx scripts/framework-loop-check.ts`)**  
   Gate requires **100% pass** across all registered frameworks: Zod parse + SVG bbox render + **QA `100 / 100` (0 errors, 0 warnings)** + Native `.pptx` output (`> 15 KB`) + Playwright E2E visual review.

---

## 2. Expansion Waves & Continuous Backlog

| Wave | Frameworks (6 per Wave) | Total Kinds | Status |
|---|---|---:|---|
| **Baseline (Phases 1–4)** | As-Is/To-Be, 2×2 Quadrant, Waterfall, Value Chain, Issue Tree, Harvey Matrix, Architecture, Flowchart, Sequence, Gantt, Org Chart, Bar Chart, Loop, Timeline, Funnel, Swimlane, KPI Dashboard, Comparison Table, Risk Heatmap, Pyramid, Venn | **21** | Completed |
| **Wave 1 · Corporate Strategy** | `swot-matrix` (SWOT & TOWS), `ge-mckinsey-9box` (GE-McKinsey 9-Box), `porter-five-forces` (Porter 5 Forces), `ansoff-matrix` (Ansoff), `bcg-growth-share` (BCG Growth-Share), `mckinsey-7s` (McKinsey 7S) | **27** | Completed |
| **Wave 2 · Model & Execution** | `pestel-analysis` (PESTEL), `business-model-canvas` (BMC 9-Block), `balanced-scorecard` (BSC 4-Perspective), `errc-grid` (Blue Ocean ERRC), `raci-matrix` (RACI Governance), `customer-journey` (Customer Journey Map) | **33** | Completed |
| **Wave 3 · Product & Ops (Next Loop)** | `kano-model` (Kano 고객만족), `kraljic-matrix` (Kraljic 구매전략), `lean-canvas` (Lean Canvas), `three-horizons` (McKinsey 3 Horizons), `vrio-matrix` (VRIO 핵심역량), `fishbone-ishikawa` (Ishikawa 원인분석) | **39** | Ready for Loop |
| **Wave 4 · Market & Org (Next Loop)** | `strategy-canvas` (Blue Ocean 가치곡선), `stakeholder-grid` (Power-Interest 이해관계자), `okr-tree` (OKR 정렬 트리), `double-diamond` (Design Thinking), `wardley-map` (Wardley 진화맵), `stp-marketing` (STP 세분화·포지셔닝) | **45** | Ready for Loop |
