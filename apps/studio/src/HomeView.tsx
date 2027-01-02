import React, { useMemo, useState } from "react";
import {
  createTemplateSlide,
  DIAGRAM_KINDS,
  THEME_LIST,
  type BrandTokens,
  type DeckIR,
  type DiagramKind,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import type { SavedDeckEntry } from "./deck-library";
import { PRESET_DECKS } from "./portal-data";

interface HomeViewProps {
  tokens: BrandTokens;
  activeDeckSlideCount: number;
  activeQaScore: number;
  savedDecks: SavedDeckEntry[];
  onOpenStudio: (openStorylineTab?: boolean) => void;
  onOpenGallery: () => void;
  onOpenLivingArch: () => void;
  onLoadPresetDeck: (deck: DeckIR, startIdx?: number) => void;
  onSelectSavedDeck: (id: string) => void;
  onEditKindInStudio: (kind: DiagramKind) => void;
}

const HERO_SHOWCASE_KINDS: ReadonlyArray<{ kind: DiagramKind; label: string }> = [
  { kind: "exec-summary", label: "임원 요약" },
  { kind: "ge-mckinsey-9box", label: "GE 9-Box" },
  { kind: "swot-matrix", label: "SWOT" },
  { kind: "business-model-canvas", label: "BMC" },
  { kind: "three-horizons", label: "3 Horizons" },
  { kind: "fishbone-ishikawa", label: "피시본" },
];

const PLATFORM_PILLARS = [
  {
    step: "01",
    title: "SCQA AI 자동 기획",
    desc: `전략 팩 또는 기획 메모 입력만으로 ${DIAGRAM_KINDS.length}종 도식 중 최적 구성을 골라 보고서를 완성합니다.`,
  },
  {
    step: "02",
    title: "노코드 직접 편집",
    desc: "JSON 없이 43종 모든 도식의 수치·항목·하단 요약·발표자 노트를 폼에서 실시간 수정합니다.",
  },
  {
    step: "03",
    title: "4px 정밀 품질 검수",
    desc: "명암비, 기업 CI 잠금, 재무·RACI 원칙을 실시간 검산하고 원클릭으로 교정합니다.",
  },
  {
    step: "04",
    title: "네이티브 PPTX · 링크 공유",
    desc: "편집 가능 도형·Excel 차트·발표자 노트가 포함된 PPTX와 서버리스 URL 공유를 지원합니다.",
  },
];

export function HomeView({
  tokens,
  activeDeckSlideCount,
  activeQaScore,
  savedDecks,
  onOpenStudio,
  onOpenGallery,
  onOpenLivingArch,
  onLoadPresetDeck,
  onSelectSavedDeck,
  onEditKindInStudio,
}: HomeViewProps): React.ReactElement {
  const [heroKind, setHeroKind] = useState<DiagramKind>("exec-summary");

  const heroSlide = useMemo(() => createTemplateSlide(heroKind), [heroKind]);
  const heroSvg = useMemo(() => renderSlideSvg(heroSlide, tokens).svg, [heroSlide, tokens]);

  const presetThumbs = useMemo(
    () =>
      PRESET_DECKS.map((p) => {
        const previewSlide = p.deck.slides[p.featuredIndex] ?? p.deck.slides[0];
        return {
          ...p,
          svg: renderSlideSvg(previewSlide, tokens).svg,
        };
      }),
    [tokens],
  );

  return (
    <div className="portal-page portal-page-compact" data-testid="view-home">
      {/* Compact Editorial Hero — engineered so Starter Decks sit cleanly above 900px fold */}
      <section className="hero-section hero-section-compact">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-eyebrow" style={{ color: tokens.accent }}>
              DIAGRAM DESIGN · {DIAGRAM_KINDS.length} EXECUTIVE FRAMEWORKS
            </p>
            <h1 className="hero-title hero-title-compact" style={{ color: tokens.navy }}>
              임원 보고서와 아키텍처,
              <br />
              한 번의 설계로 PPTX까지
            </h1>
            <p className="hero-desc hero-desc-compact">
              {DIAGRAM_KINDS.length}종 경영전략·아키텍처 도식을 4px 정밀 품질 검수로 완성해 편집 가능한 PowerPoint로 내보냅니다.
            </p>

            <div className="hero-actions hero-actions-compact">
              <button
                type="button"
                className="portal-btn portal-btn-primary"
                data-testid="home-open-studio"
                onClick={() => onOpenStudio(false)}
              >
                스튜디오 시작
                <span className="btn-count-pill">{activeDeckSlideCount}장</span>
              </button>
              <button
                type="button"
                className="portal-btn portal-btn-secondary"
                data-testid="home-open-storyline"
                onClick={() => onOpenStudio(true)}
              >
                AI 기획 팩
              </button>
              <button
                type="button"
                className="portal-btn portal-btn-link"
                data-testid="home-open-gallery"
                onClick={onOpenGallery}
              >
                템플릿 {DIAGRAM_KINDS.length}종 →
              </button>
            </div>

            <dl className="hero-metrics hero-metrics-3">
              <div className="metric-item">
                <dt>도식 프레임워크</dt>
                <dd>{DIAGRAM_KINDS.length}종</dd>
              </div>
              <div className="metric-item">
                <dt>기업 CI 테마</dt>
                <dd>{THEME_LIST.length}종</dd>
              </div>
              <div className="metric-item">
                <dt>현재 덱 품질</dt>
                <dd style={{ color: "var(--ui-positive)" }}>{activeQaScore}/100</dd>
              </div>
            </dl>
          </div>

          <div className="hero-preview-panel">
            <div className="hero-preview-tabs" role="tablist" aria-label="실시간 도식 미리보기">
              {HERO_SHOWCASE_KINDS.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  role="tab"
                  aria-selected={heroKind === item.kind}
                  className={`preview-tab ${heroKind === item.kind ? "active" : ""}`}
                  onClick={() => setHeroKind(item.kind)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div
              className="hero-preview-frame clickable"
              role="button"
              tabIndex={0}
              onClick={() => onEditKindInStudio(heroKind)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onEditKindInStudio(heroKind);
              }}
              style={{
                background: tokens.paper,
                borderTop: `3px solid ${tokens.navy}`,
              }}
            >
              <div className="hero-preview-meta">
                <span style={{ color: tokens.accent, fontWeight: 700, fontSize: "10px" }}>
                  {heroSlide.chrome?.kicker}
                </span>
                <button
                  type="button"
                  className="hero-preview-edit-pill"
                  data-testid="home-hero-edit-kind"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditKindInStudio(heroKind);
                  }}
                >
                  바로 편집 →
                </button>
              </div>
              <div className="hero-preview-title" style={{ color: tokens.navy }}>
                {heroSlide.chrome?.actionTitle}
              </div>
              <div
                className="hero-preview-svg"
                dangerouslySetInnerHTML={{ __html: heroSvg }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Starter Preset Decks — Visible Above the Fold */}
      <section className="portal-section">
        <div className="section-head section-head-compact">
          <div>
            <p className="section-kicker">STARTER DECKS</p>
            <h2 className="section-title">표준 프리셋으로 바로 시작</h2>
          </div>
          <button
            type="button"
            className="portal-btn portal-btn-link"
            onClick={onOpenLivingArch}
          >
            아키텍처 맵 →
          </button>
        </div>

        <div className="preset-grid">
          {presetThumbs.map((p) => (
            <article
              key={p.id}
              className="preset-card"
              data-testid={`preset-card-${p.id}`}
              onClick={() => onLoadPresetDeck(p.deck, 0)}
            >
              <div className="preset-thumb" style={{ background: tokens.paper }}>
                <div dangerouslySetInnerHTML={{ __html: p.svg }} />
              </div>
              <div className="preset-body">
                <div className="preset-meta-row">
                  <span className="preset-tag">{p.tag}</span>
                  <span className="preset-count">{p.slideCount}장 · QA 100</span>
                </div>
                <h3 className="preset-title">{p.title}</h3>
                <p className="preset-desc">{p.subtitle}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quick Resume from Multi-Deck Library */}
      {savedDecks.length > 0 && (
        <section className="portal-section" data-testid="home-recent-decks">
          <div className="section-head section-head-compact">
            <div>
              <p className="section-kicker">MY LIBRARY</p>
              <h2 className="section-title">내 보고서 보관함 ({savedDecks.length})</h2>
            </div>
          </div>
          <div className="recent-decks-row">
            {savedDecks.slice(0, 6).map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="recent-deck-chip"
                onClick={() => onSelectSavedDeck(entry.id)}
              >
                <strong>{entry.name}</strong>
                <span>{entry.slideCount}장 · {new Date(entry.updatedAt).toLocaleDateString("ko-KR")}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4 Core Platform Capabilities */}
      <section className="portal-section">
        <div className="section-head section-head-compact">
          <div>
            <p className="section-kicker">CRAFT &amp; PRECISION</p>
            <h2 className="section-title">보고서 완성도를 높이는 4가지 핵심 설계</h2>
          </div>
        </div>
        <div className="layers-grid layers-grid-4">
          {PLATFORM_PILLARS.map((item) => (
            <div key={item.step} className="layer-card">
              <span className="layer-code">{item.step}</span>
              <h3 className="layer-title">{item.title}</h3>
              <p className="layer-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
