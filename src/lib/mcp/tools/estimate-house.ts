import { defineTool } from "@lovable.dev/mcp-js";
import { houseFields } from "@/lib/envelope.schema";
import { houseAnswer } from "@/lib/public-api/house";
import { READ_ONLY, toToolResult } from "../answer";

export default defineTool({
  name: "estimate_house_insulation",
  title: "Whole-house insulation estimate",
  description: "From house length+width (or perimeter), wall height, window share and existing U-values: whole-house U before/after, EPS thickness for the wall target U, EPS m³, packs and winter heat loss.",
  inputSchema: houseFields.shape,
  annotations: READ_ONLY,
  handler: async (input) => toToolResult(await houseAnswer(input)),
});
