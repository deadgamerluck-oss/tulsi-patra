import { CalendarDays, Clock, MapPin } from "lucide-react";
import type { EventItem } from "@/lib/content.functions";
import { useI18n } from "@/lib/i18n";
import { formatDay, num, pick } from "@/lib/localized";
import { cn } from "@/lib/utils";

/** Splits events into those still to come (or running today) and earlier ones, for the visitor's date. */
export function splitEvents(events: EventItem[], today: string) {
  const upcoming = events.filter((e) => (e.endsOn ?? e.startsOn) >= today).sort((a, b) => a.startsOn.localeCompare(b.startsOn));
  const past = events.filter((e) => (e.endsOn ?? e.startsOn) < today);
  return { upcoming, past };
}

export function EventCard({ event, today, muted }: { event: EventItem; today: string; muted?: boolean }) {
  const { t, lang } = useI18n();
  const live = event.startsOn <= today && (event.endsOn ?? event.startsOn) >= today;
  const description = pick(event.description, lang);
  return (
    <article className={cn("lift grid gap-5 rounded-2xl border bg-card p-6 sm:grid-cols-[6.5rem_minmax(0,1fr)]", live ? "border-primary shadow-glow" : "border-border", muted && "opacity-85")}>
      <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl bg-secondary text-secondary-foreground sm:h-auto sm:w-auto sm:self-start sm:py-4">
        <span className="font-display text-4xl leading-none text-gold">{num(Number(event.startsOn.slice(8)), lang)}</span>
        <span className="mt-1 text-xs uppercase tracking-wider">{formatDay(event.startsOn, lang, { month: "short", year: "numeric" })}</span>
      </div>
      <div className="min-w-0">
        {live ? <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-saffron px-3 py-0.5 text-sm font-semibold text-primary-foreground"><span className="animate-beacon size-2 rounded-full bg-primary-foreground" aria-hidden="true" />{t.ui.events.today}</p> : null}
        <h3 className="text-2xl font-semibold text-secondary">{pick(event.title, lang)}</h3>
        <ul className="mt-3 grid gap-1.5 text-muted-foreground">
          <li className="flex items-start gap-2"><CalendarDays className="mt-1 size-4 shrink-0 text-primary" /> {formatDay(event.startsOn, lang)}{event.endsOn && event.endsOn !== event.startsOn ? ` – ${formatDay(event.endsOn, lang)}` : ""}</li>
          {event.timeText ? <li className="flex items-start gap-2"><Clock className="mt-1 size-4 shrink-0 text-primary" /> {event.timeText}</li> : null}
          {event.location ? <li className="flex items-start gap-2"><MapPin className="mt-1 size-4 shrink-0 text-primary" /> {event.location}</li> : null}
        </ul>
        {description ? (
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold text-primary">{t.ui.topBar.details}</summary>
            <p className="mt-2 whitespace-pre-line text-muted-foreground">{description}</p>
          </details>
        ) : null}
        {event.link ? <a href={event.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">{t.common.readMore}</a> : null}
      </div>
    </article>
  );
}
