import { createServerFn } from "@tanstack/react-start";
import { notFound, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { publicDb } from "./content.server";
import { asL10n, type L10n } from "./localized";
import { isVideoCollection } from "./library-format";
import { homeHeroPhoto } from "./home-hero";

const slug = z.string().min(1).max(120).regex(/^[a-z0-9-]+$/);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export type BookCard = { slug: string; section: string; title: L10n; subtitle: L10n; tone: string; externalUrl: string | null; chapters: number; videos: Video[]; videoOnly: boolean };
export type Video = { label: string; url: string };
export type ChapterLink = { slug: string; title: L10n; summary: L10n; group: L10n };
export type EventItem = { id: string; title: L10n; description: L10n; location: string; startsOn: string; endsOn: string | null; timeText: string; link: string | null };

function asVideos(value: unknown): Video[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v) => {
    if (!v || typeof v !== "object") return [];
    const o = v as Record<string, unknown>;
    const url = o["url"];
    const label = o["label"];
    return typeof url === "string" && /^https:\/\/(www\.youtube\.com|open\.spotify\.com)\/embed\//.test(url) ? [{ url, label: typeof label === "string" ? label : "" }] : [];
  });
}

export const listBooks = createServerFn({ method: "GET" }).handler(async (): Promise<BookCard[]> => {
  const { data, error } = await publicDb().from("books").select("slug, section, title, subtitle, cover_tone, external_url, videos, chapters(count), chapter_links:chapters(slug)").order("position");
  if (error) throw new Error("Could not load the library");
  return data.map((b) => ({
    slug: b.slug, section: b.section, title: asL10n(b.title), subtitle: asL10n(b.subtitle), tone: b.cover_tone, externalUrl: b.external_url,
    chapters: b.chapters[0]?.count ?? 0,
    videos: asVideos(b.videos), videoOnly: isVideoCollection(asVideos(b.videos), b.chapter_links, b.external_url),
  }));
});

export const getBook = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug }).parse(d))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: book, error } = await db.from("books").select("id, slug, section, title, subtitle, description, cover_tone, external_url, videos").eq("slug", data.slug).maybeSingle();
    if (error) throw new Error("Could not load the book");
    if (!book) throw notFound();
    const { data: chapters, error: chError } = await db.from("chapters").select("slug, title, summary, group_label").eq("book_id", book.id).order("position");
    if (chError) throw new Error("Could not load the chapters");
    if (isVideoCollection(asVideos(book.videos), chapters, book.external_url)) throw redirect({ to: "/watch", search: { collection: book.slug } });
    return {
      slug: book.slug, section: book.section, title: asL10n(book.title), subtitle: asL10n(book.subtitle), description: asL10n(book.description),
      tone: book.cover_tone, externalUrl: book.external_url, videos: asVideos(book.videos),
      chapters: chapters.map((c): ChapterLink => ({ slug: c.slug, title: asL10n(c.title), summary: asL10n(c.summary), group: asL10n(c.group_label) })),
    };
  });

export const getChapter = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ book: slug, chapter: slug }).parse(d))
  .handler(async ({ data }) => {
    const db = publicDb();
    const { data: book, error } = await db.from("books").select("id, slug, title, cover_tone, videos, external_url").eq("slug", data.book).maybeSingle();
    if (error) throw new Error("Could not load the book");
    if (!book) throw notFound();
    const { data: list, error: listError } = await db.from("chapters").select("slug, title").eq("book_id", book.id).order("position");
    if (listError) throw new Error("Could not load the chapters");
    if (isVideoCollection(asVideos(book.videos), list, book.external_url)) throw redirect({ to: "/watch", search: { collection: book.slug } });
    const index = list.findIndex((c) => c.slug === data.chapter);
    if (index < 0) throw notFound();
    const { data: chapter, error: chError } = await db.from("chapters").select("slug, title, summary, body").eq("book_id", book.id).eq("slug", data.chapter).maybeSingle();
    if (chError) throw new Error("Could not load the chapter");
    if (!chapter) throw notFound();
    const link = (i: number) => { const c = list[i]; return c ? { slug: c.slug, title: asL10n(c.title) } : null; };
    return {
      book: { slug: book.slug, title: asL10n(book.title), tone: book.cover_tone },
      chapter: { slug: chapter.slug, title: asL10n(chapter.title), summary: asL10n(chapter.summary), body: asL10n(chapter.body) },
      index, total: list.length, prev: link(index - 1), next: link(index + 1),
    };
  });

