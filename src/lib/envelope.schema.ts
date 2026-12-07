import { z } from "zod";
import { MATERIALS } from "@/calculator/data";

const materialId = z.string().refine((id) => MATERIALS.some((m) => m.id === id), "unknown material id");
const num = (max: number) => z.number().finite().min(0).max(max);
const u = num(10);

export const layersInputSchema = z.object({
  part: z.enum(["wall", "roof", "floor", "foundation"]),
  layers: z.array(z.object({ materialId, mm: num(1000) })).max(12),
  geometry: z.object({
    grossArea: num(1_000_000), windowCount: num(100_000), windowW: num(50), windowH: num(50),
    balconies: num(10_000), recessDepth: num(20), floorHeight: num(20), perimeter: num(100_000),
    openingArea: num(1_000_000).optional(),
  }),
  targetU: num(10),
});

const surface = z.object({ area: num(1_000_000), beforeU: u, afterU: u, temperatureFactor: num(2).optional() });
export const renovationInputSchema = z.object({
  wall: z.object({ area: num(1_000_000), beforeU: u, materialId, mm: num(1000) }),
  others: z.array(surface).max(10),
  indoor: z.number().finite().min(-60).max(60),
  winter: z.number().finite().min(-60).max(60),
});

const insulationId = z.string().refine((id) => MATERIALS.some((m) => m.id === id && m.insulation), "unknown insulation material id");
/** The same wall and target U with 1–6 boards (house calculator comparison). */
export const boardsInputSchema = z.object({
  layers: layersInputSchema.shape.layers,
  geometry: layersInputSchema.shape.geometry,
  targetU: z.number().finite().min(0.05).max(5),
  boards: z.array(insulationId).min(1).max(6),
  indoor: z.number().finite().min(-60).max(60).default(21),
  winter: z.number().finite().min(-60).max(60).default(-3),
});
const opt = (max: number) => num(max).optional();
/** Whole-house estimate (public API): a house outline, window share and existing U-values. */
export const houseFields = z.object({
  length: opt(1000), width: opt(1000), perimeter: opt(10_000), wallHeight: z.number().finite().min(1).max(100).default(5.2),
  footprint: opt(100_000), roofArea: opt(100_000), floorArea: opt(100_000),
  windowArea: opt(100_000), windowPct: z.number().finite().min(0).max(90).optional(),
  windowCount: z.number().int().min(0).max(10_000).optional(), windowW: opt(20), windowH: opt(20),
  wallU: z.number().finite().min(0.05).max(10).default(1.2), material: insulationId.default("epsSilver"),
  mm: opt(1000), targetU: z.number().finite().min(0.05).max(5).optional(),
  windowU: u.default(2.7), windowUAfter: u.optional(), roofU: u.default(0.6), roofUAfter: u.optional(), floorU: u.default(0.5), floorUAfter: u.optional(),
  groundFactor: num(2).default(0.5), indoor: z.number().finite().min(-60).max(60).default(21), winter: z.number().finite().min(-60).max(60).default(-3),
});
export const houseInputSchema = houseFields.refine((v) => v.perimeter !== undefined || (v.length !== undefined && v.width !== undefined), { message: "Give perimeter, or length and width of the house (m)", path: ["perimeter"] });
