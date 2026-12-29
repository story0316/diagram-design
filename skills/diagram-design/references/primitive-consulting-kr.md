# Korean Enterprise & Consulting Slide (16:9 Report Variant)

Optional full-slide skin tailored for **Korean major enterprise executive reports (임원 보고서, ISP/DX 제안서)** and **strategy/management consulting decks (MBB / Big4 style)**. Wraps any diagram inside a crisp **16:9 presentation sheet (`1280×720`)** with a Governing Message (결론형 액션 타이틀), Korean-optimized gothic typography, Key Takeaway callouts, and a standardized Source / Note / Page footer.

This is a **fixed opt-in alternate skin** — see [style-guide.md § Korean consulting skin](style-guide.md#korean-consulting-skin-opt-in-alternate) for the exact token table.

---

## 1. Slide Grammar (4-Band 16:9 Architecture)

Every consulting slide follows four strict vertical bands inside a `1280×720` (`aspect-ratio: 16 / 9`) white sheet:

```html
<article class="slide">
  <!-- Band 1: Kicker + Governing Message (Action Title) -->
  <header class="slide-header">
    <div class="header-meta">
      <span class="kicker">01 · DX 추진 전략 | 현황 진단 및 목표 모델</span>
      <span class="badge">EXECUTIVE SUMMARY</span>
    </div>
    <h1 class="action-title">
      레거시 수작업 파일 기반 구조를 통합 데이터·AI 플랫폼으로 전환하여,
      <span class="highlight">의사결정 리드타임을 70% 단축</span>
    </h1>
  </header>

  <!-- Band 2: Visual Stage (16:9 Safe Area SVG) -->
  <section class="slide-body">
    <svg viewBox="0 0 1184 440" xmlns="http://www.w3.org/2000/svg">...</svg>
  </section>

  <!-- Band 3: Key Takeaway / So-What Strip (optional, 1 row, 2–3 items) -->
  <aside class="takeaway-strip">
    <div class="takeaway-label">KEY TAKEAWAY</div>
    <div class="takeaway-items">...</div>
  </aside>

  <!-- Band 4: Source / Note / Page Footer -->
  <footer class="slide-footer">
    <span class="source">Source: 사내 IT 현황 실사(2026.12), 컨설팅 팀 분석 · Note: 월간 배치 기준</span>
    <span class="page-num">01</span>
  </footer>
</article>
```

### Band rules

1. **Action Title (Governing Message):** Never write a vague noun label like `"시스템 아키텍처"`. Write a **1–2 line conclusion sentence** stating *what changed and why it matters* (e.g., `"수작업 파일 연동을 통합 플랫폼으로 전환하여 월마감 리드타임을 5일→1일로 단축"`). Highlight at most **one quantitative phrase** in `kr-accent`.
2. **Visual Stage:** Pure white (`kr-paper`) ground, **no dot pattern**, no heavy drop shadows. Use clean 1px `kr-border` containers and `kr-navy` header bars to create corporate executive clarity.
3. **Key Takeaway Strip:** Optional bottom insight bar summarizing 2–3 actionable implications (`So What`). Keep each item ≤ 2 lines.
4. **Source & Note Footer:** Mandatory in consulting reports. Always cite data basis (`Source:`) and scope/assumptions (`Note:`) plus slide number on the right.

---

## 2. Korean Typography Rules

Korean characters (Hangul) are visually denser and wider than Latin glyphs. Applying the default English editorial scale (`7–9px`, `0.18em` tracking, serif H1) breaks legibility in boardrooms and A4 printouts.

| Role | Family | Size | Weight | Tracking | Usage |
|---|---|---|---|---|---|
| `kicker` | `Noto Sans KR`, sans | 11px | 600 | `0.02em` | Top section breadcrumb |
| `action-title` | `Noto Sans KR`, sans | 20–22px | 700 | `-0.03em` | 1–2 line Governing Message (`line-height: 1.35`) |
| `section-header` | `Noto Sans KR`, sans | 13px | 700 | `-0.02em` | Zone / Column headers (`kr-navy` bar) |
| `node-name` | `Noto Sans KR`, sans | 13px | 600 | `-0.02em` | Node titles (minimum 12px) |
| `sublabel` | `Noto Sans KR`, sans | 11px | 400 | `-0.01em` | Descriptions, Korean sub-copy (minimum 10.5–11px) |
| `metric / code` | `Geist Mono`, mono | 11–14px | 600 | `0` | KPI figures (`font-variant-numeric: tabular-nums`), English acronyms, tags |
| `footer` | `Noto Sans KR`, sans | 10px | 400 | `-0.01em` | Source, Note, confidentiality label |

```html
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

**Hard Korean layout rules:**
- **Minimum SVG font size = 10px** (11–13px preferred for body labels). Never use `7px` or `8px` Hangul.
- **Box width budget:** Allow **+20–25% horizontal padding** compared to English labels; enforce `word-break: keep-all` in HTML elements so Korean words never split mid-syllable.
- **No uppercase tracking on Hangul:** Apply `letter-spacing: 0.12em; text-transform: uppercase` strictly to short English tags (`AS-IS`, `TO-BE`, `KPI`, `PHASE 1`), never to Korean text.
- **No Instrument Serif for Korean:** Korean executive decks use clean gothic sans-serif (`Pretendard` / `Noto Sans KR`) throughout for maximum clarity in both projection and print.

---

## 3. Consulting Complexity & Density Budget

Korean executive 1-pagers naturally carry slightly higher structured density than editorial blog sketches (**target density: 6/10**, vs 4/10 for essays) while still obeying strict alignment and breathing room:

- **As-Is vs To-Be comparison:** Max 4–5 components per side, clear central transition spine with quantified improvement badges (`-70%`, `실시간`, `자동화`).
- **2×2 Strategy Matrix:** 4 named quadrants, 1 focal quadrant highlighted in `kr-accent-tint` + `kr-accent` border, clear corporate action bullets per cell.
- **Masterplan + Waterfall:** Left/Top phase chevron roadmap (3 phases) paired with quantitative financial/KPI impact bridge (≤ 7 bars total).
- **Mandatory connector rules from `SKILL.md §6` still apply:** Rounded right-angle elbows (`r=8`), masked labels with 6–10px gap, fanned attach points, zero overlapping arrows.

---

## 4. PowerPoint (PPT-Safe) SVG Rules

Because Korean enterprise deliverables frequently land in PowerPoint (`.pptx`), keep SVGs clean for vector import and "Convert to Shape":

- Prefer **solid hex fills** (`#edf3fc`, `#f6f8fb`, `#fdf1ef`, `#edf8f3`) over `rgba()` semi-transparent fills.
- **No `<pattern>` dot grids**, **no `<filter>` drop shadows**, and **no `<foreignObject>`** inside `<svg>`.
- Use crisp 4px-aligned `<rect>`, `<path>`, `<line>`, and `<text>` primitives only.
- Export at 2× or 3× PNG (`1280×720` → `2560×1440` or `3840×2160`) for crisp 16:9 full-bleed slide insertion, or clean standalone `.svg` via `references/export.md`.

---

## 5. Corporate CI Customization Presets

To match a specific Korean enterprise group CI, swap only `kr-navy` and `kr-accent` (and `kr-accent-tint`):

| Preset | `kr-navy` | `kr-accent` | `kr-accent-tint` | Tone |
|---|---|---|---|---|
| **Global Consulting (Default)** | `#0f2440` | `#1d5bbf` | `#edf3fc` | McKinsey / executive navy & cobalt |
| **Tech / Samsung Blue** | `#0d2552` | `#1428a0` | `#eef1fb` | Crisp corporate royal blue |
| **Energy / SK Red** | `#1c2430` | `#d4262c` | `#fdf0f0` | High-contrast charcoal & crimson |
| **Mobility / Modern Charcoal** | `#1c2430` | `#0f4c81` | `#eef4f9` | Calm industrial slate & steel blue |

*(When using custom CI hexes outside the default table, record them in `style-guide.md` so `scripts/lint-skin.py` recognizes them.)*

---

## 6. Examples (6-Slide Executive Suite)

- `assets/template-consulting-kr.html` — 16:9 Korean executive slide scaffold
- `assets/example-as-is-to-be-consulting-kr.html` — 01. As-Is → To-Be 전사 데이터·AI 플랫폼 전환 비교 (ISP/DX 보고서)
- `assets/example-quadrant-consulting-kr.html` — 02. 생성형 AI 전사 도입 우선순위 2×2 포트폴리오 매트릭스 (전략 컨설팅)
- `assets/example-roadmap-waterfall-consulting-kr.html` — 03. 3개년 DX 추진 마스터플랜 및 영업이익 개선 효과(Waterfall) (경영기획/재무 보고서)
- `assets/example-value-chain-consulting-kr.html` — 04. 전사 가치사슬(Value Chain) AI 혁신 매핑 (사업 구조 진단)
- `assets/example-issue-tree-consulting-kr.html` — 05. 수평 MECE 수익성 개선 로직트리(Issue Tree) (과제 분해 · KPI 직결)
- `assets/example-harvey-matrix-consulting-kr.html` — 06. 플랫폼 구축 대안 가중 평가 매트릭스(Harvey Ball) (의사결정 권고안)

---

## 7. Batch Export to 16:9 PNG & PPT-Safe SVG

Use [`scripts/export-consulting-kr.py`](../../../scripts/export-consulting-kr.py) to export any 16:9 Korean consulting slide (or all 6 flagship slides at once) into high-resolution **2× PNG (`2560×1440`)** ready for full-bleed PowerPoint insertion and standalone **PPT-safe SVG**:

```bash
# Export all 6 flagship consulting slides with default Global Consulting Navy skin
python3 scripts/export-consulting-kr.py --all --out-dir ./exports/consulting-kr

# Export with a Corporate CI preset (samsung | sk | charcoal | consulting) at 2x scale
python3 scripts/export-consulting-kr.py --all --ci samsung --scale 2 --out-dir ./exports/samsung
```

