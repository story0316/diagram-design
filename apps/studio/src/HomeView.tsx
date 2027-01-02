import React, { useEffect, useMemo, useState } from "react";
import {
  createTemplateSlide,
  DIAGRAM_KINDS,
  THEME_LIST,
  type BrandTokens,
  type DeckIR,
  type DiagramKind,
  type SlideSpec,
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
  onRunHomeCommand?: (cmd: string) => void;
  onFocusCmdInStudio?: () => void;
}

const STAGE_KINDS: ReadonlyArray<{ kind: DiagramKind; label: string }> = [
  { kind: "exec-summary", label: "임원 요약" },
  { kind: "ge-mckinsey-9box", label: "GE 9-Box" },
  { kind: "swot-matrix", label: "SWOT" },
  { kind: "business-model-canvas", label: "BMC" },
  { kind: "three-horizons", label: "3 Horizons" },
];

const QUICK_LAUNCH_IDS = ["executive-board", "consulting-frames-12", "master-45"] as const;

const DOCK_DISPLAY: Record<string, { label: string; chips: string }> = {
  "executive-board": { label: "이사회 완결 · 8장", chips: "표지 · SCQA · 9-Box · RACI" },
  "master-45": { label: "마스터 덱 · 45장", chips: "전체 경영전략 · OKR · 아키텍처" },
  "consulting-frames-12": { label: "MBA 전략 · 12장", chips: "SWOT · BCG · Porter · 7S · BMC" },
  "wave3-12": { label: "신규 프레임 · 12장", chips: "Kano · VRIO · Fishbone · 이해관계자 · OKR" },
  "living-arch": { label: "아키텍처 맵 · 1장", chips: "코드베이스 의존성 자동 추출" },
};

const CYCLING_COMMANDS = ["SWOT 추가", "OKR 추가", "삼성 블루 적용", "대외비 설정"] as const;

const WIREFRAME_LINKS: ReadonlyArray<{ kind: DiagramKind; label: string }> = [
  { kind: "swot-matrix", label: "SWOT" },
  { kind: "ge-mckinsey-9box", label: "9-Box" },
  { kind: "fishbone-ishikawa", label: "Fishbone" },
  { kind: "roadmap-waterfall", label: "Waterfall" },
];

