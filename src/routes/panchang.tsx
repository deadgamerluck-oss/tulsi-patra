import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarDays, MapPin, Moon, Search, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Divider, PageHeader, Reveal } from "@/components/site/decor";
import { Band, ItemGrid } from "@/components/site/sections";
import { FestivalArt, SkyCard } from "@/components/site/Sky";
import { getMonthNotes } from "@/lib/content.functions";
import { monthFestivals } from "@/lib/calendar-festivals";
import { useI18n } from "@/lib/i18n";
import { formatDay, localIso, pick } from "@/lib/localized";
import { computePanchang, DEFAULT_PLACE, festivalName, nameOf, PLACE_KEY, savedPlace, type Chog, type Place, type Span } from "@/lib/panchang";
import { pageHead } from "@/lib/seo";
import type { Lang } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/panchang")({
  head: () => pageHead("Panchang & Choghadiya", "Daily Panchang for any place: tithi, nakshatra, yoga, karana, sunrise and sunset, Rahu Kaal, muhurat, Choghadiya and the month's vrat and festivals."),
  validateSearch: (s: Record<string, unknown>): { day?: string } => {
    const d = s["day"];
    return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? { day: d } : {};
  },
  component: PanchangPage,
});

const LOCALE: Record<Lang, string> = { en: "en-GB", hi: "hi-IN", gu: "gu-IN" };
type GeoResult = { name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone: string };
const label = nameOf;

