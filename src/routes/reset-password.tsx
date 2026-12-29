import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Diya } from "@/components/site/decor";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set a new password | Tulsipatra" }, { name: "description", content: "Set a new password for the Tulsipatra content manager." }, { name: "robots", content: "noindex" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const { t } = useI18n();
  const a = t.ui.auth;
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    // The emailed link signs the visitor in; without that session the update is refused.
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) { setError(err.message.toLowerCase().includes("session") ? a.linkExpired : a.weak); return; }
    void navigate({ to: "/admin", replace: true });
  }

  return (
    <section className="bg-dawn grid min-h-[70vh] place-items-center px-6 py-20">
      <div className="w-full max-w-sm rounded-2xl border border-gold/50 bg-card p-8 shadow-glow">
        <div className="text-center">
          <Diya className="mx-auto size-12" />
          <h1 className="mt-4 text-3xl font-semibold text-secondary">{a.newTitle}</h1>
        </div>
        <form onSubmit={(e) => void submit(e)} className="mt-7 grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="new-password">{a.newPassword}</Label>
            <Input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button type="submit" disabled={busy} className="h-11 w-full">{a.save}</Button>
        </form>
        {error ? <p role="alert" className="mt-4 text-center text-destructive">{error}</p> : null}
      </div>
    </section>
  );
}
