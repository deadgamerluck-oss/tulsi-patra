import { KIDS_DIVINE_FRIENDS } from "./photos";

/** Only the illustrated friends have character pages; book content remains manager-editable. */
export function kidsCharacter(slug: string) {
  return KIDS_DIVINE_FRIENDS.find((friend) => friend.slug === slug);
}

export function isCharacterBook(slug: string) {
  return KIDS_DIVINE_FRIENDS.some((friend) => slug === `kids-${friend.slug}`);
}

/** Keep story choices in the URL, falling back safely when a link is old or mistyped. */
export function selectStorySlug(chapters: readonly { slug: string }[], requested?: string) {
  if (requested && chapters.some((chapter) => chapter.slug === requested)) return requested;
  return chapters.find((chapter) => chapter.slug === "story")?.slug ?? chapters[0]?.slug;
}
