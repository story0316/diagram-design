import React, { useEffect, useMemo, useState } from "react";
import {
  createTemplateSlide,
  DIAGRAM_KINDS,
  type BrandTokens,
  type DiagramGroup,
  type DiagramKind,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";
import { loadFavoriteKinds, saveFavoriteKinds } from "./deck-library";

interface GalleryViewProps {
  tokens: BrandTokens;
  onEditKindInStudio: (kind: DiagramKind) => void;
  onAppendKindToDeck: (kind: DiagramKind) => void;
}

type GroupFilter = "all" | "favorites" | DiagramGroup;

const GROUP_FILTERS: ReadonlyArray<{ id: GroupFilter; label: string }> = [
  { id: "all", label: `전체 (${DIAGRAM_KINDS.length})` },
  { id: "favorites", label: "★ 즐겨찾기" },
  { id: "structure", label: "표지·요약" },
  { id: "strategy", label: "전략·포트폴리오" },
  { id: "market", label: "시장·고객" },
  { id: "org", label: "조직·거버넌스" },
  { id: "architecture", label: "아키텍처" },
  { id: "data", label: "데이터·KPI" },
];

const GROUP_BADGE: Record<DiagramGroup, string> = {
  structure: "표지·요약",
  strategy: "전략·포트폴리오",
  market: "시장·고객",
  org: "조직·거버넌스",
  architecture: "아키텍처",
  data: "데이터·KPI",
};

const USE_CASE_FILTERS = [
  { id: "all", label: "전체 용도" },
  { id: "이사회", label: "이사회 보고" },
  { id: "포트폴리오", label: "포트폴리오" },
  { id: "신사업", label: "신사업·BMC" },
  { id: "진단", label: "진단·원인분석" },
  { id: "거버넌스", label: "거버넌스·실행" },
] as const;

export function GalleryView({
  tokens,
  onEditKindInStudio,
  onAppendKindToDeck,
}: GalleryViewProps): React.ReactElement {
  const [group, setGroup] = useState<GroupFilter>("all");
  const [useCase, setUseCase] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>(() => loadFavoriteKinds());
  const [lightboxKind, setLightboxKind] = useState<DiagramKind | null>(null);

  useEffect(() => {
    if (!lightboxKind) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxKind(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxKind]);

  function toggleFavorite(kind: DiagramKind): void {
    setFavorites((prev) => {
      const next = prev.includes(kind) ? prev.filter((k) => k !== kind) : [...prev, kind];
      saveFavoriteKinds(next);
      return next;
    });
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DIAGRAM_KINDS.filter((item) => {
      if (group === "favorites" && !favorites.includes(item.kind)) return false;
      if (group !== "all" && group !== "favorites" && item.group !== group) return false;
      if (useCase !== "all") {
        const hay = `${item.useCase} ${item.label} ${item.description}`;
        if (!hay.includes(useCase)) return false;
      }
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.useCase.toLowerCase().includes(q)
      );
    });
  }, [group, useCase, query, favorites]);

  const cards = useMemo(
    () =>
      filtered.map((item) => {
        const slide = createTemplateSlide(item.kind);
        const rendered = renderSlideSvg(slide, tokens);
        return {
          ...item,
          svg: rendered.svg,
        };
      }),
    [filtered, tokens],
  );

  const lightboxMeta = useMemo(() => {
    if (!lightboxKind) return null;
    const info = DIAGRAM_KINDS.find((k) => k.kind === lightboxKind);
    const slide = createTemplateSlide(lightboxKind);
    const svg = renderSlideSvg(slide, tokens).svg;
    return { info, slide, svg };
  }, [lightboxKind, tokens]);

  return (
    <div className="portal-page portal-page-compact" data-testid="view-gallery">
      <header className="portal-subhero portal-subhero-compact gallery-subhero-v45">
        <div className="subhero-head-row">
          <h1 className="subhero-title gallery-title-v45">
            템플릿 <span className="subhero-count">{DIAGRAM_KINDS.length}</span>
          </h1>
          <div className="gallery-search-cluster">
            <select
              className="gallery-usecase-select"
              data-testid="gallery-usecase-select"
              aria-label="보고서 용도 필터"
              value={useCase}
              onChange={(e) => setUseCase(e.target.value)}
            >
              {USE_CASE_FILTERS.map((uc) => (
                <option key={uc.id} value={uc.id}>
                  {uc.id === "all" ? "용도: 전체" : `용도: ${uc.label}`}
                </option>
              ))}
            </select>
            <input
              type="search"
              data-testid="gallery-search"
              className="gallery-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="검색 (SWOT, OKR, 이해관계자, VRIO...)"
            />
          </div>
        </div>

        <div className="filter-pills" role="group" aria-label="도식 카테고리 필터">
          {GROUP_FILTERS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              data-testid={`gallery-filter-${cat.id}`}
              className={`filter-pill ${group === cat.id ? "active" : ""}`}
              onClick={() => setGroup(cat.id)}
            >
              {cat.id === "favorites" ? `★ 즐겨찾기 (${favorites.length})` : cat.label}
            </button>
          ))}
        </div>
      </header>

      {cards.length === 0 ? (
        <div className="empty-state-card">
          <p>조건에 맞는 템플릿이 없습니다.</p>
          <button
            type="button"
            className="portal-btn portal-btn-secondary"
            onClick={() => {
              setGroup("all");
              setUseCase("all");
              setQuery("");
            }}
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="gallery-grid" data-testid="gallery-grid">
          {cards.map((card) => {
            const isFav = favorites.includes(card.kind);
            return (
              <article
                key={card.kind}
                className="gallery-card"
                data-testid={`gallery-card-${card.kind}`}
                onClick={() => onEditKindInStudio(card.kind)}
              >
                <div className="gallery-thumb" style={{ background: tokens.paper }}>
                  <div className="gallery-thumb-svg" dangerouslySetInnerHTML={{ __html: card.svg }} />
                  <div className="gallery-thumb-hover">
                    <span>스튜디오에서 편집</span>
                  </div>
                </div>
                <div className="gallery-card-body">
                  <div className="gallery-card-head">
                    <div className="gallery-card-title-row">
                      <h2 className="gallery-card-title">{card.label}</h2>
                      <span className="preset-tag preset-tag-inline">{GROUP_BADGE[card.group]}</span>
                    </div>
                    <div className="gallery-quiet-actions">
                      <button
                        type="button"
                        className={`gallery-icon-btn ${isFav ? "fav-on" : ""}`}
                        data-testid={`btn-fav-${card.kind}`}
                        title={isFav ? "즐겨찾기 해제" : "즐겨찾기 고정"}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(card.kind);
                        }}
                      >
                        {isFav ? "★" : "☆"}
                      </button>
                      <button
                        type="button"
                        className="gallery-icon-btn"
                        data-testid={`btn-quicklook-${card.kind}`}
                        title="크게 미리보기"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxKind(card.kind);
                        }}
                      >
                        ⤢
                      </button>
                      <button
                        type="button"
                        className="gallery-action-add"
                        data-testid={`btn-append-kind-${card.kind}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAppendKindToDeck(card.kind);
                        }}
                      >
                        + 추가
                      </button>
                    </div>
                  </div>
                  <p className="gallery-card-desc">{card.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Look Lightbox Modal */}
      {lightboxMeta && (
        <div
          className="lightbox-backdrop"
          data-testid="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxKind(null)}
        >
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-head">
              <div>
                <span className="preset-tag">
                  {lightboxMeta.info ? GROUP_BADGE[lightboxMeta.info.group] : ""}
                </span>
                <h3>{lightboxMeta.info?.label}</h3>
                <p>{lightboxMeta.info?.useCase}</p>
              </div>
              <button
                type="button"
                className="lightbox-close"
                data-testid="btn-close-lightbox"
                onClick={() => setLightboxKind(null)}
              >
                ×
              </button>
            </div>
            <div
              className="lightbox-canvas"
              style={{ background: tokens.paper, borderTop: `4px solid ${tokens.navy}` }}
            >
              <div className="lightbox-action-title" style={{ color: tokens.navy }}>
                {lightboxMeta.slide.chrome?.actionTitle}
              </div>
              <div className="canvas-svg" dangerouslySetInnerHTML={{ __html: lightboxMeta.svg }} />
            </div>
            <div className="lightbox-footer">
              <button
                type="button"
                className="portal-btn portal-btn-secondary"
                onClick={() => {
                  const k = lightboxKind!;
                  setLightboxKind(null);
                  onAppendKindToDeck(k);
                }}
              >
                + 현재 보고서에 추가
              </button>
              <button
                type="button"
                className="portal-btn portal-btn-primary"
                data-testid="btn-lightbox-edit"
                onClick={() => {
                  const k = lightboxKind!;
                  setLightboxKind(null);
                  onEditKindInStudio(k);
                }}
              >
                스튜디오에서 편집 →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
