import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Diya } from "@/components/site/decor";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in | Tulsipatra" }, { name: "description", content: "Sign in for the Tulsipatra team to manage the website's content." }, { name: "robots", content: "noindex" }] }),
  component: Auth,
});

type Mode = "signin" | "forgot";

function Auth() {
  const { t } = useI18n();
  const a = t.ui.auth;
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState<string>(SITE.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  // Once a session exists, go to the manager.
  useEffect(() => {
    let active = true;
    const go = () => { if (active) void navigate({ to: "/admin", replace: true }); };
    void supabase.auth.getSession().then(({ data }) => { if (data.session) go(); });
    const { data } = supabase.auth.onAuthStateChange((event, session) => { if (event === "SIGNED_IN" && session) go(); });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [navigate]);

  function change(next: Mode) { setMode(next); setError(""); setNotice(""); setPassword(""); }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(""); setNotice("");
    const address = email.trim().toLowerCase();
    // The manager has one account only: the official address.
    if (address !== SITE.email.toLowerCase()) { setError(a.onlyOfficial); return; }
    setBusy(true);
    if (mode === "signin") {
      const { error: err } = await supabase.auth.signInWithPassword({ email: address, password });
      if (err) setError(a.wrong);
    } else {
      const { error: err } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/reset-password` });
      if (err) setError(a.error); else setNotice(a.resetSent);
    }
    setBusy(false);
  }

  const linkClass = "text-sm font-medium text-primary underline-offset-4 hover:underline";
  return (
    <section className="bg-dawn grid min-h-[70vh] place-items-center px-6 py-20">
      <div className="w-full max-w-sm rounded-2xl border border-gold/50 bg-card p-8 shadow-glow">
        <div className="text-center">
          <Diya className="mx-auto size-12" />
          <h1 className="mt-4 text-3xl font-semibold text-secondary">{a.title}</h1>
          <p className="mt-2 text-muted-foreground">{mode === "forgot" ? a.forgotText : a.text}</p>
        </div>
        <form onSubmit={(e) => void submit(e)} className="mt-7 grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="auth-email">{a.email}</Label>
            <Input id="auth-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {mode !== "forgot" ? (
            <div className="grid gap-2">
              <Label htmlFor="auth-password">{a.password}</Label>
              <Input id="auth-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          ) : null}
          <Button type="submit" disabled={busy} className="h-11 w-full">{mode === "forgot" ? a.sendLink : a.signIn}</Button>
        </form>
        {error ? <p role="alert" className="mt-4 text-center text-destructive">{error}</p> : null}
        {notice ? <p role="status" className="mt-4 text-center text-secondary">{notice}</p> : null}
        <div className="mt-6 text-center">
          {mode === "signin" ? <button type="button" className={linkClass} onClick={() => change("forgot")}>{a.forgot}</button> : <button type="button" className={linkClass} onClick={() => change("signin")}>{a.back}</button>}
        </div>
      </div>
    </section>
  );
}
