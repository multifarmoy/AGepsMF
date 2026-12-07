import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { calculateWarmotech } from "./engine.server";
import { runScan, scanInputSchema } from "./scan.server";
import { warmotechInputSchema } from "./schema";

/** Public: the browser sends window sizes, the server returns quantities and the cutting plan. */
export const calculateWarmotechFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => warmotechInputSchema.parse(input))
  .handler(async ({ data }) => calculateWarmotech(data));

/** Public with visitor limits: reads a PDF, photo, sketch or document text into window rows. */
export const scanWindowListFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => scanInputSchema.parse(input))
  .handler(async ({ data }) => runScan(getRequest(), data));
