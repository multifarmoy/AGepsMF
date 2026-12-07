import { z } from "zod";

export const contactSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(200),
  message: z.string().trim().min(1).max(3000),
  website: z.string().max(0),
});
