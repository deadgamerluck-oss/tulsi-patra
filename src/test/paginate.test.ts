import { describe, expect, it } from "vitest";
import { paginate } from "@/lib/paginate";

const para = (n: number) => `Paragraph ${n}. ` + "The katha continues with devotion and care. ".repeat(6).trim();

describe("book pages", () => {
  it("keeps every block of the chapter, in order", () => {
    const text = Array.from({ length: 30 }, (_, i) => para(i)).join("\n\n");
    const pages = paginate(text);
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.join("\n\n")).toBe(text);
  });

  it("never leaves a heading as the last line of a page", () => {
    const text = Array.from({ length: 40 }, (_, i) => (i % 3 === 0 ? `## Heading ${i}` : para(i))).join("\n\n");
    for (const page of paginate(text).slice(0, -1)) {
      expect(page.split("\n\n").at(-1)?.startsWith("#")).toBe(false);
    }
  });

  it("gives a picture a page of its own", () => {
    const pages = paginate(`${para(1)}\n\n![Maa Shailputri](/a.jpg)\n\n${para(2)}`);
    expect(pages).toEqual([para(1), "![Maa Shailputri](/a.jpg)", para(2)]);
  });

  it("keeps a verse together on one page", () => {
    const verse = "जय हनुमान ज्ञान गुन सागर।\nजय कपीस तिहुं लोक उजागर।।";
    const text = Array.from({ length: 60 }, () => verse).join("\n\n");
    for (const page of paginate(text)) {
      for (const block of page.split("\n\n")) expect(block).toBe(verse);
    }
  });

  it("flows one very long paragraph across pages without losing text", () => {
    const long = "This sentence is part of a single long paragraph about dharma. ".repeat(80).trim();
    const pages = paginate(long);
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.join(" ").replace(/\s+/g, " ")).toBe(long);
  });

  it("returns one empty page for an empty chapter", () => {
    expect(paginate("")).toEqual([""]);
  });
});
