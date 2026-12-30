import { Link } from "@tanstack/react-router";
import { ArrowUp, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CookieSettingsButton } from "@/components/site/ConsentBanner";
import { SITE } from "@/lib/site";
import { useI18n } from "@/lib/i18n";
import { EMBLEM, MOTTO_GOLD } from "@/lib/photos";
import { Mandala } from "./decor";
import { useChrome } from "./SiteChrome";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  const { t } = useI18n();
  const { openSubscribe } = useChrome();
  const links = [
    { to: "/about", label: t.nav.about },
    { to: "/katha", label: t.nav.katha },
    { to: "/library", label: t.ui.nav.library },
    { to: "/kids", label: t.ui.library.sections.kids },
    { to: "/panchang", label: t.ui.nav.panchang },
    { to: "/calendar", label: t.ui.nav.calendar },
    { to: "/events", label: t.nav.events },
    { to: "/watch", label: t.nav.watch },
    { to: "/gallery", label: t.ui.nav.gallery },
    { to: "/contact", label: t.nav.contact },
  ] as const;
  return (
    <footer className="relative overflow-hidden bg-secondary pb-20 text-secondary-foreground md:pb-0">
      <Mandala className="animate-spin-slow absolute -right-24 top-10 h-96 w-96 text-gold/10" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <img src={EMBLEM} alt="" width={200} height={200} loading="lazy" className="size-16 rounded-full bg-paper" />
          <p className="mt-3 font-display text-3xl">{t.brand}</p>
          <p className="text-sm text-gold">{t.ui.formedBy}</p>
          <p className="mt-3 max-w-xs opacity-80">{t.footer.tagline}</p>
        </div>
        <div>
          <p className="font-display text-lg text-gold">{t.footer.links}</p>
          <ul className="mt-4 grid grid-cols-2 gap-2 opacity-90">
            {links.map((l) => <li key={l.to}><Link to={l.to} className="inline-flex min-h-11 items-center text-base hover:text-gold">{l.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="font-display text-lg text-gold">{t.footer.connect}</p>
          <a href={`mailto:${SITE.email}`} className="mt-4 inline-flex max-w-full items-center gap-2 break-all hover:text-gold">
            <Mail className="h-4 w-4 shrink-0" /> {SITE.email}
          </a>
          <SocialLinks className="mt-5" />
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-gold/60 px-4 py-2 text-sm text-gold hover:bg-gold hover:text-secondary">
              {t.common.joinChannel}
            </a>
            <a href={SITE.instagramChannel} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-gold/60 px-4 py-2 text-sm text-gold hover:bg-gold hover:text-secondary">
              {t.common.joinInstagramChannel}
            </a>
            <Button type="button" variant="outline" onClick={openSubscribe} className="h-auto rounded-full border-gold/60 bg-transparent px-4 py-2 text-sm text-gold hover:bg-gold hover:text-secondary">
              {t.ui.subscribe.open}
            </Button>
          </div>
        </div>
      </div>
      <div className="relative border-t border-gold/20 py-5 text-center text-sm opacity-80">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="mb-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-gold/60 px-5 text-base font-semibold text-gold"
        >
          <ArrowUp aria-hidden="true" className="size-4" />
          {t.ui.usability.top}
        </button>
        <img src={MOTTO_GOLD} alt={t.ui.motto} width={900} height={124} loading="lazy" className="mx-auto h-6 w-auto brightness-0 invert" />
        <p className="mt-2">© {new Date().getFullYear()} {t.brand} · {t.ui.founder}. {t.footer.rights}</p>
        <p className="mt-2 px-6">Design, Developed &amp; Managed by <a href="https://macrowdigital.com/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-gold underline underline-offset-4">Macrow Digital</a></p>
      </div>
    </footer>
  );
}
