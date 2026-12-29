import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { SERVICE_SLUGS } from "@/lib/site";
import { bookingSchema } from "@/lib/booking-schema";
import { formSettingsQuery } from "@/lib/content.queries";
import { pick } from "@/lib/localized";
import type { BookingFormField } from "@/lib/form-settings";
import { submitBooking } from "@/lib/booking.functions";
import { cn } from "@/lib/utils";

/** The katha request form, used on the request page and in the "organise a katha" popup. */
export function BookingForm({ service = "", compact = false }: { service?: string; compact?: boolean }) {
  const { t, lang } = useI18n();
  const wording = useQuery(formSettingsQuery).data?.booking;
  const text = (key: BookingFormField, fallback: string) => pick(wording?.[key], lang) || fallback;
  const save = useServerFn(submitBooking);
  const [error, setError] = useState("");
  const mutation = useMutation({ mutationFn: save });
  const inputClass = cn("mt-2 block w-full rounded-lg border border-input bg-background px-4 text-foreground outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20", compact ? "py-2" : "py-3");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const input = Object.fromEntries(new FormData(event.currentTarget).entries());
    const parsed = bookingSchema.safeParse({ ...input, language: lang });
    if (!parsed.success) { setError(text("required", t.contact.required)); return; }
    mutation.mutate({ data: parsed.data }, {
      onSuccess: (result) => { if (!result.ok) setError(text("error", t.contact.error)); },
      onError: () => setError(text("error", t.contact.error)),
    });
  }

  if (mutation.data?.ok) {
    return (
      <div className="rounded-lg border border-gold/50 bg-card p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-primary" />
        <p role="status" className="mt-5 text-xl text-secondary">{text("success", t.contact.success)}</p>
        <p className="mt-3 break-all font-mono text-sm text-muted-foreground">{mutation.data.id}</p>
        <Button variant="outline" className="mt-6" onClick={() => mutation.reset()}>{text("another", t.contact.another)}</Button>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className={cn("grid sm:grid-cols-2", compact ? "gap-4" : "gap-6")}>
      <label className="font-medium">{text("name", t.contact.name)} <span aria-hidden="true">*</span><input name="name" required maxLength={100} autoComplete="name" className={inputClass} /></label>
      <label className="font-medium">{text("phone", t.contact.phone)} <span aria-hidden="true">*</span><input name="phone" required minLength={6} maxLength={20} pattern="[\-+0-9 \(\)]+" type="tel" autoComplete="tel" className={inputClass} /></label>
      <label className="font-medium">{text("email", t.contact.email)}<input name="email" type="email" maxLength={255} autoComplete="email" className={inputClass} /></label>
      <label className="font-medium">{text("city", t.contact.city)} <span aria-hidden="true">*</span><input name="city" required maxLength={100} autoComplete="address-level2" className={inputClass} /></label>
      <label className="font-medium">{text("service", t.contact.service)}<select name="service" defaultValue={(SERVICE_SLUGS as readonly string[]).includes(service) ? service : "ram-katha"} className={inputClass}>{t.services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label>
      <label className="font-medium">{text("dates", t.contact.dates)}<input name="preferred_dates" maxLength={120} className={inputClass} /></label>
      <label className="font-medium sm:col-span-2">{text("audience", t.contact.audience)}<input name="audience" maxLength={60} className={inputClass} /></label>
      <label className="font-medium sm:col-span-2">{text("message", t.contact.message)}<textarea name="message" rows={compact ? 3 : 5} maxLength={1500} className={inputClass} /></label>
      <div className="hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {error && <p role="alert" className="text-destructive sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={mutation.isPending} className="h-auto rounded-lg bg-saffron px-7 py-3.5 text-base shadow-glow">
          {mutation.isPending ? <LoaderCircle className="animate-spin" /> : <Send />}{mutation.isPending ? text("sending", t.contact.sending) : text("send", t.contact.send)}
        </Button>
      </div>
    </form>
  );
}
