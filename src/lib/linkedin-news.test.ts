import { describe, expect, it } from "vitest";
import { news } from "@/content/news";
import { linkedinPosts } from "@/content/linkedin-posts";

describe("LinkedIn posts in news", () => {
  it("includes the supplied foundation post dated 2026-11-30 in the news", () => {
    expect(linkedinPosts[0]?.date).toBe("2026-11-30");
    expect(linkedinPosts[0]?.linkedin).toContain("activity-7533060073418289152-Cl6b");
    for (const p of linkedinPosts) expect(news).toContain(p);
  });
  it("every post links back to its LinkedIn original and uses local or hosted asset images", () => {
    for (const p of linkedinPosts) {
      expect(p.linkedin).toMatch(/^https:\/\/www\.linkedin\.com\/posts\/estplasttootmine_/);
      if (p.image) expect(p.image).toMatch(/^\/(?:images\/uudised\/|__l5e\/assets-v1\/)/);
    }
  });
});
