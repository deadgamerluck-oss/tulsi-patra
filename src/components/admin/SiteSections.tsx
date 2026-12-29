import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { asL10n, formatDay, localIso, pick, type L10n } from "@/lib/localized";
import type { Lang } from "@/lib/site";
import { cn } from "@/lib/utils";
import { dailyArtKey, FESTIVAL_ART_KEYS, FESTIVAL_ART_LABELS, festivalArtKey } from "@/lib/festival-art";
import { computePanchang, DEFAULT_PLACE } from "@/lib/panchang";
import { monthFestivals } from "@/lib/calendar-festivals";
import { uiEn, uiHi, uiGu } from "@/lib/translations.ui";
import { FESTIVAL_ART, photo } from "@/lib/photos";
import { HOME_HERO_PHOTOS, homeHeroPhoto } from "@/lib/home-hero";
import { Field, Head, LangTabs, LText, Panel, Toggle, fail, failed, inputCls, saved } from "./kit";

/* ---------- Home banner ---------- */
export function HomeSection() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin-home-hero"], queryFn: async (): Promise<number> => {
    const { data, error } = await supabase.from("site_settings").select("value").eq("key", "home_hero").maybeSingle(); fail(error);
    return homeHeroPhoto(data?.value);
  } });
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => { if (query.data !== undefined) setSelected(query.data); }, [query.data]);
  const save = useMutation({
    mutationFn: async (photoId: number) => {
      const { error } = await supabase.from("site_settings").upsert({ key: "home_hero", value: { photo: photoId }, updated_at: new Date().toISOString() }); fail(error);
    },
    onSuccess: () => { saved(); void queryClient.invalidateQueries({ queryKey: ["admin-home-hero"] }); void queryClient.invalidateQueries({ queryKey: ["home-hero"] }); },
    onError: failed,
  });
  const head = <Head title="Home banner" hint="Choose the photograph of Pujya Snehalbhai Thaker shown at the top of the home page." back={{ label: "All sections", search: {} }} />;
  if (selected === null) return <>{head}<p className="mt-6 text-muted-foreground">Loading…</p></>;
  const current = photo(selected);
  return (
    <>
      {head}
      <div className="mt-6 grid max-w-4xl gap-5">
        <Panel title="Main photograph" hint="Your chosen photograph blends into the full-width banner, without a separate frame. The gentle temple video stays behind it.">
          <div className="relative overflow-hidden bg-background"><img src={current.url} alt="Selected home banner" width={current.width} height={current.height} className="aspect-video w-full object-cover [mask-image:linear-gradient(to_right,transparent,black_28%)]" /></div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5" role="group" aria-label="Home banner photograph">
            {HOME_HERO_PHOTOS.map((n) => {
              const p = photo(n);
              return (
                <button key={n} type="button" aria-pressed={selected === n} aria-label={`Choose home banner photo ${n - 25}`} onClick={() => setSelected(n)} className={cn("rounded-2xl border p-2 text-center transition hover:border-primary", selected === n ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-border")}>
                  <img src={p.url} alt="" width={p.width} height={p.height} loading="lazy" className="aspect-video w-full rounded-xl object-cover" />
                  <span className="mt-1 block text-xs font-semibold">Photo {n - 25}</span>
                </button>
              );
            })}
          </div>
          <div><Button className="h-11" disabled={save.isPending} onClick={() => save.mutate(selected)}><Save /> Save banner</Button></div>
        </Panel>
      </div>
    </>
  );
}

/* ---------- Top bar and popups ---------- */
type Settings = { barEnabled: boolean; barMessage: L10n; subEnabled: boolean; subDelay: number; subTitle: L10n; subText: L10n; kathaEnabled: boolean; kathaTitle: L10n; kathaText: L10n };

export function SiteSection() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin-settings"], queryFn: async (): Promise<Settings> => {
    const { data, error } = await supabase.from("site_settings").select("key, value"); fail(error);
    const get = (key: string): Record<string, unknown> => { const v = data?.find((r) => r.key === key)?.value; return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {}; };
    const bar = get("top_bar"), sub = get("subscribe_popup"), katha = get("katha_popup");
    return { barEnabled: bar["enabled"] !== false, barMessage: asL10n(bar["message"]), subEnabled: sub["enabled"] !== false, subDelay: typeof sub["delay_seconds"] === "number" ? sub["delay_seconds"] : 25, subTitle: asL10n(sub["title"]), subText: asL10n(sub["text"]), kathaEnabled: katha["enabled"] !== false, kathaTitle: asL10n(katha["title"]), kathaText: asL10n(katha["text"]) };
  } });
  const [form, setForm] = useState<Settings | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => { if (query.data) setForm(query.data); }, [query.data]);
  const save = useMutation({
    mutationFn: async (s: Settings) => {
      const now = new Date().toISOString();
      const { error } = await supabase.from("site_settings").upsert([
        { key: "top_bar", value: { enabled: s.barEnabled, message: s.barMessage }, updated_at: now },
        { key: "subscribe_popup", value: { enabled: s.subEnabled, delay_seconds: s.subDelay, title: s.subTitle, text: s.subText }, updated_at: now },
        { key: "katha_popup", value: { enabled: s.kathaEnabled, title: s.kathaTitle, text: s.kathaText }, updated_at: now },
      ]);
      fail(error);
    },
    onSuccess: () => { saved(); void queryClient.invalidateQueries({ queryKey: ["admin-settings"] }); void queryClient.invalidateQueries({ queryKey: ["chrome"] }); },
    onError: failed,
  });
  const head = <Head title="Top bar and popups" hint="Switch each one on or off and change its words." back={{ label: "All sections", search: {} }} />;
  if (!form) return <>{head}<p className="mt-6 text-muted-foreground">Loading…</p></>;
  const set = (patch: Partial<Settings>) => setForm({ ...form, ...patch });
  return (
    <>
      {head}
      <div className="mt-6 grid max-w-3xl gap-5">
        <LangTabs lang={lang} onChange={setLang} />
        <Panel title="Top bar" hint="It always shows today's date, tithi, festival and that day's event.">
          <Toggle label="Show the top bar" checked={form.barEnabled} onChange={(v) => set({ barEnabled: v })} />
          <LText label="Extra announcement (optional)" lang={lang} value={form.barMessage} onChange={(v) => set({ barMessage: v })} />
        </Panel>
        <Panel title="Subscribers popup" hint="Invites new visitors to leave their email for updates.">
          <Toggle label="Show this popup" checked={form.subEnabled} onChange={(v) => set({ subEnabled: v })} />
          <LText label="Heading" lang={lang} value={form.subTitle} onChange={(v) => set({ subTitle: v })} />
          <LText label="Text" lang={lang} value={form.subText} onChange={(v) => set({ subText: v })} rows={2} />
          <Field label="Seconds before it appears"><input type="number" min={3} max={600} value={form.subDelay} onChange={(e) => set({ subDelay: Number(e.target.value) || 25 })} className={`${inputCls} max-w-40`} /></Field>
        </Panel>
        <Panel title="Organise a katha popup" hint="The floating button that opens the katha request form.">
          <Toggle label="Show the button and popup" checked={form.kathaEnabled} onChange={(v) => set({ kathaEnabled: v })} />
          <LText label="Heading" lang={lang} value={form.kathaTitle} onChange={(v) => set({ kathaTitle: v })} />
          <LText label="Text" lang={lang} value={form.kathaText} onChange={(v) => set({ kathaText: v })} rows={2} />
        </Panel>
        <div><Button className="h-11" disabled={save.isPending} onClick={() => save.mutate(form)}><Save /> Save changes</Button></div>
      </div>
    </>
  );
}