const eventCols = "id, title, description, location, starts_on, ends_on, time_text, link";
type EventRow = { id: string; title: unknown; description: unknown; location: string; starts_on: string; ends_on: string | null; time_text: string; link: string | null };
const toEvent = (e: EventRow): EventItem => ({ id: e.id, title: asL10n(e.title), description: asL10n(e.description), location: e.location, startsOn: e.starts_on, endsOn: e.ends_on, timeText: e.time_text, link: e.link });

/** Events newest first, with the server's date so the first render can split upcoming from earlier. */
export const listEvents = createServerFn({ method: "GET" }).handler(async (): Promise<{ today: string; events: EventItem[] }> => {
  const { data, error } = await publicDb().from("events").select(eventCols).order("starts_on", { ascending: false }).limit(200);
  if (error) throw new Error("Could not load events");
  return { today: new Date().toISOString().slice(0, 10), events: data.map(toEvent) };
});

/** The home banner photograph chosen by the manager; visitors may read only this public setting. */
export const getHomeHero = createServerFn({ method: "GET" }).handler(async (): Promise<number> => {
  const { data, error } = await publicDb().from("site_settings").select("value").eq("key", "home_hero").maybeSingle();
  if (error) throw new Error("Could not load the home banner");
  return homeHeroPhoto(data?.value);
});

/** Everything the top bar and popups need for the visitor's own calendar date. */
export const getChrome = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ day }).parse(d))
  .handler(async ({ data }) => {
    const db = publicDb();
    const [settings, note, today, next] = await Promise.all([
      db.from("site_settings").select("key, value"),
      db.from("day_notes").select("tithi, note").eq("day", data.day).maybeSingle(),
      db.from("events").select(eventCols).lte("starts_on", data.day).or(`ends_on.gte.${data.day},and(ends_on.is.null,starts_on.eq.${data.day})`).order("starts_on").limit(3),
      db.from("events").select(eventCols).gt("starts_on", data.day).order("starts_on").limit(1),
    ]);
    const value = (key: string): Record<string, unknown> => {
      const v = settings.data?.find((s) => s.key === key)?.value;
      return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
    };
    const popup = (key: string) => { const v = value(key); return { enabled: v["enabled"] !== false, title: asL10n(v["title"]), text: asL10n(v["text"]), delaySeconds: typeof v["delay_seconds"] === "number" ? v["delay_seconds"] : 25 }; };
    const bar = value("top_bar");
    return {
      topBar: { enabled: bar["enabled"] !== false, message: asL10n(bar["message"]) },
      subscribePopup: popup("subscribe_popup"),
      kathaPopup: popup("katha_popup"),
      tithi: asL10n(note.data?.tithi), festival: asL10n(note.data?.note),
      todayEvents: (today.data ?? []).map(toEvent),
      nextEvent: next.data?.[0] ? toEvent(next.data[0]) : null,
    };
  });

export const getMonthNotes = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ month: z.string().regex(/^\d{4}-\d{2}$/) }).parse(d))
  .handler(async ({ data }) => {
    const [y = 2000, m = 1] = data.month.split("-").map(Number);
    const end = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const { data: rows, error } = await publicDb().from("day_notes").select("day, tithi, note, art, details").gte("day", `${data.month}-01`).lte("day", `${data.month}-${String(end).padStart(2, "0")}`).order("day");
    if (error) throw new Error("Could not load the calendar");
    return rows.map((r) => ({ day: r.day, tithi: asL10n(r.tithi), note: asL10n(r.note), art: r.art, details: asL10n(r.details) }));
  });

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  name: z.string().trim().max(100).default(""),
  language: z.enum(["en", "hi", "gu"]),
  website: z.string().max(0).optional(),
});

export const subscribe = createServerFn({ method: "POST" })
  .inputValidator((d) => subscribeSchema.parse(d))
  .handler(async ({ data }) => {
    const { error } = await publicDb().from("subscribers").insert({ email: data.email, name: data.name, language: data.language });
    // An email that is already on the list counts as subscribed.
    if (error && error.code !== "23505") return { ok: false as const };
    return { ok: true as const };
  });
