import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { warmotechAnswer } from "@/lib/public-api/warmotech";
import { warmotechFields } from "@/lib/warmotech/schema";
import { READ_ONLY, toToolResult } from "../answer";

export default defineTool({
  name: "estimate_warmotech_profiles",
  title: "Warmotech profiles and cutting plan",
  description: "Warmotech PRO/PRO+ or M FRAME profiles to buy, recommended length mix, screws, adhesive, brackets and cutting plan for window openings given only as outer width × height (mm) and quantity.",
  inputSchema: { ...warmotechFields.shape, lang: z.enum(["et", "en", "ru"]).default("en").describe("Language of the parts list.") },
  annotations: READ_ONLY,
  handler: async ({ lang, ...input }) => toToolResult(await warmotechAnswer(input, lang)),
});
