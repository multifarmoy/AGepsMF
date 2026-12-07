import { boardsInputSchema, layersInputSchema, renovationInputSchema } from "@/lib/envelope.schema";
import type { PublicAnswer } from "./eps-compare";

const out = (body: unknown, status = 200): PublicAnswer => ({ status, body });
const issues = (e: { issues: { path: PropertyKey[]; message: string }[] }) => e.issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message }));

/** House-envelope calculation (layers / renovation / boards), shared by the JSON API and the MCP tools. */
export async function envelopeAnswer(body: { mode?: unknown } & Record<string, unknown>): Promise<PublicAnswer> {
  const disclaimer = "Preliminary estimate (EN ISO 6946 simplified); thermal bridges, condensation and ventilation are not included. A designer confirms the final solution.";
  if (body?.mode === "boards") {
    const parsed = boardsInputSchema.safeParse(body);
    if (!parsed.success) return out({ error: "invalid_input", issues: issues(parsed.error) }, 400);
    const { compareWallBoards } = await import("@/calculator/boards.server");
    return out({ ...compareWallBoards(parsed.data), disclaimer });
  }
  if (body?.mode === "renovation") {
    const parsed = renovationInputSchema.safeParse(body);
    if (!parsed.success) return out({ error: "invalid_input", issues: issues(parsed.error) }, 400);
    const { calculateRenovation } = await import("@/calculator/renovation.server");
    return out({ ...calculateRenovation(parsed.data), disclaimer });
  }
  const parsed = layersInputSchema.safeParse(body);
  if (!parsed.success) return out({ error: "invalid_input", issues: issues(parsed.error), hint: "Set mode to \"layers\", \"renovation\" or \"boards\"." }, 400);
  const { calculateLayers } = await import("@/calculator/engine.server");
  return out({ ...calculateLayers(parsed.data), disclaimer });
}
