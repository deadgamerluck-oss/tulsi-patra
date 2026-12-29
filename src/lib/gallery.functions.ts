import { createServerFn } from "@tanstack/react-start";
import { publicDb } from "./content.server";
import { asL10n } from "./localized";
import type { GalleryAlbum, GalleryPhoto } from "./gallery";

/** Public gallery content. Private drafts are filtered by the database policies as well. */
export const getGallery = createServerFn({ method: "GET" }).handler(async (): Promise<GalleryAlbum[]> => {
  const db = publicDb();
  const [albums, photos] = await Promise.all([
    db.from("gallery_albums").select("id, slug, title, video_url, position, published").eq("published", true).order("position").order("id"),
    db.from("gallery_photos").select("id, album_id, asset_key, url, alt, width, height, position, published").eq("published", true).order("position").order("id"),
  ]);
  if (albums.error || photos.error) throw new Error("Could not load the gallery");
  const allPhotos = photos.data ?? [];
  return (albums.data ?? []).map((album) => ({
    id: album.id,
    slug: album.slug,
    title: asL10n(album.title),
    videoUrl: album.video_url,
    position: album.position,
    published: album.published,
    photos: allPhotos.filter((photo) => photo.album_id === album.id).map((photo): GalleryPhoto => ({
      id: photo.id,
      albumId: photo.album_id,
      assetKey: photo.asset_key,
      url: photo.url,
      alt: asL10n(photo.alt),
      width: photo.width,
      height: photo.height,
      position: photo.position,
      published: photo.published,
    })),
  }));
});
