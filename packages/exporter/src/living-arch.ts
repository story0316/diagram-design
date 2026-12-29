import type { DeckIR, SlideSpec } from "@diagram-design/ir";

export interface SlideDiffEntry {
  slideId: string;
  kind: string;
  status: "added" | "removed" | "modified";
  details: string[];
}

export interface LivingArchDiffReport {
  hasChanges: boolean;
  themeChanged?: { from: string; to: string };
  masterChanged: boolean;
  brandLockChanged: boolean;
  addedSlides: number;
  removedSlides: number;
  modifiedSlides: number;
  entries: SlideDiffEntry[];
  markdown: string;
}

function summarizeSlideStructuralDiff(before: SlideSpec, after: SlideSpec): string[] {
  const details: string[] = [];
  if (before.kind !== after.kind) {
    details.push(`도식 유형 변경: \`${before.kind}\` → \`${after.kind}\``);
    return details;
  }
  if ((before.chrome?.actionTitle ?? "") !== (after.chrome?.actionTitle ?? "")) {
    details.push("액션 타이틀 변경");
  }
  if (before.kind === "architecture" && after.kind === "architecture") {
    const prevNodes = new Set(before.data.nodes.map((n) => n.id));
    const nextNodes = new Set(after.data.nodes.map((n) => n.id));
    const added = [...nextNodes].filter((id) => !prevNodes.has(id));
    const removed = [...prevNodes].filter((id) => !nextNodes.has(id));
    if (added.length > 0) details.push(`아키텍처 노드 추가: ${added.map((id) => `\`${id}\``).join(", ")}`);
    if (removed.length > 0) details.push(`아키텍처 노드 제거: ${removed.map((id) => `\`${id}\``).join(", ")}`);
    if (before.data.edges.length !== after.data.edges.length) {
      details.push(`연결 엣지 수 변경: ${before.data.edges.length} → ${after.data.edges.length}`);
    }
  } else if (before.kind === "swimlane" && after.kind === "swimlane") {
    if (before.data.steps.length !== after.data.steps.length) {
      details.push(`스윔레인 단계 수 변경: ${before.data.steps.length} → ${after.data.steps.length}`);
    }
    if (before.data.handoffs.length !== after.data.handoffs.length) {
      details.push(`핸드오프 수 변경: ${before.data.handoffs.length} → ${after.data.handoffs.length}`);
    }
  } else if (before.kind === "flowchart" && after.kind === "flowchart") {
    if (before.data.nodes.length !== after.data.nodes.length) {
      details.push(`플로우 노드 수 변경: ${before.data.nodes.length} → ${after.data.nodes.length}`);
    }
  } else if (JSON.stringify(before.data) !== JSON.stringify(after.data)) {
    details.push("데이터 본문 업데이트");
  }

  if (JSON.stringify(before.layoutOverrides ?? {}) !== JSON.stringify(after.layoutOverrides ?? {})) {
    details.push("수동 좌표 오버라이드(layoutOverrides) 변경");
  }
  return details;
}

/**
 * Compute a semantic GitOps Living Architecture diff between a base DeckIR and head DeckIR,
 * producing both structured change records and a PR-ready Markdown summary.
 */
export function diffDeckIr(base: DeckIR, head: DeckIR): LivingArchDiffReport {
  const entries: SlideDiffEntry[] = [];
  const baseMap = new Map(base.slides.map((s) => [s.id, s]));
  const headMap = new Map(head.slides.map((s) => [s.id, s]));

  const themeChanged =
    base.theme !== head.theme ? { from: base.theme, to: head.theme } : undefined;
  const masterChanged = JSON.stringify(base.master ?? {}) !== JSON.stringify(head.master ?? {});
  const brandLockChanged =
    JSON.stringify(base.brandLock ?? {}) !== JSON.stringify(head.brandLock ?? {});

  for (const s of head.slides) {
    const prev = baseMap.get(s.id);
    if (!prev) {
      entries.push({
        slideId: s.id,
        kind: s.kind,
        status: "added",
        details: [`신규 슬라이드 추가 (\`${s.kind}\`)`],
      });
    } else if (JSON.stringify(prev) !== JSON.stringify(s)) {
      const details = summarizeSlideStructuralDiff(prev, s);
      entries.push({
        slideId: s.id,
        kind: s.kind,
        status: "modified",
        details: details.length > 0 ? details : ["슬라이드 메타데이터 변경"],
      });
    }
  }

  for (const s of base.slides) {
    if (!headMap.has(s.id)) {
      entries.push({
        slideId: s.id,
        kind: s.kind,
        status: "removed",
        details: [`슬라이드 삭제 (\`${s.kind}\`)`],
      });
    }
  }

  const addedSlides = entries.filter((e) => e.status === "added").length;
  const removedSlides = entries.filter((e) => e.status === "removed").length;
  const modifiedSlides = entries.filter((e) => e.status === "modified").length;
  const hasChanges = Boolean(
    themeChanged || masterChanged || brandLockChanged || entries.length > 0,
  );

  const lines: string[] = [
    "## Living Architecture Diff Report",
    "",
    `- **Deck**: ${head.title} (${base.slides.length} → ${head.slides.length} slides)`,
  ];
  if (themeChanged) {
    lines.push(`- **Theme**: \`${themeChanged.from}\` → \`${themeChanged.to}\``);
  }
  if (masterChanged) {
    lines.push(`- **SlideMaster**: 회사명/기밀등급/폰트 설정 변경됨`);
  }
  if (brandLockChanged) {
    lines.push(
      `- **Brand Lock**: ${head.brandLock?.enabled ? "활성화됨" : "해제됨"}`,
    );
  }

  if (entries.length === 0) {
    lines.push("", "_슬라이드 구조 변경 없음_");
  } else {
    lines.push("", "| Slide ID | Kind | Status | Summary |", "|---|---|---|---|");
    for (const e of entries) {
      lines.push(
        `| \`${e.slideId}\` | \`${e.kind}\` | **${e.status}** | ${e.details.join("; ")} |`,
      );
    }
  }

  return {
    hasChanges,
    themeChanged,
    masterChanged,
    brandLockChanged,
    addedSlides,
    removedSlides,
    modifiedSlides,
    entries,
    markdown: lines.join("\n"),
  };
}
