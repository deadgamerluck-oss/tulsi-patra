import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { BOOKING_FORM_FIELDS, SUBSCRIBE_FORM_FIELDS, normalizeFormSettings, type BookingFormField, type FormSettings, type SubscribeFormField } from "@/lib/form-settings";
import type { L10n } from "@/lib/localized";
import type { Lang } from "@/lib/site";
import { Head, LangTabs, LText, Panel, fail, failed, saved } from "./kit";

const BOOKING_LABELS: Record<BookingFormField, string> = {
  name: "Your name", phone: "Phone / WhatsApp", email: "Email", city: "City", service: "Katha / Path", dates: "Preferred dates", audience: "Expected audience", message: "Message",
  send: "Send button", sending: "Sending button", success: "Success message", another: "Send another request button", required: "Required-fields message", error: "Error message",
};
const SUBSCRIBE_LABELS: Record<SubscribeFormField, string> = {
  name: "Name field", email: "Email field", submit: "Subscribe button", sending: "Subscribing button", later: "Not now button", success: "Success message", invalid: "Invalid-email message", error: "Error message",
};
const MULTILINE = ["message", "success", "error", "required", "invalid"] as const;

type Group = "booking" | "subscribe";

export function FormsSection() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin-form-text"], queryFn: async (): Promise<FormSettings> => {
    const { data, error } = await supabase.from("site_settings").select("value").eq("key", "form_text").maybeSingle();
    fail(error);
    return normalizeFormSettings(data?.value);
  } });
  const [form, setForm] = useState<FormSettings | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => { if (query.data) setForm(query.data); }, [query.data]);
  const save = useMutation({
    mutationFn: async (value: FormSettings) => {
      const { error } = await supabase.from("site_settings").upsert({ key: "form_text", value, updated_at: new Date().toISOString() });
      fail(error);
    },
    onSuccess: () => {
      saved();
      void queryClient.invalidateQueries({ queryKey: ["admin-form-text"] });
      void queryClient.invalidateQueries({ queryKey: ["form-text"] });
    },
    onError: failed,
  });
  if (!form) return <><Head title="Form wording" hint="Edit the labels, buttons and messages used by the public forms." back={{ label: "All sections", search: {} }} /><p className="mt-6 text-muted-foreground">Loading…</p></>;

  const update = (group: Group, key: string, value: L10n) => setForm((current) => {
    if (!current) return current;
    if (group === "booking") return { ...current, booking: { ...current.booking, [key]: value } };
    return { ...current, subscribe: { ...current.subscribe, [key]: value } };
  });

  return (
    <>
      <Head title="Form wording" hint="Change the words without changing how the forms work. Blank languages use the existing translation." back={{ label: "All sections", search: {} }} />
      <div className="mt-6 grid max-w-5xl gap-5">
        <LangTabs lang={lang} onChange={setLang} />
        <Panel title="Katha request form" hint="Used on the Contact page and in the Organise a katha popup.">
          <WordingFields fields={BOOKING_FORM_FIELDS} labels={BOOKING_LABELS} values={form.booking} lang={lang} onChange={(key, value) => update("booking", key, value)} />
        </Panel>
        <Panel title="Subscriber form" hint="Used in the updates popup. Its heading and introduction are under Top bar and popups.">
          <WordingFields fields={SUBSCRIBE_FORM_FIELDS} labels={SUBSCRIBE_LABELS} values={form.subscribe} lang={lang} onChange={(key, value) => update("subscribe", key, value)} />
        </Panel>
        <div><Button className="h-11" disabled={save.isPending} onClick={() => save.mutate(form)}><Save /> Save form wording</Button></div>
      </div>
    </>
  );
}

function WordingFields({ fields, labels, values, lang, onChange }: { fields: readonly string[]; labels: Record<string, string>; values: Record<string, L10n>; lang: Lang; onChange: (key: string, value: L10n) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((key) => {
        const props = { label: labels[key] ?? key, lang, value: values[key] ?? {}, onChange: (value: L10n) => onChange(key, value) };
        const content = MULTILINE.includes(key as (typeof MULTILINE)[number]) ? <LText {...props} rows={3} /> : <LText {...props} />;
        return <div key={key} className={MULTILINE.includes(key as (typeof MULTILINE)[number]) ? "sm:col-span-2" : ""}>{content}</div>;
      })}
    </div>
  );
}
