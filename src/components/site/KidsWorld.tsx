import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Flower2, Leaf, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Reveal, SectionTitle } from "@/components/site/decor";
import type { BookCard } from "@/lib/content.functions";
import { useI18n } from "@/lib/i18n";
import { pick } from "@/lib/localized";
import { KIDS_DIVINE_FRIENDS, KIDS_GUIDE } from "@/lib/photos";

export function KidsIntro({ compact = false, friends = true }: { compact?: boolean; friends?: boolean }) {
  const { t } = useI18n();
  const s = t.pages.kids;
  return <section className="kids-world overflow-hidden border-y border-kids-outline/20">
    <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-8 md:grid-cols-[1.2fr_0.8fr] md:py-16">
      <div>
        <div className="kids-playful-marks" aria-hidden="true"><Leaf className="size-7" /><Flower2 className="size-8" /><Sparkles className="size-6" /></div>
        <p className="font-semibold text-secondary">{s.eyebrow}</p>
        {compact ? <SectionTitle className="mt-3 text-secondary">{s.title}</SectionTitle> : <h1 className="mt-3 text-5xl font-semibold text-secondary md:text-6xl">{s.title}</h1>}
        <p className="mt-5 max-w-lg text-lg text-foreground">{s.intro}</p>
        {compact ? <Button asChild variant="secondary" className="mt-7"><Link to="/kids">{s.explore}<ArrowRight /></Link></Button> : null}
      </div>
      <div className="mx-auto flex w-full max-w-sm flex-col items-center">
        <p className="kids-bubble max-w-xs text-center text-lg font-semibold text-secondary">{s.welcome}</p>
        <img src={KIDS_GUIDE.welcome} alt="" width={454} height={1464} className="kids-character kids-guide-motion mt-6 h-52 w-40 md:h-72" />
      </div>
    </div>
    {friends ? <KidsDivineFriends compact={compact} /> : null}
  </section>;
}

export function KidsDivineFriends({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const s = t.pages.kids;
  return <div className="mx-auto max-w-5xl px-6 pb-10 md:pb-14">
    <SectionTitle align="center" className="text-center text-secondary">{s.divineTitle}</SectionTitle>
    <p className="mb-7 mt-3 text-center text-muted-foreground">{s.tapStory}</p>
    <Carousel opts={{ align: "start", slidesToScroll: "auto", duration: 0 }} aria-label={s.divineTitle} data-testid="kids-divine-friends" className="text-center">
      <CarouselContent>
      {s.divineFriends.map((friend, i) => {
        const art = KIDS_DIVINE_FRIENDS[i];
        if (!art) return null;
        return <CarouselItem key={friend.title} aria-label={friend.title} className="basis-1/2 sm:basis-1/3 lg:basis-1/4">
          <Link to="/kids/$character" params={{ character: art.slug }} aria-label={`${s.readStory}: ${friend.title}`} className="group block rounded-xl p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring hover:bg-kids-panel">
          <figure>
          <img src={art.url} alt={friend.title} width={art.width} height={art.height} loading="lazy" className={`kids-friend-character ${compact ? "h-40 sm:h-52" : "h-48 sm:h-64"}`} />
          <figcaption className="mt-4">
            <h3 className="text-lg font-semibold text-secondary sm:text-2xl">{friend.title}</h3>
            <p className="mt-1 text-sm text-foreground sm:text-base">{friend.text}</p>
            <span className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary">{s.readStory}<ArrowRight className="size-4" /></span>
          </figcaption>
          </figure>
          </Link>
        </CarouselItem>;
      })}
      </CarouselContent>
      <div className="mt-6 flex items-center justify-center gap-4">
        <CarouselPrevious aria-label={t.ui.library.prevChapter} className="static size-11 translate-y-0 border-kids-outline text-secondary" />
        <span aria-hidden="true" className="h-px w-16 bg-gold/60" />
        <CarouselNext aria-label={t.ui.library.nextChapter} className="static size-11 translate-y-0 border-kids-outline text-secondary" />
      </div>
    </Carousel>
  </div>;
}

export function KidsStories({ books }: { books: BookCard[] }) {
  const { t, lang } = useI18n();
  const poses = [KIDS_GUIDE.reading, KIDS_GUIDE.calm, KIDS_GUIDE.welcome];
  // The Chalisa and the Geeta show the deity they belong to; the other paths show Young Sanatani.
  const art = (slug: string, i: number) => (slug.includes("chalisa") ? KIDS_DIVINE_FRIENDS[0]?.url : slug.includes("geeta") ? KIDS_DIVINE_FRIENDS[1]?.url : undefined) ?? poses[i % poses.length] ?? KIDS_GUIDE.reading;
  return <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
    {books.map((book, i) => <Link key={book.slug} to="/library/$book" params={{ book: book.slug }} className="kids-comic kids-story-card flex flex-col overflow-hidden bg-card focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring">
      <div className="flex h-52 items-end justify-center border-b border-kids-outline/30 bg-kids-panel p-5">
        <img src={art(book.slug, i)} alt="" width={175} height={272} loading="lazy" className="kids-character h-44 w-40 object-contain" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-2xl font-semibold text-secondary">{pick(book.title, lang)}</h3>
        <p className="mt-2 flex-1 text-muted-foreground">{pick(book.subtitle, lang)}</p>
        <span className="mt-5 inline-flex items-center gap-2 font-semibold text-secondary"><BookOpen className="size-5" />{t.pages.kids.read}<ArrowRight className="ml-auto size-5" /></span>
      </div>
    </Link>)}
  </div>;
}

export function KidsValues() {
  const { t } = useI18n();
  const poses = [KIDS_GUIDE.curious, KIDS_GUIDE.kindness, KIDS_GUIDE.confident];
  return <div className="grid gap-7 md:grid-cols-3">{t.pages.kids.values.map((value, i) => <Reveal key={value.title}>
    <div className="kids-comic h-full bg-card p-6 text-center">
      <img src={poses[i] ?? KIDS_GUIDE.curious} alt="" width={240} height={348} loading="lazy" className="kids-character mx-auto h-44 w-44" />
      <h3 className="mt-5 text-2xl font-semibold text-secondary">{value.title}</h3>
      <p className="mt-3 text-muted-foreground">{value.text}</p>
    </div>
  </Reveal>)}</div>;
}

export function KidsCompanion() {
  const { t } = useI18n();
  return <div className="kids-comic mb-8 flex flex-wrap items-center justify-center gap-5 bg-kids-panel px-6 py-5">
    <img src={KIDS_GUIDE.calm} alt="" width={219} height={310} className="kids-character h-28 w-28" />
    <div className="max-w-xl text-center sm:text-left"><p className="text-xl font-semibold text-secondary">{t.pages.kids.companion}</p><p className="mt-2 text-foreground">{t.pages.kids.quiet}</p></div>
  </div>;
}