import React, { useEffect, useMemo, useState } from "react";
import {
  applyPatches,
  CONSULTING_KR_SAMPLE_DECK,
  SlideSpecSchema,
  THEME_LIST,
  resolveTheme,
  type DeckIR,
  type SlideSpec,
  type ThemeId,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import {
  contrastRatio,
  extractBrandKitFromCss,
  extractBrandKitFromTokensJson,
  validateDeck,
  type BrandExtractResult,
} from "@diagram-design/qa";
import {
  exportDeckHtml,
  exportDeckToPptxBytes,
  exportSlideSvg,
} from "@diagram-design/exporter";

const SAMPLE_CSS_BRAND = `:root {
  --color-canvas: #f1f4f8;
  --color-paper: #ffffff;
  --color-surface: #f7f9fc;
  --color-navy: #0a2540;
  --color-ink: #1e293b;
  --color-muted: #4b5c73;
  --color-border: #d4dce6;
  --brand-primary: #0f62fe;
}`;

const SAMPLE_FIGMA_JSON = JSON.stringify(
  {
    colors: {
      background: { paper: { value: "#ffffff", type: "color" } },
      brand: {
        navy: { value: "#14213d", type: "color" },
        accent: { value: "#b45309", type: "color" },
      },
      text: {
        primary: { value: "#1b2430", type: "color" },
        muted: { value: "#596579", type: "color" },
      },
    },
  },
  null,
  2,
);

function downloadBlob(data: BlobPart, mime: string, filename: string): void {
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function App(): React.ReactElement {
  const [deck, setDeck] = useState<DeckIR>(() =>
    JSON.parse(JSON.stringify(CONSULTING_KR_SAMPLE_DECK)) as DeckIR,
  );
  const [activeIdx, setActiveIdx] = useState(0);
  const [inspectorTab, setInspectorTab] = useState<"props" | "ir" | "brand">("props");
  const [fitMode, setFitMode] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string>("");

  // IR JSON editor state
  const activeSlide = deck.slides[activeIdx] ?? deck.slides[0];
  const [irText, setIrText] = useState(() => JSON.stringify(activeSlide, null, 2));
  const [irError, setIrError] = useState<string | null>(null);

  // Brand Kit extractor state
  const [brandFormat, setBrandFormat] = useState<"css" | "json">("css");
  const [brandInput, setBrandInput] = useState(SAMPLE_CSS_BRAND);
  const [brandResult, setBrandResult] = useState<BrandExtractResult | null>(null);
  const [brandError, setBrandError] = useState<string | null>(null);

  useEffect(() => {
    setIrText(JSON.stringify(activeSlide, null, 2));
    setIrError(null);
    setSelectedNodeId(null);
  }, [activeSlide.id]);

  const tokens = useMemo(
    () => resolveTheme(deck.theme, deck.customTokens),
    [deck.theme, deck.customTokens],
  );
  const rendered = useMemo(
    () => renderSlideSvg(activeSlide, tokens),
    [activeSlide, tokens],
  );
  const qa = useMemo(() => validateDeck(deck), [deck]);

  const activeThemeLabel =
    THEME_LIST.find((t) => t.id === deck.theme)?.label ?? deck.theme;

  function updateChromeField(patch: Partial<NonNullable<SlideSpec["chrome"]>>): void {
    setDeck((prev) =>
      applyPatches(prev, [
        { op: "update-chrome", slideId: activeSlide.id, chrome: patch },
      ]),
    );
  }

  function nudgeNode(nodeId: string, dxDelta: number, dyDelta: number): void {
    const cur = activeSlide.layoutOverrides?.[nodeId] ?? { dx: 0, dy: 0 };
    setDeck((prev) =>
      applyPatches(prev, [
        {
          op: "set-layout-override",
          slideId: activeSlide.id,
          elementId: nodeId,
          override: {
            dx: (cur.dx ?? 0) + dxDelta,
            dy: (cur.dy ?? 0) + dyDelta,
          },
        },
      ]),
    );
  }

  function handleSvgClick(e: React.MouseEvent<HTMLDivElement>): void {
    const target = e.target as Element | null;
    const nodeGroup = target?.closest("[data-node-id]");
    if (nodeGroup) {
      setSelectedNodeId(nodeGroup.getAttribute("data-node-id"));
    }
  }

  function applyIrJson(): void {
    try {
      const parsed = SlideSpecSchema.parse(JSON.parse(irText));
      setDeck((prev) =>
        applyPatches(prev, [
          { op: "replace-slide", slideId: activeSlide.id, slide: parsed },
        ]),
      );
      setIrError(null);
    } catch (err) {
      setIrError(err instanceof Error ? err.message : String(err));
    }
  }

  function runBrandExtract(): void {
    try {
      const res =
        brandFormat === "css"
          ? extractBrandKitFromCss(brandInput)
          : extractBrandKitFromTokensJson(brandInput);
      setBrandResult(res);
      setBrandError(null);
    } catch (err) {
      setBrandError(err instanceof Error ? err.message : String(err));
      setBrandResult(null);
    }
  }

  function applyBrandTokens(): void {
    if (!brandResult) return;
    setDeck((prev) =>
      applyPatches(prev, [
        { op: "set-custom-tokens", tokens: brandResult.tokens },
      ]),
    );
  }

  function addSampleSlide(): void {
    const template = JSON.parse(
      JSON.stringify(CONSULTING_KR_SAMPLE_DECK.slides[6]),
    ) as SlideSpec;
    template.id = `slide-custom-${Date.now().toString(36)}`;
    if (template.chrome) {
      template.chrome.pageNumber = String(deck.slides.length + 1).padStart(2, "0");
    }
    setDeck((prev) => applyPatches(prev, [{ op: "add-slide", slide: template }]));
    setActiveIdx(deck.slides.length);
  }

  function moveSlide(idx: number, delta: number): void {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= deck.slides.length) return;
    const order = deck.slides.map((s) => s.id);
    [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
    setDeck((prev) => applyPatches(prev, [{ op: "reorder-slides", order }]));
    setActiveIdx(nextIdx);
  }

  function removeSlide(idx: number): void {
    if (deck.slides.length <= 1) return;
    const targetId = deck.slides[idx].id;
    setDeck((prev) => applyPatches(prev, [{ op: "remove-slide", slideId: targetId }]));
    setActiveIdx(Math.max(0, idx - 1));
  }

  async function handleExportPptx(): Promise<void> {
    setExportStatus("PPTX 생성 중...");
    try {
      const bytes = await exportDeckToPptxBytes(deck);
      downloadBlob(
        bytes as unknown as BlobPart,
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "diagram-design-deck.pptx",
      );
      setExportStatus(`PPTX 저장 완료 (${Math.round(bytes.byteLength / 1024)}KB)`);
    } catch (err) {
      setExportStatus(`PPTX 오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function handleExportSvg(): void {
    const svg = exportSlideSvg(activeSlide, tokens, { figmaGrouped: true });
    downloadBlob(svg, "image/svg+xml;charset=utf-8", `${activeSlide.id}.svg`);
    setExportStatus("SVG 저장 완료");
  }

  function handleExportHtml(): void {
    const html = exportDeckHtml(deck);
    downloadBlob(html, "text/html;charset=utf-8", "diagram-design-deck.html");
    setExportStatus("HTML 덱 저장 완료");
  }

  const titleText = activeSlide.chrome?.actionTitle ?? activeSlide.id;
  const hl = activeSlide.chrome?.highlightPhrase;
  const titleParts =
    hl && titleText.includes(hl)
      ? [
          titleText.slice(0, titleText.indexOf(hl)),
          hl,
          titleText.slice(titleText.indexOf(hl) + hl.length),
        ]
      : [titleText];

  return (
    <div className="studio-shell">
      <header className="topbar">
        <div className="brand">
          <span>Diagram Design Studio</span>
          <span className="brand-pill">3-WAY PLATFORM · IR v1.0</span>
        </div>

        <div className="toolbar">
          <select
            className="select-top"
            aria-label="Theme / Corporate CI preset"
            value={deck.theme}
            onChange={(e) => {
              const nextTheme = e.target.value as ThemeId;
              setDeck((prev) =>
                applyPatches(prev, [
                  { op: "set-theme", theme: nextTheme },
                ]),
              );
            }}
          >
            {THEME_LIST.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn"
            onClick={() => setFitMode((v) => !v)}
          >
            {fitMode ? "화면 맞춤: ON" : "원본 1280px"}
          </button>
          <button type="button" className="btn" onClick={handleExportSvg}>
            SVG 저장
          </button>
          <button type="button" className="btn" onClick={handleExportHtml}>
            HTML 덱
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportPptx}
          >
            PPTX 다운로드 (편집 가능)
          </button>
        </div>
      </header>

      <div className="workspace">
        {/* Left Storyboard + Live QA Rail */}
        <aside className="left-rail">
          <div className="rail-section">
            <div className="rail-title">
              <span>슬라이드 스토리보드 ({deck.slides.length})</span>
              <button type="button" className="mini-btn" onClick={addSampleSlide}>
                + 새 슬라이드
              </button>
            </div>
            <div className="slide-list">
              {deck.slides.map((s, i) => (
                <div
                  key={s.id}
                  role="button"
                  tabIndex={0}
                  data-slide-idx={i}
                  className={`slide-item ${i === activeIdx ? "active" : ""}`}
                  onClick={() => setActiveIdx(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setActiveIdx(i);
                  }}
                >
                  <div className="slide-item-top">
                    <span>
                      {String(i + 1).padStart(2, "0")} · {s.kind}
                    </span>
                    <span className="slide-item-actions">
                      <button
                        type="button"
                        className="mini-btn"
                        aria-label="Move up"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSlide(i, -1);
                        }}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="mini-btn"
                        aria-label="Move down"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSlide(i, 1);
                        }}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="mini-btn"
                        aria-label="Delete slide"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSlide(i);
                        }}
                      >
                        ×
                      </button>
                    </span>
                  </div>
                  <div className="slide-item-kind">
                    {s.chrome?.badge ?? s.id}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rail-section">
            <div className="rail-title">
              <span>실시간 QA 거버넌스</span>
              <span
                data-testid="qa-score"
                className={`qa-badge ${qa.errorCount > 0 ? "warn" : ""}`}
              >
                {qa.score} / 100
              </span>
            </div>
            <div style={{ fontSize: "11px", color: "var(--ui-muted)" }}>
              오류 {qa.errorCount} · 경고 {qa.warningCount} · 정보 {qa.infoCount}
            </div>
            {qa.findings.length === 0 ? (
              <div className="qa-item" style={{ marginTop: "8px", borderLeftColor: "var(--ui-positive)" }}>
                명암비(AA) · 기하학 충돌 · 4px 그리드 · 컨설팅 수치 검산 모두 통과
              </div>
            ) : (
              <div className="qa-list">
                {qa.findings.map((f) => (
                  <div key={f.id} className={`qa-item ${f.severity}`}>
                    <strong>[{f.category}]</strong> {f.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Center 16:9 Canvas Stage */}
        <main className="stage-wrap">
          <div className="stage-bar">
            <span>
              {activeSlide.id} · 테마: <strong>{activeThemeLabel}</strong>
            </span>
            <span>{exportStatus || "16:9 네이티브 도식 실시간 컴파일"}</span>
          </div>

          <article
            className={`slide-canvas ${fitMode ? "fit" : "actual"}`}
            style={{
              background: tokens.paper,
              borderColor: tokens.border,
              borderTop: `4px solid ${tokens.navy}`,
              color: tokens.ink,
              fontFamily: tokens.fontSans,
            }}
          >
            <header
              className="canvas-header"
              style={{ borderBottomColor: tokens.border }}
            >
              <div className="canvas-meta">
                <span
                  className="canvas-kicker"
                  style={{ color: tokens.accent }}
                >
                  {activeSlide.chrome?.kicker}
                </span>
                {activeSlide.chrome?.badge && (
                  <span
                    className="canvas-badge"
                    style={{
                      color: tokens.navy,
                      background: tokens.surface,
                      border: `1px solid ${tokens.border}`,
                    }}
                  >
                    {activeSlide.chrome.badge}
                  </span>
                )}
              </div>
              <h1
                className="canvas-title"
                data-testid="canvas-action-title"
                style={{ color: tokens.navy }}
              >
                {titleParts.length === 3 ? (
                  <>
                    {titleParts[0]}
                    <span style={{ color: tokens.accent }}>{titleParts[1]}</span>
                    {titleParts[2]}
                  </>
                ) : (
                  titleParts[0]
                )}
              </h1>
            </header>

            <div
              className="canvas-svg"
              onClick={handleSvgClick}
              dangerouslySetInnerHTML={{ __html: rendered.svg }}
            />

            {activeSlide.chrome?.takeaways &&
              activeSlide.chrome.takeaways.length > 0 && (
                <aside
                  className="canvas-takeaways"
                  style={{
                    background: tokens.surface,
                    border: `1px solid ${tokens.border}`,
                    borderLeft: `4px solid ${tokens.navy}`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: tokens.fontMono,
                      fontSize: "10px",
                      fontWeight: 700,
                      color: tokens.navy,
                    }}
                  >
                    KEY TAKEAWAY
                  </div>
                  <div
                    className="canvas-takeaway-items"
                    style={{
                      gridTemplateColumns: `repeat(${activeSlide.chrome.takeaways.length}, 1fr)`,
                    }}
                  >
                    {activeSlide.chrome.takeaways.map((tk, idx) => (
                      <div key={idx}>
                        <strong style={{ color: tokens.navy }}>{tk.lead}</strong>{" "}
                        {tk.text}
                      </div>
                    ))}
                  </div>
                </aside>
              )}

            <footer
              className="canvas-footer"
              style={{
                borderTopColor: tokens.border,
                color: tokens.muted,
              }}
            >
              <span>
                {activeSlide.chrome?.source
                  ? `Source: ${activeSlide.chrome.source}`
                  : ""}
                {activeSlide.chrome?.note
                  ? ` · Note: ${activeSlide.chrome.note}`
                  : ""}
              </span>
              <span
                style={{
                  fontFamily: tokens.fontMono,
                  fontWeight: 700,
                  color: tokens.navy,
                }}
              >
                {activeSlide.chrome?.pageNumber ??
                  String(activeIdx + 1).padStart(2, "0")}
              </span>
            </footer>
          </article>

          {activeSlide.kind === "architecture" && (
            <div className="nudge-bar">
              <span>
                {selectedNodeId ? (
                  <>
                    선택 노드: <strong>{selectedNodeId}</strong> (4px 그리드 오프셋:{" "}
                    {activeSlide.layoutOverrides?.[selectedNodeId]?.dx ?? 0},{" "}
                    {activeSlide.layoutOverrides?.[selectedNodeId]?.dy ?? 0})
                  </>
                ) : (
                  "아키텍처 노드를 클릭해 4px 그리드 단위로 이동하면 직교 커넥터가 자동 재라우팅됩니다."
                )}
              </span>
              {selectedNodeId && (
                <div style={{ display: "flex", gap: "4px" }}>
                  <button type="button" className="btn btn-light" onClick={() => nudgeNode(selectedNodeId, -16, 0)}>← 16px</button>
                  <button type="button" className="btn btn-light" onClick={() => nudgeNode(selectedNodeId, 16, 0)}>16px →</button>
                  <button type="button" className="btn btn-light" onClick={() => nudgeNode(selectedNodeId, 0, -16)}>↑ 16px</button>
                  <button type="button" className="btn btn-light" onClick={() => nudgeNode(selectedNodeId, 0, 16)}>↓ 16px</button>
                </div>
              )}
            </div>
          )}
        </main>

        {/* Right 3-Tab Inspector */}
        <aside className="right-rail">
          <div className="tab-row">
            <button
              type="button"
              data-tab="props"
              className={`tab-btn ${inspectorTab === "props" ? "active" : ""}`}
              onClick={() => setInspectorTab("props")}
            >
              속성 · 빠른 수정
            </button>
            <button
              type="button"
              data-tab="ir"
              className={`tab-btn ${inspectorTab === "ir" ? "active" : ""}`}
              onClick={() => setInspectorTab("ir")}
            >
              IR 스키마
            </button>
            <button
              type="button"
              data-tab="brand"
              className={`tab-btn ${inspectorTab === "brand" ? "active" : ""}`}
              onClick={() => setInspectorTab("brand")}
            >
              Brand Kit
            </button>
          </div>

          {inspectorTab === "props" && (
            <div className="inspector-body">
              <div className="field">
                <label htmlFor="prop-kicker">섹션 키커 (Kicker)</label>
                <input
                  id="prop-kicker"
                  value={activeSlide.chrome?.kicker ?? ""}
                  onChange={(e) => updateChromeField({ kicker: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="prop-title">결론형 액션 타이틀</label>
                <textarea
                  id="prop-title"
                  rows={3}
                  value={activeSlide.chrome?.actionTitle ?? ""}
                  onChange={(e) =>
                    updateChromeField({ actionTitle: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="prop-highlight">강조 구문 (Accent Highlight)</label>
                <input
                  id="prop-highlight"
                  value={activeSlide.chrome?.highlightPhrase ?? ""}
                  onChange={(e) =>
                    updateChromeField({ highlightPhrase: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="prop-source">출처 (Source)</label>
                <input
                  id="prop-source"
                  value={activeSlide.chrome?.source ?? ""}
                  onChange={(e) => updateChromeField({ source: e.target.value })}
                />
              </div>
              <div className="field">
                <label>핵심 컬러 토큰 (WCAG AA 실시간 검산)</label>
                <div className="token-grid">
                  <div>
                    <div style={{ fontSize: "10px", marginBottom: "3px" }}>Navy</div>
                    <input
                      type="color"
                      value={tokens.navy}
                      onChange={(e) =>
                        setDeck((prev) =>
                          applyPatches(prev, [
                            { op: "set-custom-tokens", tokens: { navy: e.target.value } },
                          ]),
                        )
                      }
                      style={{ width: "100%", height: "30px" }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: "10px", marginBottom: "3px" }}>Accent</div>
                    <input
                      type="color"
                      value={tokens.accent}
                      onChange={(e) =>
                        setDeck((prev) =>
                          applyPatches(prev, [
                            { op: "set-custom-tokens", tokens: { accent: e.target.value } },
                          ]),
                        )
                      }
                      style={{ width: "100%", height: "30px" }}
                    />
                  </div>
                </div>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "6px" }}>
                  <span className="contrast-chip">
                    ink/paper: {contrastRatio(tokens.ink, tokens.paper)}:1
                  </span>
                  <span className="contrast-chip">
                    #fff/accent: {contrastRatio("#ffffff", tokens.accent)}:1
                  </span>
                </div>
              </div>
            </div>
          )}

          {inspectorTab === "ir" && (
            <div className="inspector-body">
              <div className="field">
                <label htmlFor="ir-json-editor">
                  활성 슬라이드 IR JSON (Zod 실시간 검증)
                </label>
                <textarea
                  id="ir-json-editor"
                  className="code"
                  value={irText}
                  onChange={(e) => setIrText(e.target.value)}
                />
              </div>
              {irError && <div className="error-box">{irError}</div>}
              <button
                type="button"
                className="btn btn-light active"
                onClick={applyIrJson}
              >
                IR 패치 적용하기
              </button>
            </div>
          )}

          {inspectorTab === "brand" && (
            <div className="inspector-body">
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  type="button"
                  className={`btn btn-light ${brandFormat === "css" ? "active" : ""}`}
                  onClick={() => {
                    setBrandFormat("css");
                    setBrandInput(SAMPLE_CSS_BRAND);
                    setBrandResult(null);
                  }}
                >
                  CSS 변수 샘플
                </button>
                <button
                  type="button"
                  className={`btn btn-light ${brandFormat === "json" ? "active" : ""}`}
                  onClick={() => {
                    setBrandFormat("json");
                    setBrandInput(SAMPLE_FIGMA_JSON);
                    setBrandResult(null);
                  }}
                >
                  Figma JSON 샘플
                </button>
              </div>
              <div className="field">
                <label htmlFor="brand-input">브랜드 토큰 붙여넣기 ({brandFormat.toUpperCase()})</label>
                <textarea
                  id="brand-input"
                  className="code"
                  style={{ minHeight: "170px" }}
                  value={brandInput}
                  onChange={(e) => setBrandInput(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="btn btn-light active"
                data-testid="btn-extract-brand"
                onClick={runBrandExtract}
              >
                토큰 추출 + WCAG AA 보정
              </button>
              {brandError && <div className="error-box">{brandError}</div>}
              {brandResult && (
                <>
                  <div className="mapping-list">
                    {brandResult.mappings.map((m, i) => (
                      <div key={i} className="mapping-row">
                        <span>{m.role}</span>
                        <span>
                          {m.finalValue} {m.adjusted ? "(보정됨)" : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    data-testid="btn-apply-brand"
                    onClick={applyBrandTokens}
                  >
                    전체 덱에 브랜드 적용
                  </button>
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
