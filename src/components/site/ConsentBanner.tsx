import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { needsAnswer, readChoice, saveChoices, type Choice } from "@/lib/consent";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const OPEN_SETTINGS = "open-cookie-settings";

export function CookieSettingsButton({ className }: { className?: string }) {
  const { t } = useI18n();
  return <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS))} className={className}>{t.ui.consent.settings}</button>;
}

/** Regional consent dialog for analytics and advertising, with a permanent settings entry. */
export function ConsentBanner() {
  const { t } = useI18n();
  const copy = t.ui.consent;
  const pathname = useLocation({ select: (location) => location.pathname });
  const policy = pathname === "/privacy";
  const [visible, setVisible] = useState(false);
  const [settings, setSettings] = useState(false);
  const [gpc, setGpc] = useState(false);
  const [choices, setChoices] = useState({ analytics: false, advertising: false });
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    void needsAnswer(["analytics", "advertising"]).then((needed) => { if (active) setVisible(needed); });
    const open = () => {
      setGpc((navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
      setChoices({ analytics: readChoice("analytics") === "granted", advertising: readChoice("advertising") === "granted" });
      setSettings(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_SETTINGS, open);
    return () => { active = false; window.removeEventListener(OPEN_SETTINGS, open); };
  }, []);

  useEffect(() => {
    if (!visible || policy) return;
    const regions = Array.from(document.querySelectorAll<HTMLElement>("header, main, footer"));
    regions.forEach((region) => region.setAttribute("inert", ""));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      regions.forEach((region) => region.removeAttribute("inert"));
      document.body.style.overflow = previousOverflow;
    };
  }, [visible, policy]);

  useEffect(() => {
    if (!visible || policy) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current;
    const focusable = () => Array.from(node?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled])") ?? []);
    focusable()[0]?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); return; }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0], last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", trap);
    return () => { document.removeEventListener("keydown", trap); previous?.focus(); };
  }, [visible, policy, settings]);

  useEffect(() => {
    if (!visible || !policy) return;
    const node = dialog.current;
    if (!node) return;
    const update = () => { document.body.style.paddingBottom = `${node.getBoundingClientRect().height}px`; };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => { observer.disconnect(); document.body.style.paddingBottom = ""; };
  }, [visible, policy, settings]);

  if (!visible) return null;

  const choose = (choice: Choice) => {
    saveChoices({ analytics: choice, advertising: choice });
    setVisible(false);
    setSettings(false);
  };
  const save = () => {
    saveChoices({ analytics: choices.analytics ? "granted" : "denied", advertising: choices.advertising ? "granted" : "denied" });
    setVisible(false);
    setSettings(false);
  };
  const button = "inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-primary bg-card px-5 font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground";

  return (
    <>
      {!policy ? <div className="fixed inset-0 z-[100] bg-secondary/70" aria-hidden="true" /> : null}
      <div ref={dialog} role="dialog" aria-modal={policy ? undefined : true} aria-labelledby="cookie-title" className={cn(
        "z-[101] border border-gold/40 bg-card text-card-foreground shadow-lg",
        policy ? "fixed inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto border-x-0 border-b-0 p-5" : "fixed left-1/2 top-1/2 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6 sm:p-8",
      )}>
        <div className={cn("mx-auto max-w-3xl", policy && "grid gap-4")}>
          <h2 id="cookie-title" className="font-display text-3xl font-semibold text-secondary">{copy.title}</h2>
          <p className="mt-3 leading-7 text-muted-foreground">{copy.text} <Link to="/privacy" className="font-medium text-primary underline underline-offset-4">{copy.privacy}</Link></p>
          {settings ? (
            <div className="mt-5 grid gap-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border p-4"><span><span className="block font-medium">{copy.necessary}</span><span className="block text-sm text-muted-foreground">{copy.necessaryText}</span></span><span className="text-sm font-semibold text-secondary">✓</span></div>
              <ConsentSwitch label={copy.analytics} checked={choices.analytics} disabled={gpc} onChange={(analytics) => setChoices({ ...choices, analytics })} />
              <ConsentSwitch label={copy.advertising} checked={choices.advertising} disabled={gpc} onChange={(advertising) => setChoices({ ...choices, advertising })} />
              {gpc ? <p className="text-sm text-muted-foreground">{copy.gpc}</p> : null}
            </div>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            {settings ? <button type="button" onClick={save} className={button} disabled={gpc}>{copy.save}</button> : <>
              <button type="button" onClick={() => choose("denied")} className={button}>{copy.reject}</button>
              <button type="button" onClick={() => choose("granted")} className={button}>{copy.accept}</button>
            </>}
            {!settings ? <button type="button" onClick={() => { setChoices({ analytics: readChoice("analytics") === "granted", advertising: readChoice("advertising") === "granted" }); setSettings(true); }} className="inline-flex min-h-11 w-full items-center justify-center rounded-full px-4 font-medium text-secondary underline underline-offset-4">{copy.settings}</button> : null}
          </div>
        </div>
      </div>
    </>
  );
}

function ConsentSwitch({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled: boolean; onChange: (checked: boolean) => void }) {
  return <label className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border p-4"><span className="font-medium">{label}</span><Switch checked={checked} disabled={disabled} onCheckedChange={onChange} /></label>;
}

