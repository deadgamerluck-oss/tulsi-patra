import type { L10n } from "./localized";
import { ALBUM_PHOTOS, PHOTOS, type Photo } from "./photos";

export type GalleryPhoto = {
  id: string;
  albumId: string;
  assetKey: string | null;
  url: string | null;
  alt: L10n;
  width: number;
  height: number;
  position: number;
  published: boolean;
};
export type GalleryAlbum = {
  id: string;
  slug: string;
  title: L10n;
  videoUrl: string | null;
  position: number;
  published: boolean;
  photos: GalleryPhoto[];
};

const ALBUMS: Record<string, readonly Photo[]> = ALBUM_PHOTOS;

/** Existing supplied photographs keep their build-time asset URLs; manager-added links use their saved URL. */
export function galleryPhotoSource(photo: Pick<GalleryPhoto, "assetKey" | "url" | "width" | "height">): Photo | null {
  if (photo.url) return { url: photo.url, width: photo.width, height: photo.height };
  const match = /^(snehalji|chitralekha|sarveshwar|shivjyotishanand|yagya)-(\d+)$/.exec(photo.assetKey ?? "");
  const album = match?.[1];
  const number = match?.[2];
  if (!album || !number) return null;
  const index = Number(number) - 1;
  if (!Number.isInteger(index) || index < 0) return null;
  return album === "snehalji" ? PHOTOS[index] ?? null : ALBUMS[album]?.[index] ?? null;
}
