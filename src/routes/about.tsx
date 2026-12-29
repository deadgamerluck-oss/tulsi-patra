import { createFileRoute, Link } from "@tanstack/react-router";
import { photo } from "@/lib/photos";
import { Divider, PageHeader, Reveal } from "@/components/site/decor";
import { Band, ItemGrid } from "@/components/site/sections";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About Pujya Snehalbhai Thaker", "Pujya Snehalbhai Thaker, who formed Tulsipatra — a spiritual orator devoted to the legacy of Goswami Tulsidas Ji."),
  component: About,
});

function About() {
  const { t } = useI18n();
  const portrait = photo(24);
  const moments = [photo(14), photo(22), photo(18)];
  const a = t.pages.about;
  const explore = [
    { to: "/katha", title: t.nav.katha, text: a.explore.katha },
    { to: "/library", title: t.ui.nav.library, text: a.explore.library },
    { to: "/panchang", title: t.ui.nav.panchang, text: a.explore.panchang },
    { to: "/events", title: t.nav.events, text: a.explore.events },
    { to: "/watch", title: t.nav.watch, text: a.explore.watch },
    { to: "/gallery", title: t.ui.nav.gallery, text: a.explore.gallery },
  ] as const;
  return (
    <>
      <PageHeader title={t.about.title} sub={t.about.sub} mantra={t.mantra} />
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2">
          <Reveal>
            <img src={portrait.url} alt={t.ui.founder} width={portrait.width} height={portrait.height} fetchPriority="high" className="mx-auto max-h-[640px] w-auto rounded-t-full border-4 border-gold/50 shadow-glow" />
          </Reveal>
          <div className="space-y-6">
            {t.about.paras.map((p, i) => (
              <Reveal key={i} delay={i * 120}>
                <p className="text-lg leading-relaxed text-muted-foreground first-letter:font-display first-letter:text-5xl first-letter:text-primary">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="pb-20">
        <div className="mx-auto grid max-w-6xl gap-5 px-6 sm:grid-cols-3">
          {moments.map((m, i) => (
            <Reveal key={m.url} delay={i * 120}>
              <img src={m.url} alt={t.ui.gallery.photo} width={m.width} height={m.height} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover shadow-sm" />
            </Reveal>
          ))}
        </div>
      </section>
      <Band title={a.tulsidasTitle} sub={a.tulsidasText} tone="muted">
        <h3 className="mb-6 text-center font-display text-2xl text-primary">{a.worksTitle}</h3>
        <ItemGrid items={a.works} cols={4} />
      </Band>
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal className="text-center">
            <h2 className="text-4xl font-semibold text-secondary">{t.about.valuesTitle}</h2>
            <Divider className="mt-5" />
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {t.about.values.map((v, i) => (
              <Reveal key={v.title} delay={i * 120}>
                <div className="h-full rounded-2xl border border-border bg-card p-8 text-center transition-transform duration-500 hover:-translate-y-2">
                  <p className="font-display text-3xl text-primary">{v.title}</p>
                  <p className="mt-3 text-muted-foreground">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/contact" className="inline-block rounded-full bg-saffron px-7 py-3.5 font-semibold text-primary-foreground shadow-glow">{t.common.bookKatha}</Link>
          </div>
        </div>
      </section>
      <Band title={a.exploreTitle} tone="muted">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {explore.map((e) => (
            <Link key={e.to} to={e.to} className="group block h-full rounded-2xl border border-border bg-card p-6 transition-transform duration-500 hover:-translate-y-1">
              <h3 className="text-2xl font-semibold text-secondary group-hover:text-primary">{e.title}</h3>
              <p className="mt-2 text-muted-foreground">{e.text}</p>
            </Link>
          ))}
        </div>
      </Band>
    </>
  );
}
