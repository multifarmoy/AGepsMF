import { createServerFn } from "@tanstack/react-start";
import { compareBoards, wallSection } from "./compare.server";
import { compareInputSchema, wallInputSchema } from "./schema";

/** Public: the comparison page sends its inputs, the server returns the figures. */
export const compareBoardsFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => compareInputSchema.parse(input))
  .handler(async ({ data }) => compareBoards(data));

export const wallSectionFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => wallInputSchema.parse(input))
  .handler(async ({ data }) => wallSection(data));
