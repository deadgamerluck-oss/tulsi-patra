import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ExternalLink, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BookCover } from "@/components/site/BookCover";
import { supabase } from "@/integrations/supabase/client";
import { slugify, toEmbed, uniqueSlug } from "@/lib/admin";
import { asL10n, type L10n } from "@/lib/localized";
import { SECTIONS, type Lang, type Section } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AddTile, Chips, Editor, Field, Head, LangTabs, LText, Toggle, fail, failed, inputCls, saved, titleOf } from "./kit";

const TONES = ["maroon", "saffron", "crimson", "gold", "indigo", "green"] as const;
const SHELF: Record<Section, { name: string; page: string }> = {
  ramayan: { name: "Ramayan", page: "chapter" },
  katha: { name: "Katha", page: "chapter" },
  chalisa: { name: "Chalisa", page: "chalisa" },
  aarti: { name: "Aarti", page: "aarti" },
  stuti: { name: "Stuti", page: "stuti" },
  knowledge: { name: "Knowledge", page: "article" },
  kids: { name: "Kids", page: "page" },
};
const shelfOf = (section: string) => SHELF[SECTIONS.find((s) => s === section) ?? "knowledge"];

type VideoForm = { label: string; url: string };
type BookForm = { id: string | null; slug: string; section: string; title: L10n; subtitle: L10n; description: L10n; cover_tone: string; external_url: string; videos: VideoForm[]; position: number; published: boolean };
type ChapterForm = { id: string | null; slug: string; position: number; group_label: L10n; title: L10n; summary: L10n; body: L10n; published: boolean };

function asVideos(value: unknown): VideoForm[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v) => {
    if (!v || typeof v !== "object") return [];
    const o = v as Record<string, unknown>;
    const url = o["url"], label = o["label"];
    return typeof url === "string" ? [{ url, label: typeof label === "string" ? label : "" }] : [];
  });
}

export function useAdminBooks() {
  return useQuery({ queryKey: ["admin-books"], queryFn: async () => {
    const { data, error } = await supabase.from("books").select("id, slug, section, title, subtitle, description, cover_tone, external_url, videos, position, published, chapters(count)").order("position");
    fail(error);
    return data ?? [];
  } });
}
type BookRow = NonNullable<ReturnType<typeof useAdminBooks>["data"]>[number];
const toForm = (b: BookRow): BookForm => ({ id: b.id, slug: b.slug, section: b.section, title: asL10n(b.title), subtitle: asL10n(b.subtitle), description: asL10n(b.description), cover_tone: b.cover_tone, external_url: b.external_url ?? "", videos: asVideos(b.videos), position: b.position, published: b.published });

function useRefresh() {
  const queryClient = useQueryClient();
  return () => { for (const key of ["admin-books", "admin-chapters", "admin-counts", "books", "book", "chapter"]) void queryClient.invalidateQueries({ queryKey: [key] }); };
}

export function BooksSection({ bookId, add }: { bookId: string | null; add: string | null }) {
  const books = useAdminBooks();
  if (books.isPending) return <p className="mt-10 text-muted-foreground">Loading the books…</p>;
  const list = books.data ?? [];
  const book = bookId ? list.find((b) => b.id === bookId) : undefined;
  return book ? <BookDetail book={book} books={list} add={add === "new"} /> : <Shelves books={list} add={add === "book"} />;
}

/* ---------- All books, as covers ---------- */
function Shelves({ books, add }: { books: BookRow[]; add: boolean }) {
  const navigate = useNavigate();
  const [shelf, setShelf] = useState<"all" | Section>("all");
  const [form, setForm] = useState<BookForm | null>(null);
  const blank = (): BookForm => ({ id: null, slug: "", section: shelf === "all" ? "knowledge" : shelf, title: {}, subtitle: {}, description: {}, cover_tone: "maroon", external_url: "", videos: [], position: Math.max(0, ...books.map((b) => b.position)) + 10, published: true });
  useEffect(() => {
    if (!add) return;
    setForm({ id: null, slug: "", section: "knowledge", title: {}, subtitle: {}, description: {}, cover_tone: "maroon", external_url: "", videos: [], position: Math.max(0, ...books.map((b) => b.position)) + 10, published: true });
    void navigate({ to: "/admin", search: { s: "books" }, replace: true });
  }, [add, books, navigate]);
  const shown = shelf === "all" ? books : books.filter((b) => b.section === shelf);
  return (
    <>
      <Head title="Books and scriptures" hint="Tap a book to open it and add or change its pages." back={{ label: "All sections", search: {} }} />
      <div className="mt-6"><Chips label="Shelf" value={shelf} onChange={setShelf} options={[{ value: "all", label: "All" }, ...SECTIONS.map((s) => ({ value: s, label: SHELF[s].name }))]} /></div>
      <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        <li><AddTile label="New book" onClick={() => setForm(blank())} className="aspect-[5/7] w-full" /></li>
        {shown.map((b) => (
          <li key={b.id}>
            <Link to="/admin" search={{ s: "books", b: b.id }} className="group block">
              <BookCover title={titleOf(b.title, b.slug)} tone={b.cover_tone} imprint="Tulsipatra" className={cn("transition group-hover:-translate-y-1", b.published ? "" : "opacity-50")} />
              <span className="mt-3 block truncate font-semibold text-secondary">{titleOf(b.title, b.slug)}</span>
              <span className="block text-sm text-muted-foreground">{shelfOf(b.section).name} · {b.external_url ? "PDF" : `${b.chapters[0]?.count ?? 0} pages`}{b.published ? "" : " · hidden"}</span>
            </Link>
          </li>
        ))}
      </ul>
      {form ? <BookEditor initial={form} taken={books.map((b) => b.slug)} onClose={() => setForm(null)} /> : null}
    </>
  );
}

