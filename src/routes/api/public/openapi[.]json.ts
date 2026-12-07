import { createFileRoute } from "@tanstack/react-router";

// OpenAPI description of Estplast's public calculators, for AI assistants (GPT Actions, agents) and developers.
const SITE = "https://estplastdemo.lovable.app";
const opening = {
  type: "object", required: ["width", "height", "qty"],
  properties: {
    label: { type: "string", maxLength: 40, description: "Window mark, e.g. A1" },
    width: { type: "integer", minimum: 0, maximum: 20000, description: "PRO/PRO+: wall opening width; M FRAME: window frame width (mm)" },
    height: { type: "integer", minimum: 0, maximum: 20000, description: "Height in mm (same rule as width)" },
    qty: { type: "integer", minimum: 0, maximum: 20000 },
  },
};
const spec = {
  openapi: "3.1.0",
  info: {
    title: "Estplast calculators",
    version: "1.0.0",
    description: "Public estimating tools from Estplast Tootmine OÜ (Maardu, Estonia). Results are preliminary estimates; Estplast sales confirms quantities and prices. Only outer opening sizes are needed — no sash, glass or hardware data.",
    contact: { name: "Estplast sales", email: "estplast@estplast.ee", url: `${SITE}/kontakt` },
  },
  servers: [{ url: SITE }],
  paths: {
    "/api/public/v1/warmotech": {
      get: {
        operationId: "warmotechEstimateGet",
        summary: "Warmotech profiles, screws and adhesive for window openings (query parameters)",
        parameters: [
          { name: "openings", in: "query", required: true, schema: { type: "string" }, example: "A1:1200x1400x4,A2:900x1400x2", description: "Comma-separated LABEL:WIDTHxHEIGHTxQTY in millimetres; label and qty optional" },
          { name: "system", in: "query", schema: { type: "string", enum: ["pro", "mframe"], default: "pro" } },
          { name: "kind", in: "query", schema: { type: "string", enum: ["pro", "pro_plus"], default: "pro_plus" }, description: "PRO only" },
          { name: "height", in: "query", schema: { type: "integer", enum: [70, 80, 90, 100], default: 80 }, description: "PRO profile height, mm" },
          { name: "wall", in: "query", schema: { type: "string", enum: ["concrete", "ceramic", "silicate", "ceramsite", "aerated"], default: "concrete" } },
          { name: "width", in: "query", schema: { type: "integer", enum: [150, 200, 280], default: 150 }, description: "M FRAME projection, mm" },
          { name: "gap", in: "query", schema: { type: "integer", minimum: 0, maximum: 40, default: 15 }, description: "M FRAME installation gap, mm" },
          { name: "kerf", in: "query", schema: { type: "number", minimum: 0, maximum: 10, default: 0 }, description: "Saw blade width, mm" },
          { name: "lengths", in: "query", schema: { type: "string" }, example: "2750,1215", description: "Comma-separated profile lengths to buy, mm (600–6000, up to 4). Default: every length sold — PRO/PRO+ 1215, 2370, 2750; M FRAME 2750. The cheapest mix is chosen." },
          { name: "joins", in: "query", schema: { type: "boolean", default: true }, description: "Join offcuts into longer pieces (every part ≥ 300 mm) when that buys less profile. false = whole pieces only (a joint only where a piece is longer than a bar)." },
          { name: "corner", in: "query", schema: { type: "string", enum: ["auto", "horizontal_sill", "vertical_jamb"], default: "auto" }, description: "M FRAME corner layout: horizontal bars over the corners, vertical bars over the corners, or auto (the one that buys less). PRO/PRO+ layout is fixed by the manual." },
          { name: "edges", in: "query", schema: { type: "string", enum: ["frame", "bottom"], default: "frame" }, description: "PRO/PRO+: frame = all four sides; bottom = only the bottom profile as a levelling beam on vertical supports (supports always cut)." },
          { name: "support_mm", in: "query", schema: { type: "integer", minimum: 150, maximum: 600, default: 150 }, description: "PRO/PRO+: length of each support, mm" },
          { name: "supports", in: "query", schema: { type: "boolean" }, description: "PRO/PRO+: cut 150 mm supports under the bottom profile (2 per window). Default: only on ceramic, expanded-clay and aerated block walls, where the manual requires them." },
          { name: "lang", in: "query", schema: { type: "string", enum: ["en", "et", "ru"], default: "en" }, description: "Language of part names and notes" },
        ],
        responses: { "200": { description: "Estimate", content: { "application/json": { schema: { $ref: "#/components/schemas/Estimate" } } } }, "400": { description: "Invalid input" } },
      },
      post: {
        operationId: "warmotechEstimate",
        summary: "Warmotech profiles, screws and adhesive for window openings (JSON)",
        requestBody: {
          required: true,
          content: { "application/json": { schema: {
            type: "object", required: ["system", "openings"],
            properties: {
              system: { type: "string", enum: ["pro", "mframe"] },
              openings: { type: "array", minItems: 1, maxItems: 2000, items: opening },
              kind: { type: "string", enum: ["pro", "pro_plus"] },
              height: { type: "integer", enum: [70, 80, 90, 100] },
              wall: { type: "string", enum: ["concrete", "ceramic", "silicate", "ceramsite", "aerated"] },
              width: { type: "integer", enum: [150, 200, 280] },
              gap: { type: "integer", minimum: 0, maximum: 40 },
              kerf: { type: "number", minimum: 0, maximum: 10 },
              lengths: { type: "array", minItems: 1, maxItems: 4, items: { type: "integer", minimum: 600, maximum: 6000 }, description: "Profile lengths to buy, mm. Default: every length sold — PRO/PRO+ 1215, 2370, 2750; M FRAME 2750." },
              joins: { type: "boolean", default: true, description: "Join offcuts (every part ≥ 300 mm) when that buys less profile." },
              corner: { type: "string", enum: ["auto", "horizontal_sill", "vertical_jamb"], default: "auto", description: "M FRAME corner layout." },
              edges: { type: "string", enum: ["frame", "bottom"] },
              supportMm: { type: "integer", minimum: 150, maximum: 600 },
              supports: { type: "boolean", description: "PRO/PRO+: 150 mm supports under the bottom profile, 2 per window. Default: only where the manual requires them." },
              lang: { type: "string", enum: ["en", "et", "ru"] },
            },
          } } },
        },
        responses: { "200": { description: "Estimate", content: { "application/json": { schema: { $ref: "#/components/schemas/Estimate" } } } }, "400": { description: "Invalid input" } },
      },
    },
    "/api/public/v1/eps-compare": {
      get: {
        operationId: "epsCompareGet",
        summary: "Compare up to four Estplast EPS boards on a simple house wall (U-value, surface temperature, heat loss, heating power)",
        parameters: [
          { name: "boards", in: "query", required: true, schema: { type: "string" }, example: "eps-60:100,eps-60-silver-fassaad:100", description: "Comma-separated PRODUCT_SLUG:THICKNESS_MM (1–4). GET without parameters lists slugs and thicknesses." },
          { name: "inside", in: "query", schema: { type: "number", default: 23 }, description: "Indoor temperature, °C" },
          { name: "outside", in: "query", schema: { type: "number", default: -5 }, description: "Outdoor temperature, °C" },
          { name: "length", in: "query", schema: { type: "number", default: 10 }, description: "House length, m" },
          { name: "width", in: "query", schema: { type: "number", default: 7 }, description: "House width, m" },
          { name: "height", in: "query", schema: { type: "number", default: 2.5 }, description: "Wall height, m" },
          { name: "reference_u", in: "query", schema: { type: "number", default: 1.2 }, description: "U-value of the uninsulated reference wall, W/m²K" },
        ],
        responses: { "200": { description: "Comparison", content: { "application/json": { schema: { type: "object" } } } }, "400": { description: "Invalid input" } },
      },
    },
    "/api/public/v1/house": {
      get: {
        operationId: "wholeHouseEstimate",
        summary: "Whole-house U-value before/after, wall EPS thickness for a target U, EPS m³ and packs, and winter heat loss (query parameters)",
        description: "Give perimeter or length+width. GET without parameters lists parameters and insulation ids. POST accepts the same names as JSON.",
        parameters: [
          { name: "length", in: "query", schema: { type: "number" }, description: "House length, m (with width; or give perimeter)" },
          { name: "width", in: "query", schema: { type: "number" }, description: "House width, m" },
          { name: "perimeter", in: "query", schema: { type: "number" }, description: "Facade perimeter, m (instead of length and width)" },
          { name: "wall_height", in: "query", schema: { type: "number", default: 5.2 }, description: "Wall height from ground to eaves, m" },
          { name: "footprint", in: "query", schema: { type: "number" }, description: "Footprint, m²; roof and ground floor default to it (or to length × width)" },
          { name: "roof_area", in: "query", schema: { type: "number" }, description: "Roof area, m²" },
          { name: "floor_area", in: "query", schema: { type: "number" }, description: "Ground floor area, m²" },
          { name: "window_pct", in: "query", schema: { type: "number", minimum: 0, maximum: 90 }, description: "Windows and doors as % of the gross facade" },
          { name: "window_area", in: "query", schema: { type: "number" }, description: "Window and door area, m² (instead of window_pct)" },
          { name: "window_count", in: "query", schema: { type: "integer" }, description: "Number of windows; with window_w and window_h (m) also returns Warmotech frame metres" },
          { name: "window_w", in: "query", schema: { type: "number" }, description: "Outer window width, m" },
          { name: "window_h", in: "query", schema: { type: "number" }, description: "Outer window height, m" },
          { name: "wall_u", in: "query", schema: { type: "number", default: 1.2 }, description: "Existing wall U, W/m²K" },
          { name: "material", in: "query", schema: { type: "string", default: "epsSilver" }, description: "Insulation id (see GET without parameters)" },
          { name: "mm", in: "query", schema: { type: "number" }, description: "EPS thickness, mm; leave out to size it for target_u" },
          { name: "target_u", in: "query", schema: { type: "number", default: 0.17 }, description: "Wall target U, W/m²K" },
          { name: "window_u", in: "query", schema: { type: "number", default: 2.7 }, description: "Existing window U" },
          { name: "window_u_after", in: "query", schema: { type: "number" }, description: "Window U after replacement (default unchanged)" },
          { name: "roof_u", in: "query", schema: { type: "number", default: 0.6 }, description: "Roof U" },
          { name: "roof_u_after", in: "query", schema: { type: "number" }, description: "Roof U after (default unchanged)" },
          { name: "floor_u", in: "query", schema: { type: "number", default: 0.5 }, description: "Ground floor U" },
          { name: "floor_u_after", in: "query", schema: { type: "number" }, description: "Ground floor U after (default unchanged)" },
          { name: "ground_factor", in: "query", schema: { type: "number", default: 0.5 }, description: "Ground-floor temperature factor" },
          { name: "indoor", in: "query", schema: { type: "number", default: 21 }, description: "Indoor temperature, °C" },
          { name: "winter", in: "query", schema: { type: "number", default: -3 }, description: "Winter median temperature, °C" },
        ],
        responses: { "200": { description: "house, wall, eps_estimate, whole_house (u_before/u_after, heat_loss_before_kw/after_kw, saved_kw, saved_percent), notes, assumptions", content: { "application/json": { schema: { type: "object" } } } }, "400": { description: "Invalid input" } },
      },
      post: {
        operationId: "wholeHouseEstimatePost",
        summary: "Whole-house estimate (JSON body with the same names as the GET parameters)",
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", additionalProperties: true } } } },
        responses: { "200": { description: "Estimate", content: { "application/json": { schema: { type: "object" } } } }, "400": { description: "Invalid input" } },
      },
    },
    "/api/public/v1/envelope": {
      post: {
        operationId: "houseEnvelopeEstimate",
        summary: "House calculator: U-value and EPS quantities for a build-up (mode=layers) or whole-house before/after heat loss (mode=renovation)",
        description: "GET lists material ids and full examples for both modes.",
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["mode"], properties: { mode: { type: "string", enum: ["layers", "renovation"] } }, additionalProperties: true } } } },
        responses: { "200": { description: "Estimate", content: { "application/json": { schema: { type: "object" } } } }, "400": { description: "Invalid input" } },
      },
    },
  },
  components: {
    schemas: {
      Estimate: {
        type: "object",
        properties: {
          result: { type: "object", description: "profiles_to_buy, profiles_by_length [{length_mm, count}], allowed_lengths_mm, profile_bought_m, windows, profile_needed_m, offcut_waste_percent, joints, joints_min_part_mm, whole_pieces_only (when joining was used), corner_layout (+ corner_layouts and recommended_corner_layout for M FRAME), supports_required / supports_cut for PRO/PRO+, u_value_w_m2k and system-specific fields" },
          recommended_purchase: { type: "object", description: "PRO/PRO+ only: lowest_waste_mix (every length sold mixed) and single_length (longest bar only), each with lengths_mm, profiles_by_length, profiles_to_buy, profile_bought_m, offcut_waste_percent, joints; plus mix_saves_profile_m" },
          parts_list: { type: "array", items: { type: "object", properties: { id: { type: "string" }, name: { type: "string" }, spec: { type: ["string", "null"] }, quantity: { type: ["integer", "null"], description: "null = the manufacturer manuals give no count; see note" }, unit: { type: "string" }, note: { type: ["string", "null"] } } } },
          cut_pieces: { type: "array", items: { type: "object" } },
          cutting_plan: { type: "array", items: { type: "object" }, description: "Identical bars grouped: count, stock (bar length mm), cuts, rest" },
          source: { type: "object" },
          disclaimer: { type: "string" },
        },
      },
    },
  },
};

export const Route = createFileRoute("/api/public/openapi.json")({
  server: {
    handlers: {
      GET: () => new Response(JSON.stringify(spec, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" } }),
    },
  },
});
