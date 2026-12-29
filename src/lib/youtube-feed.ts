import { XMLParser, XMLValidator } from "fast-xml-parser";

export const YOUTUBE_CHANNEL_ID = "UCQIa5oXKwlxajtfxrQNA7zA";
export type YouTubeVideo = { id: string; title: string; published: string; url: string; thumbnail: string };
export type YouTubeFeed = { videos: YouTubeVideo[]; checkedAt: string | null; unavailable: boolean };

/** Only the six newest valid public entries; links are built from validated IDs. */
export function parseYouTubeFeed(xml: string): YouTubeVideo[] {
  if (xml.length > 256_000 || XMLValidator.validate(xml) !== true) throw new Error("Invalid YouTube feed");
  const parsed = new XMLParser({ ignoreAttributes: true, processEntities: true }).parse(xml);
  if (!parsed?.feed) throw new Error("Missing YouTube feed");
  const entries: unknown[] = Array.isArray(parsed.feed.entry) ? parsed.feed.entry : parsed.feed.entry ? [parsed.feed.entry] : [];
  const seen = new Set<string>();
  return entries.flatMap((entry): YouTubeVideo[] => {
    if (!entry || typeof entry !== "object") return [];
    const row = entry as Record<string, unknown>;
    const id = row["yt:videoId"], title = row["title"], published = row["published"];
    if (typeof id !== "string" || !/^[\w-]{11}$/.test(id) || seen.has(id) || typeof title !== "string" || !title.trim() || typeof published !== "string" || !Number.isFinite(Date.parse(published))) return [];
    seen.add(id);
    return [{ id, title: title.trim().slice(0, 500), published: new Date(published).toISOString(), url: `https://www.youtube.com/watch?v=${id}`, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` }];
  }).sort((a, b) => b.published.localeCompare(a.published)).slice(0, 6);
}