/* ---------- One book and its pages ---------- */
function BookDetail({ book, books, add }: { book: BookRow; books: BookRow[]; add: boolean }) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [chapter, setChapter] = useState<ChapterForm | null>(null);
  const [find, setFind] = useState("");
  const page = shelfOf(book.section).page;
  const chapters = useQuery({ queryKey: ["admin-chapters", book.id], queryFn: async () => { const { data, error } = await supabase.from("chapters").select("id, slug, position, title, published").eq("book_id", book.id).order("position"); fail(error); return data ?? []; } });
  const list = chapters.data;
  const blank = (): ChapterForm => ({ id: null, slug: "", position: Math.max(0, ...(list ?? []).map((c) => c.position)) + 1, group_label: {}, title: {}, summary: {}, body: {}, published: true });
  useEffect(() => {
    if (!add || !list) return;
    setChapter({ id: null, slug: "", position: Math.max(0, ...list.map((c) => c.position)) + 1, group_label: {}, title: {}, summary: {}, body: {}, published: true });
    void navigate({ to: "/admin", search: { s: "books", b: book.id }, replace: true });
  }, [add, list, book.id, navigate]);
  const open = useMutation({
    mutationFn: async (id: string) => { const { data, error } = await supabase.from("chapters").select("*").eq("id", id).single(); fail(error); return data; },
    onSuccess: (c) => { if (c) setChapter({ id: c.id, slug: c.slug, position: c.position, group_label: asL10n(c.group_label), title: asL10n(c.title), summary: asL10n(c.summary), body: asL10n(c.body), published: c.published }); },
    onError: () => toast.error("This page could not be opened."),
  });
  const q = find.trim().toLowerCase();
  const shown = (list ?? []).filter((c) => q === "" || Object.values(asL10n(c.title)).some((t) => t.toLowerCase().includes(q)));
  return (
    <>
      <Head title={titleOf(book.title, book.slug)} hint={`${shelfOf(book.section).name} shelf${book.published ? "" : " · hidden from the website"}`} back={{ label: "All books", search: { s: "books" } }}>
        <Button variant="outline" className="h-11" onClick={() => setEditing(true)}><Pencil /> Edit book details</Button>
        {book.published ? <Button asChild variant="outline" className="h-11"><Link to="/library/$book" params={{ book: book.slug }} target="_blank"><ExternalLink /> See on the website</Link></Button> : null}
      </Head>
      {book.external_url ? (
        <p className="mt-6 rounded-2xl border border-border bg-card p-5 text-muted-foreground">This book opens as a PDF, so it has no pages here. Change the PDF link under "Edit book details".</p>
      ) : (
        <>
          {(list?.length ?? 0) > 12 ? <div className="mt-6 max-w-md"><Field label={`Find a ${page}`}><input type="search" value={find} onChange={(e) => setFind(e.target.value)} className={inputCls} /></Field></div> : null}
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <li><AddTile label={`Add a ${page}`} onClick={() => setChapter(blank())} className="h-full min-h-20 w-full grid-cols-[auto_minmax(0,1fr)] justify-items-start text-left" /></li>
            {shown.map((c) => (
              <li key={c.id}>
                <button type="button" disabled={open.isPending} onClick={() => open.mutate(c.id)} className={cn("grid h-full min-h-20 w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary", c.published ? "" : "opacity-60")}>
                  <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-lg font-semibold text-primary">{c.position}</span>
                  <span className="min-w-0"><span className="line-clamp-2 font-semibold text-secondary">{titleOf(c.title, c.slug)}</span>{c.published ? null : <span className="text-sm text-muted-foreground">Hidden</span>}</span>
                </button>
              </li>
            ))}
          </ul>
          {chapters.isPending ? <p className="mt-6 text-muted-foreground">Loading…</p> : null}
        </>
      )}
      {editing ? <BookEditor initial={toForm(book)} taken={books.filter((b) => b.id !== book.id).map((b) => b.slug)} onClose={() => setEditing(false)} /> : null}
      {chapter ? <ChapterEditor bookId={book.id} page={page} initial={chapter} taken={(list ?? []).filter((c) => c.id !== chapter.id).map((c) => c.slug)} onClose={() => setChapter(null)} /> : null}
    </>
  );
}

