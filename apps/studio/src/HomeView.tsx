import React, { useMemo, useState } from "react";
import {
  createTemplateSlide,
  DIAGRAM_KINDS,
  DOMAIN_ICONS,
  THEME_LIST,
  type BrandTokens,
  type DeckIR,
  type DiagramKind,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import { PRESET_DECKS } from "./portal-data";

interface HomeViewProps {
  tokens: BrandTokens;
  activeDeckSlideCount: number;
  activeQaScore: number;
  onOpenStudio: (openStorylineTab?: boolean) => void;
  onOpenGallery: () => void;
  onOpenLivingArch: () => void;
  onLoadPresetDeck: (deck: DeckIR, startIdx?: number) => void;
  onEditKindInStudio: (kind: DiagramKind) => void;
}

const HERO_SHOWCASE_KINDS: ReadonlyArray<{ kind: DiagramKind; label: string }> = [
  { kind: "ge-mckinsey-9box", label: "GE 9-Box" },
  { kind: "swot-matrix", label: "SWOT & TOWS" },
  { kind: "bcg-growth-share", label: "BCG 매트릭스" },
  { kind: "business-model-canvas", label: "BMC 9블록" },
  { kind: "roadmap-waterfall", label: "수익 브리지" },
  { kind: "architecture", label: "시스템 구조도" },
];

const PLATFORM_PILLARS = [
  {
    step: "01",
    title: "기획안에서 초안까지",
    desc: `핵심 문장만 입력하면 ${DIAGRAM_KINDS.length}종 경영전략·아키텍처 도식 중 최적의 구성을 골라 임원 보고서를 자동 생성합니다.`,
  },
  {
    step: "02",
    title: "4px 정밀 레이아웃",
    desc: "한국어 어절 줄바꿈과 직교 연결선 라우팅을 자동 계산하며, 마우스로 드래그해도 선이 깨지지 않습니다.",
  },
  {
    step: "03",
    title: "자동 품질·브랜드 검수",
    desc: "명암비, 기업 CI 잠금, 재무·가중치 합계를 실시간 검산하고 원클릭으로 자동 교정합니다.",
  },
  {
    step: "04",
    title: "깨짐 없는 멀티 내보내기",
    desc: "PowerPoint 네이티브 편집 도형·차트, 고해상도 PNG, Figma 프레임, 인쇄용 PDF까지 한 번에 출력합니다.",
  },
  {
    step: "05",
    title: "프레임워크 확장 루프",
    desc: "SWOT·9-Box·BCG·Porter 5 Forces·BMC·BSC 등 MBA 전략 프레임워크를 자동 QA 게이트로 지속 확장합니다.",
  },
];

export function HomeView({
  tokens,
  activeDeckSlideCount,
  activeQaScore,
  onOpenStudio,
  onOpenGallery,
  onOpenLivingArch,
  onLoadPresetDeck,
  onEditKindInStudio,
}: HomeViewProps): React.ReactElement {
  const [heroKind, setHeroKind] = useState<DiagramKind>("ge-mckinsey-9box");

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
    <div className="portal-page" data-testid="view-home">
      {/* Editorial Hero */}
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-eyebrow" style={{ color: tokens.accent }}>
              DIAGRAM DESIGN PLATFORM · {DIAGRAM_KINDS.length} FRAMEWORKS
            </p>
            <h1 className="hero-title" style={{ color: tokens.navy }}>
              임원 보고서와 아키텍처를
              <br />
              한 번의 설계로 PPTX까지
            </h1>
            <p className="hero-desc">
              {DIAGRAM_KINDS.length}종의 MBA 경영전략(SWOT · 9-Box · BCG · Porter · BMC)과 아키텍처·데이터
              도식을 4px 정밀 그리드와 자동 품질 검수로 완성해 편집 가능 PowerPoint로 내보내세요.
            </p>

            <div className="hero-actions">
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
                AI 기획안 자동 생성
              </button>
              <button
                type="button"
                className="portal-btn portal-btn-link"
                data-testid="home-open-gallery"
                onClick={onOpenGallery}
              >
                템플릿 둘러보기 →
              </button>
            </div>

            <dl className="hero-metrics">
              <div className="metric-item">
                <dt>도식 템플릿</dt>
                <dd>{DIAGRAM_KINDS.length}종</dd>
              </div>
              <div className="metric-item">
                <dt>기업 CI 테마</dt>
                <dd>{THEME_LIST.length}종</dd>
              </div>
              <div className="metric-item">
                <dt>도메인 아이콘</dt>
                <dd>{DOMAIN_ICONS.length}종</dd>
              </div>
              <div className="metric-item">
                <dt>자동화 도구</dt>
                <dd>14개</dd>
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
                  이 도식 바로 편집 →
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

      {/* Starter Preset Decks */}
      <section className="portal-section">
        <div className="section-head">
          <div>
            <p className="section-kicker">STARTER DECKS</p>
            <h2 className="section-title">목적별 표준 프리셋으로 바로 시작</h2>
          </div>
          <button
            type="button"
            className="portal-btn portal-btn-link"
            onClick={onOpenLivingArch}
          >
            아키텍처 허브 보기 →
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
                <button
                  type="button"
                  className="preset-open-btn"
                  data-testid={`btn-load-preset-${p.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onLoadPresetDeck(p.deck, 0);
                  }}
                >
                  스튜디오에서 열기 →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5 Platform Capabilities */}
      <section className="portal-section">
        <div className="section-head">
          <div>
            <p className="section-kicker">CRAFT &amp; PRECISION</p>
            <h2 className="section-title">보고서 완성도를 높이는 5가지 핵심 설계</h2>
          </div>
        </div>
        <div className="layers-grid">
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
