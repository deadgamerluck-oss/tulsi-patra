import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";

export const getYouTubeFeed = createServerFn({ method: "GET" }).handler(async () => {
  const { fetchYouTubeFeed } = await import("./youtube.server");
  return fetchYouTubeFeed();
});

export const youtubeQuery = queryOptions({ queryKey: ["youtube", "latest"], queryFn: () => getYouTubeFeed(), staleTime: 60 * 60_000, retry: false });