function MiniWireframe({ kind }: { kind: DiagramKind }): React.ReactElement {
  if (kind === "swot-matrix") {
    return (
      <svg viewBox="0 0 120 76" className="wire-svg" aria-hidden="true">
        <rect x="6" y="6" width="51" height="30" rx="5" />
        <rect x="63" y="6" width="51" height="30" rx="5" />
        <rect x="6" y="40" width="51" height="30" rx="5" />
        <rect x="63" y="40" width="51" height="30" rx="5" />
        <line x1="14" y1="18" x2="36" y2="18" className="wire-accent" />
        <line x1="14" y1="26" x2="48" y2="26" className="wire-muted" />
        <line x1="71" y1="18" x2="96" y2="18" className="wire-muted" />
        <line x1="14" y1="52" x2="42" y2="52" className="wire-accent" />
        <line x1="71" y1="52" x2="98" y2="52" className="wire-muted" />
      </svg>
    );
  }
  if (kind === "ge-mckinsey-9box") {
    return (
      <svg viewBox="0 0 120 76" className="wire-svg" aria-hidden="true">
        <rect x="10" y="8" width="100" height="60" rx="4" />
        <line x1="43" y1="8" x2="43" y2="68" className="wire-muted" />
        <line x1="76" y1="8" x2="76" y2="68" className="wire-muted" />
        <line x1="10" y1="28" x2="110" y2="28" className="wire-muted" />
        <line x1="10" y1="48" x2="110" y2="48" className="wire-muted" />
        <circle cx="28" cy="20" r="8" className="wire-fill-accent" />
        <circle cx="59" cy="37" r="6" className="wire-fill-soft" />
        <circle cx="91" cy="56" r="5" className="wire-fill-soft" />
      </svg>
    );
  }
  if (kind === "fishbone-ishikawa") {
    return (
      <svg viewBox="0 0 120 76" className="wire-svg" aria-hidden="true">
        <line x1="10" y1="38" x2="88" y2="38" className="wire-accent-stroke" />
        <rect x="90" y="26" width="24" height="24" rx="5" className="wire-fill-accent" />
        <line x1="22" y1="14" x2="36" y2="38" />
        <line x1="48" y1="14" x2="62" y2="38" />
        <line x1="22" y1="62" x2="36" y2="38" />
        <line x1="48" y1="62" x2="62" y2="38" />
        <line x1="70" y1="14" x2="82" y2="38" />
        <line x1="70" y1="62" x2="82" y2="38" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 76" className="wire-svg" aria-hidden="true">
      <line x1="10" y1="66" x2="110" y2="66" className="wire-muted" />
      <rect x="14" y="34" width="16" height="32" rx="3" className="wire-fill-soft" />
      <rect x="36" y="24" width="16" height="14" rx="3" className="wire-fill-accent" />
      <rect x="58" y="16" width="16" height="12" rx="3" className="wire-fill-accent" />
      <rect x="80" y="20" width="12" height="10" rx="3" className="wire-fill-soft" />
      <rect x="96" y="12" width="14" height="54" rx="3" className="wire-fill-accent" />
    </svg>
  );
}

export function HomeView({
  tokens,
  activeQaScore,
  savedDecks,
  onOpenStudio,
  onOpenGallery,
  onOpenLivingArch,
  onLoadPresetDeck,
  onSelectSavedDeck,
  onEditKindInStudio,
  onRunHomeCommand,
  onFocusCmdInStudio,
}: HomeViewProps): React.ReactElement {
  const [heroKind, setHeroKind] = useState<DiagramKind>("ge-mckinsey-9box");
  const [hoverDeckId, setHoverDeckId] = useState<string | null>(null);
  const [quickTab, setQuickTab] = useState<"presets" | "recent">("presets");
  const [homeCmd, setHomeCmd] = useState("");
  const [cycleIdx, setCycleIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCycleIdx((i) => (i + 1) % CYCLING_COMMANDS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  const quickPresets = useMemo(
    () =>
      QUICK_LAUNCH_IDS.map((id) => PRESET_DECKS.find((p) => p.id === id)).filter(
        Boolean,
      ) as typeof PRESET_DECKS[number][],
    [],
  );

  const stageSpec: { slide: SlideSpec; targetKind: DiagramKind; targetDeckId: string | null } =
    useMemo(() => {
      if (hoverDeckId) {
        const preset = PRESET_DECKS.find((p) => p.id === hoverDeckId);
        if (preset) {
          const s = preset.deck.slides[preset.featuredIndex] ?? preset.deck.slides[0];
          return { slide: s, targetKind: s.kind, targetDeckId: preset.id };
        }
      }
      const s = createTemplateSlide(heroKind);
      return { slide: s, targetKind: heroKind, targetDeckId: null };
    }, [hoverDeckId, heroKind]);

  const stageSvg = useMemo(
    () => renderSlideSvg(stageSpec.slide, tokens).svg,
    [stageSpec.slide, tokens],
  );

  const presetThumbs = useMemo(
    () =>
      PRESET_DECKS.map((p) => {
        const previewSlide = p.deck.slides[p.featuredIndex] ?? p.deck.slides[0];
        return {
          ...p,
          svg: renderSlideSvg(previewSlide, tokens).svg,
          display: DOCK_DISPLAY[p.id] ?? { label: p.title, chips: p.subtitle },
        };
      }),
    [tokens],
  );

  function submitHomeCmd(): void {
    const q = homeCmd.trim();
    if (!q) {
      onFocusCmdInStudio?.();
      return;
    }
    setHomeCmd("");
    if (onRunHomeCommand) onRunHomeCommand(q);
    else onOpenStudio(false);
  }

  function handleStageClick(): void {
    if (stageSpec.targetDeckId) {
      const preset = PRESET_DECKS.find((p) => p.id === stageSpec.targetDeckId);
      if (preset) {
        onLoadPresetDeck(preset.deck, preset.featuredIndex);
        return;
      }
    }
    onEditKindInStudio(stageSpec.targetKind);
  }

  return (
    <div className="home-canvas" data-testid="view-home">
      {/* ===== Section 1: Option C Swiss Asymmetric 42:58 Zero-Scroll Hero ===== */}
      <section className="home-split-hero">
        <div className="home-left-pane">
          <div className="home-left-inner">
            <span className="home-edge-dash" style={{ background: tokens.accent }} aria-hidden="true" />

            <h1 className="home-display-title">
              전략을 도식으로.
              <br />
              도식을 <span style={{ color: tokens.accent }}>PPTX</span>로.
            </h1>

            <p className="home-subtitle">
              {DIAGRAM_KINDS.length}종 경영전략·아키텍처 도식 · 4px 정밀 레이아웃
            </p>

            <div className="home-cta-row">
              <button
                type="button"
                className="home-btn-obsidian"
                data-testid="home-open-studio"
                onClick={() => onOpenStudio(false)}
              >
                스튜디오 시작 →
              </button>
              <button
                type="button"
                className="home-btn-link"
                data-testid="home-open-gallery"
                onClick={onOpenGallery}
              >
                템플릿 {DIAGRAM_KINDS.length}종 →
              </button>
              <button
                type="button"
                className="home-btn-link muted"
                data-testid="home-open-storyline"
                onClick={() => onOpenStudio(true)}
              >
                AI 기획 팩
              </button>
            </div>

            <dl className="home-metric-strip">
              <div>
                <dd>{DIAGRAM_KINDS.length}</dd>
                <dt>프레임</dt>
              </div>
              <div>
                <dd>{THEME_LIST.length}</dd>
                <dt>기업 CI</dt>
              </div>
              <div>
                <dd className="metric-qa-inline">
                  <span className="qa-dot" aria-hidden="true" />
                  {activeQaScore}
                </dd>
                <dt>QA 점수</dt>
              </div>
            </dl>

            {/* Quick-Launch List — conditional Recent tab when >= 2 saved decks */}
            <div className="home-quick-launch">
              {savedDecks.length >= 2 && (
                <div className="home-quick-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={quickTab === "presets"}
                    className={`home-quick-tab ${quickTab === "presets" ? "active" : ""}`}
                    onClick={() => setQuickTab("presets")}
                  >
                    추천 프리셋
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={quickTab === "recent"}
                    className={`home-quick-tab ${quickTab === "recent" ? "active" : ""}`}
                    onClick={() => setQuickTab("recent")}
                  >
                    최근 작업 ({savedDecks.length})
                  </button>
                </div>
              )}

              {quickTab === "recent" && savedDecks.length >= 2 ? (
                <div className="home-launch-rows" data-testid="home-recent-decks">
                  {savedDecks.slice(0, 3).map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      className="home-launch-row"
                      onClick={() => onSelectSavedDeck(entry.id)}
                    >
                      <span className="launch-row-main">
                        <strong>{entry.name}</strong>
                        <span>{entry.slideCount}장</span>
                      </span>
                      <span className="launch-arrow" aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="home-launch-rows">
                  {quickPresets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`home-launch-row ${hoverDeckId === p.id ? "hovered" : ""}`}
                      data-testid={`home-quick-${p.id}`}
                      onMouseEnter={() => setHoverDeckId(p.id)}
                      onMouseLeave={() => setHoverDeckId(null)}
                      onFocus={() => setHoverDeckId(p.id)}
                      onBlur={() => setHoverDeckId(null)}
                      onClick={() => onLoadPresetDeck(p.deck, 0)}
                    >
                      <span className="launch-row-main">
                        <strong>
                          {p.id === "executive-board"
                            ? "이사회 보고서"
                            : p.id === "consulting-frames-12"
                              ? "MBA 전략 프레임"
                              : p.id === "master-45"
                                ? "마스터 덱"
                                : p.title}
                        </strong>
                        <span>{p.slideCount}장</span>
                      </span>
                      <span className="launch-arrow" aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 58% Blueprint Stage */}
        <div className="home-blueprint-pane">
          <div className="home-spec-pill" aria-hidden="true">
            <span className="qa-dot" />
            QA {activeQaScore} · PPTX
          </div>

          <div className="home-stage-center">
            {/* Object #1 of 2-Object Shadow Rule */}
            <div className="home-crop-frame">
              <span className="crop-tick tl" style={{ borderColor: tokens.accent }} aria-hidden="true" />
              <span className="crop-tick tr" style={{ borderColor: tokens.accent }} aria-hidden="true" />
              <span className="crop-tick bl" style={{ borderColor: tokens.accent }} aria-hidden="true" />
              <span className="crop-tick br" style={{ borderColor: tokens.accent }} aria-hidden="true" />
              <span className="crop-label crop-label-tl">1200×440 · 4px</span>
              <span className="crop-label crop-label-br">QA 100</span>

              <div
                className="home-stage-card"
                role="button"
                tabIndex={0}
                onClick={handleStageClick}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleStageClick();
                }}
              >
                <button
                  type="button"
                  className="home-stage-hover-cta"
                  data-testid="home-hero-edit-kind"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStageClick();
                  }}
                >
                  바로 편집 →
                </button>
                <div
                  key={`${stageSpec.targetDeckId ?? "kind"}-${stageSpec.slide.id}`}
                  className="home-stage-svg"
                  dangerouslySetInnerHTML={{ __html: stageSvg }}
                />
              </div>
            </div>

            {/* Minimal Switcher Pill */}
            <div className="home-stage-switcher" role="tablist" aria-label="실시간 도식 미리보기">
              {STAGE_KINDS.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  role="tab"
                  aria-selected={!hoverDeckId && heroKind === item.kind}
                  className={`home-switch-btn ${!hoverDeckId && heroKind === item.kind ? "active" : ""}`}
                  onClick={() => {
                    setHoverDeckId(null);
                    setHeroKind(item.kind);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Object #2 of 2-Object Shadow Rule: Live Working ⌘K Command Bar */}
            <form
              className="home-cmd-bar"
              onSubmit={(e) => {
                e.preventDefault();
                submitHomeCmd();
              }}
            >
              <kbd className="home-cmd-kbd">⌘K</kbd>
              <input
                type="text"
                data-testid="home-cmd-input"
                className="home-cmd-input"
                value={homeCmd}
                onChange={(e) => setHomeCmd(e.target.value)}
                placeholder="자연어로 즉시 실행 (예: SWOT 추가, 삼성 블루)"
              />
              <button type="submit" className="home-cmd-submit" aria-label="실행">
                →
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ===== Section 2: Borderless 5-Deck Starter Dock ===== */}
      <section className="home-lower-section">
        <div className="home-section-head">
          <h2 className="home-section-title">바로 시작하기</h2>
          <button
            type="button"
            className="home-btn-link"
            onClick={onOpenLivingArch}
          >
            아키텍처 맵 →
          </button>
        </div>

        <div className="starter-dock-grid">
          {presetThumbs.map((p) => (
            <article
              key={p.id}
              className="starter-dock-item"
              data-testid={`preset-card-${p.id}`}
              onClick={() => onLoadPresetDeck(p.deck, 0)}
            >
              <div className="starter-dock-thumb">
                <div className="starter-dock-svg" dangerouslySetInnerHTML={{ __html: p.svg }} />
                <div className="starter-dock-glass">{p.display.chips}</div>
              </div>
              <span className="starter-dock-label">{p.display.label}</span>
            </article>
          ))}
        </div>
      </section>

      {/* ===== Section 3: Signature Asymmetric Apple Bento Grid ===== */}
      <section className="home-lower-section home-bento-wrap">
        <div className="bento-grid">
          {/* Left 7-col Deep Obsidian Focal Anchor Tile */}
          <div className="bento-tile bento-obsidian">
            <div className="bento-obsidian-copy">
              <span className="bento-giant-num">{DIAGRAM_KINDS.length}</span>
              <h3 className="bento-obsidian-title">
                경영전략 · 아키텍처
                <br />
                프레임워크
              </h3>
              <button
                type="button"
                className="bento-obsidian-btn"
                onClick={onOpenGallery}
              >
                전체 둘러보기 →
              </button>
            </div>
            <div className="bento-wire-grid">
              {WIREFRAME_LINKS.map((wf) => (
                <button
                  key={wf.kind}
                  type="button"
                  className="bento-wire-tile"
                  data-testid={`bento-wire-${wf.kind}`}
                  onClick={() => onEditKindInStudio(wf.kind)}
                >
                  <MiniWireframe kind={wf.kind} />
                  <span>{wf.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right 5-col Stack */}
          <div className="bento-right-stack">
            {/* Top-Right Precision QA 100 Tile (Inline Baseline Dot) */}
            <div className="bento-tile bento-qa">
              <div className="bento-ruler" aria-hidden="true" />
              <div className="bento-qa-badge">
                <span className="qa-dot qa-dot-lg" aria-hidden="true" />
                <span>QA {activeQaScore}</span>
              </div>
              <p className="bento-meta-line">4px 그리드 · WCAG 명암비 · 수치·RACI 검산</p>
              <div className="bento-ruler" aria-hidden="true" />
            </div>

            {/* Bottom-Right Split */}
            <div className="bento-sub-row">
              {/* Live Cycling ⌘K Tile (Zero Cursor Clipart) */}
              <button
                type="button"
                className="bento-tile bento-interactive-tile"
                data-testid="bento-cmd-tile"
                onClick={() => onFocusCmdInStudio?.()}
              >
                <div className="bento-mini-cmd">
                  <kbd>⌘K</kbd>
                  <span key={cycleIdx} className="bento-cmd-cycle">
                    {CYCLING_COMMANDS[cycleIdx]}
                  </span>
                </div>
                <span className="bento-sub-label">자연어 편집</span>
              </button>

              {/* Geometric 3-Layer PPTX Stack Tile (Zero Folder Clipart) */}
              <button
                type="button"
                className="bento-tile bento-interactive-tile"
                onClick={() => onOpenStudio(false)}
              >
                <div className="pptx-layer-stack" aria-hidden="true">
                  <span className="pptx-layer l1">SVG</span>
                  <span className="pptx-layer l2">4px IR</span>
                  <span className="pptx-layer l3">.pptx</span>
                </div>
                <span className="bento-sub-label">네이티브 PPTX</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
