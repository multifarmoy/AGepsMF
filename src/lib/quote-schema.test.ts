import { describe, expect, it } from "vitest";
import { quoteSchema } from "./quote-schema";

const request = { id: "ee343ba3-07c0-4776-9ec2-ec6ff58d4814", name: "Builder", email: "builder@example.com", phone: "", town: "Maardu", note: "", website: "", source: "calculator", calculation: { epsThicknessMm: 200, uBefore: 1.2, uAfter: 0.15 }, summary: "EPS 200 mm" };
describe("saved quote validation", () => {
  it("retains calculation and contact details", () => { const result = quoteSchema.parse(request); expect(result.calculation).toEqual({ epsThicknessMm: 200, uBefore: 1.2, uAfter: 0.15 }); expect(result.email).toBe("builder@example.com"); });
  it("rejects missing contact names and invalid email", () => { expect(quoteSchema.safeParse({ ...request, name: "" }).success).toBe(false); expect(quoteSchema.safeParse({ ...request, email: "invalid" }).success).toBe(false); });
  it("rejects bot-filled hidden fields", () => { expect(quoteSchema.safeParse({ ...request, website: "spam" }).success).toBe(false); });
});