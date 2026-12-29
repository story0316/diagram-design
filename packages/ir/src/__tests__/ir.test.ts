import { describe, expect, it } from "vitest";
import {
  applyPatches,
  CONSULTING_KR_SAMPLE_DECK,
  DeckIRSchema,
  resolveTheme,
  THEME_LIST,
} from "@diagram-design/ir";

describe("@diagram-design/ir", () => {
  it("validates the canonical 7-slide Korean consulting deck", () => {
    const parsed = DeckIRSchema.parse(CONSULTING_KR_SAMPLE_DECK);
    expect(parsed.slides).toHaveLength(7);
    expect(new Set(parsed.slides.map((s) => s.kind)).size).toBe(7);
    expect(THEME_LIST.length).toBe(7);
  });

  it("rejects invalid hex tokens in themes", () => {
    expect(() =>
      DeckIRSchema.parse({
        ...CONSULTING_KR_SAMPLE_DECK,
        customTokens: { accent: "not-a-color" },
      }),
    ).toThrow();
  });

  it("resolves themes with custom token overrides", () => {
    const merged = resolveTheme("consulting-kr", { accent: "#0052cc" });
    expect(merged.accent).toBe("#0052cc");
    expect(merged.navy).toBe("#0f2440");
  });

  it("applies patches immutably and preserves layoutOverrides", () => {
    const withOverride = applyPatches(CONSULTING_KR_SAMPLE_DECK, [
      {
        op: "set-layout-override",
        slideId: "slide-07-architecture",
        elementId: "lakehouse",
        override: { dx: 16, dy: -8 },
      },
    ]);

    const updated = applyPatches(withOverride, [
      {
        op: "set-theme",
        theme: "consulting-samsung",
      },
      {
        op: "update-chrome",
        slideId: "slide-07-architecture",
        chrome: { actionTitle: "수정된 아키텍처 타이틀" },
      },
      {
        op: "replace-slide",
        slideId: "slide-07-architecture",
        slide: {
          ...withOverride.slides[6],
          layoutOverrides: undefined,
        },
      },
    ]);

    expect(updated.theme).toBe("consulting-samsung");
    expect(CONSULTING_KR_SAMPLE_DECK.theme).toBe("consulting-kr");
    expect(updated.slides[6].layoutOverrides?.lakehouse).toEqual({
      dx: 16,
      dy: -8,
    });
    expect(updated.slides[6].chrome?.actionTitle).not.toBe("");
  });

  it("supports add, reorder, and remove slide ops", () => {
    const added = applyPatches(CONSULTING_KR_SAMPLE_DECK, [
      {
        op: "add-slide",
        index: 0,
        slide: {
          ...CONSULTING_KR_SAMPLE_DECK.slides[0],
          id: "slide-cover-extra",
        },
      },
    ]);
    expect(added.slides).toHaveLength(8);
    expect(added.slides[0].id).toBe("slide-cover-extra");

    const removed = applyPatches(added, [
      { op: "remove-slide", slideId: "slide-cover-extra" },
    ]);
    expect(removed.slides).toHaveLength(7);

    const reversedIds = [...removed.slides].reverse().map((s) => s.id);
    const reordered = applyPatches(removed, [
      { op: "reorder-slides", order: reversedIds },
    ]);
    expect(reordered.slides[0].id).toBe(reversedIds[0]);
  });
});
