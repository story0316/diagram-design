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
  all: "전체 (21)",
  consulting: "컨설팅 · 전략",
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
          badge: slide.chrome?.badge ?? item.kind.toUpperCase(),
          svg: rendered.svg,
        };
      }),
    [filtered, tokens],
  );

  return (
    <div className="portal-page" data-testid="view-gallery">
      <header className="portal-subhero">
        <div>
          <p className="section-kicker">21-KIND DETERMINISTIC CATALOG</p>
          <h1 className="subhero-title">템플릿 갤러리 · 21종 실시간 SVG 프리뷰</h1>
          <p className="subhero-desc">
            상단 테마 선택기를 바꾸면 모든 21종 템플릿이 선택한 기업 CI 팔레트로 즉시
            재렌더링됩니다. 원하는 도식을 선택해 바로 스튜디오에서 편집하거나 현재 덱에 추가하세요.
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
            placeholder="도식 이름 또는 설명 검색 (예: 리스크, 스윔레인, waterfall)"
          />
        </div>
      </header>

      <div className="gallery-grid" data-testid="gallery-grid">
        {cards.map((card) => (
          <article
            key={card.kind}
            className="gallery-card"
            data-testid={`gallery-card-${card.kind}`}
          >
            <div className="gallery-thumb" style={{ background: tokens.paper }}>
              <div dangerouslySetInnerHTML={{ __html: card.svg }} />
            </div>
            <div className="gallery-card-body">
              <div className="preset-meta-row">
                <span className="preset-tag">{card.kind}</span>
                <span className="preset-count">{card.category.toUpperCase()}</span>
              </div>
              <h2 className="gallery-card-title">{card.label}</h2>
              <p className="gallery-card-desc">{card.description}</p>
              <div className="gallery-card-actions">
                <button
                  type="button"
                  className="portal-btn portal-btn-primary"
                  data-testid={`btn-edit-kind-${card.kind}`}
                  onClick={() => onEditKindInStudio(card.kind)}
                >
                  이 도식으로 편집
                </button>
                <button
                  type="button"
                  className="portal-btn portal-btn-secondary"
                  data-testid={`btn-append-kind-${card.kind}`}
                  onClick={() => onAppendKindToDeck(card.kind)}
                >
                  + 덱에 추가
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
