import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Om, Reveal, SectionTitle } from "@/components/site/decor";
import { useChrome } from "@/components/site/SiteChrome";
import { useI18n } from "@/lib/i18n";
import { num } from "@/lib/localized";
import { cn } from "@/lib/utils";

type Item = { title: string; text: string };

/** A titled band of the page; `tone` alternates the background between neighbouring sections. */
export function Band({ title, sub, tone = "plain", children }: { title: string; sub?: string; tone?: "plain" | "muted"; children: ReactNode }) {
  return (
    <section className={cn("relative overflow-hidden py-16 md:py-20", tone === "muted" && "bg-muted/60")}>
      <div className="relative mx-auto max-w-6xl px-6">
        <Reveal className="text-center">
          {tone === "muted" ? <Om className="animate-halo mb-3 block text-4xl leading-none text-primary/40" /> : null}
          <SectionTitle align="center" className="text-secondary">{title}</SectionTitle>
          {sub ? <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">{sub}</p> : null}
        </Reveal>
        <div className="mt-10 md:mt-12">{children}</div>
      </div>
    </section>
  );
}

const COLS = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4", 5: "sm:grid-cols-2 lg:grid-cols-5" } as const;

export function ItemGrid({ items, cols = 4, numbered }: { items: readonly Item[]; cols?: keyof typeof COLS; numbered?: boolean }) {
  const { lang } = useI18n();
  return (
    <div className={cn("grid gap-5", COLS[cols])}>
      {items.map((item, i) => (
        <Reveal key={item.title} delay={i * 90}>
          <div className="lift h-full rounded-2xl border border-border bg-card p-6">
            {numbered ? <span className="mb-3 grid size-10 place-items-center rounded-full bg-secondary font-display text-xl text-gold">{num(i + 1, lang)}</span> : null}
            <h3 className="text-xl font-semibold text-secondary">{item.title}</h3>
            <p className="mt-2 text-muted-foreground">{item.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** The three steps of inviting a katha, with the button that opens the request form. */
export function InviteSteps({ tone = "muted", button = true }: { tone?: "plain" | "muted"; button?: boolean }) {
  const { t } = useI18n();
  const { openKatha } = useChrome();
  const s = t.pages.steps;
  return (
    <Band title={s.title} sub={s.sub} tone={tone}>
      <ItemGrid items={s.items} cols={3} numbered />
      {button ? (
        <div className="mt-10 text-center">
          <Button type="button" variant="secondary" onClick={openKatha} className="h-auto px-6 py-3 text-base font-semibold">{t.common.bookKatha} <ArrowRight className="h-4 w-4" /></Button>
        </div>
      ) : null}
    </Band>
  );
}
