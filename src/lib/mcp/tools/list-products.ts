import { defineTool } from "@lovable.dev/mcp-js";
import { MATERIALS } from "@/calculator/data";
import { productCatalogue } from "@/content/product-specs";
import { SITE } from "@/lib/public-api/eps-compare";
import { READ_ONLY } from "../answer";

export default defineTool({
  name: "list_products",
  title: "List Estplast boards and materials",
  description: "List Estplast EPS boards (slugs, λD, strength, thicknesses) for compare_eps_boards, and material ids for the house calculators.",
  inputSchema: {},
  annotations: READ_ONLY,
  handler: () => {
    const body = {
      eps_boards: productCatalogue.map((p) => ({ slug: p.slug, name: p.name, lambda_d_w_mk: p.lambda, compressive_strength_kpa: p.compression, board_size_mm: p.dimensions, thicknesses_mm: p.thicknesses, product_page: `${SITE}/products/${p.slug}` })),
      materials: MATERIALS.map((m) => ({ id: m.id, name: m.name, lambda_w_mk: m.lambda, insulation: m.insulation, ...(m.verify ? { lambda_unconfirmed: true } : {}) })),
    };
    return { content: [{ type: "text", text: JSON.stringify(body, null, 2) }] };
  },
});
