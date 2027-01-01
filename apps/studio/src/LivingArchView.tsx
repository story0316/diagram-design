import React, { useMemo, useState } from "react";
import {
  DOMAIN_ICONS,
  EXTENDED_13_SAMPLE_DECK,
  MASTER_21_SAMPLE_DECK,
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
}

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
}: LivingArchViewProps): React.ReactElement {
  const [iconCat, setIconCat] = useState<"all" | IconCategory>("all");

  const archSvg = useMemo(
    () => renderSlideSvg(LIVING_ARCH_RESULT.slide, tokens).svg,
    [tokens],
  );
  const archQa = useMemo(() => validateDeck(LIVING_ARCH_RESULT.deck), []);
  const semanticDiff = useMemo(
    () => diffDeckIr(EXTENDED_13_SAMPLE_DECK, MASTER_21_SAMPLE_DECK),
    [],
  );

  const visibleIcons = useMemo(
    () =>
      iconCat === "all"
        ? DOMAIN_ICONS
        : DOMAIN_ICONS.filter((ic) => ic.category === iconCat),
    [iconCat],
  );

  return (
    <div className="portal-page" data-testid="view-living-arch">
      <header className="portal-subhero">
        <div>
          <p className="section-kicker">GITOPS LIVING ARCHITECTURE &amp; GOVERNANCE</p>
          <h1 className="subhero-title">코드베이스 자동 추출 아키텍처 &amp; PR Diff 거버넌스</h1>
          <p className="subhero-desc">
            실제 리포지토리의 <code>apps/*</code> · <code>packages/*</code> 의존성 그래프를
            위상 정렬 및 이행적 엣지 축약으로 컴파일한 Living Architecture입니다. GitHub
            Actions에서 PR마다 드리프트 검증과 QA 점수를 자동 보고합니다.
          </p>
        </div>
        <div className="hero-actions" style={{ marginTop: "8px" }}>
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
            SVG 다운로드
          </button>
          <button
            type="button"
            className="portal-btn portal-btn-secondary"
            onClick={onExportLivingArchFigma}
          >
            Figma Handoff JSON
          </button>
        </div>
      </header>

      {/* Live Auto-Generated Architecture Canvas */}
      <section className="portal-section">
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
      </section>

      {/* Two-Column Governance Grid: Module Table + Semantic PR Diff */}
      <section className="portal-section living-two-col">
        <div className="gov-panel">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <p className="section-kicker">WORKSPACE MANIFESTS</p>
              <h2 className="gov-title">스캔된 모노레포 모듈 ({WORKSPACE_MANIFESTS.length}개)</h2>
            </div>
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

        <div className="gov-panel">
          <div className="section-head" style={{ marginBottom: "12px" }}>
            <div>
              <p className="section-kicker">SEMANTIC IR PR DIFF</p>
              <h2 className="gov-title">
                Phase 2(13종) → Phase 4(21종) 변경 감지 (+{semanticDiff.addedSlides}장)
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

      {/* Enterprise 32-Icon Registry Browser */}
      <section className="portal-section">
        <div className="section-head">
          <div>
            <p className="section-kicker">PPT-SAFE VECTOR ICON PACK</p>
            <h2 className="section-title">엔터프라이즈 도메인 아이콘 레지스트리 ({DOMAIN_ICONS.length}종)</h2>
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
            <div key={ic.id} className="icon-browser-card">
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                style={{ color: tokens.navy }}
                dangerouslySetInnerHTML={{ __html: ic.paths }}
              />
              <div className="icon-browser-label">{ic.label}</div>
              <div className="icon-browser-id">{ic.id}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
