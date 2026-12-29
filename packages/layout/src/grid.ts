/** Snap any coordinate, dimension, or gap to the mandatory 4px grid. */
export function snap4(value: number): number {
  return Math.round(value / 4) * 4;
}

export function isOnGrid4(value: number): boolean {
  return Math.abs(value - snap4(value)) < 0.001;
}

export function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
