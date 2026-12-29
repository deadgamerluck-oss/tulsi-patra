import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { BarChart3, BookOpen, CalendarDays, CalendarPlus, FileCode2, FilePenLine, Image, Images, Inbox, LogOut, Megaphone, Plus, Sun, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BooksSection, useAdminBooks } from "@/components/admin/BooksSection";
import { EventsSection } from "@/components/admin/EventsSection";
import { RequestsSection, SubscribersSection } from "@/components/admin/InboxSections";
import { DaysSection, HomeSection, SiteSection } from "@/components/admin/SiteSections";
import { FormsSection } from "@/components/admin/FormsSection";
import { CodeSection } from "@/components/admin/CodeSection";
import { TrackingSection } from "@/components/admin/TrackingSection";
import { GallerySection } from "@/components/admin/GallerySection";
import { fail, type AdminSearch } from "@/components/admin/kit";
import { supabase } from "@/integrations/supabase/client";
import { localIso } from "@/lib/localized";

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (raw: Record<string, unknown>): AdminSearch => {
    const out: AdminSearch = {};
    const s = raw["s"], b = raw["b"], add = raw["add"];
    if (typeof s === "string") out.s = s;
    if (typeof b === "string") out.b = b;
    if (typeof add === "string") out.add = add;
    return out;
  },
  head: () => ({ meta: [{ title: "Content manager | Tulsipatra" }, { name: "description", content: "Manage Tulsipatra's books, events, top bar and popups." }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

function Admin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = Route.useRouteContext();
  const search = Route.useSearch();
  const access = useQuery({ queryKey: ["admin-access", user.id], queryFn: async () => { const { data, error } = await supabase.rpc("claim_admin_role"); fail(error); return data === true; } });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  let body: ReactNode;
  if (access.isPending) body = <p className="mt-10 text-muted-foreground">Checking your access…</p>;
  else if (access.data !== true) body = <p role="alert" className="mt-10 rounded-xl border border-destructive/50 bg-card p-6 text-lg">This account is not allowed to manage the website. Please sign in with the Tulsipatra team's email address.</p>;
  else if (search.s === "books") body = <BooksSection bookId={search.b ?? null} add={search.add ?? null} />;
  else if (search.s === "events") body = <EventsSection add={search.add === "new"} />;
  else if (search.s === "home") body = <HomeSection />;
  else if (search.s === "site") body = <SiteSection />;
  else if (search.s === "days") body = <DaysSection />;
  else if (search.s === "forms") body = <FormsSection />;
  else if (search.s === "code") body = <CodeSection add={search.add ?? null} />;
  else if (search.s === "tracking") body = <TrackingSection />;
  else if (search.s === "gallery") body = <GallerySection albumId={search.b ?? null} add={search.add ?? null} />;
  else if (search.s === "requests") body = <RequestsSection />;
  else if (search.s === "subscribers") body = <SubscribersSection />;
  else body = <Home />;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:py-10">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-semibold text-secondary md:text-4xl">Content manager</h1>
          <p className="truncate text-muted-foreground">{user.email}</p>
        </div>
        <Button variant="outline" className="h-11" onClick={() => void signOut()}><LogOut /> Sign out</Button>
      </div>
      {body}
    </div>
  );
}

function Tile({ to, icon: Icon, title, hint, badge }: { to: string; icon: LucideIcon; title: string; hint: string; badge?: string }) {
  return (
    <Link to="/admin" search={{ s: to }} className="group relative grid content-start gap-3 rounded-3xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-glow">
      <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="size-7" /></span>
      <span className="text-xl font-semibold text-secondary">{title}</span>
      <span className="text-sm text-muted-foreground">{hint}</span>
      {badge ? <span className="absolute top-4 right-4 rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">{badge}</span> : null}
    </Link>
  );
}

const QUICK = [["chalisa", "Chalisa"], ["aarti", "Aarti"], ["knowledge", "Article"], ["ramayan", "Ramayan chapter"]] as const;

function Home() {
  const books = useAdminBooks();
  const counts = useQuery({ queryKey: ["admin-counts"], queryFn: async () => {
    const [events, requests, subscribers] = await Promise.all([
      supabase.from("events").select("id", { count: "exact", head: true }).gte("starts_on", localIso(new Date())),
      supabase.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("subscribers").select("id", { count: "exact", head: true }),
    ]);
    return { events: events.count ?? 0, requests: requests.count ?? 0, subscribers: subscribers.count ?? 0 };
  } });
  const c = counts.data;
  const quick = QUICK.flatMap(([section, label]) => { const b = books.data?.find((x) => x.section === section && !x.external_url); return b ? [{ id: b.id, label }] : []; });
  const pill = "inline-flex min-h-12 items-center gap-2 rounded-full border border-primary/40 bg-primary/5 px-5 font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-primary-foreground";
  return (
    <>
      <section className="mt-8 rounded-3xl border border-gold/50 bg-card p-5 sm:p-6">
        <h2 className="text-2xl font-semibold text-secondary">What would you like to add today?</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {quick.map((q) => <Link key={q.id} to="/admin" search={{ s: "books", b: q.id, add: "new" }} className={pill}><Plus className="size-5" /> {q.label}</Link>)}
          <Link to="/admin" search={{ s: "events", add: "new" }} className={pill}><CalendarPlus className="size-5" /> Event</Link>
          <Link to="/admin" search={{ s: "books", add: "book" }} className={pill}><BookOpen className="size-5" /> New book</Link>
        </div>
      </section>
      <h2 className="mt-10 text-2xl font-semibold text-secondary">Everything on the website</h2>
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Tile to="books" icon={BookOpen} title="Books and scriptures" hint="Ramayan, kathas, chalisas, aartis, articles and kids' pages." {...(books.data ? { badge: `${books.data.length}` } : {})} />
        <Tile to="gallery" icon={Images} title="Gallery" hint="Albums and photographs shown on the website." />
        <Tile to="forms" icon={FilePenLine} title="Form wording" hint="Labels, buttons and messages for the public forms." />
        <Tile to="code" icon={FileCode2} title="Code library" hint="Private code snippets and .txt files, managed only here." />
        <Tile to="tracking" icon={BarChart3} title="Analytics & verification" hint="Google Analytics, Search Console and Facebook Pixel codes." />
        <Tile to="events" icon={CalendarDays} title="Events" hint="Kathas and gatherings, with date and place." {...(c ? { badge: `${c.events} coming` } : {})} />
        <Tile to="requests" icon={Inbox} title="Katha requests" hint="People who asked to organise a katha." {...(c && c.requests > 0 ? { badge: `${c.requests} new` } : {})} />
        <Tile to="home" icon={Image} title="Home banner" hint="Choose the main photograph of Pujya Snehalbhai Thaker." />
        <Tile to="site" icon={Megaphone} title="Top bar and popups" hint="The announcement bar and the two popups." />
        <Tile to="days" icon={Sun} title="Tithi and festivals" hint="The tithi and festival shown for each day." />
        <Tile to="subscribers" icon={Users} title="Subscribers" hint="Emails collected for updates." {...(c ? { badge: `${c.subscribers}` } : {})} />
      </div>
    </>
  );
}
