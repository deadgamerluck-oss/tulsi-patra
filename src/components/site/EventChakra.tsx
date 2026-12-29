import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import type { EventItem } from "@/lib/content.functions";
import { useI18n } from "@/lib/i18n";
import { formatDay, pick } from "@/lib/localized";
import { Chakra } from "./decor";

const CLOSED = "tulsipatra-event-chakra";

/** The upcoming event, carried in on a spinning Sudarshan Chakra from the bottom-left corner. Opens the Events page. */
export function EventChakra({ event, isToday }: { event: EventItem; isToday: boolean }) {
  const { t, lang } = useI18n();
  // Closing it hides this event for the visit; a new event shows again.
  const [closed, setClosed] = useState<boolean | null>(null);
  useEffect(() => setClosed(window.sessionStorage.getItem(CLOSED) === event.id), [event.id]);
  if (closed !== false) return null;

  const when = isToday ? event.timeText : formatDay(event.startsOn, lang, { weekday: "short", day: "numeric", month: "short" });
  const meta = [when, event.location].filter(Boolean).join(" · ");
  return (
    <div className="event-chakra fixed bottom-24 left-3 z-40 sm:bottom-5 sm:left-5">
      <Link to="/events" className="group flex items-center gap-0 rounded-3xl outline-hidden">
        <span className="relative z-10 grid size-12 shrink-0 place-items-center sm:size-24">
          <span className="chakra-glow absolute inset-2 rounded-full" aria-hidden="true" />
          <Chakra className="chakra-wheel relative size-full" />
        </span>
        <span className="-ml-3 block w-60 max-w-[calc(100vw-4rem)] rounded-2xl border border-gold/70 bg-secondary px-4 py-3 pl-5 text-secondary-foreground shadow-glow transition-transform group-hover:-translate-y-0.5 group-focus-visible:ring-3 group-focus-visible:ring-gold sm:-ml-7 sm:w-64 sm:pl-10">
          <span className="flex items-center gap-2 pr-8 text-sm font-semibold tracking-wide text-gold uppercase">
            <span className="animate-beacon size-2 rounded-full bg-primary-glow" aria-hidden="true" />
            {isToday ? t.ui.topBar.eventToday : t.ui.topBar.nextEvent}
          </span>
          <span className="mt-1 line-clamp-2 font-display text-xl leading-tight font-semibold">{pick(event.title, lang)}</span>
          {meta ? <span className="mt-1 block truncate text-sm opacity-85">{meta}</span> : null}
          <span className="mt-2 flex items-center gap-1 text-sm font-semibold text-gold">{t.ui.eventPopup.view} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
        </span>
      </Link>
      <button
        type="button"
        aria-label={t.ui.eventPopup.close}
        onClick={() => { window.sessionStorage.setItem(CLOSED, event.id); setClosed(true); }}
        className="absolute top-0 right-0 z-20 grid size-11 place-items-center rounded-full text-secondary-foreground/80 hover:bg-secondary-foreground/15 hover:text-secondary-foreground focus-visible:ring-3 focus-visible:ring-gold"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
