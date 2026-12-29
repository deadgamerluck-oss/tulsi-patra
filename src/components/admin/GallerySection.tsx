import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ExternalLink, Pencil, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { slugify, uniqueSlug } from "@/lib/admin";
import { galleryPhotoSource, type GalleryAlbum, type GalleryPhoto } from "@/lib/gallery";
import { asL10n, type L10n } from "@/lib/localized";
import { ALBUM_PHOTOS, PHOTOS, type Photo } from "@/lib/photos";
import type { Lang } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AddTile, Editor, Field, Head, LangTabs, LText, Toggle, fail, failed, inputCls, saved, titleOf } from "./kit";

type AlbumForm = { id: string | null; slug: string; title: L10n; videoUrl: string; position: number; published: boolean };
type PhotoForm = { id: string | null; albumId: string; assetKey: string; url: string; alt: L10n; width: number; height: number; position: number; published: boolean };
type Choice = { key: string; label: string; photo: Photo };

const PHOTO_CHOICES: Choice[] = [
  ...PHOTOS.map((photo, index) => ({ key: `snehalji-${index + 1}`, label: `Snehal Ji photo ${index + 1}`, photo })),
  ...Object.entries(ALBUM_PHOTOS).flatMap(([album, photos]) => photos.map((photo, index) => ({ key: `${album}-${index + 1}`, label: `${album} photo ${index + 1}`, photo }))),
];

function blankAlbum(albums: GalleryAlbum[]): AlbumForm {
  return { id: null, slug: "", title: {}, videoUrl: "", position: Math.max(0, ...albums.map((album) => album.position)) + 1, published: true };
}
function blankPhoto(album: GalleryAlbum): PhotoForm {
  return { id: null, albumId: album.id, assetKey: "", url: "", alt: {}, width: 1200, height: 900, position: Math.max(0, ...album.photos.map((photo) => photo.position)) + 1, published: true };
}
function photoForm(photo: GalleryPhoto): PhotoForm {
  return { id: photo.id, albumId: photo.albumId, assetKey: photo.assetKey ?? "", url: photo.url ?? "", alt: photo.alt, width: photo.width, height: photo.height, position: photo.position, published: photo.published };
}
function albumForm(album: GalleryAlbum): AlbumForm {
  return { id: album.id, slug: album.slug, title: album.title, videoUrl: album.videoUrl ?? "", position: album.position, published: album.published };
}

function useAdminGallery() {
  return useQuery({ queryKey: ["admin-gallery"], queryFn: async (): Promise<GalleryAlbum[]> => {
    const [albums, photos] = await Promise.all([
      supabase.from("gallery_albums").select("id, slug, title, video_url, position, published").order("position").order("id"),
      supabase.from("gallery_photos").select("id, album_id, asset_key, url, alt, width, height, position, published").order("position").order("id"),
    ]);
    fail(albums.error); fail(photos.error);
    const allPhotos = photos.data ?? [];
    return (albums.data ?? []).map((album) => ({
      id: album.id, slug: album.slug, title: asL10n(album.title), videoUrl: album.video_url, position: album.position, published: album.published,
      photos: allPhotos.filter((photo) => photo.album_id === album.id).map((photo) => ({ id: photo.id, albumId: photo.album_id, assetKey: photo.asset_key, url: photo.url, alt: asL10n(photo.alt), width: photo.width, height: photo.height, position: photo.position, published: photo.published })),
    }));
  } });
}

export function GallerySection({ albumId, add }: { albumId: string | null; add: string | null }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useAdminGallery();
  const [albumEditor, setAlbumEditor] = useState<AlbumForm | null>(null);
  const [photoEditor, setPhotoEditor] = useState<PhotoForm | null>(null);
  const albums = query.data ?? [];
  const album = albumId ? albums.find((item) => item.id === albumId) : undefined;
  const refresh = () => { void queryClient.invalidateQueries({ queryKey: ["admin-gallery"] }); void queryClient.invalidateQueries({ queryKey: ["gallery"] }); };

  useEffect(() => {
    if (add !== "new" || !query.data) return;
    setAlbumEditor(blankAlbum(query.data));
    void navigate({ to: "/admin", search: { s: "gallery" }, replace: true });
  }, [add, query.data, navigate]);

  if (query.isPending) return <><Head title="Gallery" hint="Manage albums and photographs." back={{ label: "All sections", search: {} }} /><p className="mt-6 text-muted-foreground">Loading…</p></>;
  return (
    <>
      {album ? (
        <AlbumDetail album={album} onEdit={() => setAlbumEditor(albumForm(album))} onAddPhoto={() => setPhotoEditor(blankPhoto(album))} onEditPhoto={setPhotoEditor} />
      ) : (
        <>
          <Head title="Gallery" hint="Tap an album to add or change its photographs. New albums and photos appear on the website when shown." back={{ label: "All sections", search: {} }} />
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            <li><AddTile label="New album" onClick={() => setAlbumEditor(blankAlbum(albums))} className="aspect-square w-full" /></li>
            {albums.map((item) => <AlbumCard key={item.id} album={item} />)}
          </ul>
        </>
      )}
      {albumEditor ? <AlbumEditor initial={albumEditor} taken={albums.filter((item) => item.id !== albumEditor.id).map((item) => item.slug)} onClose={() => setAlbumEditor(null)} refresh={refresh} /> : null}
      {photoEditor ? <PhotoEditor initial={photoEditor} onClose={() => setPhotoEditor(null)} refresh={refresh} /> : null}
    </>
  );
}

