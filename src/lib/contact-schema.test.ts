import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact-schema";

const valid = {
  id: "5f1f2c3a-7c2d-4c1e-9b8a-2f4d6a8b0c1d",
  name: "Test Ehitus OÜ",
  email: "test@example.ee",
  phone: "+372 5000 0000",
  message: "Soovin pakkumist EPS 100 plaatidele.",
  website: "",
};

describe("contactSchema", () => {
  it("accepts a valid enquiry", () => {
    expect(contactSchema.parse(valid).email).toBe("test@example.ee");
  });
  it("rejects empty name and message", () => {
    expect(() => contactSchema.parse({ ...valid, name: " " })).toThrow();
    expect(() => contactSchema.parse({ ...valid, message: "" })).toThrow();
  });
  it("rejects invalid email", () => {
    expect(() => contactSchema.parse({ ...valid, email: "not-an-email" })).toThrow();
  });
  it("rejects filled honeypot", () => {
    expect(() => contactSchema.parse({ ...valid, website: "https://spam.example" })).toThrow();
  });
  it("rejects overlong fields", () => {
    expect(() => contactSchema.parse({ ...valid, message: "x".repeat(3001) })).toThrow();
    expect(() => contactSchema.parse({ ...valid, email: `${"a".repeat(250)}@e.ee` })).toThrow();
  });
});
