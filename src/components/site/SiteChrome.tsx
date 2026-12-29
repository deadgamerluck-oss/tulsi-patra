import { Link, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { CalendarHeart, CheckCircle2, HandHeart, LoaderCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getChrome, subscribe, subscribeSchema, type EventItem } from "@/lib/content.functions";
import { formSettingsQuery } from "@/lib/content.queries";
import type { SubscribeFormField } from "@/lib/form-settings";
import { useI18n } from "@/lib/i18n";
import { devToGuj, formatDay, localIso, pick, type L10n } from "@/lib/localized";
import { computePanchang, DEFAULT_PLACE } from "@/lib/panchang";
import type { Lang } from "@/lib/site";
import { BookingForm } from "./BookingForm";
import { Diya } from "./decor";
import { EventChakra } from "./EventChakra";

type Chrome = { openKatha: () => void; openSubscribe: () => void };
const ChromeContext = createContext<Chrome>({ openKatha: () => {}, openSubscribe: () => {} });
export const useChrome = () => useContext(ChromeContext);

const SUBSCRIBE_SEEN = "tulsipatra-subscribe-seen";

/** Names such as tithis and festivals are stored in Hindi; Gujarati readers get the same name in Gujarati script. */
function name(text: L10n, lang: Lang): string {
  if (lang === "gu" && !text.gu && text.hi) return devToGuj(text.hi);
  return pick(text, lang);
}

/** Top bar, popups and the floating "organise a katha" button. Wraps the whole site so any page can open a popup. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const { t, lang } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const staff = pathname.startsWith("/admin") || pathname.startsWith("/auth");
  const [today, setToday] = useState<string | null>(null);
  const [kathaOpen, setKathaOpen] = useState(false);
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  useEffect(() => setToday(localIso(new Date())), []);

  const fetchChrome = useServerFn(getChrome);
  const { data, refetch } = useQuery({ queryKey: ["chrome", today], queryFn: () => fetchChrome({ data: { day: today ?? "" } }), enabled: today !== null, staleTime: 0, refetchInterval: staff ? false : 30_000 });
  // Refresh when returning home, including when this shared layout stayed mounted.
  useEffect(() => {
    if (pathname === "/" && today !== null) void refetch();
  }, [pathname, today, refetch]);

  // The subscribe popup invites each visitor once per device, after they have had time to read.
  const delay = data?.subscribePopup.enabled ? data.subscribePopup.delaySeconds : null;
  useEffect(() => {
    if (delay === null || staff || window.localStorage.getItem(SUBSCRIBE_SEEN)) return;
    const id = window.setTimeout(() => setSubscribeOpen(true), Math.max(3, delay) * 1000);
    return () => window.clearTimeout(id);
  }, [delay, staff]);
  const closeSubscribe = (open: boolean) => {
    setSubscribeOpen(open);
    if (!open) window.localStorage.setItem(SUBSCRIBE_SEEN, "1");
  };

  const chakraEvent = data?.todayEvents[0] ?? data?.nextEvent ?? null;

  const api = useMemo<Chrome>(() => ({ openKatha: () => setKathaOpen(true), openSubscribe: () => setSubscribeOpen(true) }), []);

  return (
    <ChromeContext.Provider value={api}>
      {!staff && today && data?.topBar.enabled ? <TopBar today={today} tithi={data.tithi} festival={data.festival} message={data.topBar.message} todayEvents={data.todayEvents} nextEvent={data.nextEvent} /> : null}
      {children}
      {!staff && chakraEvent && !pathname.startsWith("/events") ? <EventChakra event={chakraEvent} isToday={Boolean(data?.todayEvents[0])} /> : null}
      {!staff && data?.kathaPopup.enabled ? (
        <Button type="button" onClick={() => setKathaOpen(true)} className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-40 h-auto rounded-full bg-saffron px-5 py-3 text-base font-semibold shadow-glow">
          <HandHeart /> {t.ui.kathaPopup.open}
        </Button>
      ) : null}

      <Dialog open={kathaOpen} onOpenChange={setKathaOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto overscroll-contain sm:max-w-2xl">
          <DialogHeader>
            <Diya className="mx-auto size-10" />
            <DialogTitle className="text-center font-display text-3xl text-secondary">{pick(data?.kathaPopup.title, lang) || t.ui.kathaPopup.open}</DialogTitle>
            <DialogDescription className="text-center text-base">{pick(data?.kathaPopup.text, lang) || t.contact.sub}</DialogDescription>
          </DialogHeader>
          <BookingForm compact />
        </DialogContent>
      </Dialog>

      <Dialog open={subscribeOpen} onOpenChange={closeSubscribe}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <Mail className="mx-auto size-9 text-primary" />
            <DialogTitle className="text-center font-display text-3xl text-secondary">{pick(data?.subscribePopup.title, lang) || t.ui.subscribe.open}</DialogTitle>
            <DialogDescription className="text-center text-base">{pick(data?.subscribePopup.text, lang) || t.ui.subscribe.footerTitle}</DialogDescription>
          </DialogHeader>
          <SubscribeForm onLater={() => closeSubscribe(false)} />
        </DialogContent>
      </Dialog>
    </ChromeContext.Provider>
  );
}

function SubscribeForm({ onLater }: { onLater: () => void }) {
  const { t, lang } = useI18n();
  const wording = useQuery(formSettingsQuery).data?.subscribe;
  const text = (key: SubscribeFormField, fallback: string) => pick(wording?.[key], lang) || fallback;
  const send = useServerFn(subscribe);
  const [error, setError] = useState("");
  const mutation = useMutation({ mutationFn: send });
  const inputClass = "mt-2 block w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = subscribeSchema.safeParse({ ...Object.fromEntries(new FormData(event.currentTarget).entries()), language: lang });
    if (!parsed.success) { setError(text("invalid", t.ui.subscribe.invalid)); return; }
    mutation.mutate({ data: parsed.data }, {
      onSuccess: (r) => { if (r.ok) window.localStorage.setItem(SUBSCRIBE_SEEN, "1"); else setError(text("error", t.ui.subscribe.error)); },
      onError: () => setError(text("error", t.ui.subscribe.error)),
    });
  }

  if (mutation.data?.ok) {
    return (
      <div className="py-4 text-center">
        <CheckCircle2 className="mx-auto size-11 text-primary" />
        <p role="status" className="mt-4 text-lg text-secondary">{text("success", t.ui.subscribe.success)}</p>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <label className="font-medium">{text("name", t.ui.subscribe.name)}<input name="name" maxLength={100} autoComplete="name" className={inputClass} /></label>
      <label className="font-medium">{text("email", t.ui.subscribe.email)} <span aria-hidden="true">*</span><input name="email" type="email" required maxLength={254} autoComplete="email" className={inputClass} /></label>
      <div className="hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={mutation.isPending} className="h-auto rounded-lg bg-saffron px-6 py-3 text-base shadow-glow">
          {mutation.isPending ? <LoaderCircle className="animate-spin" /> : <Mail />}{mutation.isPending ? text("sending", t.ui.subscribe.sending) : text("submit", t.ui.subscribe.submit)}
        </Button>
        <Button type="button" variant="ghost" onClick={onLater}>{text("later", t.ui.subscribe.later)}</Button>
      </div>
    </form>
  );
}

function TopBar({ today, tithi, festival, message, todayEvents, nextEvent }: { today: string; tithi: L10n; festival: L10n; message: L10n; todayEvents: EventItem[]; nextEvent: EventItem | null }) {
  const { t, lang } = useI18n();
  // Days without a saved tithi fall back to the calculated one.
  const computed = useMemo(() => {
    const p = computePanchang(today, DEFAULT_PLACE);
    return { en: `${p.paksha.en} ${p.tithi.en}`, hi: `${p.paksha.hi} ${p.tithi.hi}` };
  }, [today]);
  const tithiText = name(tithi, lang) || name(computed, lang);
  const festivalText = name(festival, lang);
  const note = pick(message, lang);
  const event = todayEvents[0];
  return (
    <aside aria-label={t.ui.topBar.today} className="bg-secondary text-secondary-foreground">
      <div className="mx-auto flex max-w-7xl items-center gap-x-5 gap-y-1 overflow-x-auto px-5 py-2 text-sm whitespace-nowrap">
        <span className="flex shrink-0 items-center gap-2 font-semibold text-gold">
          <span className="animate-beacon size-2.5 rounded-full bg-primary-glow" aria-hidden="true" />
          {t.ui.topBar.today}
        </span>
        <span className="shrink-0">{formatDay(today, lang)}</span>
        <span className="shrink-0 text-gold">❁ {tithiText}</span>
        {festivalText ? <span className="shrink-0">{festivalText}</span> : null}
        {note ? <span className="shrink-0 font-medium text-gold">{note}</span> : null}
        {event ? (
          <Link to="/events" className="flex shrink-0 items-center gap-2 rounded-full bg-saffron px-3 py-0.5 font-semibold text-primary-foreground">
            <CalendarHeart className="size-4" /> {t.ui.topBar.eventToday}: {pick(event.title, lang)}{event.timeText ? ` · ${event.timeText}` : ""}
          </Link>
        ) : nextEvent ? (
          <Link to="/events" className="flex shrink-0 items-center gap-2 underline-offset-4 hover:underline">
            <CalendarHeart className="size-4 text-gold" /> {t.ui.topBar.nextEvent}: {pick(nextEvent.title, lang)} · {formatDay(nextEvent.startsOn, lang, { day: "numeric", month: "short" })}
          </Link>
        ) : null}
      </div>
    </aside>
  );
}
