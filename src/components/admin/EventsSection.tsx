import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { asL10n, formatDay, localIso, type L10n } from "@/lib/localized";
import type { Lang } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AddTile, Editor, Field, Head, LangTabs, LText, Toggle, fail, failed, inputCls, saved, titleOf } from "./kit";

type EventForm = { id: string | null; title: L10n; description: L10n; location: string; starts_on: string; ends_on: string; time_text: string; link: string; published: boolean };
const emptyEvent: EventForm = { id: null, title: {}, description: {}, location: "", starts_on: "", ends_on: "", time_text: "", link: "", published: true };

export function EventsSection({ add }: { add: boolean }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const list = useQuery({ queryKey: ["admin-events"], queryFn: async () => { const { data, error } = await supabase.from("events").select("*").order("starts_on", { ascending: false }); fail(error); return data ?? []; } });
  const [form, setForm] = useState<EventForm | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => { if (add) { setForm(emptyEvent); void navigate({ to: "/admin", search: { s: "events" }, replace: true }); } }, [add, navigate]);
  const refresh = () => { for (const key of ["admin-events", "admin-counts", "events", "chrome"]) void queryClient.invalidateQueries({ queryKey: [key] }); };
  const save = useMutation({
    mutationFn: async (f: EventForm) => {
      const row = { title: f.title, description: f.description, location: f.location, starts_on: f.starts_on, ends_on: f.ends_on || null, time_text: f.time_text, link: f.link || null, published: f.published };
      const { error } = f.id ? await supabase.from("events").update(row).eq("id", f.id) : await supabase.from("events").insert(row);
      fail(error);
    },
    onSuccess: () => { saved(); setForm(null); refresh(); }, onError: failed,
  });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from("events").delete().eq("id", id); fail(error); }, onSuccess: () => { toast.success("Event removed."); setForm(null); refresh(); }, onError: failed });
  const today = localIso(new Date());
  const all = list.data ?? [];
  const upcoming = all.filter((e) => (e.ends_on ?? e.starts_on) >= today).reverse();
  const past = all.filter((e) => (e.ends_on ?? e.starts_on) < today);
  const card = (e: (typeof all)[number]) => (
    <li key={e.id}>
      <button type="button" onClick={() => setForm({ id: e.id, title: asL10n(e.title), description: asL10n(e.description), location: e.location, starts_on: e.starts_on, ends_on: e.ends_on ?? "", time_text: e.time_text, link: e.link ?? "", published: e.published })} className={cn("grid h-full w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary", e.published ? "" : "opacity-60")}>
        <span className="grid size-16 place-items-center content-center rounded-2xl bg-primary/10 text-primary">
          <span className="text-2xl leading-none font-semibold">{formatDay(e.starts_on, "en", { day: "numeric" })}</span>
          <span className="mt-1 text-xs font-semibold uppercase">{formatDay(e.starts_on, "en", { month: "short", year: "2-digit" })}</span>
        </span>
        <span className="min-w-0">
          <span className="line-clamp-2 font-semibold text-secondary">{titleOf(e.title)}</span>
          <span className="block truncate text-sm text-muted-foreground">{[e.location, e.time_text, e.published ? "" : "Hidden"].filter(Boolean).join(" · ") || "—"}</span>
        </span>
      </button>
    </li>
  );
  return (
    <>
      <Head title="Events" hint="Tap an event to change it. An event on today's date also shows in the top bar." back={{ label: "All sections", search: {} }} />
      <h3 className="mt-8 text-xl font-semibold text-secondary">Coming up</h3>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <li><AddTile label="Add an event" onClick={() => setForm(emptyEvent)} className="h-full min-h-24 w-full" /></li>
        {upcoming.map(card)}
      </ul>
      {past.length > 0 ? <>
        <h3 className="mt-10 text-xl font-semibold text-secondary">Earlier events</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{past.map(card)}</ul>
      </> : null}
      {form ? (
        <Editor title={form.id ? "Edit event" : "New event"} hint="Fill in the name and the date, then save." onClose={() => setForm(null)} actions={<>
          <Button className="h-11" disabled={save.isPending || !form.starts_on || Object.keys(form.title).length === 0} onClick={() => save.mutate(form)}><Save /> Save event</Button>
          {form.id ? <Button variant="destructive" className="h-11" disabled={remove.isPending} onClick={() => { if (form.id && window.confirm("Remove this event?")) remove.mutate(form.id); }}><Trash2 /> Remove</Button> : null}
        </>}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date"><input type="date" value={form.starts_on} onChange={(e) => setForm({ ...form, starts_on: e.target.value })} className={inputCls} /></Field>
            <Field label="Last day (if more than one day)"><input type="date" value={form.ends_on} onChange={(e) => setForm({ ...form, ends_on: e.target.value })} className={inputCls} /></Field>
            <Field label="Time"><input value={form.time_text} onChange={(e) => setForm({ ...form, time_text: e.target.value })} placeholder="4:00 PM – 7:30 PM" className={inputCls} /></Field>
            <Field label="Place"><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} /></Field>
          </div>
          <LangTabs lang={lang} onChange={setLang} />
          <LText label="Name of the event" lang={lang} value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
          <LText label="Details (optional)" lang={lang} value={form.description} onChange={(v) => setForm({ ...form, description: v })} rows={5} />
          <Field label="Link (optional)" hint="A live stream or registration page."><input type="url" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className={inputCls} /></Field>
          <Toggle label="Show on the website" hint="Switch off to keep it as a draft." checked={form.published} onChange={(v) => setForm({ ...form, published: v })} />
        </Editor>
      ) : null}
    </>
  );
}
