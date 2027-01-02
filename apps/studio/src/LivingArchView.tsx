import React, { useMemo, useState } from "react";
import {
  DOMAIN_ICONS,
  EXTENDED_13_SAMPLE_DECK,
  MASTER_43_SAMPLE_DECK,
  type BrandTokens,
  type DeckIR,
  type IconCategory,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import { validateDeck } from "@diagram-design/qa";
import { diffDeckIr } from "@diagram-design/exporter/living-arch";
import { LIVING_ARCH_RESULT, WORKSPACE_MANIFESTS } from "./portal-data";

interface LivingArchViewProps {
  tokens: BrandTokens;
  onLoadLivingArchInStudio: (deck: DeckIR) => void;
  onExportLivingArchSvg: () => void;
  onExportLivingArchFigma: () => void;
  onNotify?: (msg: string) => void;
}

type ArchSubTab = "map" | "diff" | "icons";

const ICON_CATEGORIES: ReadonlyArray<{ id: "all" | IconCategory; label: string }> = [
  { id: "all", label: "전체 (32)" },
  { id: "cloud", label: "Cloud" },
  { id: "data", label: "Data" },
  { id: "erp", label: "ERP" },
  { id: "security", label: "Security" },
  { id: "finance", label: "Finance" },
  { id: "manufacturing", label: "Mfg" },
  { id: "ai", label: "AI" },
  { id: "governance", label: "Gov" },
];

export function LivingArchView({
  tokens,
  onLoadLivingArchInStudio,
  onExportLivingArchSvg,
  onExportLivingArchFigma,
  onNotify,
}: LivingArchViewProps): React.ReactElement {
  const [subTab, setSubTab] = useState<ArchSubTab>("map");
  const [iconCat, setIconCat] = useState<"all" | IconCategory>("all");
  const [copiedIconId, setCopiedIconId] = useState<string | null>(null);

  const archSvg = useMemo(
    () => renderSlideSvg(LIVING_ARCH_RESULT.slide, tokens).svg,
    [tokens],
  );
  const archQa = useMemo(() => validateDeck(LIVING_ARCH_RESULT.deck), []);
  const semanticDiff = useMemo(
    () => diffDeckIr(EXTENDED_13_SAMPLE_DECK, MASTER_43_SAMPLE_DECK),
    [],
  );

  const visibleIcons = useMemo(
    () =>
      iconCat === "all"
        ? DOMAIN_ICONS
        : DOMAIN_ICONS.filter((ic) => ic.category === iconCat),
    [iconCat],
  );

  function copyIconSvg(id: string, paths: string): void {
    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" color="${tokens.navy}">${paths}</svg>`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(svgMarkup);
    }
    setCopiedIconId(id);
    onNotify?.(`아이콘 '${id}' SVG 복사 완료`);
    window.setTimeout(() => setCopiedIconId((cur) => (cur === id ? null : cur)), 1800);
  }

  return (
    <div className="portal-page portal-page-compact" data-testid="view-living-arch">
      <header className="portal-subhero portal-subhero-compact">
        <div className="subhero-head-row">
          <div>
            <p className="section-kicker">LIVING ARCHITECTURE &amp; GOVERNANCE</p>
            <h1 className="subhero-title">시스템 아키텍처 &amp; 변경 추적</h1>
          </div>
          <div className="hero-actions" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className="portal-btn portal-btn-primary"
              data-testid="btn-edit-living-arch"
              onClick={() => onLoadLivingArchInStudio(LIVING_ARCH_RESULT.deck)}
            >
              스튜디오에서 편집
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-secondary"
              onClick={onExportLivingArchSvg}
            >
              SVG 저장
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-link"
              onClick={onExportLivingArchFigma}
            >
              Figma 내보내기 →
            </button>
          </div>
        </div>

        {/* 3 Clean Sub-Tabs for Above-the-Fold Access */}
        <div className="filter-pills" role="tablist" aria-label="아키텍처 허브 탭">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "map"}
            data-testid="arch-subtab-map"
            className={`filter-pill ${subTab === "map" ? "active" : ""}`}
            onClick={() => setSubTab("map")}
          >
            아키텍처 맵
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "diff"}
            data-testid="arch-subtab-diff"
            className={`filter-pill ${subTab === "diff" ? "active" : ""}`}
            onClick={() => setSubTab("diff")}
          >
            변경 감지 Diff (+{semanticDiff.addedSlides})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "icons"}
            data-testid="arch-subtab-icons"
            className={`filter-pill ${subTab === "icons" ? "active" : ""}`}
            onClick={() => setSubTab("icons")}
          >
            도메인 아이콘 {DOMAIN_ICONS.length}종
          </button>
        </div>
      </header>

      {/* Sub-Tab 1: Live Auto-Generated Architecture Canvas + Module Table */}
      {subTab === "map" && (
        <section className="portal-section" data-testid="arch-panel-map">
          <div className="living-stage-card" style={{ background: tokens.paper, borderTop: `4px solid ${tokens.navy}` }}>
            <div className="living-stage-bar">
              <span style={{ color: tokens.accent, fontWeight: 700, fontSize: "11px" }}>
                {LIVING_ARCH_RESULT.slide.chrome?.kicker}
              </span>
              <span className="qa-badge" data-testid="living-arch-qa">
                QA {archQa.score} / 100 · 오류 {archQa.errorCount}
              </span>
            </div>
            <h2 className="living-stage-title" style={{ color: tokens.navy }}>
              {LIVING_ARCH_RESULT.slide.chrome?.actionTitle}
            </h2>
            <div className="canvas-svg" dangerouslySetInnerHTML={{ __html: archSvg }} />
          </div>

          <div className="gov-panel" style={{ marginTop: "16px" }}>
            <div className="section-head" style={{ marginBottom: "10px" }}>
              <h2 className="gov-title">스캔된 모노레포 모듈 ({WORKSPACE_MANIFESTS.length}개)</h2>
            </div>
            <table className="gov-table">
              <thead>
                <tr>
                  <th>모듈</th>
                  <th>경로</th>
                  <th>계층</th>
                  <th>의존 패키지</th>
                </tr>
              </thead>
              <tbody>
                {WORKSPACE_MANIFESTS.map((pkg) => (
                  <tr key={pkg.name}>
                    <td>
                      <strong>{pkg.name.replace("@diagram-design/", "")}</strong>
                    </td>
                    <td className="mono-cell">{pkg.path}</td>
                    <td>
                      <span className="preset-tag">{(pkg.layer ?? "package").toUpperCase()}</span>
                    </td>
                    <td className="mono-cell">
                      {pkg.dependencies.length > 0
                        ? pkg.dependencies.map((d) => d.replace("@diagram-design/", "")).join(", ")
                        : "— (Core Leaf)"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Sub-Tab 2: Semantic IR PR Diff */}
      {subTab === "diff" && (
        <section className="portal-section" data-testid="arch-panel-diff">
          <div className="gov-panel">
            <div className="section-head" style={{ marginBottom: "12px" }}>
              <div>
                <p className="section-kicker">SEMANTIC IR PR DIFF</p>
                <h2 className="gov-title">
                  13종 표준 덱 → 43종 마스터 덱 변경 감지 (+{semanticDiff.addedSlides}장)
                </h2>
              </div>
            </div>
            <div className="diff-list" data-testid="living-diff-list">
              {semanticDiff.entries.map((entry) => (
                <div key={entry.slideId} className="diff-row">
                  <span className={`diff-status ${entry.status}`}>{entry.status.toUpperCase()}</span>
                  <span className="mono-cell">{entry.slideId}</span>
                  <span className="diff-detail">{entry.details.join(" · ")}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sub-Tab 3: Enterprise 32-Icon Registry Browser (Click to Copy SVG) */}
      {subTab === "icons" && (
        <section className="portal-section" data-testid="arch-panel-icons">
          <div className="section-head section-head-compact">
            <div>
              <p className="section-kicker">PPT-SAFE VECTOR ICON PACK</p>
              <h2 className="section-title">도메인 아이콘 {DOMAIN_ICONS.length}종 (클릭 시 SVG 복사)</h2>
            </div>
            <div className="filter-pills">
              {ICON_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`filter-pill ${iconCat === c.id ? "active" : ""}`}
                  onClick={() => setIconCat(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="icon-browser-grid" data-testid="living-icon-grid">
            {visibleIcons.map((ic) => (
              <button
                key={ic.id}
                type="button"
                className={`icon-browser-card clickable-icon ${copiedIconId === ic.id ? "copied" : ""}`}
                onClick={() => copyIconSvg(ic.id, ic.paths)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  style={{ color: tokens.navy }}
                  dangerouslySetInnerHTML={{ __html: ic.paths }}
                />
                <div className="icon-browser-label">
                  {copiedIconId === ic.id ? "SVG 복사됨 ✓" : ic.label}
                </div>
                <div className="icon-browser-id">{ic.id}</div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
