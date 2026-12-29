import { z } from "zod";
import { BrandTokensSchema, ThemeIdSchema } from "./themes.js";
import {
  BrandLockSchema,
  DeckIR,
  DeckIRSchema,
  LayoutOverrideSchema,
  SlideChromeSchema,
  SlideMasterSchema,
  SlideSpecSchema,
} from "./schema.js";

export const PatchOpSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("set-theme"),
    theme: ThemeIdSchema,
  }),
  z.object({
    op: z.literal("set-custom-tokens"),
    tokens: BrandTokensSchema.partial(),
  }),
  z.object({
    op: z.literal("set-master"),
    master: SlideMasterSchema.partial(),
  }),
  z.object({
    op: z.literal("set-brand-lock"),
    brandLock: BrandLockSchema.partial(),
  }),
  z.object({
    op: z.literal("update-chrome"),
    slideId: z.string().min(1),
    chrome: SlideChromeSchema.partial(),
  }),
  z.object({
    op: z.literal("set-layout-override"),
    slideId: z.string().min(1),
    elementId: z.string().min(1),
    override: LayoutOverrideSchema,
  }),
  z.object({
    op: z.literal("replace-slide"),
    slideId: z.string().min(1),
    slide: SlideSpecSchema,
  }),
  z.object({
    op: z.literal("add-slide"),
    slide: SlideSpecSchema,
    index: z.number().int().min(0).optional(),
  }),
  z.object({
    op: z.literal("remove-slide"),
    slideId: z.string().min(1),
  }),
  z.object({
    op: z.literal("reorder-slides"),
    order: z.array(z.string().min(1)).min(1),
  }),
]);

export type PatchOp = z.infer<typeof PatchOpSchema>;

function cloneDeck(deck: DeckIR): DeckIR {
  return JSON.parse(JSON.stringify(deck)) as DeckIR;
}

export function applyPatches(deck: DeckIR, ops: PatchOp[]): DeckIR {
  const next = cloneDeck(deck);

  for (const rawOp of ops) {
    const op = PatchOpSchema.parse(rawOp);
    switch (op.op) {
      case "set-theme": {
        next.theme = op.theme;
        break;
      }
      case "set-custom-tokens": {
        next.customTokens = {
          ...(next.customTokens ?? {}),
          ...op.tokens,
        };
        break;
      }
      case "set-master": {
        next.master = SlideMasterSchema.parse({
          ...(next.master ?? {}),
          ...op.master,
        });
        break;
      }
      case "set-brand-lock": {
        next.brandLock = BrandLockSchema.parse({
          ...(next.brandLock ?? {}),
          ...op.brandLock,
        });
        break;
      }
      case "update-chrome": {
        const target = next.slides.find((s) => s.id === op.slideId);
        if (!target) throw new Error(`Slide not found: ${op.slideId}`);
        target.chrome = {
          kicker: target.chrome?.kicker ?? "",
          actionTitle: target.chrome?.actionTitle ?? "",
          ...target.chrome,
          ...op.chrome,
        };
        break;
      }
      case "set-layout-override": {
        const target = next.slides.find((s) => s.id === op.slideId);
        if (!target) throw new Error(`Slide not found: ${op.slideId}`);
        target.layoutOverrides = {
          ...(target.layoutOverrides ?? {}),
          [op.elementId]: {
            ...(target.layoutOverrides?.[op.elementId] ?? {}),
            ...op.override,
          },
        };
        break;
      }
      case "replace-slide": {
        const idx = next.slides.findIndex((s) => s.id === op.slideId);
        if (idx < 0) throw new Error(`Slide not found: ${op.slideId}`);
        const prevOverrides = next.slides[idx].layoutOverrides;
        next.slides[idx] = {
          ...op.slide,
          layoutOverrides: op.slide.layoutOverrides ?? prevOverrides,
        };
        break;
      }
      case "add-slide": {
        if (next.slides.some((s) => s.id === op.slide.id)) {
          throw new Error(`Duplicate slide id: ${op.slide.id}`);
        }
        const at =
          op.index === undefined
            ? next.slides.length
            : Math.min(Math.max(0, op.index), next.slides.length);
        next.slides.splice(at, 0, op.slide);
        break;
      }
      case "remove-slide": {
        if (next.slides.length <= 1) {
          throw new Error("Cannot remove the last remaining slide in a deck");
        }
        const idx = next.slides.findIndex((s) => s.id === op.slideId);
        if (idx < 0) throw new Error(`Slide not found: ${op.slideId}`);
        next.slides.splice(idx, 1);
        break;
      }
      case "reorder-slides": {
        const map = new Map(next.slides.map((s) => [s.id, s]));
        if (op.order.length !== next.slides.length) {
          throw new Error("reorder-slides order must include every slide id exactly once");
        }
        const reordered = op.order.map((id) => {
          const found = map.get(id);
          if (!found) throw new Error(`Unknown slide id in reorder-slides: ${id}`);
          return found;
        });
        next.slides = reordered;
        break;
      }
    }
  }

  return DeckIRSchema.parse(next);
}
