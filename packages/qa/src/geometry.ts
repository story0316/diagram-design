import type { SlideSpec } from "@diagram-design/ir";
import { checkTextFit, isOnGrid4, type LayoutBox, type RenderResult } from "@diagram-design/layout";
import type { QaFinding } from "./contrast.js";

function boxesOverlap(a: LayoutBox, b: LayoutBox): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: LayoutBox,
): boolean {
  const pad = 2;
  const rx1 = r.x + pad;
  const ry1 = r.y + pad;
  const rx2 = r.x + r.w - pad;
  const ry2 = r.y + r.h - pad;

  if (x1 === x2) {
    // Vertical
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    return x1 > rx1 && x1 < rx2 && maxY > ry1 && minY < ry2;
  }
  if (y1 === y2) {
    // Horizontal
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    return y1 > ry1 && y1 < ry2 && maxX > rx1 && minX < rx2;
  }
  return false;
}

export function auditGeometry(slide: SlideSpec, rendered: RenderResult): QaFinding[] {
  const findings: QaFinding[] = [];
  const { viewBox, bboxes, edges } = rendered;

  const nodes = bboxes.filter((b) => b.kind === "node" || b.kind === "card" || b.kind === "cell");

  // 1. Canvas clipping & 4px grid compliance
  for (const b of bboxes) {
    if (b.x < 0 || b.y < 0 || b.x + b.w > viewBox.w || b.y + b.h > viewBox.h) {
      findings.push({
        id: `clip-${slide.id}-${b.id}`,
        category: "geometry",
        severity: "error",
        slideId: slide.id,
        elementId: b.id,
        message: `Element "${b.id}" clips outside canvas (${b.x},${b.y},${b.w}×${b.h} vs ${viewBox.w}×${viewBox.h})`,
      });
    }
    if (b.kind === "node" && (!isOnGrid4(b.x) || !isOnGrid4(b.y) || !isOnGrid4(b.w) || !isOnGrid4(b.h))) {
      findings.push({
        id: `grid-${slide.id}-${b.id}`,
        category: "geometry",
        severity: "warning",
        slideId: slide.id,
        elementId: b.id,
        message: `Node "${b.id}" is off the 4px grid (${b.x},${b.y},${b.w},${b.h})`,
      });
    }
    // 2. Korean/Latin text fit check
    if (b.label && b.fontSize) {
      const fit = checkTextFit(b.label, b.w, b.fontSize, 16, b.isMono);
      if (!fit.fits) {
        findings.push({
          id: `overflow-${slide.id}-${b.id}`,
          category: "geometry",
          severity: "warning",
          slideId: slide.id,
          elementId: b.id,
          message: `Label "${b.label}" (${fit.measured}px) may overflow "${b.id}" inner width (${fit.available}px)`,
          suggestion: `Shorten label or widen "${b.id}" by at least ${Math.ceil(fit.measured - fit.available)}px`,
        });
      }
    }
  }

  // 3. Pairwise overlap among sibling nodes/cards/cells
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].kind !== nodes[j].kind) continue;
      if (boxesOverlap(nodes[i], nodes[j])) {
        findings.push({
          id: `overlap-${slide.id}-${nodes[i].id}-${nodes[j].id}`,
          category: "geometry",
          severity: "error",
          slideId: slide.id,
          elementId: nodes[i].id,
          message: `Elements "${nodes[i].id}" and "${nodes[j].id}" overlap`,
          suggestion: `Adjust layoutOverrides or spacing to separate nodes`,
        });
      }
    }
  }

  // 4. Connector crossing through non-endpoint node box
  const nodeBoxes = bboxes.filter((b) => b.kind === "node");
  for (const edge of edges) {
    for (const seg of edge.segments) {
      for (const box of nodeBoxes) {
        if (box.id === edge.from || box.id === edge.to) continue;
        if (segmentIntersectsRect(seg.x1, seg.y1, seg.x2, seg.y2, box)) {
          findings.push({
            id: `edge-hit-${slide.id}-${edge.id}-${box.id}`,
            category: "geometry",
            severity: "warning",
            slideId: slide.id,
            elementId: edge.id,
            message: `Connector "${edge.id}" (${edge.from}→${edge.to}) passes behind non-endpoint node "${box.id}"`,
          });
        }
      }
    }
  }

  // 5. Focal accent budget check
  const focalCount = nodes.filter((b) => b.focal).length;
  const maxFocal = slide.kind === "quadrant" ? 1 : 2;
  if (focalCount > maxFocal) {
    findings.push({
      id: `budget-focal-${slide.id}`,
      category: "budget",
      severity: "warning",
      slideId: slide.id,
      message: `Focal budget exceeded: ${focalCount} focal elements (recommended max ${maxFocal} for ${slide.kind})`,
    });
  }

  return findings;
}
