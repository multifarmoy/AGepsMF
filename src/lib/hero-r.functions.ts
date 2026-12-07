import { createServerFn } from "@tanstack/react-start";
import { buildRTable } from "./hero-r.server";

export const getHeroRTable = createServerFn({ method: "GET" }).handler(async () => buildRTable());
