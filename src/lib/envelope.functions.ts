import { createServerFn } from "@tanstack/react-start";
import { calculateLayers } from "@/calculator/engine.server";
import { calculateRenovation } from "@/calculator/renovation.server";
import { compareWallBoards } from "@/calculator/boards.server";
import { boardsInputSchema, layersInputSchema, renovationInputSchema } from "./envelope.schema";

/** Public: the house calculator sends its inputs, the server returns U-values and quantities. */
export const envelopeLayersFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => layersInputSchema.parse(input))
  .handler(async ({ data }) => calculateLayers(data));

export const envelopeRenovationFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => renovationInputSchema.parse(input))
  .handler(async ({ data }) => calculateRenovation(data));

/** Public: the same house wall with several boards, each at the thickness that reaches the target. */
export const envelopeBoardsFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => boardsInputSchema.parse(input))
  .handler(async ({ data }) => compareWallBoards(data));
