import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { runPhotoAnalysis } from "./window-analysis.server";

export const analyseWindowPhoto = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ image: z.string().max(7_000_000).regex(/^data:(image\/(jpeg|png|webp)|application\/pdf);base64,[A-Za-z0-9+/=]+$/), fileName: z.string().max(200).default("upload"), note: z.string().max(600).default("") }).parse(input))
  .handler(async ({ data }) => runPhotoAnalysis(getRequest(), data));
