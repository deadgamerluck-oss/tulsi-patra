import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Copy, Mail, Phone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Chips, Head, fail, failed, saved } from "./kit";

const STATUSES = [{ value: "new", label: "New" }, { value: "contacted", label: "Contacted" }, { value: "confirmed", label: "Confirmed" }, { value: "closed", label: "Closed" }] as const;
type Status = (typeof STATUSES)[number]["value"];

export function RequestsSection() {
  const queryClient = useQueryClient();
  const [show, setShow] = useState<"all" | Status>("all");
  const list = useQuery({ queryKey: ["admin-requests"], queryFn: async () => { const { data, error } = await supabase.from("booking_requests").select("*").order("created_at", { ascending: false }).limit(200); fail(error); return data ?? []; } });
  const setStatus = useMutation({ mutationFn: async (v: { id: string; status: string }) => { const { error } = await supabase.from("booking_requests").update({ status: v.status }).eq("id", v.id); fail(error); }, onSuccess: () => { saved(); void queryClient.invalidateQueries({ queryKey: ["admin-requests"] }); void queryClient.invalidateQueries({ queryKey: ["admin-counts"] }); }, onError: failed });
  const shown = (list.data ?? []).filter((r) => show === "all" || r.status === show);
  return (
    <>
      <Head title="Katha requests" hint="Everyone who asked to organise a katha. Tap a status to mark how far it has gone." back={{ label: "All sections", search: {} }} />
      <div className="mt-6"><Chips label="Show" value={show} onChange={setShow} options={[{ value: "all", label: "All" }, ...STATUSES]} /></div>
      {list.isSuccess && shown.length === 0 ? <p className="mt-6 text-muted-foreground">No requests here yet.</p> : null}
      <ul className="mt-6 grid gap-4 lg:grid-cols-2">
        {shown.map((r) => (
          <li key={r.id} className="grid content-start gap-3 rounded-3xl border border-border bg-card p-5">
            <div className="min-w-0">
              <h3 className="truncate text-xl font-semibold text-secondary">{r.name} · {r.city}</h3>
              <p className="text-sm text-muted-foreground">{new Date(r.created_at).toLocaleDateString()} · {r.service}</p>
            </div>
            {r.preferred_dates ? <p><span className="font-medium">Dates:</span> {r.preferred_dates}</p> : null}
            {r.audience ? <p><span className="font-medium">Audience:</span> {r.audience}</p> : null}
            {r.message ? <p className="whitespace-pre-line break-words text-muted-foreground">{r.message}</p> : null}
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" className="h-11"><a href={`tel:${r.phone.replace(/[^+\d]/g, "")}`}><Phone /> {r.phone}</a></Button>
              {r.email ? <Button asChild variant="outline" className="h-11 max-w-full"><a href={`mailto:${r.email}`}><Mail /> <span className="truncate">{r.email}</span></a></Button> : null}
            </div>
            <Chips label="Status" value={STATUSES.find((s) => s.value === r.status)?.value ?? "new"} onChange={(status) => setStatus.mutate({ id: r.id, status })} options={STATUSES} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function SubscribersSection() {
  const queryClient = useQueryClient();
  const list = useQuery({ queryKey: ["admin-subscribers"], queryFn: async () => { const { data, error } = await supabase.from("subscribers").select("*").order("created_at", { ascending: false }).limit(1000); fail(error); return data ?? []; } });
  const remove = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from("subscribers").delete().eq("id", id); fail(error); }, onSuccess: () => { toast.success("Subscriber removed."); void queryClient.invalidateQueries({ queryKey: ["admin-subscribers"] }); void queryClient.invalidateQueries({ queryKey: ["admin-counts"] }); }, onError: failed });
  return (
    <>
      <Head title={`Subscribers (${list.data?.length ?? 0})`} hint="People who asked for updates by email." back={{ label: "All sections", search: {} }}>
        <Button variant="outline" className="h-11" disabled={!list.data?.length} onClick={() => { void navigator.clipboard.writeText((list.data ?? []).map((s) => s.email).join(", ")).then(() => toast.success("Email addresses copied.")); }}><Copy /> Copy all email addresses</Button>
      </Head>
      {list.isSuccess && list.data.length === 0 ? <p className="mt-6 text-muted-foreground">No subscribers yet.</p> : null}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.data?.map((s) => (
          <li key={s.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-3">
            <span className="grid size-11 place-items-center rounded-full bg-primary/10 font-semibold text-primary uppercase">{(s.name || s.email).slice(0, 1)}</span>
            <span className="min-w-0"><span className="block truncate font-medium">{s.email}</span><span className="block truncate text-sm text-muted-foreground">{s.name || "—"} · {new Date(s.created_at).toLocaleDateString()}</span></span>
            <Button variant="ghost" size="icon" className="size-11" aria-label={`Remove ${s.email}`} onClick={() => { if (window.confirm("Remove this subscriber?")) remove.mutate(s.id); }}><Trash2 /></Button>
          </li>
        ))}
      </ul>
    </>
  );
}
