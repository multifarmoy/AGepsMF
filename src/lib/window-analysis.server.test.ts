import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ maybeSingle: vi.fn(), select: vi.fn(), stream: vi.fn() }));
vi.mock("./ai/visitor-quota.server", () => ({ takeVisitorQuota: vi.fn(async () => null) }));
vi.mock("@lovable.dev/ai-gateway", async (original) => ({ ...await original<typeof import("@lovable.dev/ai-gateway")>(), streamResponse: mocks.stream }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => ({ select: mocks.select }) } }));
import { drawingWindows, PHOTO_LIMITS, runPhotoAnalysis } from "./window-analysis.server";

const position = { label: "A01", kind: "Aken", qty: 1, widthMm: 1437, heightMm: 1523, needsCheck: false, checkReason: "", page: 2, box: { x: 0.1, y: 0.2, w: 0.3, h: 0.4 } };

describe("window photo analysis availability privacy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.select.mockReturnValue({ eq: () => ({ maybeSingle: mocks.maybeSingle }) });
  });
  it("does not send private pause reasons to the public photo tool", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: { feature: "windows", reason: "Private provider billing detail" }, error: null });
    const result = await runPhotoAnalysis(new Request("https://estplast.ee"), { image: "", fileName: "photo.jpg", note: "" });
    expect(result).toEqual({ windows: [], warnings: [], error: "Fotode analüüs on ajutiselt peatatud." });
    expect(mocks.select).toHaveBeenCalledWith("feature");
  });
  it("keeps written unusual dimensions exactly rather than snapping them", () => {
    const result = drawingWindows({ positions: [position], summary: "" });
    expect(result.windows[0]?.width).toBe(1.437);
    expect(result.windows[0]?.height).toBe(1.523);
    expect(result.windows[0]?.page).toBe(2);
  });
  it("retains every physical unit in a repeated schedule row", () => {
    const result = drawingWindows({ positions: [{ ...position, qty: 12 }], summary: "" });
    expect(result.windows).toHaveLength(12);
    expect(new Set(result.windows.map((w) => w.id)).size).toBe(12);
  });
  it("retains estimated dimensions and the review reason", () => {
    const result = drawingWindows({ positions: [{ ...position, widthMm: 1400, heightMm: 1400, needsCheck: true, checkReason: "Foto hinnang" }], summary: "" });
    expect(result.windows[0]?.needsCheck).toBe(true);
    expect(result.windows[0]?.checkReason).toBe("Foto hinnang");
    expect(result.windows[0]?.width).toBe(1.4);
  });
  it("uses Studio's scan limits per file", () => {
    expect(PHOTO_LIMITS).toEqual({ perHour: 3, perDay: 6, siteDay: 300 });
  });
  it("passes optional dimension comments without requiring facade dimensions", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    mocks.stream.mockImplementation(async function* () {
      yield { type: "response.output_text.delta", delta: JSON.stringify({ positions: [position], summary: "" }) };
      yield { type: "response.completed" };
    });
    const result = await runPhotoAnalysis(new Request("https://estplast.ee"), { image: "data:image/png;base64,AAAA", fileName: "drawing.png", note: "Välisuks 2100 mm" });
    expect(result.windows).toHaveLength(1);
    const payload = mocks.stream.mock.calls[0]?.[0];
    expect(payload.input[0].content[0].text).toContain("Välisuks 2100 mm");
  });
});