import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, CalendarDays, MessageCircle, Music2, Youtube } from "lucide-react";
import tulsiDiya from "@/assets/tulsi-diya.jpg";
import { BookCover } from "@/components/site/BookCover";
import { KidsIntro } from "@/components/site/KidsWorld";
import { Button } from "@/components/ui/button";
import { Diya, Divider, Mandala, Reveal, SectionTitle } from "@/components/site/decor";
import { EventCard, splitEvents } from "@/components/site/EventCard";
import { LoadError, Missing } from "@/components/site/RouteStates";
import { useChrome } from "@/components/site/SiteChrome";
import { SocialLinks } from "@/components/site/SocialLinks";
import { booksQuery, eventsQuery, homeHeroQuery } from "@/lib/content.queries";
import { useI18n } from "@/lib/i18n";
import { localIso, pick } from "@/lib/localized";
import { IDOL, TEMPLE, TEMPLE_VIDEO, photo } from "@/lib/photos";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tulsipatra — Pujya Snehalbhai Thaker | Ram Katha, Sundarkand & Scriptures" },
      { name: "description", content: "Tulsipatra, formed by Pujya Snehalbhai Thaker: Shree Ram Katha, Sundarkand Path, a library of scriptures to read like books, Panchang and events, in English, Hindi and Gujarati." },
      { property: "og:title", content: "Tulsipatra — Pujya Snehalbhai Thaker" },
      { property: "og:description", content: "The timeless wisdom of Goswami Tulsidas Ji through katha, path, scriptures and satsang." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(booksQuery), context.queryClient.ensureQueryData(eventsQuery), context.queryClient.ensureQueryData(homeHeroQuery)]);
  },
  component: Index,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function TempleBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (motion.matches) video.pause();
      else void video.play().catch(() => {});
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);
  return (
    <video ref={videoRef} autoPlay muted loop playsInline poster={TEMPLE} aria-hidden="true" data-testid="home-temple-video" className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_center]">
      <source src={TEMPLE_VIDEO} type="video/mp4" />
    </video>
  );
}

