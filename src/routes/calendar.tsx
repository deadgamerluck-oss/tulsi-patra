import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MoonPhase, PageHeader, Reveal, SectionTitle } from "@/components/site/decor";
import { FestivalArt } from "@/components/site/Sky";
import { getMonthNotes } from "@/lib/content.functions";
import { monthFestivals } from "@/lib/calendar-festivals";
import { useI18n } from "@/lib/i18n";
import { formatDay, localIso, num, pick } from "@/lib/localized";
import { computePanchang, DEFAULT_PLACE, festivalName, monthCells, nameOf, savedPlace, shiftMonth, type Place } from "@/lib/panchang";
import { pageHead } from "@/lib/seo";
import type { Lang } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/calendar")({
  validateSearch: (s: Record<string, unknown>): { month?: string } => {
    const m = s["month"];
    return typeof m === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? { month: m } : {};
  },
  head: () => pageHead("Hindu Calendar", "Monthly Hindu Panchang calendar: the tithi of every day with vrat and festivals, and the full Panchang of any date."),
  component: CalendarPage,
});

const LOCALE: Record<Lang, string> = { en: "en-GB", hi: "hi-IN", gu: "gu-IN" };
const FIRST_YEAR = 1900, LAST_YEAR = 2100;
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
// 1 January 2023 was a Sunday, so these seven dates name the week in order.
const WEEK = Array.from({ length: 7 }, (_, i) => `2023-01-0${i + 1}`);

