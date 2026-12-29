import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Mandala, PageHeader, Reveal } from "@/components/site/decor";
import { InviteSteps } from "@/components/site/sections";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { photo } from "@/lib/photos";

export const Route = createFileRoute("/katha/")({
  head: () => pageHead("Katha & Path", "Shree Ram Katha, Sundarkand Path, Hanuman Chalisa and Jeevan Mantra with Pujya Snehalbhai Thaker."),
  component: KathaList,
});

function KathaList() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t.nav.katha} sub={t.home.servicesSub} mantra={t.mantra} />
      <section className="py-20">
        <Reveal className="mx-auto mb-12 max-w-6xl px-6">
          <img src={photo(11).url} alt={t.ui.founder} width={photo(11).width} height={photo(11).height} fetchPriority="high" className="aspect-[16/7] w-full rounded-3xl object-cover object-[50%_30%] shadow-glow" />
        </Reveal>
        <Reveal className="mx-auto mb-12 max-w-3xl px-6 text-center">
          <p className="text-lg leading-relaxed text-muted-foreground">{t.pages.katha.intro}</p>
        </Reveal>
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-2">
          {t.services.map((s, i) => (
            <Reveal key={s.slug} delay={i * 100}>
              <Link to="/katha/$slug" params={{ slug: s.slug }} className="group relative block h-full overflow-hidden rounded-3xl border border-border bg-card p-9 transition-all duration-500 hover:-translate-y-2 hover:shadow-glow">
                <Mandala className="absolute -bottom-16 -right-16 h-56 w-56 text-gold/20 transition-transform duration-[3s] group-hover:rotate-180" />
                <h2 className="text-3xl font-semibold text-secondary">{s.name}</h2>
                <p className="mt-2 text-sm text-primary">{s.duration}</p>
                <p className="mt-4 text-muted-foreground">{s.short}</p>
                <span className="mt-6 inline-flex items-center gap-2 font-semibold text-primary">{t.common.readMore} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <InviteSteps />
    </>
  );
}