function BookEditor({ initial, taken, onClose }: { initial: BookForm; taken: string[]; onClose: () => void }) {
  const navigate = useNavigate();
  const refresh = useRefresh();
  const [form, setForm] = useState(initial);
  const [lang, setLang] = useState<Lang>("en");
  const set = (patch: Partial<BookForm>) => setForm((f) => ({ ...f, ...patch }));
  const save = useMutation({
    mutationFn: async (f: BookForm) => {
      const videos = f.videos.filter((v) => v.url.trim() !== "").map((v) => ({ label: v.label.trim(), url: toEmbed(v.url) }));
      if (videos.some((v) => v.url === null)) throw new Error("video");
      const slug = f.slug || uniqueSlug(slugify(f.title.en ?? "") || "book", taken);
      const row = { slug, section: f.section, title: f.title, subtitle: f.subtitle, description: f.description, cover_tone: f.cover_tone, external_url: f.external_url.trim() || null, videos: videos.map((v) => ({ label: v.label, url: v.url ?? "" })), position: f.position, published: f.published, updated_at: new Date().toISOString() };
      if (f.id) { const { error } = await supabase.from("books").update(row).eq("id", f.id); fail(error); return null; }
      const { data, error } = await supabase.from("books").insert(row).select("id").single(); fail(error); return data?.id ?? null;
    },
    onSuccess: (newId) => { saved(); refresh(); onClose(); if (newId) void navigate({ to: "/admin", search: { s: "books", b: newId } }); },
    onError: (e) => { if (e.message === "video") toast.error("One video link was not recognised. Paste a YouTube or Spotify link."); else failed(); },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("books").delete().eq("id", id); fail(error); },
    onSuccess: () => { toast.success("Book removed."); refresh(); onClose(); void navigate({ to: "/admin", search: { s: "books" } }); }, onError: failed,
  });
  const hasTitle = Object.keys(form.title).length > 0;
  return (
    <Editor title={form.id ? "Book details" : "New book"} hint="Write the name, pick a shelf and a cover colour, then save." onClose={onClose} actions={<>
      <Button className="h-11" disabled={save.isPending || !hasTitle} onClick={() => save.mutate(form)}><Save /> Save book</Button>
      {form.id ? <Button variant="destructive" className="h-11" disabled={remove.isPending} onClick={() => { if (form.id && window.confirm("Remove this book and all of its pages?")) remove.mutate(form.id); }}><Trash2 /> Remove book</Button> : null}
    </>}>
      <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-5">
        <BookCover title={titleOf(form.title, "Title")} tone={form.cover_tone} imprint="Tulsipatra" />
        <div className="grid gap-4">
          <div>
            <p className="font-medium">Cover colour</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TONES.map((t) => <button key={t} type="button" aria-label={t} aria-pressed={form.cover_tone === t} data-tone={t} onClick={() => set({ cover_tone: t })} className={cn("book-cover size-10 rounded-full border-2", form.cover_tone === t ? "border-foreground" : "border-transparent")} />)}
            </div>
          </div>
        </div>
      </div>
      <div>
        <p className="mb-2 font-medium">Shelf</p>
        <Chips label="Shelf" value={SECTIONS.find((s) => s === form.section) ?? "knowledge"} onChange={(v) => set({ section: v })} options={SECTIONS.map((s) => ({ value: s, label: SHELF[s].name }))} />
      </div>
      <LangTabs lang={lang} onChange={setLang} />
      <LText label="Name of the book" lang={lang} value={form.title} onChange={(v) => set({ title: v })} />
      <LText label="Small line under the name (optional)" lang={lang} value={form.subtitle} onChange={(v) => set({ subtitle: v })} />
      <LText label="About this book (optional)" lang={lang} value={form.description} onChange={(v) => set({ description: v })} rows={3} />
      <Toggle label="Show on the website" hint="Switch off to keep it as a draft." checked={form.published} onChange={(v) => set({ published: v })} />
      <div className="grid gap-3">
        <p className="font-medium">Videos shown with this book (optional)</p>
        {form.videos.map((v, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 rounded-2xl border border-border p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Name"><input value={v.label} onChange={(e) => set({ videos: form.videos.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} className={inputCls} /></Field>
              <Field label="YouTube or Spotify link"><input type="url" value={v.url} onChange={(e) => set({ videos: form.videos.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} className={inputCls} /></Field>
            </div>
            <Button variant="ghost" size="icon" className="size-11" aria-label="Remove this video" onClick={() => set({ videos: form.videos.filter((_, j) => j !== i) })}><X /></Button>
          </div>
        ))}
        <div><Button variant="outline" className="h-11" onClick={() => set({ videos: [...form.videos, { label: "", url: "" }] })}><Plus /> Add a video</Button></div>
      </div>
      <details className="rounded-2xl border border-border p-4">
        <summary className="cursor-pointer font-medium">More options</summary>
        <div className="mt-4 grid gap-4">
          <Field label="PDF link" hint="Only for a book that opens as a PDF instead of pages."><input type="url" value={form.external_url} onChange={(e) => set({ external_url: e.target.value })} className={inputCls} /></Field>
          <Field label="Place on the shelf" hint="Smaller numbers come first."><input type="number" value={form.position} onChange={(e) => set({ position: Number(e.target.value) || 0 })} className={`${inputCls} max-w-40`} /></Field>
        </div>
      </details>
    </Editor>
  );
}

