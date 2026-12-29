import { describe, expect, it } from "vitest";
import { isVideoCollection } from "@/lib/library-format";

describe("video kathas are not books", () => {
  it("shows a recording with only an introduction as videos", () => {
    expect(isVideoCollection([{}], [{ slug: "introduction" }])).toBe(true);
  });
  it("shows recordings without chapters as videos", () => {
    expect(isVideoCollection([{}], [])).toBe(true);
  });
  it("keeps scripture chapters and PDF books readable", () => {
    expect(isVideoCollection([{}], [{ slug: "sarga-1" }])).toBe(false);
    expect(isVideoCollection([{}], [], "https://example.org/book.pdf")).toBe(false);
    expect(isVideoCollection([], [{ slug: "introduction" }])).toBe(false);
  });
});