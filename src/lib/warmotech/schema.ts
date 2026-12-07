import { z } from "zod";
import { CUSTOM_STOCK_MAX, CUSTOM_STOCK_MIN, MAX_OPENING_ROWS, MAX_STOCK_LENGTHS, MAX_UNITS, PRO_SUPPORT_MAX_MM, PRO_SUPPORT_MM } from "./types";

/** Shared input check for the site calculator and the public API. */
export const openingSchema = z.object({
  label: z.string().trim().max(40).default(""),
  width: z.number().int().min(0).max(20000),
  height: z.number().int().min(0).max(20000),
  qty: z.number().int().min(0).max(MAX_UNITS),
});

export const warmotechFields = z.object({
    system: z.enum(["pro", "mframe"]),
    openings: z.array(openingSchema).min(1).max(MAX_OPENING_ROWS),
    kind: z.enum(["pro", "pro_plus"]).default("pro_plus"),
    height: z.union([z.literal(70), z.literal(80), z.literal(90), z.literal(100)]).default(80),
    wall: z.enum(["concrete", "ceramic", "silicate", "ceramsite", "aerated"]).default("concrete"),
    width: z.union([z.literal(150), z.literal(200), z.literal(280)]).default(150),
    gap: z.number().int().min(0).max(40).default(15),
    kerf: z.number().min(0).max(10).default(0),
    lengths: z.array(z.number().int().min(CUSTOM_STOCK_MIN).max(CUSTOM_STOCK_MAX)).min(1).max(MAX_STOCK_LENGTHS).optional(),
    joins: z.boolean().default(true),
    corner: z.enum(["auto", "horizontal_sill", "vertical_jamb"]).default("auto"),
    supports: z.boolean().optional(),
    edges: z.enum(["frame", "bottom"]).default("frame"),
    supportMm: z.number().int().min(PRO_SUPPORT_MM).max(PRO_SUPPORT_MAX_MM).default(PRO_SUPPORT_MM),
});
export const warmotechInputSchema = warmotechFields
  .refine((v) => v.openings.reduce((s, o) => s + o.qty, 0) <= MAX_UNITS, { message: `At most ${MAX_UNITS} windows per calculation` });

export type ParsedWarmotechInput = z.infer<typeof warmotechInputSchema>;
