import { defineMcp } from "@lovable.dev/mcp-js";
import calculateBuildup from "./tools/calculate-buildup";
import compareEpsBoards from "./tools/compare-eps-boards";
import compareWallBoards from "./tools/compare-wall-boards";
import estimateHouse from "./tools/estimate-house";
import estimateWarmotech from "./tools/estimate-warmotech";
import listProducts from "./tools/list-products";

// Public, read-only calculator tools: the same shared answers as /api/public/v1/*, no staff or sales data.
export default defineMcp({
  name: "estplast-refresh",
  title: "ESTplast Refresh",
  version: "0.1.0",
  instructions: "Estplast (EPS insulation maker, Maardu, Estonia) calculators. Start with list_products for board slugs and material ids. Results are preliminary estimates; quote prices only via https://estplastdemo.lovable.app/kontakt. Window inputs are outer sizes and quantities only — no opening type, glazing or sash data.",
  tools: [listProducts, compareEpsBoards, estimateHouse, calculateBuildup, compareWallBoards, estimateWarmotech],
});
