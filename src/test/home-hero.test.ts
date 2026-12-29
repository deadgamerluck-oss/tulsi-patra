import { describe, expect, it } from "vitest";
import { HOME_HERO_DEFAULT, HOME_HERO_PHOTOS, homeHeroPhoto } from "@/lib/home-hero";

describe("home banner photograph", () => {
  it("uses the open-hand portrait when no manager choice exists", () => {
    expect(homeHeroPhoto(null)).toBe(HOME_HERO_DEFAULT);
    expect(homeHeroPhoto({})).toBe(HOME_HERO_DEFAULT);
  });

  it("accepts every supplied stage photograph", () => {
    for (const n of HOME_HERO_PHOTOS) expect(homeHeroPhoto({ photo: n })).toBe(n);
  });

  it("rejects unknown or malformed choices", () => {
    expect(homeHeroPhoto({ photo: 25 })).toBe(HOME_HERO_DEFAULT);
    expect(homeHeroPhoto({ photo: "34" })).toBe(HOME_HERO_DEFAULT);
    expect(homeHeroPhoto({ photo: 34.5 })).toBe(HOME_HERO_DEFAULT);
  });
});
