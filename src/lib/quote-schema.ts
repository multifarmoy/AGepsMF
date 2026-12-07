import { z } from "zod";

export const quoteSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(200),
  town: z.string().trim().max(200),
  note: z.string().trim().max(3000),
  website: z.string().max(0),
  source: z.enum(["calculator", "product", "campaign"]),
  productSlug: z.string().regex(/^[a-z0-9-]+$/).max(100).optional(),
  calculation: z.record(z.unknown()).refine((value) => JSON.stringify(value).length <= 40000, "Calculation too large"),
  summary: z.string().trim().min(1).max(20000),
});