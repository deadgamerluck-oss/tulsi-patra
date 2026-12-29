import { parseYouTubeFeed, YOUTUBE_CHANNEL_ID, type YouTubeFeed } from "./youtube-feed";

/** HTTP cache survives requests on the published site; never cache in module memory. */
export async function fetchYouTubeFeed(): Promise<YouTubeFeed> {
  const cache = (globalThis as typeof globalThis & { caches?: CacheStorage & { default?: Cache } }).caches?.default;
  const key = new Request(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}&tulsipatra=1`);
  let previous: YouTubeFeed | null = null;
  if (cache) {
    try {
      const hit = await cache.match(key);
      if (hit) previous = await hit.json() as YouTubeFeed;
      if (previous?.checkedAt && Date.now() - Date.parse(previous.checkedAt) < 60 * 60_000) return previous;
    } catch { /* A cache failure must not prevent a public feed read. */ }
  }
  try {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`YouTube feed returned ${response.status}`);
    const videos = parseYouTubeFeed(await response.text());
    if (!videos.length) throw new Error("YouTube feed has no videos");
    const result: YouTubeFeed = { videos, checkedAt: new Date().toISOString(), unavailable: false };
    if (cache) {
      try { await cache.put(key, Response.json(result, { headers: { "Cache-Control": "public, max-age=604800" } })); } catch { /* Feed remains usable without the cache. */ }
    }
    return result;
  } catch (error) {
    console.warn("Could not refresh the public YouTube feed", error instanceof Error ? error.message : "Unknown failure");
    return { videos: previous?.videos ?? [], checkedAt: previous?.checkedAt ?? null, unavailable: true };
  }
}