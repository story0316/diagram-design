# Diagram Design Platform Architecture (5-Layer Stack)

> **Design-System-First, Deterministic Visual Platform**  
> A single versioned Intermediate Representation (IR) drives web canvas editing, structured YAML/JSON sync, AI patch operations, automated visual/math QA, MCP tool calls, and lossless exports (HTML, PPT-safe SVG, native editable `.pptx`).

---

## 1. 5-Layer Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Layer 5 · Distribution & Ecosystem                                      │
│  apps/studio (3-Way Web Studio) │ packages/mcp-server │ apps/api (REST) │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 4 · Multi-Target Lossless Exporters                               │
│  packages/exporter (Native Editable .pptx, PPT-Safe/Figma SVG, HTML, CLI)│
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 3 · Design Governance & Visual QA Engine                          │
│  packages/qa (WCAG AA Contrast, Geometry Linter, Math Audit, Brand Kit) │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 2 · Deterministic Layout & Typography Engine (Core IP)            │
│  packages/layout (4px Grid, KR/EN Width Metrics, r=8 Orthogonal Router) │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 1 · Unified Diagram & Slide IR                                    │
│  packages/ir (Zod Schema, 7 Built-in Themes, Immutable Patch Engine)    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Dependency DAG

```text
@diagram-design/ir
  └── @diagram-design/layout
        ├── @diagram-design/qa
        └── @diagram-design/exporter
              ├── @diagram-design/mcp-server  (uses ir, layout, qa, exporter)
              ├── @diagram-design/api         (uses ir, layout, qa, exporter)
              └── @diagram-design/studio      (uses ir, layout, qa, exporter)
```

- **Browser safety invariant**: Core exports of `ir`, `layout`, `qa`, and `exporter` (`index.ts`, `svg.ts`, `html.ts`, `pptx.ts`, `pptx-extra.ts`) contain **zero `node:fs` / `node:path` imports**, allowing the exact same compiler and exporter to run inside Vite browsers (`apps/studio`), Node APIs (`apps/api`), and MCP servers (`packages/mcp-server`). Filesystem I/O lives exclusively in `packages/exporter/src/cli.ts` and `packages/mcp-server/src/tools.ts`.

---

## 3. Repository Layout

```text
diagram-design/
├── .claude-plugin/          # Preserved Claude Code plugin manifest
├── .codex-plugin/           # Preserved Codex plugin manifest
├── commands/                # Preserved slash commands (/diagram-design:export)
├── skills/diagram-design/   # Preserved skill, 27+ specs, gallery, and templates
├── scripts/                 # Preserved Python skin linter, icon builder, 16:9 PNG/SVG exporter
├── docs/
│   ├── screenshots/
│   └── architecture/
│       └── PLATFORM_ARCHITECTURE.md
├── examples/
│   ├── consulting-kr-deck.ir.json     # Canonical 7-slide Korean consulting deck IR
│   ├── extended-13-deck.ir.json       # Extended 13-slide deck covering 13 IR diagram kinds + SlideMaster
│   ├── enterprise-17-deck.ir.json     # Enterprise 17-slide deck covering 17 IR kinds + SlideMaster + Brand Lock
│   ├── master-21-deck.ir.json         # Master 21-slide deck covering all 21 IR kinds
│   ├── living-architecture.ir.json    # Auto-generated from this monorepo's package.json manifests (scripts/repo-to-ir.ts)
│   └── brand-kits/
│       ├── sample-brand.css
│       └── sample-figma-tokens.json
├── integrations/
│   └── figma-plugin/        # Figma Plugin Handoff Bridge (Variables + 16:9 Vector Frames)
├── .github/workflows/
│   └── living-architecture.yml # GitOps Repo-to-IR Drift Check + Brand Lock QA + PR Comment Bot + Skin Lint
├── packages/
│   ├── ir/                  # Layer 1: Unified IR schema (21 kinds + SlideMaster + BrandLock), 7 themes, 32 domain icons, .potx extractor, Storyline & Gemini Helium adapter, patch ops, CSV binder, Smart Patch
│   ├── layout/              # Layer 2: 4px grid, KR/EN metrics, orthogonal router, 21-kind SVG & SlideMaster HTML compiler
│   ├── qa/                  # Layer 3: Contrast + remediation, Brand Lock governance, geometry audit, math/Gantt/Funnel check, Brand Kit extractor, One-Click QA Auto-Fix (autoFixDeck)
│   ├── exporter/            # Layer 4: Browser- & Node-safe SVG, HTML, 21-kind native editable PPTX + Native OOXML Chart compiler, Figma Handoff, Living Arch IR diff & Repo-to-IR compiler, CLI
│   └── mcp-server/          # Layer 5: Official stdio MCP server exposing 14 design, QA, storyline & GitOps tools
└── apps/
    ├── api/                 # Layer 5: Headless REST API (node:http, incl. /api/sample-deck-21, /api/qa/autofix, /api/storyline, /api/gitops/repo-to-ir, /api/export/pptx?nativeCharts=true)
    └── studio/              # Layer 5: 3-Way React + Vite Studio v2 (21-kind deck, 4px live drag-and-drop, inline title edit, Undo/Redo, localStorage, QA Auto-Fix, AI Storyline, binary .potx upload, 2x PNG/PDF, Figma, lazy PPTX)
```

---

## 4. Backward Compatibility Guarantee

Existing plugin paths (`.claude-plugin/`, `.codex-plugin/`, `commands/`, `skills/diagram-design/`, and `scripts/*.py`) remain untouched so standalone skill installs, Claude Code / Codex plugins, and `python3 scripts/lint-skin.py --all --baseline` continue to pass identically.

---

## 5. Phased Roadmap

| Phase | Scope | Status |
|---|---|---|
| **Phase 1** | Monorepo structure, Unified IR (7 kinds + 7 themes), Deterministic SVG/HTML compiler, KR/EN text metrics, WCAG/Geometry/Math QA + Brand Kit extractor, Native editable `.pptx` compiler, stdio MCP Server, Headless REST API, 3-Way Studio MVP | Completed |
| **Phase 2** | 13-kind IR coverage (`flowchart`, `sequence`, `gantt`, `org-chart`, `bar-chart`, `loop` across SVG + native PPTX), `SlideMaster` header/confidentiality/footer & font binding, CSV/TSV live data binding with Waterfall auto-reconciliation, deterministic Korean/English Smart Patch planner, 8 MCP tools, Studio Smart Patch bar & `CSV·마스터` inspector | Completed |
| **Phase 3** | 17-kind IR coverage (`timeline`, `funnel`, `swimlane`, `kpi-dashboard`), browser- & Node-safe OOXML `.potx`/`.pptx` theme importer, org-wide Brand Lock governance QA, 32-icon PPT-safe enterprise domain icon pack, Figma Variables + Frame Handoff compiler & plugin bridge (`integrations/figma-plugin/`), GitOps Living Architecture IR diff + CI workflow, 11 MCP tools | Completed |
| **Phase 4** | 21-kind IR coverage (`comparison-table`, `risk-heatmap`, `pyramid-hierarchy`, `venn-synergy`), One-Click QA Auto-Fix (`autoFixDeck`), PowerPoint Native OOXML Chart mode (`--native-charts`), 2× PNG & print-ready PDF export, Studio v2 UX (live 4px pointer drag-and-drop, inline title edit, Undo/Redo, `localStorage`, binary `.potx` file upload, lazy `pptxgenjs` code splitting), Codebase `repo-to-ir` Living Architecture scanner + PR comment bot, Executive Storyline & Gemini Helium Structured Output adapter, 14 MCP tools | Completed |
