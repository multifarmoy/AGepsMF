import { defineTool } from "@lovable.dev/mcp-js";
import { boardsInputSchema } from "@/lib/envelope.schema";
import { envelopeAnswer } from "@/lib/public-api/envelope";
import { READ_ONLY, toToolResult } from "../answer";

export default defineTool({
  name: "compare_boards_for_wall",
  title: "Compare boards for one wall",
  description: "Compare 1–6 insulation boards on the same wall build-up, each at the thickness that reaches targetU: thickness, U, heat loss, m³ and packs.",
  inputSchema: boardsInputSchema.shape,
  annotations: READ_ONLY,
  handler: async (input) => toToolResult(await envelopeAnswer({ mode: "boards", ...input })),
});
