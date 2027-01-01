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
}

const HERO_SHOWCASE_KINDS: ReadonlyArray<{ kind: DiagramKind; label: string }> = [
  { kind: "roadmap-waterfall", label: "로드맵 & Waterfall" },
  { kind: "architecture", label: "시스템 아키텍처" },
  { kind: "kpi-dashboard", label: "KPI 스코어카드" },
  { kind: "comparison-table", label: "경쟁·대안 비교표" },
  { kind: "risk-heatmap", label: "리스크 히트맵" },
];

const PLATFORM_LAYERS = [
  {
    layer: "LAYER 01 · IR",
    title: "통합 도식 IR & AI 스토리라인",
    desc: "21종 Zod 검증 스키마, 7종 기업 CI 테마, .potx 바이너리 추출, 기획안→멀티슬라이드 컴파일",
  },
  {
    layer: "LAYER 02 · LAYOUT",
    title: "결정론적 4px 레이아웃 엔진",
    desc: "한/영 글자폭 메트릭(keep-all), r=8 직교 라우터, 마우스 드래그 시 실시간 엣지 재라우팅",
  },
  {
    layer: "LAYER 03 · QA",
    title: "실시간 디자인 거버넌스 & Auto-Fix",
    desc: "WCAG AA 명암비, Brand Lock 통제, Waterfall·Harvey·Funnel 수치 검산, 원클릭 자동 교정",
  },
  {
    layer: "LAYER 04 · EXPORT",
    title: "무손실 멀티타깃 출력",
    desc: "네이티브 편집 가능 PPTX(Native OOXML 차트), PPT-Safe SVG, Figma Variables, 2× PNG, PDF",
  },
  {
    layer: "LAYER 05 · ECOSYSTEM",
    title: "Studio · MCP · API · GitOps",
    desc: "3-Way 웹 스튜디오, 14종 공식 MCP 도구, 헤드리스 REST API, PR 자동 아키텍처 Diff 봇",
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
}: HomeViewProps): React.ReactElement {
  const [heroKind, setHeroKind] = useState<DiagramKind>("roadmap-waterfall");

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
      {/* Executive Editorial Hero */}
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-eyebrow" style={{ color: tokens.accent }}>
              DESIGN-SYSTEM-FIRST VISUAL PLATFORM · IR v1.0
            </p>
            <h1 className="hero-title" style={{ color: tokens.navy }}>
              한국어 컨설팅 보고서와 시스템 아키텍처를
              <br />
              단일 IR에서 편집 가능 PPTX까지
            </h1>
            <p className="hero-desc">
              21종의 전략·아키텍처·데이터 도식을 4px 정밀 그리드와 실시간 QA 자동 교정으로
              컴파일합니다. 웹 스튜디오에서 직접 드래그해 다듬고, 깨짐 없는 네이티브
              PowerPoint·Figma·PNG·PDF로 즉시 내보내세요.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="portal-btn portal-btn-primary"
                data-testid="home-open-studio"
                onClick={() => onOpenStudio(false)}
              >
                스튜디오 시작 ({activeDeckSlideCount}장 편집 중)
              </button>
              <button
                type="button"
                className="portal-btn portal-btn-secondary"
                data-testid="home-open-storyline"
                onClick={() => onOpenStudio(true)}
              >
                AI 기획안 → 5장 자동 생성
              </button>
              <button
                type="button"
                className="portal-btn portal-btn-ghost"
                data-testid="home-open-gallery"
                onClick={onOpenGallery}
              >
                21종 템플릿 갤러리 보기
              </button>
            </div>

            <dl className="hero-metrics">
              <div className="metric-item">
                <dt>지원 도식</dt>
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
                <dt>MCP 에이전트 도구</dt>
                <dd>14개</dd>
              </div>
              <div className="metric-item">
                <dt>현재 덱 QA</dt>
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
              className="hero-preview-frame"
              style={{
                background: tokens.paper,
                borderTop: `4px solid ${tokens.navy}`,
              }}
            >
              <div className="hero-preview-meta">
                <span style={{ color: tokens.accent, fontWeight: 700, fontSize: "10px" }}>
                  {heroSlide.chrome?.kicker}
                </span>
                <span className="hero-preview-badge">{heroSlide.chrome?.badge}</span>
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

      {/* Preset Decks Launcher */}
      <section className="portal-section">
        <div className="section-head">
          <div>
            <p className="section-kicker">STARTER PRESET DECKS</p>
            <h2 className="section-title">목적별 표준 프리셋 덱 바로 열기</h2>
          </div>
          <button
            type="button"
            className="portal-btn portal-btn-ghost"
            onClick={onOpenLivingArch}
          >
            Living Architecture 허브 보기 →
          </button>
        </div>

        <div className="preset-grid">
          {presetThumbs.map((p) => (
            <article key={p.id} className="preset-card" data-testid={`preset-card-${p.id}`}>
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
                  className="portal-btn portal-btn-secondary"
                  style={{ width: "100%", marginTop: "auto" }}
                  data-testid={`btn-load-preset-${p.id}`}
                  onClick={() => onLoadPresetDeck(p.deck, 0)}
                >
                  스튜디오에서 열기
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5-Layer Platform Stack */}
      <section className="portal-section">
        <div className="section-head">
          <div>
            <p className="section-kicker">5-LAYER ARCHITECTURE</p>
            <h2 className="section-title">단일 IR 기반 엔터프라이즈 플랫폼 구조</h2>
          </div>
        </div>
        <div className="layers-grid">
          {PLATFORM_LAYERS.map((item) => (
            <div key={item.layer} className="layer-card">
              <span className="layer-code">{item.layer}</span>
              <h3 className="layer-title">{item.title}</h3>
              <p className="layer-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