function AlbumCard({ album }: { album: GalleryAlbum }) {
  const first = album.photos[0];
  const cover = first ? galleryPhotoSource(first) : null;
  return (
    <li>
      <Link to="/admin" search={{ s: "gallery", b: album.id }} className={cn("group block rounded-3xl border border-border bg-card p-3 transition hover:border-primary", album.published ? "" : "opacity-60")}>
        <span className="block aspect-square overflow-hidden rounded-2xl bg-muted">
          {cover ? <img src={cover.url} alt="" width={cover.width} height={cover.height} loading="lazy" className="size-full object-cover transition group-hover:scale-105" /> : <span className="grid size-full place-items-center p-4 text-center text-sm text-muted-foreground">No photos yet</span>}
        </span>
        <span className="mt-3 block line-clamp-2 font-semibold text-secondary">{titleOf(album.title, album.slug)}</span>
        <span className="mt-1 block text-sm text-muted-foreground">{album.photos.length} photos{album.published ? "" : " · hidden"}</span>
      </Link>
    </li>
  );
}

function AlbumDetail({ album, onEdit, onAddPhoto, onEditPhoto }: { album: GalleryAlbum; onEdit: () => void; onAddPhoto: () => void; onEditPhoto: (photo: PhotoForm) => void }) {
  return (
    <>
      <Head title={titleOf(album.title, album.slug)} hint={`${album.photos.length} photos${album.published ? "" : " · hidden from the website"}`} back={{ label: "All albums", search: { s: "gallery" } }}>
        <Button variant="outline" className="h-11" onClick={onEdit}><Pencil /> Edit album</Button>
        {album.published ? <Button asChild variant="outline" className="h-11"><Link to="/gallery" search={{ album: album.slug }} target="_blank"><ExternalLink /> See on the website</Link></Button> : null}
      </Head>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <li><AddTile label="Add a photo" onClick={onAddPhoto} className="aspect-square w-full" /></li>
        {album.photos.map((photo) => <PhotoCard key={photo.id} photo={photo} onEdit={() => onEditPhoto(photoForm(photo))} />)}
      </ul>
    </>
  );
}

function PhotoCard({ photo, onEdit }: { photo: GalleryPhoto; onEdit: () => void }) {
  const source = galleryPhotoSource(photo);
  return (
    <li>
      <button type="button" onClick={onEdit} className={cn("block w-full rounded-2xl border border-border bg-card p-2 text-left transition hover:border-primary", photo.published ? "" : "opacity-60")}>
        <span className="block aspect-square overflow-hidden rounded-xl bg-muted">
          {source ? <img src={source.url} alt="" width={source.width} height={source.height} loading="lazy" className="size-full object-cover" /> : <span className="grid size-full place-items-center p-3 text-center text-sm text-muted-foreground">Image unavailable</span>}
        </span>
        <span className="mt-2 block truncate text-sm font-medium text-secondary">{titleOf(photo.alt, `Photo ${photo.position}`)}</span>
        <span className="block text-xs text-muted-foreground">{photo.published ? "Shown" : "Hidden"}</span>
      </button>
    </li>
  );
}

