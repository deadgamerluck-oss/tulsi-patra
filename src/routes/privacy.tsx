import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/decor";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy policy", "How Tulsipatra handles contact details, visits, analytics and advertising choices."),
  component: Privacy,
});

function Privacy() {
  const { t } = useI18n();
  const copy = t.ui.privacy;
  return (
    <>
      <PageHeader title={copy.title} sub={copy.sub} mantra={t.mantra} />
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-3xl px-6">
          <p className="text-lg leading-8 text-muted-foreground">{copy.intro}</p>
          <div className="mt-8 grid gap-5">
            {copy.sections.map((section) => (
              <section key={section.title} className="rounded-3xl border border-border bg-card p-6">
                <h2 className="font-display text-2xl font-semibold text-secondary">{section.title}</h2>
                <p className="mt-3 leading-8 text-muted-foreground">{section.text}</p>
              </section>
            ))}
          </div>
          <p className="mt-8 leading-8 text-secondary">{copy.contact} <a href={`mailto:${SITE.email}`} className="break-all font-medium text-primary underline underline-offset-4">{SITE.email}</a></p>
        </div>
      </section>
    </>
  );
}