function CalendarPage() {
  const { t, lang } = useI18n();
  const c = t.ui.calendar, p = t.ui.panchang;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [today, setToday] = useState<string | null>(null);
  const [place, setPlace] = useState<Place>(DEFAULT_PLACE);
  const [picked, setPicked] = useState<string | null>(null);

  // Today's date and the saved place belong to the visitor's device, so they are read after the page loads.
  useEffect(() => {
    setToday(localIso(new Date()));
    setPlace(savedPlace());
  }, []);

  const month = search.month ?? today?.slice(0, 7) ?? null;
  const selected = !month ? null : picked?.startsWith(month) ? picked : today?.startsWith(month) ? today : `${month}-01`;
  const cells = useMemo(() => (month ? monthCells(month) : []), [month]);
  const days = useMemo(() => new Map(cells.flatMap((iso) => (iso ? [[iso, computePanchang(iso, place)] as const] : []))), [cells, place]);
  const fetchNotes = useServerFn(getMonthNotes);
  const notes = useQuery({ queryKey: ["month-notes", month], queryFn: () => fetchNotes({ data: { month: month ?? "" } }), enabled: month !== null, staleTime: 60 * 60_000 });
  const festivalDays = useMemo(() => monthFestivals(days, notes.data ?? []), [days, notes.data]);
  const noteOf = (iso: string) => festivalDays.find((x) => x.day === iso) ?? notes.data?.find((x) => x.day === iso);
  const festivalOf = (iso: string) => festivalDays.find((x) => x.day === iso);
  const description = (iso: string) => { const n = festivalOf(iso); return n ? pick(n.details, lang) || c.guides[n.guide] : ""; };
  const festival = (iso: string) => {
    const n = noteOf(iso);
    return n ? festivalName(n.note, lang) : "";
  };
  // Pictures are matched on the festival's own name, whichever language the reader is using.
  const art = (iso: string) => { const n = noteOf(iso); return { name: n ? pick(n.note, "hi") || pick(n.note, "en") : "", chosen: n?.art ?? null }; };
  const detail = useRef<HTMLDivElement>(null);


  const go = (next: string) => {
    const y = Number(next.slice(0, 4));
    if (y < FIRST_YEAR || y > LAST_YEAR) return;
    setPicked(null);
    void navigate({ to: ".", search: { month: next }, resetScroll: false });
  };
  const time = (d: Date | null) => (d ? new Intl.DateTimeFormat(LOCALE[lang], { hour: "numeric", minute: "2-digit", timeZone: place.tz }).format(d) : "—");
  const selectClass = "rounded-lg border border-input bg-background px-3 py-2.5 text-foreground outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20";
  const info = selected ? days.get(selected) : undefined;
  const fact = (name: string, value: string) => (
    <div className="rounded-xl border border-border bg-background p-4">
      <dt className="text-sm font-semibold tracking-wide text-primary">{name}</dt>
      <dd className="mt-1 font-display text-xl text-secondary">{value}</dd>
    </div>
  );

  return (
    <>
      <PageHeader title={c.title} sub={c.sub} mantra={t.mantra} />
      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {month ? (
            <>
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-gold/50 bg-card p-4 sm:p-5">
                <Button type="button" variant="outline" size="icon" aria-label={c.prev} onClick={() => go(shiftMonth(month, -1))} className="rounded-full"><ChevronLeft /></Button>
                <div className="flex min-w-0 flex-wrap items-center justify-center gap-2">
                  <select aria-label={c.month} value={month.slice(5)} onChange={(e) => go(`${month.slice(0, 4)}-${e.target.value}`)} className={selectClass}>
                    {MONTHS.map((m) => <option key={m} value={m}>{formatDay(`2024-${m}-01`, lang, { month: "long" })}</option>)}
                  </select>
                  <select aria-label={c.year} value={month.slice(0, 4)} onChange={(e) => go(`${e.target.value}-${month.slice(5)}`)} className={selectClass}>
                    {YEARS.map((y) => <option key={y} value={y}>{num(y, lang)}</option>)}
                  </select>
                  {today ? <Button type="button" variant="outline" onClick={() => { go(today.slice(0, 7)); setPicked(today); }} className="h-auto py-2.5">{p.today}</Button> : null}
                </div>
                <Button type="button" variant="outline" size="icon" aria-label={c.next} onClick={() => go(shiftMonth(month, 1))} className="rounded-full"><ChevronRight /></Button>
              </div>
              <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm text-muted-foreground">
                <span><MapPin className="inline size-4 text-primary" /> {c.placeNote} {place.name}</span>
                <Link to="/panchang" className="font-semibold text-primary underline-offset-4 hover:underline">{c.changePlace}</Link>
              </p>

              <h2 className="mt-8 text-center font-display text-3xl font-semibold text-secondary md:text-4xl">{formatDay(`${month}-01`, lang, { month: "long", year: "numeric" })}</h2>
              <div className="mt-5 grid grid-cols-7 gap-1 sm:gap-2" data-testid="month-grid">
                {WEEK.map((d) => <div key={d} className="pb-1 text-center text-xs font-semibold tracking-wide text-primary sm:text-sm">{formatDay(d, lang, { weekday: "short" })}</div>)}
                {cells.map((iso, i) => {
                  if (!iso) return <div key={`${month}-blank-${i}`} aria-hidden="true" />;
                  const d = days.get(iso);
                  const fest = festival(iso);
                  return (
                    <button key={iso} type="button" aria-pressed={iso === selected} aria-label={formatDay(iso, lang)} onClick={() => setPicked(iso)}
                      style={{ "--i": i } as CSSProperties}
                      className={cn("cal-cell relative flex min-h-[4.5rem] min-w-0 flex-col items-center gap-0.5 rounded-lg border p-1 text-left transition-colors hover:border-primary md:min-h-28 md:items-start md:p-2", iso === selected ? "border-primary bg-primary/10 shadow-glow" : fest ? "border-gold/60 bg-card" : "border-border bg-card")}>
                      <span className={cn("grid size-8 shrink-0 place-items-center rounded-full font-display text-lg", iso === today ? "bg-primary text-primary-foreground" : "text-secondary")}>{num(Number(iso.slice(8)), lang)}</span>
                      {d ? <span className="hidden w-full truncate text-xs text-muted-foreground md:block">{nameOf(d.paksha, lang)} {nameOf(d.tithi, lang)}</span> : null}
                      {fest ? <><span className="hidden w-full text-xs font-semibold leading-tight text-primary md:line-clamp-2">{fest}</span><span className="size-1.5 rounded-full bg-primary md:hidden" aria-hidden="true" /></> : null}
                      <span className="md:absolute md:right-1.5 md:top-1.5">
                        {d ? <FestivalArt {...art(iso)} tithi={d.tithiIndex} className="size-6 border border-gold/40 md:size-9" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2"><span className="size-4 rounded-full bg-primary" /> {c.legendToday}</span>
                <span className="inline-flex items-center gap-2"><FestivalArt name="-" chosen="diya" className="size-6" /> {c.legendFestival}</span>
                <span>{c.hint}</span>
              </p>

              {selected && info ? (
                <div ref={detail} key={selected} className="animate-fade-up mt-10 scroll-mt-48 rounded-2xl border border-gold/50 bg-card p-6 md:p-8" data-testid="day-detail">
                  <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold tracking-[0.2em] text-primary">{formatDay(selected, lang)}</p>
                      <h2 className="mt-2 font-display text-3xl font-semibold text-secondary md:text-4xl">{nameOf(info.paksha, lang)} · {nameOf(info.tithi, lang)}</h2>
                      {festival(selected) ? <p className="mt-3 text-lg"><span className="font-semibold text-primary">{c.festival}:</span> {festival(selected)}</p> : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <FestivalArt {...art(selected)} tithi={info.tithiIndex} className="size-20 border-2 border-gold/60 md:size-28" />
                      <MoonPhase tithi={info.tithiIndex} className="moon-glow size-14 md:size-20" />
                    </div>
                  </div>
                  {festivalOf(selected) ? <div className="mt-6 rounded-xl border border-gold/40 bg-background p-5" data-testid="festival-detail">
                    <p className="text-sm font-semibold text-primary">{festivalOf(selected)?.calculated ? c.calculated : c.savedDate}</p>
                    <h3 className="mt-2 font-display text-2xl text-secondary">{c.details}</h3>
                    <p className="mt-3 whitespace-pre-line leading-relaxed">{description(selected)}</p>
                  </div> : null}
                  <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {fact(p.nakshatra, nameOf(info.nakshatra, lang))}
                    {fact(p.yoga, nameOf(info.yoga, lang))}
                    {fact(p.karana, nameOf(info.karana, lang))}
                    {fact(p.rashi, nameOf(info.rashi, lang))}
                    {fact(p.vara, nameOf(info.vara, lang))}
                    {fact(p.sunrise, time(info.sunrise))}
                    {fact(p.sunset, time(info.sunset))}
                    {fact(p.rahu, info.rahu ? `${time(info.rahu.start)} – ${time(info.rahu.end)}` : "—")}
                  </dl>
                  <Link to="/panchang" search={{ day: selected }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 font-semibold text-secondary-foreground">{c.full} <ArrowRight className="size-4" /></Link>
                </div>
              ) : null}
              {festivalDays.length > 0 ? (
                <div className="mt-14" data-testid="month-festivals">
                  <Reveal><SectionTitle className="text-secondary">{p.festivals}</SectionTitle></Reveal>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.festivalNotice}</p>
                  <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {festivalDays.map((n) => (
                      <li key={n.day}>
                        <button type="button" aria-pressed={n.day === selected} onClick={() => { setPicked(n.day); detail.current?.scrollIntoView({ block: "center" }); }}
                          className={cn("lift grid h-full w-full justify-items-start gap-3 rounded-2xl border bg-card p-5 text-left", n.day === selected ? "border-primary shadow-glow" : "border-border")}>
                          <div className="flex w-full items-center justify-between gap-3"><FestivalArt {...art(n.day)} className="size-20" /><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{n.calculated ? c.calculated : c.savedDate}</span></div>
                          <span className="text-sm font-semibold tracking-wide text-primary">{formatDay(n.day, lang, { day: "numeric", month: "short", weekday: "short" })}</span>
                          <span className="font-display text-xl font-semibold leading-snug text-secondary">{festivalName(n.note, lang)}</span>
                          <span className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{description(n.day)}</span>
                          <span className="inline-flex items-center gap-2 font-semibold text-primary">{c.viewDetails}<ArrowRight className="size-4" /></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <p className="mt-6 text-sm text-muted-foreground">{p.note}</p>
            </>
          ) : <div className="h-[36rem] animate-pulse rounded-2xl bg-muted" aria-hidden="true" />}
        </div>
      </section>
    </>
  );
}
