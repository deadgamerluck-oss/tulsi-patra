import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ExternalLink, Search } from "lucide-react";
import { BookCover } from "@/components/site/BookCover";
import { KidsCompanion } from "@/components/site/KidsWorld";
import { Divider, Mandala } from "@/components/site/decor";
import { LoadError, Missing } from "@/components/site/RouteStates";
import { bookQuery } from "@/lib/content.queries";
import { useI18n } from "@/lib/i18n";
import { num, pick } from "@/lib/localized";
import { devotionalThumbnail, KIDS_GUIDE } from "@/lib/photos";

export const Route = createFileRoute("/library/$book/")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(bookQuery(params.book)),
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title.en ?? loaderData.title.hi ?? "Book"} | Tulsipatra Library` : "Library | Tulsipatra";
    const description = loaderData?.description.en ?? loaderData?.subtitle.en ?? "A book from the Tulsipatra library.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "book" }, { name: "twitter:card", content: "summary_large_image" }, ...(loaderData ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  component: Book,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function Book() {
  const { t, lang } = useI18n();
  const { book: slug } = Route.useParams();
  const { data: book } = useSuspenseQuery(bookQuery(slug));
  const [query, setQuery] = useState("");
  const title = pick(book.title, lang);
  const first = book.chapters[0];

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out: { label: string; items: { slug: string; title: string; summary: string; n: number }[] }[] = [];
    book.chapters.forEach((c, i) => {
      const item = { slug: c.slug, title: pick(c.title, lang), summary: pick(c.summary, lang), n: i + 1 };
      if (q && !`${item.title} ${item.summary} ${Object.values(c.title).join(" ")}`.toLowerCase().includes(q)) return;
      const label = pick(c.group, lang);
      const last = out[out.length - 1];
      if (last && last.label === label) last.items.push(item); else out.push({ label, items: [item] });
    });
    return out;
  }, [book.chapters, lang, query]);

  return (
    <section className={book.section === "kids" ? "kids-world relative overflow-hidden py-10 md:py-16" : "relative overflow-hidden bg-secondary py-10 md:py-16"}>
      <Mandala className="animate-spin-slow absolute -right-40 -top-40 h-[34rem] w-[34rem] text-gold/15" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <Link to={book.section === "kids" ? "/kids" : "/library"} className={book.section === "kids" ? "inline-flex items-center gap-2 rounded-full border border-secondary/50 px-4 py-2 text-sm text-secondary hover:bg-card" : "inline-flex items-center gap-2 rounded-full border border-gold/50 px-4 py-2 text-sm text-gold hover:bg-gold hover:text-secondary"}>
          <ArrowLeft className="size-4" /> {t.ui.library.backToLibrary}
        </Link>
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <div className="animate-fade-up mx-auto w-full max-w-xs lg:sticky lg:top-32">
            {book.section === "kids" ? <img src={KIDS_GUIDE.reading} alt="" width={175} height={272} className="kids-character mx-auto mb-6 h-40 w-36" /> : null}
            <BookCover large title={title} subtitle={pick(book.subtitle, lang)} tone={book.tone} imprint={t.brand} />
            {book.externalUrl ? (
              <a href={book.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-6 flex items-center justify-center gap-2 rounded-full bg-saffron px-6 py-3 font-semibold text-primary-foreground shadow-glow">
                <ExternalLink className="size-5" /> {t.ui.library.openPdf}
              </a>
            ) : first ? (
              <Link to="/library/$book/$chapter" params={{ book: book.slug, chapter: first.slug }} className="mt-6 flex items-center justify-center gap-2 rounded-full bg-saffron px-6 py-3 font-semibold text-primary-foreground shadow-glow">
                <BookOpen className="size-5" /> {t.ui.library.begin}
              </Link>
            ) : null}
          </div>

          <div className="book-page animate-fade-up rounded-md px-6 py-9 shadow-book sm:px-10" style={{ animationDelay: "150ms" }}>
            {book.section === "kids" ? <KidsCompanion /> : null}
            <h1 className="text-center text-4xl font-semibold text-secondary text-balance">{title}</h1>
            <Divider className="mt-5" />
            {pick(book.description, lang) ? <p className="reader-text mx-auto mt-6 max-w-prose text-center">{pick(book.description, lang)}</p> : null}

            {book.videos.length > 0 ? (
              <div className="mt-8 text-center">
                <Link to="/watch" search={{ collection: book.slug }} className="font-semibold text-primary underline underline-offset-4">{t.ui.library.watch}</Link>
              </div>
            ) : null}

            {book.chapters.length > 0 ? (
              <div className="mt-10">
                <h2 className="text-center text-2xl font-semibold text-secondary">{t.ui.library.contents}</h2>
                {book.chapters.length > 12 ? (
                  <label className="relative mx-auto mt-5 block max-w-md">
                    <span className="sr-only">{t.ui.library.search}</span>
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.ui.library.search} className="w-full rounded-full border border-input bg-background py-2.5 pl-10 pr-4 outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20" />
                  </label>
                ) : null}
                {groups.length === 0 ? <p className="mt-6 text-center text-muted-foreground">{t.ui.library.noResults}</p> : null}
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {groups.map((g, gi) => (
                  <details key={`${g.label}-${gi}`} className="rounded-2xl border border-gold/40 bg-card p-4 open:col-span-full sm:p-5" open={query.trim() !== "" || groups.length === 1}>
                    <summary className="flex min-h-32 cursor-pointer list-none flex-col items-center justify-center gap-3 text-center text-xl font-semibold text-secondary"><img src={devotionalThumbnail(g.label, book.section)} alt="" width={120} height={120} loading="lazy" className="size-24 object-contain" /><span>{g.label || t.ui.library.contents}</span><span className="flex items-center gap-3 text-base text-muted-foreground">{num(g.items.length, lang)} {t.ui.library.chapters}<ChevronDown aria-hidden="true" className="size-5 shrink-0" /></span></summary>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      {g.items.map((c) => (
                          <Link key={c.slug} to="/library/$book/$chapter" params={{ book: book.slug, chapter: c.slug }} className="group flex min-h-40 flex-col rounded-xl border border-border bg-background p-5 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                            <span className="mb-4 flex items-center gap-3"><img src={devotionalThumbnail(`${c.title} ${g.label}`, book.section)} alt="" width={96} height={96} loading="lazy" className="size-20 object-contain" /><span className="text-base text-muted-foreground">{num(c.n, lang)}</span></span>
                            <span className="block font-display text-xl font-semibold text-secondary group-hover:text-primary">{c.title}</span>
                            {c.summary ? <span className="mt-2 line-clamp-2 text-base text-muted-foreground">{c.summary}</span> : null}
                            <ArrowRight aria-hidden="true" className="mt-4 size-5 text-primary" />
                          </Link>
                      ))}
                    </div>
                  </details>
                ))}
                </div>
              </div>
            ) : book.externalUrl ? null : <p className="mt-8 text-center text-muted-foreground">{t.ui.library.empty}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
