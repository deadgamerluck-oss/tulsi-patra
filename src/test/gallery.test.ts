import { describe, expect, it } from "vitest";
import { galleryPhotoSource } from "@/lib/gallery";
import { PHOTOS } from "@/lib/photos";

describe("Gallery photo sources", () => {
  it("resolves supplied photographs by their stable asset key", () => {
    const source = galleryPhotoSource({ assetKey: "snehalji-1", url: null, width: 1, height: 1 });
    expect(source?.url).toBe(PHOTOS[0]?.url);
    expect(source?.width).toBe(1600);
  });

  it("uses a manager-added secure image link and its saved dimensions", () => {
    expect(galleryPhotoSource({ assetKey: null, url: "https://example.com/photo.jpg", width: 800, height: 600 })).toEqual({ url: "https://example.com/photo.jpg", width: 800, height: 600 });
  });

  it("does not invent an image for an unknown asset key", () => {
    expect(galleryPhotoSource({ assetKey: "unknown-1", url: null, width: 1200, height: 900 })).toBeNull();
  });
});
