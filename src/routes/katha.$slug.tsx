import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Check, Clock, Youtube } from "lucide-react";
import { Divider, PageHeader, Reveal } from "@/components/site/decor";
import { Band, InviteSteps, ItemGrid } from "@/components/site/sections";
import { useI18n } from "@/lib/i18n";
import { photo } from "@/lib/photos";
import { SERVICE_SLUGS, type ServiceSlug } from "@/lib/site";
import { DICTS } from "@/lib/translations";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/katha/$slug")({
  loader: ({ params }) => {
    if (!(SERVICE_SLUGS as readonly string[]).includes(params.slug)) throw notFound();
    return { slug: params.slug as ServiceSlug };
  },
  head: ({ loaderData }) => {
    const s = DICTS.en.services.find((x) => x.slug === loaderData?.slug);
    return s ? pageHead(s.name, s.short) : { meta: [{ title: "Not found" }, { name: "robots", content: "noindex" }] };
  },
  notFoundComponent: () => (
    <div className="py-32 text-center">
      <h1 className="text-4xl text-secondary">404</h1>
      <Link to="/katha" className="mt-4 inline-block text-primary">← Katha</Link>
    </div>
  ),
  errorComponent: () => <div className="py-32 text-center text-secondary">This page didn't load.</div>,
  component: Service,
});

// Katha videos and library books carried over from the earlier site.
const EXTRAS: Partial<Record<ServiceSlug, { video?: string; book?: string }>> = {
  "ram-katha": { video: "https://www.youtube.com/live/ewzUlbxv_y4", book: "shree-ram-katha" },
  "hanuman-chalisa": { video: "https://youtu.be/ptM9OkVsGbg", book: "chalisa-sangrah" },
};

// A different photograph of Snehal ji for each katha.
const PORTRAITS: Record<ServiceSlug, number> = { "ram-katha": 13, sundarkand: 25, "hanuman-chalisa": 17, "jeevan-mantra": 21 };

function Service() {
  const { slug } = Route.useLoaderData();
  const { t } = useI18n();
  const s = t.services.find((x) => x.slug === slug);
  if (!s) return null;
  const k = t.pages.katha;
  const d = k.detail[slug];
  const extra = EXTRAS[slug];
  const portrait = photo(PORTRAITS[slug]);
  const others = t.services.filter((x) => x.slug !== slug);
  return (
    <>
      <PageHeader title={s.name} sub={s.short} mantra={t.mantra} />
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <p className="text-lg leading-relaxed text-muted-foreground">{s.long}</p>
            <Divider className="my-10 justify-start" />
            <p className="inline-flex items-center gap-2 text-secondary"><Clock className="h-5 w-5 text-primary" /> <strong>{t.common.duration}:</strong> {s.duration}</p>
          </Reveal>
          <Reveal delay={150}>
            <div className="rounded-3xl border border-gold/50 bg-card p-8 shadow-glow">
              <h2 className="text-2xl font-semibold text-secondary">{t.common.includes}</h2>
              <ul className="mt-5 space-y-3">
                {s.includes.map((x) => (
                  <li key={x} className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" /> <span>{x}</span></li>
                ))}
              </ul>
              <Link to="/contact" search={{ service: s.slug }} className="mt-8 block rounded-full bg-saffron px-6 py-3 text-center font-semibold text-primary-foreground">{t.common.bookThis}</Link>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="bg-muted/60 py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 md:grid-cols-[1.5fr_1fr]">
        <Reveal>
          <p className="text-sm font-semibold tracking-widest text-primary">{k.visionTitle}</p>
          <h2 className="mt-3 text-3xl font-semibold text-balance text-secondary md:text-4xl">{d.tagline}</h2>
          <span className="mt-4 block h-0.5 w-16 rounded-full bg-gold" aria-hidden="true" />
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{d.vision}</p>
          {extra ? (
            <div className="mt-8 flex flex-wrap gap-4">
              {extra.video ? <a href={extra.video} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 font-semibold text-secondary-foreground"><Youtube className="h-5 w-5" /> {k.watchCta}</a> : null}
              {extra.book ? <Link to="/library/$book" params={{ book: extra.book }} className="inline-flex items-center gap-2 rounded-full border border-secondary px-6 py-3 font-semibold text-secondary"><BookOpen className="h-5 w-5" /> {k.readCta}</Link> : null}
            </div>
          ) : null}
        </Reveal>
        <Reveal delay={150}>
          <img src={portrait.url} alt={t.ui.founder} width={portrait.width} height={portrait.height} loading="lazy" className="mx-auto aspect-[4/5] w-full max-w-sm rounded-3xl border-4 border-gold/50 object-cover object-top shadow-glow" />
        </Reveal>
        </div>
      </section>
      <Band title={k.blessingsTitle}>
        <ItemGrid items={d.blessings} cols={4} />
      </Band>
      <Band title={k.factsTitle} tone="muted">
        <ul className="mx-auto grid max-w-3xl gap-4">
          {d.facts.map((f) => (
            <li key={f} className="flex gap-4 rounded-2xl border border-border bg-card p-5 text-lg"><span className="mt-2.5 size-2 shrink-0 rounded-full bg-gold" aria-hidden="true" /> <span>{f}</span></li>
          ))}
        </ul>
      </Band>
      <InviteSteps tone="plain" />
      <Band title={k.otherTitle} tone="muted">
        <div className="grid gap-5 md:grid-cols-3">
          {others.map((o) => (
            <Link key={o.slug} to="/katha/$slug" params={{ slug: o.slug }} className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-transform duration-500 hover:-translate-y-1">
              <h3 className="text-2xl font-semibold text-secondary">{o.name}</h3>
              <p className="mt-2 flex-1 text-muted-foreground">{o.short}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">{t.common.readMore} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </Band>
    </>
  );
}
