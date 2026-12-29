import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { EMBLEM, MOTTO_MAROON, NAV_ART, NAV_SCENES, KIDS_GUIDE, TEMPLE, ALBUM_PHOTOS, photo } from "@/lib/photos";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useChrome } from "./SiteChrome";

export function Header() {
  const { t } = useI18n();
  const { openKatha } = useChrome();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open || !header.current) return;
    const element = header.current;
    const measure = () => element.style.setProperty("--menu-space", `${Math.max(0, window.innerHeight - element.getBoundingClientRect().bottom - 16)}px`);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && header.current && !header.current.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside, true);
    return () => document.removeEventListener("pointerdown", closeOutside, true);
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { to: "/", label: t.nav.home, image: TEMPLE },
    { to: "/library", label: t.ui.nav.library, image: NAV_SCENES.library },
    { to: "/kids", label: t.ui.library.sections.kids, image: KIDS_GUIDE.reading },
    { to: "/watch", label: t.nav.watch, image: photo(33).url },
  ] as const;
  const more = [
    { to: "/library", label: t.ui.nav.articles, image: NAV_ART.knowledge, search: { category: "knowledge" } },
    { to: "/katha", label: t.nav.katha, image: photo(29).url },
    { to: "/about", label: t.nav.about, image: photo(30).url },
    { to: "/panchang", label: t.ui.nav.panchang, image: NAV_SCENES.panchang },
    { to: "/calendar", label: t.ui.nav.calendar, image: NAV_SCENES.calendar },
    { to: "/events", label: t.nav.events, image: ALBUM_PHOTOS.yagya[0]?.url ?? photo(26).url },
    { to: "/gallery", label: t.ui.nav.gallery, image: ALBUM_PHOTOS.chitralekha[0]?.url ?? photo(27).url },
    { to: "/contact", label: t.nav.contact, image: NAV_SCENES.contact },
  ] as const;

  const menuItems = [...links, ...more];

  return (
    <header ref={header} id="site-header" tabIndex={-1} className={cn("sticky top-0 z-50 transition-all duration-500", scrolled ? "bg-background/95 shadow-sm backdrop-blur-md" : "bg-background/80 backdrop-blur-sm")}>
      <a href="#main-content" className="absolute left-4 top-4 z-50 -translate-y-40 rounded-xl bg-secondary px-5 py-3 font-semibold text-secondary-foreground focus:translate-y-0">{t.ui.usability.skip}</a>
      <div className="h-1 bg-saffron" />
      <div className={cn("site-motto flex justify-center overflow-hidden border-b border-gold/30 transition-all duration-500", scrolled ? "max-h-0 border-b-0 opacity-0" : "max-h-10 py-1.5 opacity-100")}>
        <img src={MOTTO_MAROON} alt={t.ui.motto} width={900} height={124} fetchPriority="low" className="h-6 w-auto" />
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-5">
        <Link to="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
          <img src={EMBLEM} alt="" width={200} height={200} className="size-12 shrink-0 rounded-full border border-gold/60 bg-card shadow-glow" />
          <span className="min-w-0">
            <span className="block truncate font-display text-2xl font-semibold leading-tight text-secondary">{t.brand}</span>
            <span className="block truncate text-xs text-muted-foreground">{t.ui.founder}</span>
          </span>
        </Link>

        <nav className="hidden items-center 2xl:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to} activeOptions={{ exact: l.to === "/" }} className="rounded-full px-4 py-3 text-base font-medium text-foreground transition-colors hover:text-primary data-[status=active]:bg-muted data-[status=active]:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <LanguageSwitcher className="hidden md:inline-flex" />
          <Button type="button" onClick={openKatha} className="hidden h-auto rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary/90 xl:inline-flex">
            {t.common.bookKatha}
          </Button>
          <Button ref={menuButton} variant="outline" type="button" className="min-h-12 rounded-full px-3 sm:px-4" aria-label={open ? t.common.close : t.common.menu} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            <span>{open ? t.common.close : t.common.menu}</span>
          </Button>
        </div>
      </div>
      <div className="flex justify-center border-t border-border px-4 py-1.5 md:hidden"><LanguageSwitcher /></div>

      {open && (
        <div id="site-menu" className="absolute inset-x-3 top-full mx-auto mt-2 max-h-[var(--menu-space,calc(100svh-12rem))] overscroll-contain max-w-3xl overflow-y-auto rounded-2xl border border-gold/40 bg-background p-3 shadow-xl sm:inset-x-6 sm:p-4">
          <nav aria-label={t.common.menu} className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {menuItems.map((l) => (
              <Link key={`${l.to}-${l.label}`} to={l.to} search={l.to === "/library" && l.label === t.ui.nav.articles ? { category: "knowledge" } : {}} onClick={() => setOpen(false)} className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-border bg-card px-3 py-3 text-center text-secondary transition-colors hover:border-primary hover:bg-muted data-[status=active]:border-primary data-[status=active]:bg-muted" activeOptions={{ exact: l.to === "/" }}>
                <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted sm:size-16">
                  <img src={l.image} alt="" width={96} height={96} fetchPriority="low" className={cn("size-full", l.to === "/kids" ? "object-contain" : "object-cover")} />
                </span>
                <span className="text-base font-semibold leading-snug">{l.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
