import { describe, expect, it } from "vitest";
import { isCharacterBook, kidsCharacter, selectStorySlug } from "@/lib/kids-characters";

describe("children's character story selection", () => {
  it.each(["hanuman", "krishna", "ram", "ganesh", "shiva", "durga", "saraswati", "lakshmi", "radha", "kartikeya"])("opens the matching illustration and book for %s", (slug) => {
    expect(kidsCharacter(slug)?.slug).toBe(slug);
    expect(isCharacterBook(`kids-${slug}`)).toBe(true);
  });
  it("rejects unknown characters instead of substituting another deity", () => {
    expect(kidsCharacter("unknown")).toBeUndefined();
    expect(kidsCharacter("hanuman-extra")).toBeUndefined();
  });
  it.each(["the-sanatana-learning", "slokas-and-mantras", "hanuman-chalisa-for-kids", "bhagavad-geeta-for-children"])("keeps the main learning book %s separate from deity stories", (slug) => {
    expect(isCharacterBook(slug)).toBe(false);
  });
  it("opens the chosen event rather than always showing the introduction", () => {
    expect(selectStorySlug([{ slug: "story" }, { slug: "govardhan" }], "govardhan")).toBe("govardhan");
  });
  it("keeps old picture links and mistyped event links on the introduction", () => {
    const chapters = [{ slug: "govardhan" }, { slug: "story" }];
    expect(selectStorySlug(chapters)).toBe("story");
    expect(selectStorySlug(chapters, "unknown")).toBe("story");
  });
  it("uses the first published chapter if the introduction has been hidden", () => {
    expect(selectStorySlug([{ slug: "govardhan" }], "story")).toBe("govardhan");
    expect(selectStorySlug([])).toBeUndefined();
  });
});