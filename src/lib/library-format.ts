/** An introduction accompanies a recording; it is not a scripture chapter. */
export function isVideoCollection(videos: readonly unknown[], chapters: readonly { slug: string }[], externalUrl?: string | null) {
  return !externalUrl && videos.length > 0 && chapters.every((chapter) => chapter.slug === "introduction");
}