import { DeckIRSchema, type ArchitectureData, type DeckIR, type SlideSpec } from "@diagram-design/ir";

export interface RepoPackageManifest {
  name: string;
  path: string;
  layer?: "app" | "service" | "package" | "infra";
  description?: string;
  dependencies: string[];
}

export interface RepoArchitectureInput {
  repoName: string;
  branch?: string;
  packages: RepoPackageManifest[];
}

function inferLayer(pkg: RepoPackageManifest): "app" | "service" | "package" | "infra" {
  if (pkg.layer) return pkg.layer;
  const p = pkg.path.toLowerCase();
  if (p.startsWith("apps/")) return "app";
  if (p.includes("mcp") || p.includes("server") || p.includes("api") || p.includes("worker")) {
    return "service";
  }
  if (p.includes("infra") || p.includes("db") || p.includes("docker")) return "infra";
  return "package";
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "node";
}

/**
 * Pure, browser- & Node-safe Codebase -> Living Architecture IR compiler.
 * Maps workspace packages, apps, and service manifests onto a clean 4-column layered
 * architecture topology (Apps -> Services/API -> Core Packages -> Infra/Storage) with
 * automatic dependency edges and consulting slide chrome.
 */
export function buildArchitectureFromManifests(input: RepoArchitectureInput): {
  slide: SlideSpec;
  deck: DeckIR;
} {
  const limited = input.packages.slice(0, 12);
  const nameToId = new Map<string, string>();
  const pkgById = new Map<string, RepoPackageManifest>();

  for (const pkg of limited) {
    const id = sanitizeId(pkg.name.replace(/^@[^/]+\//, ""));
    nameToId.set(pkg.name, id);
    pkgById.set(id, pkg);
  }

  // Adjacency map of internal workspace dependencies (from -> to)
  const adj = new Map<string, Set<string>>();
  for (const pkg of limited) {
    const fromId = nameToId.get(pkg.name)!;
    const deps = new Set<string>();
    for (const dep of pkg.dependencies) {
      const toId = nameToId.get(dep);
      if (toId && toId !== fromId) deps.add(toId);
    }
    adj.set(fromId, deps);
  }

  // Transitive reduction: drop direct edge A -> C if A -> B -> ... -> C already exists
  const canReach = (start: string, target: string, skipDirect: boolean): boolean => {
    const visited = new Set<string>();
    const stack = [...(adj.get(start) ?? [])].filter((n) => !(skipDirect && n === target));
    while (stack.length > 0) {
      const cur = stack.pop()!;
      if (cur === target) return true;
      if (visited.has(cur)) continue;
      visited.add(cur);
      for (const nxt of adj.get(cur) ?? []) stack.push(nxt);
    }
    return false;
  };

  const reducedAdj = new Map<string, Set<string>>();
  for (const [fromId, deps] of adj.entries()) {
    const kept = new Set<string>();
    for (const toId of deps) {
      if (!canReach(fromId, toId, true)) kept.add(toId);
    }
    reducedAdj.set(fromId, kept);
  }

  // Topological depth from leaf dependencies (0 = deepest core pkg, higher = outer apps)
  const depthMemo = new Map<string, number>();
  const getDepth = (id: string, trail = new Set<string>()): number => {
    if (depthMemo.has(id)) return depthMemo.get(id)!;
    if (trail.has(id)) return 0;
    trail.add(id);
    const deps = reducedAdj.get(id) ?? new Set<string>();
    let d = 0;
    for (const dep of deps) {
      d = Math.max(d, 1 + getDepth(dep, new Set(trail)));
    }
    depthMemo.set(id, d);
    return d;
  };

  let maxDepth = 0;
  for (const id of pkgById.keys()) {
    maxDepth = Math.max(maxDepth, getDepth(id));
  }

  // Map outer apps (maxDepth) -> col 0, deepest core packages (0) -> col maxDepth (capped at 4)
  const colGroups = new Map<number, string[]>();
  for (const id of pkgById.keys()) {
    const col = Math.min(4, maxDepth - getDepth(id));
    const list = colGroups.get(col) ?? [];
    list.push(id);
    colGroups.set(col, list);
  }

  const nodes: ArchitectureData["nodes"] = [];
  for (const [col, ids] of [...colGroups.entries()].sort((a, b) => a[0] - b[0])) {
    ids.forEach((id, rowIdx) => {
      const pkg = pkgById.get(id)!;
      const layer = inferLayer(pkg);
      const kind: ArchitectureData["nodes"][number]["kind"] =
        col === 0
          ? "input"
          : col === maxDepth
            ? "store"
            : rowIdx === 0
              ? "focal"
              : "backend";
      nodes.push({
        id,
        name: pkg.name.replace(/^@[^/]+\//, ""),
        sublabel: pkg.path,
        tag: layer.toUpperCase(),
        kind,
        col,
        row: Math.min(3, rowIdx),
      });
    });
  }

  const edges: ArchitectureData["edges"] = [];
  for (const [fromId, deps] of reducedAdj.entries()) {
    const pkg = pkgById.get(fromId)!;
    for (const toId of deps) {
      edges.push({
        from: fromId,
        to: toId,
        style: inferLayer(pkg) === "app" ? "accent" : "default",
      });
    }
  }

  const maxNodeRow = Math.max(0, ...nodes.map((n) => n.row));
  const maxNodeCol = Math.max(1, ...nodes.map((n) => n.col));
  const zones: NonNullable<ArchitectureData["zones"]> = [
    { id: "zone-apps", label: "Apps & Interfaces", colStart: 0, colEnd: 0, rowStart: 0, rowEnd: maxNodeRow },
    { id: "zone-core", label: "Core Platform Layers", colStart: 1, colEnd: maxNodeCol, rowStart: 0, rowEnd: maxNodeRow },
  ];

  const slide: SlideSpec = {
    id: `living-arch-${sanitizeId(input.repoName)}`,
    format: "slide-16x9",
    kind: "architecture",
    chrome: {
      kicker: `LIVING ARCHITECTURE · ${input.repoName.toUpperCase()} (${input.branch ?? "main"})`,
      badge: "AUTO-GENERATED FROM REPO",
      actionTitle: `${input.repoName} 리포지토리의 ${nodes.length}개 모듈과 ${edges.length}개 의존성 경로를 코드베이스에서 자동 추출`,
      highlightPhrase: `${nodes.length}개 모듈과 ${edges.length}개 의존성 경로`,
      takeaways: [
        {
          lead: "단일 소스 동기화:",
          text: "package.json 워크스페이스 의존성 그래프에서 자동 컴파일되어 문서와 코드 간 괴리 제거.",
        },
        {
          lead: "PR 변경 추적:",
          text: "신규 모듈·의존성 추가 시 GitHub Actions가 Diff 리포트와 QA 점수를 자동 검증.",
        },
      ],
      source: `GitOps Repo Scanner (${input.repoName})`,
      note: "자동 생성 IR — 수동 좌표 조정(layoutOverrides)은 재생성 시에도 보존 가능",
      pageNumber: "01",
    },
    data: {
      zones,
      nodes,
      edges,
    },
  };

  const deck = DeckIRSchema.parse({
    version: "1.0",
    title: `${input.repoName} · Living Architecture`,
    theme: "consulting-kr",
    master: {
      companyName: input.repoName.toUpperCase(),
      confidentiality: "INTERNAL",
      pptxFontFace: "Malgun Gothic",
      footerRightPrefix: "LIVING ARCH",
    },
    slides: [slide],
  });

  return { slide, deck };
}
