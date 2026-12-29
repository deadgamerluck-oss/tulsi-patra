import { createFileRoute } from "@tanstack/react-router";
import { Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingForm } from "@/components/site/BookingForm";
import { PageHeader, Reveal } from "@/components/site/decor";
import { Band, InviteSteps } from "@/components/site/sections";
import { SocialLinks } from "@/components/site/SocialLinks";
import { useI18n } from "@/lib/i18n";
import { photo } from "@/lib/photos";
import { SITE } from "@/lib/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { service?: string } => typeof search['service'] === 'string' ? { service: search['service'] } : {},
  head: () => pageHead("Invite for Katha", "Send a request to organise Shree Ram Katha, Sundarkand Path, Hanuman Chalisa or Jeevan Mantra with Tulsipatra."),
  component: Contact,
});

function Contact() {
  const { t } = useI18n();
  const { service = '' } = Route.useSearch();
  const portrait = photo(9);
  return <>
    <PageHeader title={t.contact.title} sub={t.contact.sub} mantra={t.mantra} />
    <section className="py-16 md:py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-6 lg:grid-cols-[1.7fr_1fr]">
        <Reveal><BookingForm service={service} /></Reveal>
        <Reveal delay={150} className="border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <img src={portrait.url} alt={t.ui.gallery.photo} width={portrait.width} height={portrait.height} loading="lazy" className="mx-auto mb-6 max-h-72 w-auto mix-blend-multiply" />
          <Mail className="size-8 text-primary" />
          <h2 className="mt-4 text-3xl text-secondary">{t.contact.emailUs}</h2>
          <a href={`mailto:${SITE.email}`} className="mt-4 inline-block break-all text-lg text-primary underline-offset-4 hover:underline">{SITE.email}</a>
          <p className="mt-10 text-lg text-secondary">{t.common.followUs}</p>
          <SocialLinks className="mt-4 [&_a]:text-primary" />
          <Button asChild variant="outline" className="mt-6 h-auto whitespace-normal py-3"><a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">{t.common.joinChannel}</a></Button>
        </Reveal>
      </div>
    </section>
    <InviteSteps button={false} />
    <Band title={t.pages.contact.shareTitle}>
      <ul className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
        {t.pages.contact.share.map((x) => (
          <li key={x} className="flex gap-3 rounded-xl border border-border bg-card p-4"><Check className="mt-1 h-4 w-4 shrink-0 text-primary" /> <span>{x}</span></li>
        ))}
      </ul>
    </Band>
  </>;
}
