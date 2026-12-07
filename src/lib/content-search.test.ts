import { describe, expect, it } from "vitest";
import { searchDocs, stripFrontMatter } from "./content-search";

const docs = [
  { key: "guide:a", group: "Kasulikku", label: "A", lang: "et", title: "Mis on EPS", description: "", body: "Polüstüreen on kerge. EPS polüstüreen." },
  { key: "guide:b", group: "Kasulikku", label: "B", lang: "ru", title: "XPS", description: "", body: "нет" },
];

describe("content search", () => {
  it("finds a word inside the Markdown, case-insensitive, with a count", () => {
    const hits = searchDocs(docs, "polüstüreen");
    expect(hits).toHaveLength(1);
    expect(hits[0]?.count).toBe(2);
  });
  it("ignores queries shorter than 2 characters", () => {
    expect(searchDocs(docs, "e")).toEqual([]);
  });
  it("strips front matter", () => {
    expect(stripFrontMatter("---\ntitle: x\n---\n\n# Hi")).toBe("# Hi");
  });
});
