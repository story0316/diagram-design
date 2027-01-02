/**
 * Automated Framework Factory Loop Gate
 *
 * Verifies every single diagram kind registered in DIAGRAM_KINDS passes:
 *   1. Zod IR schema validation (SlideSpecSchema)
 *   2. Canonical Korean executive template creation (createTemplateSlide)
 *   3. Deterministic 4px SVG compilation (renderSlideSvg) with valid viewBox & bboxes
 *   4. Design Governance QA check (validateDeck === 100/100, 0 errors, 0 warnings)
 *   5. Native editable PowerPoint export (exportDeckToPptxBytes > 15 KB)
 *
 * Run via: pnpm tsx scripts/framework-loop-check.ts
 */
import {
  CONSULTING_FRAMES_12_DECK,
  createTemplateSlide,
  DeckIRSchema,
  DIAGRAM_KINDS,
  EXECUTIVE_BOARD_DECK,
  MASTER_45_SAMPLE_DECK,
  resolveTheme,
  SlideSpecSchema,
  type DeckIR,
} from "../packages/ir/src/index.js";
import { renderSlideSvg } from "../packages/layout/src/index.js";
import { validateDeck } from "../packages/qa/src/index.js";
import { exportDeckToPptxBytes } from "../packages/exporter/src/pptx.js";

async function main(): Promise<void> {
  const tokens = resolveTheme("consulting-kr");
  const failures: string[] = [];

  console.log(`\n=== Framework Factory Loop Verification (${DIAGRAM_KINDS.length} Frameworks) ===\n`);

  for (const item of DIAGRAM_KINDS) {
    try {
      const slide = createTemplateSlide(item.kind);
      SlideSpecSchema.parse(slide);
      const rendered = renderSlideSvg(slide, tokens);
      if (!rendered.svg.startsWith("<svg ") || rendered.bboxes.length === 0) {
        failures.push(`[${item.kind}] SVG render missing valid svg or bboxes`);
        continue;
      }
      const singleDeck: DeckIR = {
        version: "1.0",
        title: `Verify ${item.kind}`,
        theme: "consulting-kr",
        slides: [slide],
      };
      DeckIRSchema.parse(singleDeck);
      const qa = validateDeck(singleDeck);
      if (qa.score < 100 || qa.errorCount > 0 || qa.warningCount > 0) {
        failures.push(
          `[${item.kind}] QA ${qa.score}/100 (err=${qa.errorCount}, warn=${qa.warningCount}): ${qa.findings.map((f) => f.message).join("; ")}`,
        );
        continue;
      }
      const pptx = await exportDeckToPptxBytes(singleDeck);
      if (pptx.byteLength < 15_000) {
        failures.push(`[${item.kind}] PPTX output unexpectedly small (${pptx.byteLength} bytes)`);
        continue;
      }
      console.log(
        `  ✓ ${item.kind.padEnd(24)} | ${item.label.padEnd(22)} | QA ${qa.score}/100 | PPTX ${Math.round(pptx.byteLength / 1024)}KB`,
      );
    } catch (err) {
      failures.push(`[${item.kind}] Exception: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Verify aggregate Master 45, Executive Board, & MBA 12 decks
  const mbaQa = validateDeck(CONSULTING_FRAMES_12_DECK);
  const boardQa = validateDeck(EXECUTIVE_BOARD_DECK);
  const masterQa = validateDeck(MASTER_45_SAMPLE_DECK);
  const masterPptx = await exportDeckToPptxBytes(MASTER_45_SAMPLE_DECK, { nativeCharts: true });

  console.log(
    `\n  MBA 12-Framework Deck : ${CONSULTING_FRAMES_12_DECK.slides.length} slides | QA ${mbaQa.score}/100 (err=${mbaQa.errorCount}, warn=${mbaQa.warningCount})`,
  );
  console.log(
    `  Executive Board Deck  : ${EXECUTIVE_BOARD_DECK.slides.length} slides | QA ${boardQa.score}/100 (err=${boardQa.errorCount}, warn=${boardQa.warningCount})`,
  );
  console.log(
    `  Master 45-Kind Deck   : ${MASTER_45_SAMPLE_DECK.slides.length} slides | QA ${masterQa.score}/100 | PPTX ${Math.round(masterPptx.byteLength / 1024)}KB`,
  );

  if (mbaQa.score < 100 || boardQa.score < 100 || masterQa.score < 100) {
    failures.push(`Aggregate deck QA below 100 (mba=${mbaQa.score}, board=${boardQa.score}, master=${masterQa.score})`);
  }

  if (failures.length > 0) {
    console.error(`\nFAILED (${failures.length}):`);
    for (const f of failures) console.error(`  ✗ ${f}`);
    process.exit(1);
  }

  console.log(`\nALL ${DIAGRAM_KINDS.length}/${DIAGRAM_KINDS.length} FRAMEWORKS PASSED 100% LOOP GATE!\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