/* ---------- Tithi and festival days ---------- */
export function DaysSection() {
  const queryClient = useQueryClient();
  const [day, setDay] = useState(() => localIso(new Date()));
  const [lang, setLang] = useState<Lang>("en");
  const [tithi, setTithi] = useState<L10n>({});
  const [note, setNote] = useState<L10n>({});
  const [details, setDetails] = useState<L10n>({});
  const [art, setArt] = useState<string | null>(null);
  const month = day.slice(0, 7);
  const notes = useQuery({ queryKey: ["admin-month", month], enabled: month.length === 7, queryFn: async () => {
    const [y = 2000, m = 1] = month.split("-").map(Number);
    const end = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const { data, error } = await supabase.from("day_notes").select("day, tithi, note, art, details").gte("day", `${month}-01`).lte("day", `${month}-${String(end).padStart(2, "0")}`).order("day"); fail(error);
    return data ?? [];
  } });
  const monthDays = useMemo(() => {
  const out = new Map<string, { tithiIndex: number }>();
  if (/^\d{4}-\d{2}$/.test(month)) {
    const [y = 2000, m = 1] = month.split("-").map(Number);
    for (let i = 1; i <= new Date(Date.UTC(y, m, 0)).getUTCDate(); i++) { const iso = `${month}-${String(i).padStart(2, "0")}`; out.set(iso, computePanchang(iso, DEFAULT_PLACE)); }
  }
  return out;
  }, [month]);
  const festivals = monthFestivals(monthDays, (notes.data ?? []).map((r) => ({ ...r, note: asL10n(r.note), tithi: asL10n(r.tithi), details: asL10n(r.details) })));
  const row = notes.data?.find((r) => r.day === day);
  const calculated = festivals.find((r) => r.day === day);
  useEffect(() => { if (notes.isSuccess) { setTithi(asL10n(row?.tithi)); setNote(asL10n(row?.note)); setDetails(asL10n(row?.details)); setArt(row?.art ?? null); } }, [notes.isSuccess, row, day]);
  const save = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("day_notes").upsert({ day, tithi, note, art, details, updated_at: new Date().toISOString() }); fail(error); },
    onSuccess: () => { saved(); for (const key of ["admin-month", "chrome", "month-notes"]) void queryClient.invalidateQueries({ queryKey: [key] }); }, onError: failed,
  });
  const auto = festivalArtKey(pick(note, "hi") || pick(note, "en")) ?? (day ? dailyArtKey(computePanchang(day, DEFAULT_PLACE).tithiIndex) : "diya");

  return (
    <>
      <Head title="Tithi and festival days" hint="Every date gets a picture automatically. Add a festival or choose a picture here to override it." back={{ label: "All sections", search: {} }} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title={day ? formatDay(day, "en") : "Pick a day"}>
          <Field label="Day"><input type="date" value={day} onChange={(e) => setDay(e.target.value)} className={`${inputCls} max-w-56`} /></Field>
          {day ? <>
            <LangTabs lang={lang} onChange={setLang} />
            <LText label="Tithi" lang={lang} value={tithi} onChange={setTithi} />
            {calculated?.calculated ? <div className="rounded-xl border border-gold/40 bg-primary/5 p-4 text-sm">
              <p className="font-semibold">Calculated suggestion: {pick(calculated.note, "en")}</p>
              <p className="mt-1">This is a sunrise-tithi estimate, not a verified festival date. Confirm the local date before saving.</p>
              <Button type="button" variant="outline" className="mt-3" onClick={() => { setNote(calculated.note); setDetails({ en: uiEn.calendar.guides[calculated.guide], hi: uiHi.calendar.guides[calculated.guide], gu: uiGu.calendar.guides[calculated.guide] }); }}>Use this suggestion</Button>
            </div> : null}
            <LText label="Festival or vrat" lang={lang} value={note} onChange={setNote} />
            <LText label="Festival details and how to observe" lang={lang} value={details} onChange={setDetails} rows={6} />
            <div><p className="font-medium">Day picture</p><p className="text-sm text-muted-foreground">Shown in the Calendar and Panchang. Automatic uses the festival name, or the day’s tithi when there is no festival.</p>
              <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5" role="group" aria-label="Day picture">
                <button type="button" aria-pressed={art === null} onClick={() => setArt(null)} className={cn("grid min-h-20 place-items-center rounded-2xl border p-2 text-sm font-semibold transition hover:border-primary", art === null ? "border-primary bg-primary/10 text-primary" : "border-border")}>
                  {auto ? <img src={FESTIVAL_ART[auto]} alt="" className="size-10 rounded-full opacity-70" /> : null}Automatic
                </button>
                {FESTIVAL_ART_KEYS.map((k) => (
                  <button key={k} type="button" aria-pressed={art === k} aria-label={FESTIVAL_ART_LABELS[k]} title={FESTIVAL_ART_LABELS[k]} onClick={() => setArt(k)} className={cn("grid place-items-center rounded-2xl border p-2 transition hover:border-primary", art === k ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "border-border")}>
                    <img src={FESTIVAL_ART[k]} alt="" width={320} height={320} loading="lazy" className="size-14 rounded-full" />
                  </button>
                ))}
              </div>
            </div>
            <div><Button className="h-11" disabled={save.isPending || notes.isPending} onClick={() => save.mutate()}><Save /> Save this day</Button></div>
          </> : null}
        </Panel>
        <Panel title="Festivals this month" hint="Saved festivals and calculated monthly suggestions. Tap a day to add details or confirm its date.">
          {festivals.length === 0 ? <p className="text-muted-foreground">{notes.isPending ? "Loading…" : "No festivals are written for this month yet."}</p> : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {festivals.map((r) => (
                <li key={r.day}>
                  <button type="button" onClick={() => setDay(r.day)} className={cn("grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border p-3 text-left transition hover:border-primary", r.day === day ? "border-primary bg-primary/5" : "border-border")}>
                    <span className="relative grid size-12 shrink-0 place-items-center">{(() => { const k = festivalArtKey(pick(asL10n(r.note), "hi") || pick(asL10n(r.note), "en"), r.art); return k ? <img src={FESTIVAL_ART[k]} alt="" className="size-12 rounded-full" /> : null; })()}<span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{formatDay(r.day, "en", { day: "numeric" })}</span></span>
                    <span className="text-sm font-medium">{pick(r.note, "en")}<span className="mt-1 block text-xs text-muted-foreground">{r.calculated ? "Calculated suggestion" : "Saved festival"}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