function ChapterEditor({ bookId, page, initial, taken, onClose }: { bookId: string; page: string; initial: ChapterForm; taken: string[]; onClose: () => void }) {
  const refresh = useRefresh();
  const [form, setForm] = useState(initial);
  const [lang, setLang] = useState<Lang>(initial.body.en || !initial.body.hi ? (initial.id ? "en" : "hi") : "hi");
  const set = (patch: Partial<ChapterForm>) => setForm((f) => ({ ...f, ...patch }));
  const save = useMutation({
    mutationFn: async (f: ChapterForm) => {
      const slug = f.slug || uniqueSlug(slugify(f.title.en ?? "") || `page-${f.position}`, taken);
      const row = { book_id: bookId, slug, position: f.position, group_label: f.group_label, title: f.title, summary: f.summary, body: f.body, published: f.published, updated_at: new Date().toISOString() };
      const { error } = f.id ? await supabase.from("chapters").update(row).eq("id", f.id) : await supabase.from("chapters").insert(row);
      fail(error);
    },
    onSuccess: () => { saved(); refresh(); onClose(); }, onError: failed,
  });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from("chapters").delete().eq("id", id); fail(error); }, onSuccess: () => { toast.success("Removed."); refresh(); onClose(); }, onError: failed });
  const hasTitle = Object.keys(form.title).length > 0;
  return (
    <Editor title={form.id ? `Edit ${page}` : `New ${page}`} hint="Write the name and the text, then save. It appears on the website at once." onClose={onClose} actions={<>
      <Button className="h-11" disabled={save.isPending || !hasTitle} onClick={() => save.mutate(form)}><Save /> Save</Button>
      {form.id ? <Button variant="destructive" className="h-11" disabled={remove.isPending} onClick={() => { if (form.id && window.confirm(`Remove this ${page}?`)) remove.mutate(form.id); }}><Trash2 /> Remove</Button> : null}
    </>}>
      <LangTabs lang={lang} onChange={setLang} />
      <LText label="Name" lang={lang} value={form.title} onChange={(v) => set({ title: v })} />
      <LText label="Text" lang={lang} value={form.body} onChange={(v) => set({ body: v })} rows={16} placeholder="Leave an empty line between verses or paragraphs." />
      <p className="-mt-3 text-sm text-muted-foreground">Leave an empty line between verses or paragraphs. Start a line with ## to make it a heading.</p>
      <Toggle label="Show on the website" hint="Switch off to keep it as a draft." checked={form.published} onChange={(v) => set({ published: v })} />
      <details className="rounded-2xl border border-border p-4">
        <summary className="cursor-pointer font-medium">More options</summary>
        <div className="mt-4 grid gap-4">
          <LText label="Short summary" lang={lang} value={form.summary} onChange={(v) => set({ summary: v })} rows={2} />
          <LText label="Group heading in the contents list" lang={lang} value={form.group_label} onChange={(v) => set({ group_label: v })} />
          <Field label="Number in the book" hint="Decides the order of the pages."><input type="number" value={form.position} onChange={(e) => set({ position: Number(e.target.value) || 0 })} className={`${inputCls} max-w-40`} /></Field>
        </div>
      </details>
    </Editor>
  );
}
