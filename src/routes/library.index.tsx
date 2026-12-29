import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BookCover } from "@/components/site/BookCover";
import { isCharacterBook } from "@/lib/kids-characters";
import { KidsDivineFriends, KidsIntro, KidsStories } from "@/components/site/KidsWorld";
import { PageHeader, Reveal } from "@/components/site/decor";
import { Band } from "@/components/site/sections";
import { LoadError, Missing } from "@/components/site/RouteStates";
import type { BookCard } from "@/lib/content.functions";
import { booksQuery } from "@/lib/content.queries";
import { useI18n } from "@/lib/i18n";
import { num, pick } from "@/lib/localized";
import { pageHead } from "@/lib/seo";
import { SECTIONS } from "@/lib/site";
import { NAV_ART } from "@/lib/photos";

export const Route = createFileRoute("/library/")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => typeof search["category"] === "string" ? { category: search["category"] } : {},
  head: () => pageHead("Library", "Read Valmiki Ramayan, chalisas, aartis, stutis and stotras, the Nav Durga katha and Sanatan knowledge as books, page by page."),
  loader: ({ context }) => context.queryClient.ensureQueryData(booksQuery),
  component: Library,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function Library() {
  const { t } = useI18n();
  const { data: books } = useSuspenseQuery(booksQuery);
  const { category } = Route.useSearch();
  const readable = books.filter((book) => !book.videoOnly);
  const selected = SECTIONS.find((section) => section === category);
  const shelves = SECTIONS.map((section) => ({ section, books: readable.filter((b) => b.section === section) })).filter((s) => s.books.length > 0);
  const other = readable.filter((b) => !(SECTIONS as readonly string[]).includes(b.section));

  return (
    <>
      <PageHeader title={t.ui.library.title} sub={t.ui.library.sub} mantra={t.mantra} />
      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          {selected ? <Link to="/library" search={{}} className="mb-8 inline-flex min-h-12 items-center gap-3 rounded-full border border-border bg-card px-6 text-lg font-semibold text-secondary"><ArrowLeft className="size-5" />{t.ui.library.categories}</Link> : <nav aria-label={t.ui.library.categories} className="mb-8">
            <h2 className="mb-4 font-display text-2xl text-secondary">{t.ui.library.categories}</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {shelves.map((item) => (
                <Link key={item.section} to="/library" search={{ category: item.section }} className="group flex min-h-56 flex-col items-center justify-between rounded-2xl border border-gold/40 bg-card p-3 text-center sm:p-5 shadow-sm transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                  <img src={NAV_ART[item.section]} alt="" width={420} height={420} loading="lazy" className="aspect-square w-full max-w-32 object-contain" />
                  <span className="mt-4 font-display text-xl font-semibold text-secondary sm:text-2xl">{t.ui.library.sections[item.section]}</span>
                  <ArrowRight aria-hidden="true" className="mt-3 size-5 text-primary" />
                </Link>
              ))}
              <Link to="/watch" className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-gold/40 bg-card p-3 text-center sm:p-5 shadow-sm hover:border-primary"><img src={NAV_ART.videos} alt="" width={420} height={420} loading="lazy" className="aspect-square w-full max-w-32 object-contain" /><span className="mt-4 font-display text-xl font-semibold text-secondary">{t.ui.library.videosOnly}</span><ArrowRight aria-hidden="true" className="mt-4 size-5 text-primary" /></Link>
            </div>
          </nav>}
          {shelves.filter((shelf) => shelf.section !== "kids" && shelf.section === selected).map((shelf) => <Shelf key={shelf.section} title={t.ui.library.sections[shelf.section]} books={shelf.books} />)}
          {!selected && other.length > 0 ? <Shelf title={t.ui.nav.more} books={other} /> : null}
        </div>
      </section>
      {selected === "kids" ? <><KidsIntro compact friends={false} />
      <Band title={t.pages.kids.stories} sub={t.pages.kids.invitation}><KidsStories books={readable.filter((book) => book.section === "kids" && !isCharacterBook(book.slug))} /></Band>
      <section className="kids-world border-y border-kids-outline/20 pt-12"><KidsDivineFriends compact /></section></> : null}
    </>
  );
}

function Shelf({ title, books }: { title: string; books: BookCard[] }) {
  const { t, lang } = useI18n();
  return (
    <Reveal className="mb-16">
      <h2 className="text-3xl font-semibold text-secondary md:text-4xl">{title}</h2>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {books.map((b) => {
          const cover = <div className="library-book-display mx-auto w-full max-w-36"><BookCover title={pick(b.title, lang)} subtitle={pick(b.subtitle, lang)} tone={b.tone} imprint={t.brand} className="w-full" /></div>;
          const label = <span className="mt-4 block text-center text-base text-muted-foreground">{b.externalUrl ? t.ui.library.openPdf : `${num(b.chapters, lang)} ${t.ui.library.chapters}`}</span>;
          return <Link key={b.slug} to="/library/$book" params={{ book: b.slug }} className="group block rounded-2xl border border-border bg-card px-4 py-6 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">{cover}<span className="mt-6 block text-center text-lg font-semibold text-secondary">{pick(b.title, lang)}</span>{label}</Link>;
        })}
      </div>
    </Reveal>
  );
}
