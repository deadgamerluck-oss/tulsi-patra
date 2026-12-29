import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KidsCompanion } from "@/components/site/KidsWorld";
import { Markdown } from "@/components/site/Markdown";
import { LoadError } from "@/components/site/RouteStates";
import { Divider, SectionTitle } from "@/components/site/decor";
import { bookQuery, chapterQuery } from "@/lib/content.queries";
import { useI18n } from "@/lib/i18n";
import { kidsCharacter, selectStorySlug } from "@/lib/kids-characters";
import { pick } from "@/lib/localized";
import { KIDS_DIVINE_FRIENDS } from "@/lib/photos";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/kids_/$character")({
  validateSearch: (search: Record<string, unknown>): { story?: string } => typeof search["story"] === "string" ? { story: search["story"] } : {},
  loaderDeps: ({ search }) => ({ story: search.story }),
  loader: async ({ context, params, deps }) => {
    if (!kidsCharacter(params.character)) throw notFound();
    const book = await context.queryClient.ensureQueryData(bookQuery(`kids-${params.character}`));
    const slug = selectStorySlug(book.chapters, deps.story);
    if (!slug) throw notFound();
    return context.queryClient.ensureQueryData(chapterQuery(book.slug, slug));
  },
  head: ({ loaderData, params }) => {
    const title = loaderData ? `${pick(loaderData.chapter.title, "en")} — Sanatan Kids` : "Sanatan Kids";
    const description = loaderData ? `${pick(loaderData.chapter.title, "en")}. A gentle story with a little lesson and activity for children.` : "Friendly devotional stories for little readers.";
    const url = `https://snehal-thaker-showcase.lovable.app/kids/${params.character}${loaderData && loaderData.chapter.slug !== "story" ? `?story=${loaderData.chapter.slug}` : ""}`;
    const head = pageHead(title, description);
    const art = kidsCharacter(params.character);
    return { ...head, meta: [...head.meta, { property: "og:url", content: url }, ...(art ? [{ property: "og:image", content: art.url }, { name: "twitter:image", content: art.url }] : []), ...(!loaderData ? [{ name: "robots", content: "noindex" }] : [])], links: [{ rel: "canonical", href: url }] };
  },
  component: CharacterStory,
  errorComponent: LoadError,
  notFoundComponent: StoryMissing,
});

function StoryMissing() {
  const { t } = useI18n();
  return <section className="mx-auto max-w-xl px-6 py-20 text-center">
    <h1 className="text-3xl font-semibold text-secondary">{t.pages.kids.missingStory}</h1>
    <Button asChild className="mt-6"><Link to="/kids">{t.pages.kids.tryAnother}</Link></Button>
  </section>;
}

function CharacterStory() {
  const { character } = Route.useParams();
  const { story } = Route.useSearch();
  const { data: book } = useSuspenseQuery(bookQuery(`kids-${character}`));
  const selected = selectStorySlug(book.chapters, story) ?? "story";
  const { data } = useSuspenseQuery(chapterQuery(book.slug, selected));
  const { t, lang } = useI18n();
  const s = t.pages.kids;
  const art = kidsCharacter(character);
  if (!art) return <StoryMissing />;

  return <section className="kids-world px-4 py-8 sm:px-6 md:py-12">
    <div className="mx-auto max-w-5xl">
      <Link to="/kids" className="inline-flex items-center gap-2 rounded-full border border-kids-outline bg-card px-4 py-2 font-semibold text-secondary"><ArrowLeft className="size-4" />{s.backKids}</Link>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <aside className="text-center md:sticky md:top-32">
          <img src={art.url} alt={pick(data.book.title, lang)} width={art.width} height={art.height} fetchPriority="high" className="kids-friend-character mx-auto h-64 max-w-56 md:h-80" />
          <p className="mt-4 font-display text-2xl font-semibold text-secondary">{pick(data.book.title, lang)}</p>
          <p className="mt-2 text-muted-foreground">{pick(data.chapter.summary, lang)}</p>
          <Button asChild variant="outline" className="mt-5"><Link to="/library/$book/$chapter" params={{ book: data.book.slug, chapter: selected }}><BookOpen className="size-4" />{s.read}</Link></Button>
          <nav aria-label={s.chooseStory} className="mt-7 text-left">
            <h2 className="mb-3 text-lg font-semibold text-secondary">{s.chooseStory}</h2>
            <ol className="grid gap-3">
              {book.chapters.map((chapter) => <li key={chapter.slug}>
                <Link to="/kids/$character" params={{ character }} search={chapter.slug === "story" ? {} : { story: chapter.slug }} aria-current={selected === chapter.slug ? "page" : undefined} resetScroll={false} className={`block rounded-xl border p-3 focus-visible:outline-2 focus-visible:outline-ring ${selected === chapter.slug ? "border-primary bg-kids-panel text-secondary" : "border-kids-outline bg-card text-foreground hover:bg-kids-panel"}`}>
                  <span className="block font-semibold">{pick(chapter.title, lang)}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{pick(chapter.summary, lang)}</span>
                </Link>
              </li>)}
            </ol>
          </nav>
        </aside>
        <article className="book-page min-w-0 rounded-xl border border-gold/30 px-5 py-8 shadow-book sm:px-9">
          <p className="text-center text-sm font-semibold text-primary">{s.title}</p>
          <h1 className="mt-3 text-center text-3xl font-semibold text-secondary text-balance sm:text-4xl">{pick(data.chapter.title, lang)}</h1>
          <Divider className="my-6" />
          <div className="text-lg leading-relaxed text-foreground"><Markdown text={pick(data.chapter.body, lang)} /></div>
          <p className="mt-8 border-t border-gold/30 pt-5 text-sm leading-relaxed text-muted-foreground">{s.storyNote}</p>
        </article>
      </div>
      <div className="mt-12"><KidsCompanion /></div>
      <SectionTitle align="center" className="text-center">{s.moreFriends}</SectionTitle>
      <nav aria-label={s.moreFriends} className="mt-5 flex flex-wrap justify-center gap-3">
        {KIDS_DIVINE_FRIENDS.map((friend, i) => {
          const label = s.divineFriends[i];
          if (friend.slug === character || !label) return null;
          return <Link key={friend.slug} to="/kids/$character" params={{ character: friend.slug }} className="inline-flex items-center gap-2 rounded-full border border-kids-outline bg-card px-4 py-3 font-semibold text-secondary hover:bg-kids-panel focus-visible:outline-2 focus-visible:outline-ring">{label.title}<ArrowRight className="size-4" /></Link>;
        })}
      </nav>
    </div>
  </section>;
}