function Index() {
  const { t, lang } = useI18n();
  const openingRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const opening = openingRef.current;
    if (!opening) return;
    const sizeOpening = () => {
      const top = opening.getBoundingClientRect().top + window.scrollY;
      opening.style.setProperty("--opening-top", `${top}px`);
    };
    sizeOpening();
    window.addEventListener("resize", sizeOpening);
    return () => window.removeEventListener("resize", sizeOpening);
  }, [lang]);
  const { openKatha } = useChrome();
  const { data: books } = useSuspenseQuery(booksQuery);
  const { data: heroPhoto } = useSuspenseQuery(homeHeroQuery);
  const { data: eventData } = useSuspenseQuery(eventsQuery);
  const [today, setToday] = useState(eventData.today);
  useEffect(() => setToday(localIso(new Date())), []);
  const { upcoming, past } = splitEvents(eventData.events, today);
  const shownEvents = upcoming.length > 0 ? upcoming.slice(0, 2) : past.slice(0, 2);
  const featured = books.filter((b) => !b.externalUrl && !b.videoOnly).slice(0, 5);
  const about = photo(19);
  const hero = photo(heroPhoto);
  const stage = photo(29);

  return (
    <>
      <section ref={openingRef} className="home-opening relative isolate overflow-hidden border-b border-gold/30 bg-background">
        <TempleBackground />
        <div className="home-opening-wash absolute inset-0 -z-10" />
        <div className="home-opening-composition relative mx-auto grid w-full max-w-7xl items-center px-6 md:grid-cols-[1fr_1fr] lg:px-10">
          <div className="relative z-10 animate-fade-up py-8 text-center md:py-16 md:text-left">
            <p className="inline-flex rounded-full border border-secondary/20 bg-background/75 px-4 py-2 text-sm font-semibold text-secondary">{t.home.eyebrow}</p>
            <h1 className="mt-5 text-5xl font-semibold leading-none tracking-tight text-secondary md:text-7xl lg:text-8xl">{t.home.title}</h1>
            <p className="mt-4 font-display text-xl text-secondary md:text-2xl">{t.mantra}</p>
            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-foreground md:mx-0 md:text-lg">{t.home.sub}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <Button type="button" onClick={openKatha} variant="secondary" className="h-auto px-5 py-3 text-base font-semibold">{t.common.bookKatha} <ArrowRight className="h-4 w-4" /></Button>
              <Button asChild variant="outline" className="h-auto border-secondary/40 bg-background/80 px-5 py-3 text-base text-secondary">
                <Link to="/library"><BookOpen className="h-5 w-5" /> {t.ui.home.libraryCta}</Link>
              </Button>
            </div>
          </div>
          <figure className="home-opening-figure">
            <img src={hero.url} alt={t.ui.founder} width={hero.width} height={hero.height} fetchPriority="high" data-testid="home-banner-photo" className="home-opening-photo" />
          </figure>
        </div>
      </section>

      <section className="relative py-16 md:py-24">
        <Reveal className="mx-auto max-w-3xl px-6 text-center">
          <Diya className="mx-auto h-14 w-14" />
          <p className="mt-6 whitespace-pre-line font-display text-3xl leading-relaxed text-secondary md:text-4xl">{t.home.quote}</p>
          <Divider className="my-6" />
          <p className="text-lg text-muted-foreground">{t.home.quoteMeaning}</p>
        </Reveal>
      </section>

      <section className="bg-muted/60 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-2 lg:gap-14">
          <Reveal className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 rounded-t-full border-2 border-gold/50" />
            <img src={about.url} alt={t.ui.founder} width={about.width} height={about.height} loading="lazy" className="relative w-full rounded-t-full object-cover shadow-glow" />
          </Reveal>
          <Reveal delay={150}>
            <p className="text-sm font-semibold tracking-[0.25em] text-primary">{t.ui.home.modernTitle}</p>
            <SectionTitle className="mt-3 text-secondary">{t.home.aboutTitle}</SectionTitle>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{t.home.aboutText}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/about" className="inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 font-semibold text-secondary-foreground transition-transform hover:-translate-y-0.5">
                {t.common.readMore} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/gallery" className="inline-flex items-center gap-2 rounded-full border border-secondary px-6 py-3 font-semibold text-secondary">{t.ui.home.galleryCta}</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal className="text-center">
            <SectionTitle align="center" className="text-secondary">{t.home.servicesTitle}</SectionTitle>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">{t.home.servicesSub}</p>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
            {t.services.map((s, i) => (
              <Reveal key={s.slug} delay={i * 120}>
                <Link to="/katha/$slug" params={{ slug: s.slug }} className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-7 transition-all duration-500 hover:-translate-y-2 hover:shadow-glow">
                  <Mandala className="absolute -right-10 -top-10 h-36 w-36 text-gold/20 transition-transform duration-[2s] group-hover:rotate-90" />
                  <span className="font-display text-4xl text-primary">{["॥१॥", "॥२॥", "॥३॥", "॥४॥"][i]}</span>
                  <h3 className="mt-4 text-2xl font-semibold text-secondary">{s.name}</h3>
                  <p className="mt-3 flex-1 text-muted-foreground">{s.short}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    {t.common.readMore} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <KidsIntro compact />

      <section className="relative overflow-hidden bg-secondary py-16 md:py-24 text-secondary-foreground">
        <Mandala className="animate-spin-slow absolute -left-40 top-0 h-[34rem] w-[34rem] text-gold/10" />
        <div className="relative z-10 mx-auto max-w-7xl px-6">
          <div>
          <Reveal className="mx-auto max-w-2xl text-center">
            <SectionTitle align="center">{t.ui.home.libraryTitle}</SectionTitle>
            <p className="mt-5 text-lg opacity-85">{t.ui.home.libraryText}</p>
          </Reveal>
          <div className="mt-12 flex flex-wrap items-end justify-center gap-6">
            {featured.map((b, i) => (
              <Reveal key={b.slug} delay={i * 100}>
                <Link to="/library/$book" params={{ book: b.slug }} className="group block">
                  <BookCover title={pick(b.title, lang)} subtitle={pick(b.subtitle, lang)} tone={b.tone} imprint={t.brand} className="w-36 ring-1 ring-gold/40 transition-transform duration-500 group-hover:-translate-y-3 sm:w-44" />
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/library" className="inline-flex items-center gap-2 rounded-full bg-saffron px-7 py-3.5 font-semibold text-primary-foreground shadow-glow">
              <BookOpen className="h-5 w-5" /> {t.ui.home.libraryCta}
            </Link>
          </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal className="relative mx-auto w-full max-w-sm">
            <div className="animate-halo absolute inset-6 rounded-full bg-saffron opacity-50 blur-3xl" aria-hidden="true" />
            <img src={IDOL.url} alt={t.ui.gallery.idol} width={IDOL.width} height={IDOL.height} loading="lazy" className="relative w-full rounded-t-full border-4 border-gold/60 object-cover shadow-glow" />
          </Reveal>
          <Reveal delay={150} className="text-center md:text-left">
            <Diya className="mx-auto h-12 w-12 md:mx-0" />
            <SectionTitle align="responsive" className="mt-4 text-secondary">{t.ui.home.darshanTitle}</SectionTitle>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{t.ui.home.darshanText}</p>
            <p className="mt-6 font-display text-2xl text-primary">॥ जय श्री राम · जय हनुमान ॥</p>
            <Link to="/library/$book" params={{ book: "chalisa-sangrah" }} className="mt-7 inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 font-semibold text-secondary-foreground">
              <BookOpen className="h-4 w-4" /> {t.ui.library.sections.chalisa}
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="bg-muted/60 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-6 lg:grid-cols-2">
          <Reveal>
            <img src={stage.url} alt={t.ui.founder} width={stage.width} height={stage.height} loading="lazy" className="aspect-[3/2] w-full rounded-3xl object-cover shadow-glow" />
          </Reveal>
          <Reveal delay={150}>
            <SectionTitle className="text-secondary">{t.ui.home.eventsTitle}</SectionTitle>
            <p className="mt-4 text-sm font-semibold tracking-widest text-primary">{upcoming.length > 0 ? t.ui.events.upcoming : t.ui.events.past}</p>
            <div className="mt-6 grid gap-4">
              {shownEvents.map((e) => <EventCard key={e.id} event={e} today={today} />)}
              {shownEvents.length === 0 ? <p className="text-muted-foreground">{t.ui.events.none}</p> : null}
            </div>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link to="/events" className="inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 font-semibold text-secondary-foreground"><CalendarDays className="h-4 w-4" /> {t.ui.home.allEvents}</Link>
              <Link to="/panchang" className="inline-flex items-center gap-2 rounded-full border border-secondary px-6 py-3 font-semibold text-secondary">{t.ui.home.panchangCta}</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-secondary py-16 md:py-24 text-secondary-foreground">
        <Mandala className="animate-spin-slow absolute -right-40 bottom-0 h-[34rem] w-[34rem] text-gold/10" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <Reveal>
            <SectionTitle>{t.home.listenTitle}</SectionTitle>
            <p className="mt-5 text-lg opacity-85">{t.home.listenText}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href={SITE.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-saffron px-6 py-3 font-semibold text-primary-foreground"><Youtube className="h-5 w-5" /> YouTube</a>
              <a href={SITE.spotify} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-6 py-3 font-semibold text-gold"><Music2 className="h-5 w-5" /> Spotify</a>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <iframe title="Spotify podcast" src={SITE.spotifyEmbed} loading="lazy" className="h-[352px] w-full rounded-2xl border-0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
          </Reveal>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <img src={tulsiDiya} alt="" width={1024} height={1280} loading="lazy" className="mx-auto max-h-[520px] rounded-t-full object-cover shadow-glow" />
          </Reveal>
          <Reveal delay={150}>
            <SectionTitle className="text-secondary">{t.home.tulsiTitle}</SectionTitle>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{t.home.tulsiText}</p>
            <div className="mt-10 rounded-2xl border border-gold/50 bg-card p-8">
              <MessageCircle className="h-8 w-8 text-primary" />
              <h3 className="mt-3 text-2xl font-semibold text-secondary">{t.home.channelTitle}</h3>
              <p className="mt-2 text-muted-foreground">{t.home.channelText}</p>
              <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-full bg-saffron px-6 py-3 font-semibold text-primary-foreground shadow-glow">{t.common.joinChannel}</a>
            </div>
            <p className="mt-8 font-display text-lg text-secondary">{t.common.followUs}</p>
            <SocialLinks className="mt-3 [&_a]:text-primary [&_a]:border-primary/40" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
