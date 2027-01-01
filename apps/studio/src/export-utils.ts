import { DeckIRSchema, type DeckIR } from "@diagram-design/ir";

const STORAGE_KEY = "diagram-design:studio-deck:v4";

export function downloadBlob(data: BlobPart, mime: string, filename: string): void {
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function loadDeckFromStorage(): DeckIR | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return DeckIRSchema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveDeckToStorage(deck: DeckIR): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(deck));
  } catch {
    // Ignore quota / private browsing errors
  }
}

export function clearDeckStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Render an SVG string at 2x retina resolution (2400x880) onto an HTMLCanvasElement
 * and trigger PNG file download.
 */
export async function exportSvgToPng2x(
  svgMarkup: string,
  paperHex: string,
  filename: string,
): Promise<void> {
  const width = 2400;
  const height = 880;
  const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("SVG 이미지 렌더링 실패"));
      el.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D 컨텍스트를 생성할 수 없습니다.");
    ctx.fillStyle = paperHex;
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("PNG 인코딩 실패"))),
        "image/png",
      );
    });
    downloadBlob(pngBlob, "image/png", filename);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Open a print-ready 16:9 multi-slide PDF sheet window (falls back to HTML download if popup blocked).
 */
export function exportPrintPdf(deckHtml: string, filename = "diagram-design-print.html"): boolean {
  const printCss = `<style>@page { size: 1280px 720px; margin: 0; } @media print { body { background: #fff !important; padding: 0 !important; } .slide { margin: 0 !important; box-shadow: none !important; page-break-after: always; } }</style>`;
  const enhanced = deckHtml.replace("</head>", `${printCss}</head>`);
  const win = window.open("", "_blank", "width=1320,height=780");
  if (!win) {
    downloadBlob(enhanced, "text/html;charset=utf-8", filename);
    return false;
  }
  win.document.open();
  win.document.write(enhanced);
  win.document.close();
  win.focus();
  setTimeout(() => {
    try {
      win.print();
    } catch {
      // Ignore in headless environments
    }
  }, 300);
  return true;
}
