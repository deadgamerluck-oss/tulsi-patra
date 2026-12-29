import { describe, expect, it } from "vitest";
import { toEmbed, uniqueSlug } from "@/lib/admin";

describe("video links pasted in the manager", () => {
  it("accepts ordinary YouTube links in every common form", () => {
    const want = "https://www.youtube.com/embed/ptM9OkVsGbg";
    expect(toEmbed("https://youtu.be/ptM9OkVsGbg")).toBe(want);
    expect(toEmbed("https://www.youtube.com/watch?v=ptM9OkVsGbg&t=10s")).toBe(want);
    expect(toEmbed("https://www.youtube.com/live/ptM9OkVsGbg")).toBe(want);
    expect(toEmbed(want)).toBe(want);
  });
  it("accepts Spotify links", () => {
    expect(toEmbed("https://open.spotify.com/show/2xrwfcQsUZW94G4mwcgLys?si=abc")).toBe("https://open.spotify.com/embed/show/2xrwfcQsUZW94G4mwcgLys");
  });
  it("refuses anything else", () => {
    expect(toEmbed("https://example.com/watch?v=ptM9OkVsGbg")).toBeNull();
    expect(toEmbed("http://youtu.be/ptM9OkVsGbg")).toBeNull();
    expect(toEmbed("not a link")).toBeNull();
  });
});

describe("web address names made for new books and pages", () => {
  it("never reuses a name already taken", () => {
    expect(uniqueSlug("shiv-chalisa", [])).toBe("shiv-chalisa");
    expect(uniqueSlug("shiv-chalisa", ["shiv-chalisa", "shiv-chalisa-2"])).toBe("shiv-chalisa-3");
  });
});
