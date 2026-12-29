import { describe, expect, it } from "vitest";
import { parseYouTubeFeed } from "@/lib/youtube-feed";

const entry = (id: string, date: string, title = "Ram &amp; Bhakti") => `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><published>${date}</published></entry>`;
const feed = (body: string) => `<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">${body}</feed>`;

describe("latest YouTube videos", () => {
  it("shows the six latest uploads, newest first, without duplicates", () => {
    const rows = Array.from({ length: 8 }, (_, i) => entry(`abcdefghij${i}`, `2026-12-${20 + i}T12:00:00Z`));
    const videos = parseYouTubeFeed(feed(rows.join("") + rows[7]));
    expect(videos).toHaveLength(6);
    expect(videos.map(v => v.id)).toEqual(["abcdefghij7", "abcdefghij6", "abcdefghij5", "abcdefghij4", "abcdefghij3", "abcdefghij2"]);
    expect(videos[0]?.title).toBe("Ram & Bhakti");
    expect(videos[0]?.url).toBe("https://www.youtube.com/watch?v=abcdefghij7");
  });
  it("handles a single upload and excludes invalid IDs or dates", () => {
    expect(parseYouTubeFeed(feed(entry("abcdefghij0", "2026-12-26")))).toHaveLength(1);
    expect(parseYouTubeFeed(feed(entry("javascript:bad", "2026-12-26") + entry("abcdefghij1", "wrong")))).toEqual([]);
  });
  it("rejects malformed and oversized responses instead of showing invented videos", () => {
    expect(() => parseYouTubeFeed("<feed>")).toThrow();
    expect(() => parseYouTubeFeed("x".repeat(256_001))).toThrow();
  });
});