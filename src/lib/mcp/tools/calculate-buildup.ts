import { defineTool } from "@lovable.dev/mcp-js";
import { layersInputSchema } from "@/lib/envelope.schema";
import { envelopeAnswer } from "@/lib/public-api/envelope";
import { READ_ONLY, toToolResult } from "../answer";

export default defineTool({
  name: "calculate_layer_buildup",
  title: "Wall, roof or floor build-up",
  description: "U-value, insulation m³, packs and Warmotech metres for a wall/roof/floor/foundation layer build-up (material ids from list_products).",
  inputSchema: layersInputSchema.shape,
  annotations: READ_ONLY,
  handler: async (input) => toToolResult(await envelopeAnswer({ mode: "layers", ...input })),
});
