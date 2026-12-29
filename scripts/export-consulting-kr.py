#!/usr/bin/env python3
"""Export 16:9 Korean enterprise & consulting slides to high-res PNG and PPT-safe SVG.

Usage:
    python3 scripts/export-consulting-kr.py --all --out-dir ./exports/consulting-kr
    python3 scripts/export-consulting-kr.py path/to/slide.html --ci samsung --scale 2
"""

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSET_DIR = ROOT / "skills/diagram-design/assets"

CI_PRESETS = {
    "consulting": ("#0f2440", "#1d5bbf", "#edf3fc"),
    "samsung": ("#0d2552", "#1428a0", "#eef1fb"),
    "sk": ("#1c2430", "#d4262c", "#fdf0f0"),
    "charcoal": ("#1c2430", "#0f4c81", "#eef4f9"),
}

SVG_RE = re.compile(r"<svg\b[^>]*>.*?</svg>", re.IGNORECASE | re.DOTALL)


def apply_ci(html: str, ci: str) -> str:
    if ci == "consulting":
        return html
    navy, accent, tint = CI_PRESETS[ci]
    html = re.sub(r"#0f2440", navy, html, flags=re.IGNORECASE)
    html = re.sub(r"#1d5bbf", accent, html, flags=re.IGNORECASE)
    html = re.sub(r"#edf3fc", tint, html, flags=re.IGNORECASE)
    return html


def extract_standalone_svg(html: str) -> str:
    match = SVG_RE.search(html)
    if not match:
        raise ValueError("No <svg> element found in slide HTML")
    svg = match.group(0)
    if 'xmlns="http://www.w3.org/2000/svg"' not in svg:
        svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1)
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + svg + "\n"


def export_slides(files: list[Path], out_dir: Path, ci: str, scale: int, do_png: bool, do_svg: bool) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    suffix = "" if ci == "consulting" else f"-{ci}"

    if do_svg:
        for src_path in files:
            html = apply_ci(src_path.read_text(encoding="utf-8"), ci)
            svg_out = out_dir / f"{src_path.stem}{suffix}.svg"
            svg_out.write_text(extract_standalone_svg(html), encoding="utf-8")
            print(f"[SVG] {svg_out}")

    if do_png:
        try:
            from playwright.sync_api import sync_playwright
        except ImportError:
            sys.stderr.write(
                "Playwright is required for PNG export. Install with:\n"
                "  pip install playwright && playwright install chromium\n"
            )
            sys.exit(1)

        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(
                viewport={"width": 1360, "height": 800},
                device_scale_factor=scale,
            )
            page = context.new_page()
            for src_path in files:
                html = apply_ci(src_path.read_text(encoding="utf-8"), ci)
                page.set_content(html, wait_until="load")
                try:
                    page.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
                except Exception:
                    pass
                slide = page.locator(".slide")
                png_out = out_dir / f"{src_path.stem}{suffix}.png"
                if slide.count() > 0:
                    slide.first.screenshot(path=str(png_out))
                else:
                    page.screenshot(path=str(png_out), full_page=True)
                print(f"[PNG @{scale}x] {png_out}")
            browser.close()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Export 16:9 Korean consulting slides to high-res PNG and PPT-safe SVG."
    )
    parser.add_argument("files", nargs="*", type=Path, help="Slide HTML file(s) to export")
    parser.add_argument(
        "--all",
        action="store_true",
        help="Export all example-*-consulting-kr.html flagship slides",
    )
    parser.add_argument(
        "--ci",
        choices=sorted(CI_PRESETS.keys()),
        default="consulting",
        help="Corporate CI palette preset (default: consulting)",
    )
    parser.add_argument(
        "--scale",
        type=int,
        default=2,
        help="Device scale factor for PNG rasterization (default: 2 => 2560x1440)",
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=Path("exports/consulting-kr"),
        help="Output directory (default: exports/consulting-kr)",
    )
    parser.add_argument("--png-only", action="store_true", help="Export PNG only")
    parser.add_argument("--svg-only", action="store_true", help="Export SVG only")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.png_only and args.svg_only:
        sys.stderr.write("Cannot pass both --png-only and --svg-only.\n")
        return 2

    if args.all:
        files = sorted(ASSET_DIR.glob("example-*-consulting-kr.html"))
    elif args.files:
        files = args.files
    else:
        sys.stderr.write("Provide slide HTML file(s) or pass --all.\n")
        return 2

    missing = [f for f in files if not f.exists()]
    if missing:
        for f in missing:
            sys.stderr.write(f"File not found: {f}\n")
        return 1

    export_slides(
        files=files,
        out_dir=args.out_dir,
        ci=args.ci,
        scale=args.scale,
        do_png=not args.svg_only,
        do_svg=not args.png_only,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
