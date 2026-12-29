import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { PageHeader, Reveal, SectionTitle } from "@/components/site/decor";
import { LoadError, Missing } from "@/components/site/RouteStates";
import { useI18n } from "@/lib/i18n";
import { galleryPhotoSource } from "@/lib/gallery";
import { galleryQuery } from "@/lib/content.queries";
import { num, pick } from "@/lib/localized";
import { IDOL } from "@/lib/photos";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/gallery")({
  validateSearch: (s: Record<string, unknown>): { album?: string } => {
    const a = s["album"];
    return typeof a === "string" && a.length <= 40 ? { album: a } : {};
  },
  head: () => pageHead("Gallery", "Photo albums of Pujya Snehalbhai Thaker: katha and satsang, meetings with saints and kathakars, Shri Hanuman Yagya and his Shri Hanuman Ji idol."),
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  component: Gallery,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

// Studio portraits sit on white; multiply lets the page colour show through instead of a white box.
const STUDIO = new Set([3, 4, 5, 7, 8, 9, 10]);

function Gallery() {
  const { t, lang } = useI18n();
  const g = t.ui.gallery;
  const { album } = Route.useSearch();
  const { data: albums } = useSuspenseQuery(galleryQuery);
  const current = albums.find((a) => a.slug === album) ?? albums[0];
  if (!current) return <><PageHeader title={g.title} sub={g.sub} mantra={t.mantra} /><p className="mx-auto max-w-2xl px-6 py-16 text-center text-lg text-muted-foreground">{g.empty}</p></>;
  const own = current.slug === "snehalji";
  const currentTitle = pick(current.title, lang);
  return (
    <>
      <PageHeader title={g.title} sub={g.sub} mantra={t.mantra} />
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-6">
          <nav aria-label={g.albumsLabel} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {albums.map((a) => {
              const first = a.photos[0];
              const cover = first ? galleryPhotoSource(first) : null;
              const active = a.id === current.id;
              return (
                <Link key={a.id} to="/gallery" search={{ album: a.slug }} resetScroll={false} aria-current={active ? "page" : undefined}
                  className={cn("grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border p-2.5 transition-colors lg:grid-cols-1 lg:justify-items-center lg:p-4 lg:text-center", active ? "border-primary bg-primary/10 shadow-glow" : "border-border bg-card hover:border-primary")}>
                  {cover ? <img src={cover.url} alt="" width={cover.width} height={cover.height} className="size-14 shrink-0 rounded-full border-2 border-gold/60 object-cover object-top lg:size-20" /> : null}
                  <span className="min-w-0">
                    <span className="block font-display text-lg leading-tight text-secondary">{pick(a.title, lang)}</span>
                    <span className="block text-sm text-muted-foreground">{num(a.photos.length, lang)}</span>
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-12 text-center" key={current.id}>
            <SectionTitle align="center" className="text-secondary">{currentTitle}</SectionTitle>
            {current.videoUrl ? (
              <a href={current.videoUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full border border-secondary px-5 py-2 font-semibold text-secondary hover:bg-secondary hover:text-secondary-foreground">{g.video} <ExternalLink className="size-4" /></a>
            ) : null}
          </div>

          {own ? (
            <Reveal className="mx-auto mt-10 max-w-sm text-center">
              <img src={IDOL.url} alt={g.idol} width={IDOL.width} height={IDOL.height} loading="lazy" className="w-full rounded-t-full border-4 border-gold/60 object-cover shadow-glow" />
              <p className="mt-4 font-display text-xl text-secondary">{g.idol}</p>
            </Reveal>
          ) : null}
          <div data-testid="album-photos" className={cn("mt-10", current.photos.length === 1 ? "mx-auto max-w-md" : "columns-2 gap-4 md:columns-3")}>
            {current.photos.map((p, i) => {
              const source = galleryPhotoSource(p);
              if (!source) return null;
              const alt = pick(p.alt, lang) || `${currentTitle} — ${num(i + 1, lang)}`;
              return <img key={p.id} src={source.url} alt={alt} width={source.width} height={source.height} loading={i < 3 ? "eager" : "lazy"}
                className={own && STUDIO.has(i + 1) ? "mb-4 w-full rounded-xl bg-muted mix-blend-multiply" : "mb-4 w-full rounded-xl shadow-sm"} />;
            })}
          </div>
        </div>
      </section>
      <section className="bg-muted/60 py-16 text-center">
        <div className="mx-auto max-w-2xl px-6">
          <p className="font-display text-2xl text-secondary">{t.pages.gallery.note}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to="/events" className="rounded-full bg-secondary px-6 py-3 font-semibold text-secondary-foreground">{t.nav.events}</Link>
            <Link to="/contact" className="rounded-full border border-secondary px-6 py-3 font-semibold text-secondary">{t.common.bookKatha}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
