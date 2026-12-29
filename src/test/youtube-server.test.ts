import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchYouTubeFeed } from "@/lib/youtube.server";
import type { YouTubeFeed } from "@/lib/youtube-feed";

afterEach(() => vi.unstubAllGlobals());

const saved: YouTubeFeed = { videos: [{ id: "abcdefghij0", title: "Ram Katha", published: "2026-12-26T00:00:00.000Z", url: "https://www.youtube.com/watch?v=abcdefghij0", thumbnail: "https://i.ytimg.com/vi/abcdefghij0/hqdefault.jpg" }], checkedAt: "2020-01-01T00:00:00.000Z", unavailable: false };

describe("economical YouTube refresh", () => {
  it("reuses an hourly HTTP cache without another YouTube request", async () => {
    const current = { ...saved, checkedAt: new Date().toISOString() };
    vi.stubGlobal("caches", { default: { match: vi.fn().mockResolvedValue(Response.json(current)) } });
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await fetchYouTubeFeed()).toEqual(current);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("keeps saved videos when YouTube is temporarily unavailable", async () => {
    vi.stubGlobal("caches", { default: { match: vi.fn().mockResolvedValue(Response.json(saved)) } });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status: 503 })));
    expect(await fetchYouTubeFeed()).toEqual({ ...saved, unavailable: true });
  });
  it("returns an honest empty fallback on a first failed request", async () => {
    vi.stubGlobal("caches", undefined);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
    expect(await fetchYouTubeFeed()).toEqual({ videos: [], checkedAt: null, unavailable: true });
  });
});