function AlbumEditor({ initial, taken, onClose, refresh }: { initial: AlbumForm; taken: string[]; onClose: () => void; refresh: () => void }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [lang, setLang] = useState<Lang>("en");
  const save = useMutation({
    mutationFn: async (value: AlbumForm) => {
      const slug = value.slug || uniqueSlug(slugify(value.title.en ?? "") || "album", taken);
      const row = { slug, title: value.title, video_url: value.videoUrl.trim() || null, position: value.position, published: value.published, updated_at: new Date().toISOString() };
      if (value.id) { const { error } = await supabase.from("gallery_albums").update(row).eq("id", value.id); fail(error); return null; }
      const { data, error } = await supabase.from("gallery_albums").insert(row).select("id").single(); fail(error); return data?.id ?? null;
    },
    onSuccess: (newId) => { saved(); refresh(); onClose(); if (newId) void navigate({ to: "/admin", search: { s: "gallery", b: newId } }); },
    onError: failed,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("gallery_albums").delete().eq("id", id); fail(error); },
    onSuccess: () => { toast.success("Album removed."); refresh(); onClose(); void navigate({ to: "/admin", search: { s: "gallery" } }); }, onError: failed,
  });
  return (
    <Editor title={form.id ? "Edit album" : "New album"} hint="Write the album name and choose whether visitors can see it." onClose={onClose} actions={<>
      <Button className="h-11" disabled={save.isPending || Object.keys(form.title).length === 0} onClick={() => save.mutate(form)}><Save /> Save album</Button>
      {form.id ? <Button variant="destructive" className="h-11" disabled={remove.isPending} onClick={() => { if (form.id && window.confirm("Remove this album and all of its photos?")) remove.mutate(form.id); }}><Trash2 /> Remove album</Button> : null}
    </>}>
      <LangTabs lang={lang} onChange={setLang} />
      <LText label="Album name" lang={lang} value={form.title} onChange={(title) => setForm({ ...form, title })} />
      <Field label="Video link (optional)" hint="An Instagram or other public video page shown above the photos."><input type="url" value={form.videoUrl} onChange={(event) => setForm({ ...form, videoUrl: event.target.value })} className={inputCls} /></Field>
      <Toggle label="Show on the website" hint="Switch off to keep this album as a draft." checked={form.published} onChange={(published) => setForm({ ...form, published })} />
    </Editor>
  );
}

function PhotoEditor({ initial, onClose, refresh }: { initial: PhotoForm; onClose: () => void; refresh: () => void }) {
  const [form, setForm] = useState(initial);
  const [lang, setLang] = useState<Lang>("en");
  const save = useMutation({
    mutationFn: async (value: PhotoForm) => {
      const url = value.url.trim();
      if (!value.assetKey && !/^https:\/\//i.test(url)) throw new Error("image");
      const row = { album_id: value.albumId, asset_key: value.assetKey || null, url: value.assetKey ? null : url, alt: value.alt, width: value.width, height: value.height, position: value.position, published: value.published, updated_at: new Date().toISOString() };
      const { error } = value.id ? await supabase.from("gallery_photos").update(row).eq("id", value.id) : await supabase.from("gallery_photos").insert(row);
      fail(error);
    },
    onSuccess: () => { saved(); refresh(); onClose(); },
    onError: (error) => { if (error.message === "image") toast.error("Choose a supplied photograph or enter a secure https image link."); else failed(); },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("gallery_photos").delete().eq("id", id); fail(error); },
    onSuccess: () => { toast.success("Photo removed."); refresh(); onClose(); }, onError: failed,
  });
  const choose = (choice: Choice) => setForm({ ...form, assetKey: choice.key, url: "", width: choice.photo.width, height: choice.photo.height });
  return (
    <Editor title={form.id ? "Edit photo" : "Add a photo"} hint="Choose a supplied photograph or paste a secure image link. Direct uploads are unavailable until public storage is enabled." onClose={onClose} actions={<>
      <Button className="h-11" disabled={save.isPending || (!form.assetKey && !form.url.trim())} onClick={() => save.mutate(form)}><Save /> Save photo</Button>
      {form.id ? <Button variant="destructive" className="h-11" disabled={remove.isPending} onClick={() => { if (form.id && window.confirm("Remove this photo?")) remove.mutate(form.id); }}><Trash2 /> Remove photo</Button> : null}
    </>}>
      <Field label="Image link" hint="Use an https image address. Choosing a supplied photograph below replaces this link."><input type="url" value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value, assetKey: "" })} placeholder="https://…" className={inputCls} /></Field>
      <details className="rounded-2xl border border-border p-4" open={!form.id}>
        <summary className="cursor-pointer font-medium">Choose a supplied photograph</summary>
        <div className="mt-4 grid max-h-96 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5">
          {PHOTO_CHOICES.map((choice) => <button key={choice.key} type="button" aria-label={choice.label} aria-pressed={form.assetKey === choice.key} onClick={() => choose(choice)} className={cn("rounded-xl border p-1 transition hover:border-primary", form.assetKey === choice.key ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-border")}><img src={choice.photo.url} alt="" width={choice.photo.width} height={choice.photo.height} loading="lazy" className="aspect-square w-full rounded-lg object-cover" /></button>)}
        </div>
      </details>
      <LangTabs lang={lang} onChange={setLang} />
      <LText label="Caption or description (optional)" lang={lang} value={form.alt} onChange={(alt) => setForm({ ...form, alt })} />
      <Toggle label="Show on the website" hint="Switch off to keep this photo hidden." checked={form.published} onChange={(published) => setForm({ ...form, published })} />
    </Editor>
  );
}
