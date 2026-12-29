import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { asL10n, type L10n } from "@/lib/localized";
import { LANGS, type Lang } from "@/lib/site";
import { cn } from "@/lib/utils";

export type AdminSearch = { s?: string; b?: string; add?: string };

export const inputCls = "mt-1.5 block w-full rounded-xl border border-input bg-background px-4 py-3 text-base text-foreground outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20";

export function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
export const saved = () => toast.success("Saved. The website now shows this change.");
export const failed = () => toast.error("This could not be saved. Please try again.");

/** The name to show in the manager for a text kept in several languages. */
export function titleOf(value: unknown, fallback = "Untitled"): string {
  const t = asL10n(value);
  return t.en ?? t.hi ?? t.gu ?? fallback;
}

export function Head({ title, hint, back, children }: { title: string; hint?: string; back: { label: string; search: AdminSearch }; children?: ReactNode }) {
  return (
    <div className="mt-6">
      <Link to="/admin" search={back.search} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 font-medium text-secondary hover:border-primary"><ArrowLeft className="size-4" /> {back.label}</Link>
      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <h2 className="text-3xl font-semibold text-secondary">{title}</h2>
          {hint ? <p className="mt-1 text-muted-foreground">{hint}</p> : null}
        </div>
        {children ? <div className="flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="block font-medium">{label}{children}{hint ? <span className="mt-1 block text-sm font-normal text-muted-foreground">{hint}</span> : null}</label>;
}

/** One language at a time: pick the language here and every text box below shows that language. */
export function LangTabs({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="rounded-2xl bg-muted p-3">
      <p className="text-sm font-medium text-muted-foreground">Language you are writing in</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {LANGS.map((l) => (
          <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => onChange(l.code)} className={cn("min-h-11 rounded-xl border font-semibold transition", lang === l.code ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-secondary hover:border-primary")}>{l.label}</button>
        ))}
      </div>
    </div>
  );
}

export function LText({ label, value, onChange, lang, rows, placeholder }: { label: string; value: L10n; onChange: (v: L10n) => void; lang: Lang; rows?: number; placeholder?: string }) {
  const set = (text: string) => { const next: L10n = { ...value }; if (text === "") delete next[lang]; else next[lang] = text; onChange(next); };
  const other = LANGS.find((l) => l.code !== lang && (value[l.code] ?? "").trim() !== "");
  const name = LANGS.find((l) => l.code === lang)?.label ?? "";
  const hint = (value[lang] ?? "") === "" && other ? `Not written in ${name} yet — readers see the ${other.label} text.` : undefined;
  const props = { value: value[lang] ?? "", placeholder, lang, "aria-label": `${label} (${name})`, className: inputCls };
  return (
    <Field label={label} {...(hint ? { hint } : {})}>
      {rows ? <textarea rows={rows} {...props} onChange={(e) => set(e.target.value)} /> : <input {...props} onChange={(e) => set(e.target.value)} />}
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-background px-4 py-3">
      <span className="min-w-0"><span className="block font-medium">{label}</span>{hint ? <span className="block text-sm text-muted-foreground">{hint}</span> : null}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

export function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={cn("min-h-11 rounded-full border px-4 font-medium transition", value === o.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-secondary hover:border-primary")}>{o.label}</button>
      ))}
    </div>
  );
}

export function Panel({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <h3 className="text-2xl font-semibold text-secondary">{title}</h3>
      {hint ? <p className="mt-1 text-muted-foreground">{hint}</p> : null}
      <div className="mt-4 grid gap-4">{children}</div>
    </section>
  );
}

/** A dashed "add" card that sits first in a grid of thumbnails. */
export function AddTile({ label, onClick, className }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={cn("grid place-items-center gap-2 rounded-2xl border-2 border-dashed border-primary/50 bg-primary/5 p-4 text-center font-semibold text-primary transition hover:border-primary hover:bg-primary/10", className)}>
      <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground"><Plus className="size-6" /></span>
      <span>{label}</span>
    </button>
  );
}

/** The slide-in form used for every add and edit. */
export function Editor({ title, hint, onClose, children, actions }: { title: string; hint: string; onClose: () => void; children: ReactNode; actions: ReactNode }) {
  return (
    <Sheet open onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent side="right" className="flex w-full max-w-full flex-col gap-0 p-0 sm:max-w-2xl">
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle className="text-2xl text-secondary">{title}</SheetTitle>
          <SheetDescription>{hint}</SheetDescription>
        </SheetHeader>
        <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        <div className="flex shrink-0 flex-wrap gap-3 border-t border-border bg-card px-5 py-4">{actions}</div>
      </SheetContent>
    </Sheet>
  );
}
