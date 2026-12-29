import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ChangeEvent } from "react";
import { Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { codeFileError } from "@/lib/code-library";
import { extractTrackingCode, normalizeTrackingSettings, type TrackingKind, type TrackingSettings } from "@/lib/tracking";
import { cn } from "@/lib/utils";
import { Field, Head, Panel, fail, inputCls, saved } from "./kit";

const LABELS: Record<TrackingKind, string> = { googleAnalytics: "Google Analytics", searchConsole: "Google Search Console", facebookPixel: "Facebook Pixel" };
const HINTS: Record<TrackingKind, string> = {
  googleAnalytics: "Paste the full Google tag or only its G- measurement ID.",
  searchConsole: "Paste the google-site-verification meta tag or only its content token.",
  facebookPixel: "Paste the full Pixel snippet or only its numeric Pixel ID.",
};

export function TrackingSection() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin-tracking"], queryFn: async (): Promise<TrackingSettings> => {
    const { data, error } = await supabase.from("site_settings").select("value").eq("key", "tracking").maybeSingle();
    fail(error);
    return normalizeTrackingSettings(data?.value);
  } });
  const [form, setForm] = useState<TrackingSettings | null>(null);
  useEffect(() => { if (query.data) setForm(query.data); }, [query.data]);
  const save = useMutation({
    mutationFn: async (value: TrackingSettings) => {
      const read = (kind: TrackingKind) => {
        const extracted = extractTrackingCode(kind, value[kind]);
        if (extracted === null) throw new Error(`invalid:${kind}`);
        return extracted;
      };
      const settings = { google_analytics: read("googleAnalytics"), search_console: read("searchConsole"), facebook_pixel: read("facebookPixel") };
      const { error } = await supabase.from("site_settings").upsert({ key: "tracking", value: settings, updated_at: new Date().toISOString() });
      fail(error);
    },
    onSuccess: () => { saved(); void queryClient.invalidateQueries({ queryKey: ["admin-tracking"] }); void queryClient.invalidateQueries({ queryKey: ["tracking"] }); },
    onError: (error) => {
      const kind = error.message.replace(/^invalid:/, "") as TrackingKind;
      if (kind in LABELS) toast.error(`The ${LABELS[kind]} code does not contain a valid ID or token.`);
      else toast.error("This could not be saved. Please try again.");
    },
  });

  return (
    <>
      <Head title="Analytics & verification" hint="Add Google Analytics, Search Console and Facebook Pixel codes. Only the required ID or token is saved; the rest of a snippet is discarded." back={{ label: "All sections", search: {} }} />
      {!form ? <p className="mt-6 text-muted-foreground">Loading…</p> : (
        <div className="mt-6 grid max-w-4xl gap-5">
          {(["googleAnalytics", "searchConsole", "facebookPixel"] as const).map((kind) => (
            <TrackingField key={kind} kind={kind} value={form[kind]} onChange={(value) => setForm({ ...form, [kind]: value })} />
          ))}
          <div><Button className="h-11" disabled={save.isPending} onClick={() => save.mutate(form)}><Save /> Save website codes</Button></div>
        </div>
      )}
    </>
  );
}

function TrackingField({ kind, value, onChange }: { kind: TrackingKind; value: string; onChange: (value: string) => void }) {
  const [fileError, setFileError] = useState<string | null>(null);
  const detected = extractTrackingCode(kind, value);
  const label = LABELS[kind];
  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const problem = codeFileError(file);
    if (problem) { setFileError(problem); input.value = ""; return; }
    try {
      onChange(await file.text());
      setFileError(null);
    } catch {
      setFileError("This file could not be read. Please try another .txt file.");
    }
  }
  return (
    <Panel title={label} hint={HINTS[kind]}>
      <Field label="Code or ID" hint="Leave empty to keep this service off. Saving activates a valid code on the website.">
        <textarea aria-label={`${label} code`} rows={4} value={value} onChange={(event) => onChange(event.target.value)} spellCheck={false} className={cn(inputCls, "resize-y font-mono text-sm leading-6")} />
      </Field>
      <Field label="Upload a .txt file (optional)" hint="The file is read here; only the detected ID or token is saved.">
        <input aria-label={`${label} .txt file`} type="file" accept=".txt,text/plain" onChange={(event) => void readFile(event)} className={cn(inputCls, "file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:font-semibold file:text-primary-foreground")} />
      </Field>
      {fileError ? <p role="alert" className="rounded-xl border border-destructive/50 bg-destructive/5 p-3 text-destructive">{fileError}</p> : null}
      {value.trim() ? <p className={cn("flex items-start gap-2 text-sm", detected === null ? "text-destructive" : "text-muted-foreground")}><Upload className="mt-0.5 size-4 shrink-0" />{detected === null ? "No valid ID or token found yet." : `Detected: ${detected}`}</p> : null}
    </Panel>
  );
}
