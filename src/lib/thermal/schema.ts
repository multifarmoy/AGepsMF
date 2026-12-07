import { z } from "zod";
import { productCatalogue } from "@/content/product-specs";
import { BASE_WALLS, REFERENCE_U, type BaseWallId } from "./display";

const BASE_WALL_IDS = BASE_WALLS.map((b) => b.id) as [BaseWallId, ...BaseWallId[]];

const slug = z.string().refine((s) => productCatalogue.some((p) => p.slug === s), "unknown product slug");
const temp = z.number().finite().min(-60).max(60);
const metres = z.number().finite().min(0).max(1000);
const mm = z.number().finite().min(1).max(1000);

export const compareInputSchema = z.object({
  inside: temp, outside: temp, length: metres, width: metres, height: metres.max(100),
  boards: z.array(z.object({ slug, mm })).min(1).max(4),
  referenceU: z.number().finite().positive().max(10).default(REFERENCE_U),
  zone: z.enum(["wall", "plinth"]).optional(),
});
export const wallInputSchema = z.object({
  inside: temp, outside: temp,
  baseId: z.enum(BASE_WALL_IDS),
  panels: z.array(z.object({ slug: slug.nullable(), mm })).min(1).max(2),
});
