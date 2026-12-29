import type {
  BarChartData,
  GanttData,
  RoadmapWaterfallData,
} from "./schema.js";

export interface ParsedTable {
  headers: string[];
  rows: string[][];
}

/** Parse CSV or Excel-pasted TSV text cleanly (handles quoted values). */
export function parseDelimitedText(text: string): ParsedTable {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error("CSV/TSV 입력은 헤더 행과 최소 1개 데이터 행이 필요합니다.");
  }

  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  const splitLine = (line: string): string[] => {
    const cols: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === delimiter && !inQuotes) {
        cols.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    cols.push(cur.trim());
    return cols;
  };

  const headers = splitLine(lines[0]);
  const rows = lines.slice(1).map(splitLine);
  return { headers, rows };
}

/**
 * Bind CSV (`label,value,sublabel,focal`) into BarChartData.
 */
export function bindCsvToBarChart(
  csvText: string,
  base: BarChartData,
): BarChartData {
  const { rows } = parseDelimitedText(csvText);
  const items = rows.slice(0, 10).map((r) => {
    const val = Number((r[1] ?? "0").replace(/[,\s₩%+]/g, ""));
    if (!Number.isFinite(val)) {
      throw new Error(`유효하지 않은 숫자 값: "${r[1]}"`);
    }
    const focalRaw = (r[3] ?? "").toLowerCase();
    return {
      label: r[0] || "항목",
      value: val,
      sublabel: r[2] || undefined,
      focal: focalRaw === "true" || focalRaw === "1" || focalRaw === "yes" || focalRaw === "y",
    };
  });
  if (items.length < 2) {
    throw new Error("막대 차트는 최소 2개 항목이 필요합니다.");
  }
  return { ...base, items };
}

/**
 * Bind CSV (`label,sublabel,value,kind`) into RoadmapWaterfallData
 * and automatically reconcile the `total` bar so Waterfall math stays exact.
 */
export function bindCsvToWaterfall(
  csvText: string,
  base: RoadmapWaterfallData,
): RoadmapWaterfallData {
  const { rows } = parseDelimitedText(csvText);
  const bars = rows.slice(0, 8).map((r) => {
    const val = Number((r[2] ?? "0").replace(/[,\s₩]/g, ""));
    if (!Number.isFinite(val)) {
      throw new Error(`유효하지 않은 숫자 값: "${r[2]}"`);
    }
    const rawKind = (r[3] ?? "").toLowerCase();
    const kind: "base" | "positive" | "negative" | "total" =
      rawKind === "base" || rawKind === "total" || rawKind === "positive" || rawKind === "negative"
        ? rawKind
        : val >= 0
          ? "positive"
          : "negative";
    return {
      label: r[0] || "항목",
      sublabel: r[1] || "",
      value: val,
      kind,
    };
  });
  if (bars.length < 3) {
    throw new Error("Waterfall 차트는 최소 3개 막대(기준·증감·합계)가 필요합니다.");
  }
  // Auto-reconcile total bar if base & total exist
  const baseBar = bars.find((b) => b.kind === "base");
  const totalBar = bars.find((b) => b.kind === "total");
  if (baseBar && totalBar) {
    const deltaSum = bars
      .filter((b) => b.kind === "positive" || b.kind === "negative")
      .reduce((acc, b) => acc + b.value, 0);
    totalBar.value = baseBar.value + deltaSum;
  }
  return { ...base, bars };
}

/**
 * Bind CSV (`group,name,start,duration,tone`) into GanttData.
 */
export function bindCsvToGantt(csvText: string, base: GanttData): GanttData {
  const { rows } = parseDelimitedText(csvText);
  const tasks = rows.slice(0, 10).map((r, i) => {
    const start = Number(r[2] ?? "0");
    const duration = Number(r[3] ?? "1");
    if (!Number.isFinite(start) || !Number.isFinite(duration) || duration <= 0) {
      throw new Error(`유효하지 않은 일정 값 (행 ${i + 2}): start=${r[2]}, duration=${r[3]}`);
    }
    const rawTone = (r[4] ?? "navy").toLowerCase();
    const tone: "navy" | "accent" | "positive" | "muted" =
      rawTone === "accent" || rawTone === "positive" || rawTone === "muted"
        ? rawTone
        : "navy";
    return {
      id: `task-${i + 1}`,
      group: r[0] || "워크스트림",
      name: r[1] || `과제 ${i + 1}`,
      start,
      duration,
      tone,
      milestone: (r[5] ?? "").toLowerCase() === "true",
    };
  });
  return { ...base, tasks };
}
