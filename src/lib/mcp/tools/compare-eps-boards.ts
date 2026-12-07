import { defineTool } from "@lovable.dev/mcp-js";
import { epsCompareAnswer } from "@/lib/public-api/eps-compare";
import { compareInputSchema } from "@/lib/thermal/schema";
import { READ_ONLY, toToolResult } from "../answer";

export default defineTool({
  name: "compare_eps_boards",
  title: "Compare EPS boards",
  description: "Compare 1–4 Estplast EPS boards on a simple box-house wall or plinth: U-value, inner surface temperature, heat loss, heating power and a recommended board (same figures as estplast /vordlus).",
  inputSchema: compareInputSchema.shape,
  annotations: READ_ONLY,
  handler: async (input) => toToolResult(await epsCompareAnswer(input)),
});
