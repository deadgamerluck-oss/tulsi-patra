import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Diya, PageHeader, Reveal } from "@/components/site/decor";
import { EventCard, splitEvents } from "@/components/site/EventCard";
import { LoadError, Missing } from "@/components/site/RouteStates";
import { Band, InviteSteps, ItemGrid } from "@/components/site/sections";
import { useChrome } from "@/components/site/SiteChrome";
import { eventsQuery } from "@/lib/content.queries";
import { useI18n } from "@/lib/i18n";
import { localIso } from "@/lib/localized";
import { photo } from "@/lib/photos";
import { SITE } from "@/lib/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/events")({
  head: () => pageHead("Events", "Upcoming and earlier kathas, Sundarkand paths and satsangs with Pujya Snehalbhai Thaker."),
  loader: ({ context }) => context.queryClient.ensureQueryData(eventsQuery),
  component: Events,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function Events() {
  const { t } = useI18n();
  const { openKatha } = useChrome();
  const { data } = useSuspenseQuery(eventsQuery);
  const [today, setToday] = useState(data.today);
  useEffect(() => setToday(localIso(new Date())), []);
  const { upcoming, past } = splitEvents(data.events, today);
  const banner = photo(11);
  return (
    <>
      <PageHeader title={t.events.title} sub={t.events.sub} mantra={t.mantra} />
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-5xl px-6">
          <Reveal>
            <img src={banner.url} alt={t.ui.gallery.photo} width={banner.width} height={banner.height} loading="lazy" className="aspect-[16/7] w-full rounded-3xl object-cover object-[50%_35%] shadow-glow" />
          </Reveal>
          <p className="mx-auto mt-10 max-w-3xl text-center text-lg leading-relaxed text-muted-foreground">{t.pages.events.intro}</p>
          <h2 className="mt-14 text-3xl font-semibold text-secondary md:text-4xl">{t.ui.events.upcoming}</h2>
          {upcoming.length > 0 ? (
            <div className="mt-6 grid gap-5">{upcoming.map((e) => <EventCard key={e.id} event={e} today={today} />)}</div>
          ) : (
            <div className="mt-6 rounded-3xl border border-gold/50 bg-card px-8 py-12 text-center">
              <Diya className="mx-auto h-14 w-14" />
              <h3 className="mt-5 text-2xl font-semibold text-secondary">{t.events.noneTitle}</h3>
              <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{t.events.noneText}</p>
              <div className="mt-7 flex flex-wrap justify-center gap-4">
                <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-full bg-saffron px-6 py-3 font-semibold text-primary-foreground">{t.common.joinChannel}</a>
                <Button type="button" variant="outline" onClick={openKatha} className="h-auto rounded-full border-secondary px-6 py-3 text-base font-semibold text-secondary">{t.common.bookKatha}</Button>
              </div>
            </div>
          )}
          {past.length > 0 ? (
            <>
              <h2 className="mt-16 text-3xl font-semibold text-secondary md:text-4xl">{t.ui.events.past}</h2>
              <div className="mt-6 grid gap-5">{past.map((e) => <EventCard key={e.id} event={e} today={today} muted />)}</div>
            </>
          ) : null}
        </div>
      </section>
      <Band title={t.pages.events.kindsTitle} tone="muted">
        <ItemGrid items={t.pages.events.kinds} cols={3} />
      </Band>
      <InviteSteps tone="plain" />
    </>
  );
}