function PanchangPage() {
  const { t, lang } = useI18n();
  const p = t.ui.panchang;
  const search = Route.useSearch();
  const [day, setDay] = useState<string | null>(null);
  const [place, setPlace] = useState<Place>(DEFAULT_PLACE);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  // Dates and saved places depend on the visitor's device, so they are read after the page loads.
  useEffect(() => {
    setDay(search.day ?? localIso(new Date()));
    setPlace(savedPlace());
    setNow(new Date());
    // The clock moves the sun along its path and marks the running choghadiya.
    const tick = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const data = useMemo(() => (day ? computePanchang(day, place) : null), [day, place]);
  const month = day?.slice(0, 7) ?? null;
  const fetchNotes = useServerFn(getMonthNotes);
  const notes = useQuery({ queryKey: ["month-notes", month], queryFn: () => fetchNotes({ data: { month: month ?? "" } }), enabled: month !== null, staleTime: 60 * 60_000 });
  const monthDays = useMemo(() => {
    const out = new Map<string, { tithiIndex: number }>();
    if (month) {
      const [year = 2000, m = 1] = month.split("-").map(Number);
      const count = new Date(Date.UTC(year, m, 0)).getUTCDate();
      for (let i = 1; i <= count; i++) { const iso = `${month}-${String(i).padStart(2, "0")}`; out.set(iso, computePanchang(iso, place)); }
    }
    return out;
  }, [month, place]);
  const festivals = useMemo(() => monthFestivals(monthDays, notes.data ?? []), [monthDays, notes.data]);
  const dayFestival = festivals.find((n) => n.day === day);
  const dayNote = dayFestival ?? notes.data?.find((n) => n.day === day);

  const time = (d: Date | null) => (d ? new Intl.DateTimeFormat(LOCALE[lang], { hour: "numeric", minute: "2-digit", timeZone: place.tz }).format(d) : "—");
  const dateTime = (d: Date) => new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: place.tz }).format(d);
  const span = (s: Span | null) => (s ? `${time(s.start)} – ${time(s.end)}` : "—");

  async function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim().length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name=${encodeURIComponent(query.trim())}`);
      const json = (await res.json()) as { results?: GeoResult[] };
      setResults(json.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }
  function choose(r: GeoResult) {
    const next: Place = { name: [r.name, r.admin1, r.country].filter(Boolean).join(", "), lat: r.latitude, lon: r.longitude, tz: r.timezone };
    setPlace(next);
    setResults(null);
    setQuery("");
    window.localStorage.setItem(PLACE_KEY, JSON.stringify(next));
  }

  const inputClass = "block w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20";
  const cell = (name: string, value: string, sub?: string) => (
    <div className="lift rounded-xl border border-border bg-card p-5">
      <p className="text-sm font-semibold tracking-wide text-primary">{name}</p>
      <p className="mt-1 font-display text-2xl text-secondary">{value}</p>
      {sub ? <p className="mt-1 text-sm text-muted-foreground">{sub}</p> : null}
    </div>
  );
  const chogList = (title: string, icon: typeof Sun, list: Chog[]) => {
    const Icon = icon;
    return (
      <div>
        <h3 className="flex items-center gap-2 text-2xl font-semibold text-secondary"><Icon className="size-5 text-primary" /> {title}</h3>
        <ul className="mt-4 grid gap-2">
          {list.map((c) => { const running = now !== null && now >= c.start && now < c.end; return (
            <li key={c.start.getTime()} data-now={running ? "yes" : undefined} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border-l-4 bg-card px-4 py-2.5", running && "now-row", c.quality === "good" ? "border-leaf" : c.quality === "bad" ? "border-destructive" : "border-gold")}>
              <span className="min-w-0"><span className="font-display text-lg text-secondary">{label(c.name, lang)}</span> <span className="text-sm text-muted-foreground">· {c.quality === "good" ? p.good : c.quality === "bad" ? p.bad : p.neutral}</span>{running ? <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-saffron px-2.5 py-0.5 text-sm font-semibold text-primary-foreground"><span className="animate-beacon size-2 rounded-full bg-primary-foreground" aria-hidden="true" />{p.now}</span> : null}</span>
              <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{time(c.start)} – {time(c.end)}</span>
            </li>
          ); })}
        </ul>
      </div>
    );
  };

  return (
    <>
      <PageHeader title={p.title} sub={p.sub} mantra={t.mantra} />
      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-5 rounded-2xl border border-gold/50 bg-card p-6 md:grid-cols-[auto_minmax(0,1fr)]">
            <label className="font-medium">{p.date}
              <span className="mt-2 flex gap-2">
                <input type="date" value={day ?? ""} onChange={(e) => e.target.value && setDay(e.target.value)} className={inputClass} />
                <Button type="button" variant="outline" onClick={() => setDay(localIso(new Date()))} className="h-auto">{p.today}</Button>
              </span>
            </label>
            <form onSubmit={onSearch} className="relative">
              <label className="font-medium" htmlFor="place-search">{p.place}: <span className="font-normal text-muted-foreground"><MapPin className="inline size-4 text-primary" /> {place.name}</span></label>
              <span className="mt-2 flex gap-2">
                <input id="place-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={p.searchPlaceholder} className={inputClass} />
                <Button type="submit" disabled={searching} className="h-auto bg-secondary text-secondary-foreground hover:bg-secondary/90"><Search /> {p.search}</Button>
              </span>
              {results ? (
                <ul className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
                  {results.length === 0 ? <li className="px-4 py-3 text-muted-foreground">{p.notFound}</li> : null}
                  {results.map((r) => (
                    <li key={`${r.latitude}-${r.longitude}`}>
                      <button type="button" onClick={() => choose(r)} className="block w-full px-4 py-2.5 text-left hover:bg-muted">{[r.name, r.admin1, r.country].filter(Boolean).join(", ")}</button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </form>
          </div>

          {data && day ? (
            <>
              <Reveal className="mt-12 text-center">
                <p className="text-sm font-semibold tracking-[0.25em] text-primary">{formatDay(day, lang)}</p>
                <div className="mt-5 flex justify-center" data-testid="panchang-day-art">
                  <FestivalArt name={dayNote ? pick(dayNote.note, "hi") || pick(dayNote.note, "en") : ""} chosen={dayNote?.art ?? null} tithi={data.tithiIndex} className="size-20 border-2 border-gold/60 sm:size-24" />
                </div>
                <h2 className="mt-4 text-4xl font-semibold text-secondary md:text-5xl">{label(data.paksha, lang)} · {label(data.tithi, lang)}</h2>
                {dayFestival ? <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-gold/50 bg-card p-5 text-left" data-testid="panchang-festival-detail">
                  <p className="text-sm font-semibold text-primary">{dayFestival.calculated ? t.ui.calendar.calculated : t.ui.calendar.savedDate}</p>
                  <h3 className="mt-2 font-display text-2xl text-secondary">{festivalName(dayFestival.note, lang)}</h3>
                  <p className="mt-3 whitespace-pre-line leading-relaxed">{pick(dayFestival.details, lang) || t.ui.calendar.guides[dayFestival.guide]}</p>
                </div> : null}
                <Divider className="mt-5" />
              </Reveal>
              <Reveal className="mt-8">
                <SkyCard label={p.sky} sunrise={data.sunrise} sunset={data.sunset} now={now && day === localIso(now) ? now : null} tithi={data.tithiIndex} moonName={label(data.tithi, lang)}
                  rows={[{ label: p.sunrise, value: time(data.sunrise) }, { label: p.sunset, value: time(data.sunset) }, { label: p.moonrise, value: time(data.moonrise) }, { label: p.moonset, value: time(data.moonset) }]} />
              </Reveal>
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cell(p.tithi, label(data.tithi, lang), `${p.upto} ${dateTime(data.tithiEnds)}`)}
                {cell(p.nakshatra, label(data.nakshatra, lang), `${p.upto} ${dateTime(data.nakshatraEnds)}`)}
                {cell(p.yoga, label(data.yoga, lang), `${p.upto} ${dateTime(data.yogaEnds)}`)}
                {cell(p.karana, label(data.karana, lang))}
                {cell(p.vara, label(data.vara, lang))}
                {cell(p.paksha, label(data.paksha, lang))}
                {cell(p.rashi, label(data.rashi, lang))}
                {cell(p.sunMoon, `${time(data.sunrise)} – ${time(data.sunset)}`, `${p.moonrise} ${time(data.moonrise)} · ${p.moonset} ${time(data.moonset)}`)}
              </div>

              <h3 className="mt-14 text-3xl font-semibold text-secondary">{p.muhurat}</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cell(p.brahma, span(data.brahma), p.good)}
                {cell(p.abhijit, span(data.abhijit), p.good)}
                {cell(p.sunrise, time(data.sunrise), `${p.sunset} ${time(data.sunset)}`)}
                {cell(p.rahu, span(data.rahu), p.bad)}
                {cell(p.yamaganda, span(data.yamaganda), p.bad)}
                {cell(p.gulika, span(data.gulika), p.bad)}
              </div>

              <div className="mt-14 grid gap-10 lg:grid-cols-2">
                {chogList(p.dayChog, Sun, data.dayChog)}
                {chogList(p.nightChog, Moon, data.nightChog)}
              </div>
              <p className="mt-8 text-sm text-muted-foreground">{p.note}</p>

              <div className="mt-16 flex flex-wrap items-end justify-between gap-4">
                <h3 className="text-3xl font-semibold text-secondary">{p.festivals}</h3>
                <Link to="/calendar" search={{ month: day.slice(0, 7) }} className="inline-flex items-center gap-2 rounded-full border border-secondary px-5 py-2 font-semibold text-secondary hover:bg-secondary hover:text-secondary-foreground"><CalendarDays className="size-4" /> {t.ui.calendar.open}</Link>
              </div>
              <p className="mt-1 text-muted-foreground">{formatDay(`${day.slice(0, 7)}-01`, lang, { month: "long", year: "numeric" })}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.ui.calendar.festivalNotice}</p>
              {festivals.length > 0 ? (
                <ul className="mt-6 grid gap-3 md:grid-cols-2">
                  {festivals.map((n) => (
                    <li key={n.day}>
                      <button type="button" onClick={() => setDay(n.day)} className={cn("lift grid w-full grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-4 text-left", n.day === day ? "border-primary shadow-glow" : "border-border")}>
                        <span className="grid size-14 place-items-center rounded-lg bg-secondary font-display text-2xl text-gold">{formatDay(n.day, lang, { day: "numeric" })}</span>
                        <span className="min-w-0">
                          <span className="block font-display text-lg text-secondary">{festivalName(n.note, lang) || festivalName(n.tithi, lang)}</span>
                          <span className="block text-sm text-muted-foreground">{formatDay(n.day, lang, { weekday: "long" })} · {festivalName(n.tithi, lang)}</span>
                        </span>
                        <FestivalArt name={pick(n.note, "hi") || pick(n.note, "en")} chosen={n.art} className="size-14 sm:size-16" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : notes.isPending ? null : <p className="mt-6 text-muted-foreground">{p.noFestivals}</p>}
            </>
          ) : <div className="mt-12 h-96 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />}
        </div>
      </section>
      <Band title={t.pages.panchang.limbsTitle} sub={t.pages.panchang.limbsText} tone="muted">
        <ItemGrid items={t.pages.panchang.limbs} cols={5} numbered />
      </Band>
      <Band title={t.pages.panchang.guideTitle}>
        <ItemGrid items={t.pages.panchang.guide} cols={2} />
      </Band>
    </>
  );
}
