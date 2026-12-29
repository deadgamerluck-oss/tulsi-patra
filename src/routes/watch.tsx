import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Check, Music2, Play, Youtube } from "lucide-react";
import { PageHeader, Reveal } from "@/components/site/decor";
import { Band } from "@/components/site/sections";
import { useI18n } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { pageHead } from "@/lib/seo";
import { useSuspenseQuery } from "@tanstack/react-query";
import { booksQuery } from "@/lib/content.queries";
import { pick } from "@/lib/localized";
import { LoadError, Missing } from "@/components/site/RouteStates";
import { youtubeQuery } from "@/lib/youtube.functions";

export const Route = createFileRoute("/watch")({
  validateSearch: (search: Record<string, unknown>): { collection?: string } => typeof search["collection"] === "string" ? { collection: search["collection"] } : {},
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(booksQuery), context.queryClient.ensureQueryData(youtubeQuery)]); },
  head: () => pageHead("Watch & Listen", "Watch the latest videos from Pujya Snehalbhai Thaker, explore Shree Ram Katha and Devi Bhagwat Puran Katha, and listen on Spotify."),
  component: Watch,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function Watch() {
  const { t, lang } = useI18n();
  const { data: books } = useSuspenseQuery(booksQuery);
  const { data: youtube } = useSuspenseQuery(youtubeQuery);
  const { collection } = Route.useSearch();
  const recordings = books.filter((book) => book.videos.length > 0);
  const selected = recordings.find((book) => book.slug === collection);
  const w = t.pages.watch;
  const featured = [
    { id: "ewzUlbxv_y4", href: "https://www.youtube.com/live/ewzUlbxv_y4", title: w.ramKatha },
    { id: "ptM9OkVsGbg", href: "https://youtu.be/ptM9OkVsGbg", title: w.chalisa },
  ];
  return (
    <>
      <PageHeader title={t.watch.title} sub={t.watch.sub} mantra={t.mantra} />
      <Band title={w.latestTitle} tone="muted">
        <p className="mx-auto mb-8 max-w-2xl text-center text-lg text-muted-foreground">{w.latestText}</p>
        {youtube.unavailable ? <p role="status" className="mb-6 text-center text-muted-foreground">{youtube.videos.length ? w.latestCached : w.latestUnavailable}</p> : null}
        <div data-testid="latest-youtube-videos" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {youtube.videos.map(video => <a key={video.id} href={video.url} target="_blank" rel="noopener noreferrer" className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm focus-visible:ring-3 focus-visible:ring-ring">
            <span className="relative block">
              <img src={video.thumbnail} alt="" width={480} height={360} loading="lazy" className="aspect-video w-full object-cover" />
              <span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-saffron text-primary-foreground shadow-glow"><Play className="size-6 fill-current" /></span></span>
            </span>
            <span className="block p-5">
              <time dateTime={video.published} className="text-sm text-muted-foreground">{new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : lang === "gu" ? "gu-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(video.published))}</time>
              <span className="mt-2 block text-lg font-semibold leading-relaxed text-secondary">{video.title}</span>
              <span className="mt-4 inline-flex items-center gap-2 font-semibold text-primary"><Youtube className="size-5" />{w.latestPlay}</span>
            </span>
          </a>)}
        </div>
        <div className="mt-8 text-center"><a href={SITE.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-secondary px-6 py-3 font-semibold text-secondary-foreground"><Youtube className="size-5" />{t.watch.ytCta}</a></div>
      </Band>
      <Band title={t.ui.library.videosOnly}>
        <nav aria-label={t.ui.library.videosOnly} className="mb-8 flex flex-wrap justify-center gap-3">
          {recordings.map((book) => <Link key={book.slug} to="/watch" search={{ collection: book.slug }} aria-current={selected?.slug === book.slug ? "page" : undefined} className="rounded-full border border-primary/40 bg-card px-5 py-3 font-semibold text-primary">{pick(book.title, lang)}</Link>)}
          {selected ? <Link to="/watch" search={{}} className="rounded-full bg-secondary px-5 py-3 font-semibold text-secondary-foreground">{t.watch.title}</Link> : null}
        </nav>
        {(selected ? [selected] : recordings).map((book) => <section key={book.slug} className="mb-10" aria-label={pick(book.title, lang)}>
          <h2 className="mb-5 text-center font-display text-3xl text-secondary">{pick(book.title, lang)}</h2>
          <div className={book.videos.length === 1 ? "mx-auto max-w-4xl" : "grid gap-6 md:grid-cols-2"}>{book.videos.map((video, index) => <figure key={video.url} className="overflow-hidden rounded-2xl border border-gold/40 bg-card">
            <iframe title={`${pick(book.title, lang)} — ${index + 1}`} src={video.url} loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="aspect-video w-full border-0" />
            <figcaption className="p-4 text-center font-display text-lg text-secondary">{pick(book.title, lang)}{book.videos.length > 1 ? ` · ${index + 1}` : ""}</figcaption>
            <a href={video.url.replace("/embed/videoseries?", "/playlist?").replace("/embed/", "/watch?v=")} target="_blank" rel="noopener noreferrer" className="mb-5 flex items-center justify-center gap-2 font-semibold text-primary"><Youtube className="size-5" />{t.watch.ytCta}</a>
          </figure>)}</div>
        </section>)}
      </Band>
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-2">
          <Reveal>
            <div className="flex h-full flex-col rounded-3xl border border-border bg-card p-9">
              <Youtube className="h-10 w-10 text-primary" />
              <h2 className="mt-4 text-3xl font-semibold text-secondary">{t.watch.ytTitle}</h2>
              <p className="mt-3 flex-1 text-muted-foreground">{t.watch.ytText}</p>
              <a href={SITE.youtube} target="_blank" rel="noopener noreferrer" className="mt-8 self-start rounded-full bg-saffron px-6 py-3 font-semibold text-primary-foreground shadow-glow">{t.watch.ytCta}</a>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className="rounded-3xl border border-border bg-card p-9">
              <Music2 className="h-10 w-10 text-primary" />
              <h2 className="mt-4 text-3xl font-semibold text-secondary">{t.watch.spotifyTitle}</h2>
              <p className="mt-3 text-muted-foreground">{t.watch.spotifyText}</p>
              <iframe title="Spotify podcast" src={SITE.spotifyEmbed} loading="lazy" className="mt-6 h-[352px] w-full rounded-2xl border-0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
            </div>
          </Reveal>
        </div>
      </section>
      <Band title={w.featuredTitle} tone="muted">
        <div className="grid gap-6 md:grid-cols-2">
          {featured.map((v) => (
            <a key={v.id} href={v.href} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-2xl border border-border bg-card">
              <span className="relative block">
                <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" width={480} height={360} loading="lazy" className="aspect-video w-full object-cover" />
                <span className="absolute inset-0 grid place-items-center bg-secondary/25"><span className="grid size-16 place-items-center rounded-full bg-saffron text-primary-foreground shadow-glow transition-transform group-hover:scale-110"><Play className="h-7 w-7 fill-current" /></span></span>
              </span>
              <span className="block p-5 font-display text-xl text-secondary">{v.title}</span>
            </a>
          ))}
        </div>
      </Band>
      <Band title={w.findTitle}>
        <ul className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
          {w.find.map((f) => (
            <li key={f} className="flex gap-3 rounded-xl border border-border bg-card p-4"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" /> <span>{f}</span></li>
          ))}
        </ul>
        <div className="mx-auto mt-10 max-w-2xl text-center">
          <p className="text-lg text-muted-foreground">{w.libraryNote}</p>
          <Link to="/library" className="mt-6 inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 font-semibold text-secondary-foreground"><BookOpen className="h-5 w-5" /> {w.libraryCta}</Link>
        </div>
      </Band>
    </>
  );
}
