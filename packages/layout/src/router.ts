import { escapeXml, snap4 } from "./grid.js";
import { measureTextWidth } from "./metrics.js";

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface LabelAnchor {
  x: number;
  y: number;
  horizontal: boolean;
}

export interface OrthogonalRoute {
  d: string;
  segments: Segment[];
  labelAnchor: LabelAnchor;
}

/** Spread N attach points evenly along an edge of length L, snapped to 4px grid. */
export function fanAttachPoints(
  start: number,
  length: number,
  count: number,
): number[] {
  if (count <= 0) return [];
  if (count === 1) return [snap4(start + length / 2)];
  const points: number[] = [];
  for (let k = 1; k <= count; k++) {
    points.push(snap4(start + (length * k) / (count + 1)));
  }
  // Ensure minimum 12px separation when space permits
  if (length >= count * 16) {
    for (let i = 1; i < points.length; i++) {
      if (points[i] - points[i - 1] < 12) {
        points[i] = points[i - 1] + 12;
      }
    }
  }
  return points;
}

/**
 * Mandatory orthogonal router: emits a straight line when endpoints share x or y,
 * or rounded right-angle quarter-arcs (Q curves, r=8 max) otherwise.
 * Never produces slanted/diagonal connectors.
 */
export function orthogonalPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  radius = 8,
  bendMode: "hv" | "vh" | "mid-x" | "mid-y" = "mid-x",
): OrthogonalRoute {
  const sx = snap4(x1);
  const sy = snap4(y1);
  const ex = snap4(x2);
  const ey = snap4(y2);

  if (sx === ex) {
    return {
      d: `M ${sx},${sy} V ${ey}`,
      segments: [{ x1: sx, y1: sy, x2: ex, y2: ey }],
      labelAnchor: { x: sx, y: (sy + ey) / 2, horizontal: false },
    };
  }
  if (sy === ey) {
    return {
      d: `M ${sx},${sy} H ${ex}`,
      segments: [{ x1: sx, y1: sy, x2: ex, y2: ey }],
      labelAnchor: { x: (sx + ex) / 2, y: sy, horizontal: true },
    };
  }

  const dx = ex - sx;
  const dy = ey - sy;
  const signX = dx >= 0 ? 1 : -1;
  const signY = dy >= 0 ? 1 : -1;

  if (bendMode === "hv") {
    const r = Math.min(radius, Math.abs(dx), Math.abs(dy));
    const d = `M ${sx},${sy} H ${ex - signX * r} Q ${ex},${sy} ${ex},${sy + signY * r} V ${ey}`;
    return {
      d,
      segments: [
        { x1: sx, y1: sy, x2: ex, y2: sy },
        { x1: ex, y1: sy, x2: ex, y2: ey },
      ],
      labelAnchor: { x: (sx + ex) / 2, y: sy, horizontal: true },
    };
  }

  if (bendMode === "vh") {
    const r = Math.min(radius, Math.abs(dx), Math.abs(dy));
    const d = `M ${sx},${sy} V ${ey - signY * r} Q ${sx},${ey} ${sx + signX * r},${ey} H ${ex}`;
    return {
      d,
      segments: [
        { x1: sx, y1: sy, x2: sx, y2: ey },
        { x1: sx, y1: ey, x2: ex, y2: ey },
      ],
      labelAnchor: { x: (sx + ex) / 2, y: ey, horizontal: true },
    };
  }

  if (bendMode === "mid-y") {
    const midY = snap4((sy + ey) / 2);
    const r = Math.min(radius, Math.abs(dx) / 2, Math.abs(midY - sy), Math.abs(ey - midY));
    const d = [
      `M ${sx},${sy}`,
      `V ${midY - signY * r}`,
      `Q ${sx},${midY} ${sx + signX * r},${midY}`,
      `H ${ex - signX * r}`,
      `Q ${ex},${midY} ${ex},${midY + signY * r}`,
      `V ${ey}`,
    ].join(" ");
    return {
      d,
      segments: [
        { x1: sx, y1: sy, x2: sx, y2: midY },
        { x1: sx, y1: midY, x2: ex, y2: midY },
        { x1: ex, y1: midY, x2: ex, y2: ey },
      ],
      labelAnchor: { x: (sx + ex) / 2, y: midY, horizontal: true },
    };
  }

  // Default: mid-x Z-elbow
  const midX = snap4((sx + ex) / 2);
  const r = Math.min(radius, Math.abs(dy) / 2, Math.abs(midX - sx), Math.abs(ex - midX));
  const d = [
    `M ${sx},${sy}`,
    `H ${midX - signX * r}`,
    `Q ${midX},${sy} ${midX},${sy + signY * r}`,
    `V ${ey - signY * r}`,
    `Q ${midX},${ey} ${midX + signX * r},${ey}`,
    `H ${ex}`,
  ].join(" ");
  return {
    d,
    segments: [
      { x1: sx, y1: sy, x2: midX, y2: sy },
      { x1: midX, y1: sy, x2: midX, y2: ey },
      { x1: midX, y1: ey, x2: ex, y2: ey },
    ],
    labelAnchor: { x: midX, y: (sy + ey) / 2, horizontal: false },
  };
}

export function buildArrowLabelSvg(
  anchor: LabelAnchor,
  label: string,
  bgFill: string,
  textFill: string,
  fontSize: number,
  fontFamily: string,
): { svg: string; box: { x: number; y: number; w: number; h: number } } {
  const w = Math.max(36, snap4(measureTextWidth(label, fontSize, true) + 12));
  const h = 16;
  // Mandatory 8px visible gap between mask rect and connector stroke
  const x = anchor.horizontal ? snap4(anchor.x - w / 2) : snap4(anchor.x + 8);
  const y = anchor.horizontal ? snap4(anchor.y - h - 8) : snap4(anchor.y - h / 2);
  const textX = x + w / 2;
  const textY = y + h - 4;
  return {
    box: { x, y, w, h },
    svg: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${bgFill}"/>` +
      `<text x="${textX}" y="${textY}" fill="${textFill}" font-size="${fontSize}" font-weight="600" font-family="${escapeXml(fontFamily)}" text-anchor="middle">${escapeXml(label)}</text>`,
  };
}
