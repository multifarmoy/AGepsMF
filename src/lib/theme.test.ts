import { describe, expect, it } from "vitest";
import { isTheme, nextTheme } from "./theme";

describe("visitor theme cycle", () => {
  it("cycles Light → Dark green → Carbon → Light", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("carbon");
    expect(nextTheme("carbon")).toBe("light");
  });

  it("accepts only the three saved theme names", () => {
    expect(isTheme("light")).toBe(true);
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("carbon")).toBe(true);
    expect(isTheme("blue")).toBe(false);
    expect(isTheme(null)).toBe(false);
  });
});
