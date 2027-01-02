import React, { useMemo, useState } from "react";
import {
  createTemplateSlide,
  DIAGRAM_KINDS,
  type BrandTokens,
  type DiagramKind,
} from "@diagram-design/ir";
import { renderSlideSvg } from "@diagram-design/layout";

interface GalleryViewProps {
  tokens: BrandTokens;
  onEditKindInStudio: (kind: DiagramKind) => void;
  onAppendKindToDeck: (kind: DiagramKind) => void;
}

type CategoryFilter = "all" | "consulting" | "architecture" | "data";

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: `전체 (${DIAGRAM_KINDS.length})`,
  consulting: "컨설팅 · 전략",
  architecture: "아키텍처 · 프로세스",
  data: "데이터 · KPI",
};

const CATEGORY_BADGE: Record<Exclude<CategoryFilter, "all">, string> = {
  consulting: "전략 · 컨설팅",
  architecture: "아키텍처 · 프로세스",
  data: "데이터 · KPI",
};

export function GalleryView({
  tokens,
  onEditKindInStudio,
  onAppendKindToDeck,
}: GalleryViewProps): React.ReactElement {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DIAGRAM_KINDS.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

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

  return (
    <div className="portal-page" data-testid="view-gallery">
      <header className="portal-subhero">
        <div>
          <p className="section-kicker">TEMPLATE GALLERY · {DIAGRAM_KINDS.length} FRAMEWORKS</p>
          <h1 className="subhero-title">{DIAGRAM_KINDS.length}종 경영전략 · 컨설팅 · 아키텍처 템플릿</h1>
          <p className="subhero-desc">
            상단 기업 CI 테마를 전환하면 모든 템플릿이 즉시 새 브랜드 팔레트로 적용됩니다.
            카드를 클릭해 바로 스튜디오에서 편집하거나 현재 보고서에 추가하세요.
          </p>
        </div>

        <div className="gallery-controls">
          <div className="filter-pills" role="group" aria-label="도식 카테고리 필터">
            {(["all", "consulting", "architecture", "data"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                data-testid={`gallery-filter-${cat}`}
                className={`filter-pill ${category === cat ? "active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
          <input
            type="search"
            data-testid="gallery-search"
            className="gallery-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="도식 검색 (리스크, 비교표, 스윔레인...)"
          />
        </div>
      </header>

      <div className="gallery-grid" data-testid="gallery-grid">
        {cards.map((card) => (
          <article
            key={card.kind}
            className="gallery-card"
            data-testid={`gallery-card-${card.kind}`}
            onClick={() => onEditKindInStudio(card.kind)}
          >
            <div className="gallery-thumb" style={{ background: tokens.paper }}>
              <div dangerouslySetInnerHTML={{ __html: card.svg }} />
              <div className="gallery-thumb-hover">
                <span>스튜디오에서 열기 →</span>
              </div>
            </div>
            <div className="gallery-card-body">
              <div className="preset-meta-row">
                <span className="preset-tag">{CATEGORY_BADGE[card.category]}</span>
                <button
                  type="button"
                  className="gallery-action-add"
                  data-testid={`btn-append-kind-${card.kind}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAppendKindToDeck(card.kind);
                  }}
                >
                  + 덱에 추가
                </button>
              </div>
              <div className="gallery-title-row">
                <div>
                  <h2 className="gallery-card-title">{card.label}</h2>
                  <p className="gallery-card-desc">{card.description}</p>
                </div>
                <button
                  type="button"
                  className="gallery-action-edit"
                  data-testid={`btn-edit-kind-${card.kind}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditKindInStudio(card.kind);
                  }}
                >
                  편집
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
