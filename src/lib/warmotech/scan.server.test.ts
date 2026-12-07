import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ maybeSingle: vi.fn(), select: vi.fn(), generate: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ select: mocks.select }) },
}));
vi.mock("@lovable.dev/ai-gateway", () => ({
  generateResponse: mocks.generate,
  GatewayError: class extends Error {},
  PaymentRequiredError: class extends Error {},
  PermissionDeniedError: class extends Error {},
  RateLimitError: class extends Error {},
}));
import { runScan } from "./scan.server";

describe("scanner availability privacy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.select.mockReturnValue({ eq: () => ({ maybeSingle: mocks.maybeSingle }) });
  });
  it("returns only a paused code even when a private reason exists", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: { feature: "warmotech-scan", reason: "Private billing diagnostic" }, error: null });
    const result = await runScan(new Request("https://estplast.ee"), { text: "W1 1200 x 1500, qty 2", note: "", lang: "en" });
    expect(result).toEqual({ openings: [], notes: "", error: "paused", code: "paused" });
    expect(mocks.select).toHaveBeenCalledWith("feature");
    expect(mocks.generate).not.toHaveBeenCalled();
  });
  it("fails closed without returning availability-query diagnostics", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: { message: "Private database diagnostic" } });
    expect(await runScan(new Request("https://estplast.ee"), { text: "W1 1200 x 1500", note: "", lang: "et" }))
      .toEqual({ openings: [], notes: "", error: "failed", code: "failed" });
    expect(mocks.generate).not.toHaveBeenCalled();
  });
});