import React, { useEffect, useMemo, useState } from "react";
import {
  applyPatches,
  bindCsvToBarChart,
  bindCsvToGantt,
  bindCsvToWaterfall,
  createTemplateSlide,
  DIAGRAM_KINDS,
  DOMAIN_ICONS,
  ENTERPRISE_17_SAMPLE_DECK,
  parseOoxmlThemeXml,
  planSmartPatch,
  resolveTheme,
  SlideSpecSchema,
  THEME_LIST,
  type DeckIR,
  type DiagramKind,
  type SlideMaster,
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
  exportDeckToFigmaHandoff,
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

const SAMPLE_POTX_XML = `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Hyundai DX Corporate">
  <a:themeElements>
    <a:clrScheme name="Hyundai DX">
      <a:dk1><a:srgbClr val="111827"/></a:dk1>
      <a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="002C5F"/></a:dk2>
      <a:lt2><a:srgbClr val="F4F6F9"/></a:lt2>
      <a:accent1><a:srgbClr val="0057B8"/></a:accent1>
      <a:accent2><a:srgbClr val="C8322B"/></a:accent2>
      <a:accent3><a:srgbClr val="1E7A46"/></a:accent3>
    </a:clrScheme>
    <a:fontScheme name="KR Corporate">
      <a:majorFont><a:latin typeface="Calibri"/><a:ea typeface="Malgun Gothic"/></a:majorFont>
      <a:minorFont><a:latin typeface="Calibri"/><a:ea typeface="Malgun Gothic"/></a:minorFont>
    </a:fontScheme>
  </a:themeElements>
</a:theme>`;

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

const SAMPLE_BAR_CSV = `label,value,sublabel,focal
설비 예지보전 AI,112,생산본부 · 비가동 -28%,true
영업 RFP 자동화,94,영업본부 · 전환율 +21%,true
고객센터 AI 코파일럿,41,CS혁신팀 · 응대 -48%,false
재무 결산 자동화,32,재무/DX · 월 450시간,false
글로벌 SCM 최적화,26,SCM팀 · 재고 -15%,false`;

const SAMPLE_WATERFALL_CSV = `label,sublabel,value,kind
2026 기준,(OPM 8.4%),1200,base
업무 자동화,운영비 절감,110,positive
영업·CS AI,전환율 상승,130,positive
예지보전·SCM,수율·재고,80,positive
플랫폼 비용,상각·운영비,-40,negative
2028 목표,(OPM 10.6%),1480,total`;

const SAMPLE_GANTT_CSV = `group,name,start,duration,tone,milestone
기반 플랫폼,레이크하우스 1차 구축,0,2.0,navy,false
Q1 파일럿,고객센터·RFP AI 오픈,0.4,1.6,accent,false
게이트,Stage-Gate 1 임원 심의,2.0,0.3,accent,true
현장 확산,국내 공장 예지보전 확산,2.0,2.5,positive,false
전사 내재화,해외 법인·AI CoE 확산,3.2,2.8,muted,false`;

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
    JSON.parse(JSON.stringify(ENTERPRISE_17_SAMPLE_DECK)) as DeckIR,
  );
  const [activeIdx, setActiveIdx] = useState(0);
  const [inspectorTab, setInspectorTab] = useState<"props" | "ir" | "data" | "brand">("props");
  const [fitMode, setFitMode] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string>("");
  const [newSlideKind, setNewSlideKind] = useState<DiagramKind>("kpi-dashboard");

  // Smart Patch command bar
  const [cmdText, setCmdText] = useState("");
  const [cmdFeedback, setCmdFeedback] = useState<string | null>(null);

  // IR JSON editor
  const activeSlide = deck.slides[activeIdx] ?? deck.slides[0];
  const [irText, setIrText] = useState(() => JSON.stringify(activeSlide, null, 2));
  const [irError, setIrError] = useState<string | null>(null);

  // CSV Data Binding editor
  const [csvText, setCsvText] = useState(SAMPLE_BAR_CSV);
  const [csvStatus, setCsvStatus] = useState<string | null>(null);

  // Brand Kit / POTX extractor
  const [brandFormat, setBrandFormat] = useState<"css" | "json" | "potx">("css");
  const [brandInput, setBrandInput] = useState(SAMPLE_CSS_BRAND);
  const [brandResult, setBrandResult] = useState<BrandExtractResult | null>(null);
  const [brandError, setBrandError] = useState<string | null>(null);

  useEffect(() => {
    setIrText(JSON.stringify(activeSlide, null, 2));
    setIrError(null);
    setSelectedNodeId(null);
    if (activeSlide.kind === "bar-chart") setCsvText(SAMPLE_BAR_CSV);
    else if (activeSlide.kind === "roadmap-waterfall") setCsvText(SAMPLE_WATERFALL_CSV);
    else if (activeSlide.kind === "gantt") setCsvText(SAMPLE_GANTT_CSV);
    setCsvStatus(null);
  }, [activeSlide.id, activeSlide.kind]);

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

  function updateMasterField(patch: Partial<SlideMaster>): void {
    setDeck((prev) =>
      applyPatches(prev, [{ op: "set-master", master: patch }]),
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

  function runSmartPatch(): void {
    if (!cmdText.trim()) return;
    try {
      const plan = planSmartPatch(deck, activeSlide.id, cmdText);
      const updated = applyPatches(deck, plan.ops);
      setDeck(updated);
      if (updated.slides.length > deck.slides.length) {
        setActiveIdx(updated.slides.length - 1);
      }
      setCmdFeedback(`적용 완료: ${plan.summary}`);
      setCmdText("");
    } catch (err) {
      setCmdFeedback(`오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function applyCsvBinding(): void {
    try {
      let nextSlide: SlideSpec = activeSlide;
      if (activeSlide.kind === "bar-chart") {
        nextSlide = { ...activeSlide, data: bindCsvToBarChart(csvText, activeSlide.data) };
      } else if (activeSlide.kind === "roadmap-waterfall") {
        nextSlide = { ...activeSlide, data: bindCsvToWaterfall(csvText, activeSlide.data) };
      } else if (activeSlide.kind === "gantt") {
        nextSlide = { ...activeSlide, data: bindCsvToGantt(csvText, activeSlide.data) };
      } else {
        throw new Error("CSV 바인딩은 bar-chart, roadmap-waterfall, gantt 슬라이드에서 지원됩니다.");
      }
      setDeck((prev) =>
        applyPatches(prev, [
          { op: "replace-slide", slideId: activeSlide.id, slide: nextSlide },
        ]),
      );
      setCsvStatus("CSV 데이터 바인딩 적용 완료 (자동 검산 포함)");
    } catch (err) {
      setCsvStatus(`오류: ${err instanceof Error ? err.message : String(err)}`);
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
      if (brandFormat === "potx") {
        const potx = parseOoxmlThemeXml(brandInput);
        setBrandResult({
          tokens: potx.tokens,
          mappings: Object.entries(potx.tokens)
            .filter(([, v]) => typeof v === "string")
            .map(([role, val]) => ({
              sourceKey: `potx:${potx.themeName}.${role}`,
              role: role as BrandExtractResult["mappings"][number]["role"],
              rawValue: String(val),
              finalValue: String(val),
              adjusted: false,
            })),
          findings: [],
        });
        setBrandError(null);
        return;
      }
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

  function toggleBrandLock(): void {
    const nextEnabled = !deck.brandLock?.enabled;
    setDeck((prev) =>
      applyPatches(prev, [
        {
          op: "set-brand-lock",
          brandLock: {
            enabled: nextEnabled,
            lockTheme: prev.theme,
            orgName: prev.master?.companyName ?? "ACME KOREA DX",
          },
        },
      ]),
    );
  }

  function addSlideByKind(): void {
    const template = createTemplateSlide(
      newSlideKind,
      `slide-${newSlideKind}-${Date.now().toString(36)}`,
    );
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
      setExportStatus(`PPTX 저장 완료 (${Math.round(bytes.byteLength / 1024)}KB · ${deck.slides.length}장)`);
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

  function handleExportFigma(): void {
    const payload = JSON.stringify(exportDeckToFigmaHandoff(deck), null, 2);
    downloadBlob(payload, "application/json;charset=utf-8", "diagram-design-deck.figma.json");
    setExportStatus(`Figma Handoff JSON 저장 완료 (${deck.slides.length}프레임)`);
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

  const isCsvSupported =
    activeSlide.kind === "bar-chart" ||
    activeSlide.kind === "roadmap-waterfall" ||
    activeSlide.kind === "gantt";

  const isNudgeSupported =
    activeSlide.kind === "architecture" ||
    activeSlide.kind === "flowchart" ||
    activeSlide.kind === "swimlane";

  const footerRight = [
    deck.master?.companyName ?? "",
    deck.master?.footerRightPrefix ?? "",
    activeSlide.chrome?.pageNumber ?? String(activeIdx + 1).padStart(2, "0"),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="studio-shell">
      <header className="topbar">
        <div className="brand">
          <span>Diagram Design Studio</span>
          <span className="brand-pill">PHASE 3 · 17 KINDS · ENTERPRISE</span>
          {deck.brandLock?.enabled && (
            <span
              className="brand-pill"
              data-testid="brand-lock-badge"
              style={{ background: "rgba(46,125,50,0.35)", borderColor: "#4ade80" }}
            >
              BRAND LOCK ON
            </span>
          )}
        </div>

        <div className="toolbar">
          <select
            className="select-top"
            aria-label="Theme / Corporate CI preset"
            value={deck.theme}
            onChange={(e) => {
              const nextTheme = e.target.value as ThemeId;
              setDeck((prev) =>
                applyPatches(prev, [{ op: "set-theme", theme: nextTheme }]),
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
            data-testid="btn-toggle-brand-lock"
            onClick={toggleBrandLock}
          >
            {deck.brandLock?.enabled ? "Brand Lock: ON" : "Brand Lock: OFF"}
          </button>
          <button type="button" className="btn" onClick={() => setFitMode((v) => !v)}>
            {fitMode ? "화면 맞춤: ON" : "원본 1280px"}
          </button>
          <button type="button" className="btn" onClick={handleExportSvg}>
            SVG
          </button>
          <button type="button" className="btn" onClick={handleExportHtml}>
            HTML
          </button>
          <button
            type="button"
            className="btn"
            data-testid="btn-export-figma"
            onClick={handleExportFigma}
          >
            Figma JSON
          </button>
          <button type="button" className="btn btn-primary" onClick={handleExportPptx}>
            PPTX 다운로드 (편집 가능)
          </button>
        </div>
      </header>

      <div className="workspace">
        {/* Left Storyboard + Live QA Rail */}
        <aside className="left-rail">
          <div className="rail-section">
            <div className="rail-title">
              <span>스토리보드 ({deck.slides.length}장)</span>
            </div>
            <div style={{ display: "flex", gap: "4px", marginBottom: "8px" }}>
              <select
                aria-label="New slide kind"
                value={newSlideKind}
                onChange={(e) => setNewSlideKind(e.target.value as DiagramKind)}
                style={{
                  flex: 1,
                  fontSize: "11px",
                  padding: "4px 6px",
                  borderRadius: "4px",
                  border: "1px solid var(--ui-border)",
                }}
              >
                {DIAGRAM_KINDS.map((k) => (
                  <option key={k.kind} value={k.kind}>
                    {k.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-light"
                data-testid="btn-add-slide"
                style={{ padding: "4px 8px", fontSize: "11px" }}
                onClick={addSlideByKind}
              >
                + 추가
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
                  <div className="slide-item-kind">{s.chrome?.badge ?? s.id}</div>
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
              <div
                className="qa-item"
                style={{ marginTop: "8px", borderLeftColor: "var(--ui-positive)" }}
              >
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
          {/* Smart Patch Quick Command Bar */}
          <div className="nudge-bar" style={{ gap: "6px" }}>
            <input
              data-testid="smart-patch-input"
              value={cmdText}
              onChange={(e) => setCmdText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") runSmartPatch();
              }}
              placeholder="스마트 패치 명령어 (예: 테마를 삼성 블루로 바꾸고 대외비 설정 / 플라이휠 추가 / 제목: ...)"
              style={{
                flex: 1,
                fontSize: "12px",
                padding: "6px 10px",
                borderRadius: "6px",
                border: "1px solid var(--ui-border)",
                background: "var(--ui-surface)",
              }}
            />
            <button
              type="button"
              data-testid="btn-smart-patch"
              className="btn btn-primary"
              onClick={runSmartPatch}
            >
              스마트 패치 실행
            </button>
          </div>
          {cmdFeedback && (
            <div className="stage-bar" style={{ color: "var(--ui-accent)", fontWeight: 600 }}>
              <span data-testid="smart-patch-feedback">{cmdFeedback}</span>
            </div>
          )}

          <div className="stage-bar">
            <span>
              {activeSlide.id} · 테마: <strong>{activeThemeLabel}</strong>
            </span>
            <span>{exportStatus || "16:9 네이티브 도식 실시간 컴파일 (17종 · Brand Lock · Figma)"}</span>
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
            <header className="canvas-header" style={{ borderBottomColor: tokens.border }}>
              <div className="canvas-meta">
                <span className="canvas-kicker" style={{ color: tokens.accent }}>
                  {activeSlide.chrome?.kicker}
                </span>
                <span style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
                  {deck.master?.confidentiality && deck.master.confidentiality !== "NONE" && (
                    <span
                      className="canvas-badge"
                      data-testid="master-conf-badge"
                      style={{
                        color: tokens.alert,
                        background: tokens.alertTint,
                        border: `1px solid ${tokens.alert}`,
                      }}
                    >
                      {deck.master.confidentiality}
                    </span>
                  )}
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
                </span>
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

            {activeSlide.chrome?.takeaways && activeSlide.chrome.takeaways.length > 0 && (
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
                      <strong style={{ color: tokens.navy }}>{tk.lead}</strong> {tk.text}
                    </div>
                  ))}
                </div>
              </aside>
            )}

            <footer
              className="canvas-footer"
              style={{ borderTopColor: tokens.border, color: tokens.muted }}
            >
              <span>
                {activeSlide.chrome?.source ? `Source: ${activeSlide.chrome.source}` : ""}
                {activeSlide.chrome?.note ? ` · Note: ${activeSlide.chrome.note}` : ""}
              </span>
              <span
                style={{
                  fontFamily: tokens.fontMono,
                  fontWeight: 700,
                  color: tokens.navy,
                }}
              >
                {footerRight}
              </span>
            </footer>
          </article>

          {isNudgeSupported && (
            <div className="nudge-bar">
              <span>
                {selectedNodeId ? (
                  <>
                    선택 노드: <strong>{selectedNodeId}</strong> (4px 그리드 오프셋:{" "}
                    {activeSlide.layoutOverrides?.[selectedNodeId]?.dx ?? 0},{" "}
                    {activeSlide.layoutOverrides?.[selectedNodeId]?.dy ?? 0})
                  </>
                ) : (
                  "노드를 클릭해 4px 그리드 단위로 이동하면 직교 커넥터가 자동 재라우팅됩니다."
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

        {/* Right 4-Tab Inspector */}
        <aside className="right-rail">
          <div className="tab-row" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            <button
              type="button"
              data-tab="props"
              className={`tab-btn ${inspectorTab === "props" ? "active" : ""}`}
              onClick={() => setInspectorTab("props")}
            >
              속성
            </button>
            <button
              type="button"
              data-tab="data"
              className={`tab-btn ${inspectorTab === "data" ? "active" : ""}`}
              onClick={() => setInspectorTab("data")}
            >
              CSV·마스터
            </button>
            <button
              type="button"
              data-tab="ir"
              className={`tab-btn ${inspectorTab === "ir" ? "active" : ""}`}
              onClick={() => setInspectorTab("ir")}
            >
              IR JSON
            </button>
            <button
              type="button"
              data-tab="brand"
              className={`tab-btn ${inspectorTab === "brand" ? "active" : ""}`}
              onClick={() => setInspectorTab("brand")}
            >
              Brand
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
                  onChange={(e) => updateChromeField({ actionTitle: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="prop-highlight">강조 구문 (Accent Highlight)</label>
                <input
                  id="prop-highlight"
                  value={activeSlide.chrome?.highlightPhrase ?? ""}
                  onChange={(e) => updateChromeField({ highlightPhrase: e.target.value })}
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

          {inspectorTab === "data" && (
            <div className="inspector-body">
              <div className="field">
                <label htmlFor="master-company">슬라이드 마스터 · 회사명</label>
                <input
                  id="master-company"
                  value={deck.master?.companyName ?? ""}
                  onChange={(e) => updateMasterField({ companyName: e.target.value })}
                />
              </div>
              <div className="token-grid">
                <div className="field">
                  <label htmlFor="master-conf">기밀 등급</label>
                  <select
                    id="master-conf"
                    value={deck.master?.confidentiality ?? "NONE"}
                    onChange={(e) =>
                      updateMasterField({
                        confidentiality: e.target.value as SlideMaster["confidentiality"],
                      })
                    }
                  >
                    <option value="NONE">표시 안 함</option>
                    <option value="대외비">대외비</option>
                    <option value="사내한">사내한</option>
                    <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                    <option value="INTERNAL">INTERNAL</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="master-font">PPTX 폰트</label>
                  <select
                    id="master-font"
                    value={deck.master?.pptxFontFace ?? "Malgun Gothic"}
                    onChange={(e) =>
                      updateMasterField({
                        pptxFontFace: e.target.value as SlideMaster["pptxFontFace"],
                      })
                    }
                  >
                    <option value="Malgun Gothic">맑은 고딕 (안전)</option>
                    <option value="Pretendard">Pretendard</option>
                    <option value="NanumGothic">나눔고딕</option>
                    <option value="Calibri">Calibri</option>
                  </select>
                </div>
              </div>

              <hr style={{ border: 0, borderTop: "1px solid var(--ui-border)", margin: "4px 0" }} />

              <div className="field">
                <label htmlFor="csv-editor">
                  실시간 CSV/TSV 데이터 바인딩 ({activeSlide.kind})
                </label>
                {!isCsvSupported ? (
                  <div className="qa-item">
                    CSV 데이터 바인딩은 <strong>bar-chart(12번)</strong>,{" "}
                    <strong>roadmap-waterfall(3번)</strong>, <strong>gantt(10번)</strong> 슬라이드에서 활성화됩니다.
                  </div>
                ) : (
                  <>
                    <textarea
                      id="csv-editor"
                      className="code"
                      style={{ minHeight: "150px" }}
                      value={csvText}
                      onChange={(e) => setCsvText(e.target.value)}
                    />
                    <button
                      type="button"
                      data-testid="btn-apply-csv"
                      className="btn btn-primary"
                      onClick={applyCsvBinding}
                    >
                      CSV 데이터 즉시 반영
                    </button>
                    {csvStatus && (
                      <div className="qa-item" data-testid="csv-status">
                        {csvStatus}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {inspectorTab === "ir" && (
            <div className="inspector-body">
              <div className="field">
                <label htmlFor="ir-json-editor">활성 슬라이드 IR JSON (Zod 실시간 검증)</label>
                <textarea
                  id="ir-json-editor"
                  className="code"
                  value={irText}
                  onChange={(e) => setIrText(e.target.value)}
                />
              </div>
              {irError && <div className="error-box">{irError}</div>}
              <button type="button" className="btn btn-light active" onClick={applyIrJson}>
                IR 패치 적용하기
              </button>
            </div>
          )}

          {inspectorTab === "brand" && (
            <div className="inspector-body">
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`btn btn-light ${brandFormat === "css" ? "active" : ""}`}
                  onClick={() => {
                    setBrandFormat("css");
                    setBrandInput(SAMPLE_CSS_BRAND);
                    setBrandResult(null);
                  }}
                >
                  CSS 변수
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
                  Figma JSON
                </button>
                <button
                  type="button"
                  data-testid="btn-format-potx"
                  className={`btn btn-light ${brandFormat === "potx" ? "active" : ""}`}
                  onClick={() => {
                    setBrandFormat("potx");
                    setBrandInput(SAMPLE_POTX_XML);
                    setBrandResult(null);
                  }}
                >
                  POTX XML
                </button>
              </div>
              <div className="field">
                <label htmlFor="brand-input">브랜드 / .potx 테마 붙여넣기 ({brandFormat.toUpperCase()})</label>
                <textarea
                  id="brand-input"
                  className="code"
                  style={{ minHeight: "140px" }}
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

              <hr style={{ border: 0, borderTop: "1px solid var(--ui-border)", margin: "6px 0" }} />
              <div className="field">
                <label>엔터프라이즈 도메인 아이콘 팩 ({DOMAIN_ICONS.length}종 · PPT-Safe)</label>
                <div
                  data-testid="icon-pack-grid"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                    gap: "6px",
                    maxHeight: "180px",
                    overflowY: "auto",
                  }}
                >
                  {DOMAIN_ICONS.map((ic) => (
                    <div
                      key={ic.id}
                      title={`${ic.id} (${ic.label})`}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "2px",
                        padding: "6px 4px",
                        borderRadius: "6px",
                        border: "1px solid var(--ui-border)",
                        background: "var(--ui-surface)",
                        fontSize: "9px",
                        color: "var(--ui-navy)",
                        textAlign: "center",
                      }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        style={{ color: tokens.navy }}
                        dangerouslySetInnerHTML={{ __html: ic.paths }}
                      />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>
                        {ic.id}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
