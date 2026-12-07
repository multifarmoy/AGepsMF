import { z } from "zod";
import { pb } from "./pb";

const productQuoteSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(200).default(""),
  town: z.string().trim().max(200).default(""),
  note: z.string().trim().max(3000).default(""),
  website: z.string().max(0).default(""),
  productSlug: z.string().trim().max(120),
  productName: z.string().trim().max(200),
  summary: z.string().trim().max(3000).default(""),
});

export type ProductQuoteInput = z.infer<typeof productQuoteSchema>;

/** Submit a product quote request directly to PocketBase `inquiries` (kind="product"). */
export async function saveProductQuote(input: ProductQuoteInput): Promise<{ id: string }> {
  const data = productQuoteSchema.parse(input);
  const record = await pb.collection("inquiries").create({
    kind: "product",
    status: "new",
    name: data.name,
    email: data.email.toLowerCase(),
    phone: data.phone,
    delivery_location: data.town,
    message: data.note,
    product_slug: data.productSlug,
    product_name: data.productName,
    product_summary: data.summary,
    website: data.website,
  });
  return { id: record.id };
}