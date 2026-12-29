import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, List, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { num, pick, pickLang, type L10n } from "@/lib/localized";
import { paginate } from "@/lib/paginate";
import { cn } from "@/lib/utils";
import { Divider, Mandala } from "./decor";
import { Markdown } from "./Markdown";

export type ReaderData = {
  book: { slug: string; title: L10n; tone: string };
  chapter: { slug: string; title: L10n; summary: L10n; body: L10n };
  index: number;
  total: number;
  prev: { slug: string; title: L10n } | null;
  next: { slug: string; title: L10n } | null;
};

const SIZES = ["1.05rem", "1.2rem", "1.4rem", "1.6rem"] as const;
const SIZE_KEY = "tulsipatra-reader-size";
/** Slightly longer than the CSS turn, so the settled pages replace the turning leaf only after it lands. */
const FLIP_MS = 850;
type Flip = { from: number; to: number; dir: 1 | -1; wide: boolean; id: number };
export const BOOKMARK_KEY = "tulsipatra-bookmark";

/** An open book: two facing pages on wide screens, one page on phones. `page` is 1-based and lives in the URL. */
export function BookReader({ data, page, onPage }: { data: ReaderData; page: number; onPage: (page: number) => void }) {
  const { t, lang } = useI18n();
  const bodyLang = pickLang(data.chapter.body, lang);
  const body = pick(data.chapter.body, lang);
  const title = pick(data.chapter.title, lang);
  const summary = pick(data.chapter.summary, lang);
  const pages = useMemo(() => paginate(body, 24, summary ? 12 : 16), [body, summary]);
  const count = pages.length;
  const current = Math.min(Math.max(1, page), count);
  // Wide screens show a spread that always starts on an odd page.
  const left = current - ((current - 1) % 2);
  const right = left + 1 <= count ? left + 1 : null;

  const [size, setSize] = useState(1);
  useEffect(() => {
    const saved = Number(window.localStorage.getItem(SIZE_KEY));
    if (Number.isInteger(saved) && saved >= 0 && saved < SIZES.length) setSize(saved);
  }, []);
  const resize = (delta: number) => {
    const next = Math.min(SIZES.length - 1, Math.max(0, size + delta));
    setSize(next);
    window.localStorage.setItem(SIZE_KEY, String(next));
  };

  // While a leaf is turning we draw the old and new pages together; `from`/`to` are page numbers.
  const [flip, setFlip] = useState<Flip | null>(null);
  const flipId = useRef(0);
  useEffect(() => {
    if (flip === null) return;
    const timer = window.setTimeout(() => setFlip(null), FLIP_MS);
    return () => window.clearTimeout(timer);
  }, [flip]);
  useEffect(() => setFlip(null), [data.chapter.slug]);

  const top = useRef<HTMLDivElement>(null);
  const turn = (delta: 1 | -1) => {
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const from = wide ? left : current;
    const target = from + delta * (wide ? 2 : 1);
    if (target < 1 || target > count) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setFlip({ from, to: target, dir: delta, wide, id: ++flipId.current });
    onPage(target);
    if (!wide) top.current?.scrollIntoView({ block: "start" });
  };
  const turnRef = useRef(turn);
  turnRef.current = turn;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (e.key === "ArrowRight") turnRef.current(1);
      if (e.key === "ArrowLeft") turnRef.current(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify({ book: data.book.slug, chapter: data.chapter.slug, page: current, bookTitle: data.book.title, chapterTitle: data.chapter.title }));
  }, [data.book.slug, data.book.title, data.chapter.slug, data.chapter.title, current]);

  const touch = useRef<number | null>(null);
  const wideHasNext = left + 2 <= count;
  const bookTitle = pick(data.book.title, lang);

  const sideOf = (n: number): "left" | "right" => (n % 2 === 1 ? "left" : "right");
  /** One page; `phone` false hides it on phones, where only a single page shows. A number past the end draws a blank page. */
  const renderPage = (n: number, side: "left" | "right", phone = true) => n < 1 || n > count ? (
    <div className={cn("book-page h-full min-h-[70vh] lg:min-h-[46rem]", side === "left" ? "book-page-left rounded-l-md" : "book-page-right rounded-r-md", !phone && "hidden lg:block")} aria-hidden="true" />
  ) : (
    <article
      className={cn("book-page relative flex h-full min-h-[70vh] flex-col px-3 py-6 sm:px-10 lg:min-h-[46rem] lg:px-12", side === "left" ? "book-page-left rounded-l-md" : "book-page-right rounded-r-md", !phone && "hidden lg:flex")}
      aria-label={`${t.ui.library.page} ${num(n, lang)}`}
    >
      <p className="mb-5 flex justify-between gap-4 border-b border-gold/40 pb-2 font-display text-xs uppercase tracking-widest text-muted-foreground">
        <span className="truncate">{side === "left" ? bookTitle : title}</span>
        <span className="shrink-0 text-gold" aria-hidden="true">❁</span>
      </p>
      <div className="reader-text flex-1" lang={bodyLang ?? lang}>
        {n === 1 ? (
          <header className="mb-8 text-center">
            <p className="font-display text-sm tracking-[0.3em] text-primary">{num(data.index + 1, lang)} / {num(data.total, lang)}</p>
            <h1 className="mt-3 text-[1.7em] font-semibold leading-tight text-secondary text-balance">{title}</h1>
            {summary ? <p className="mx-auto mt-4 max-w-prose text-[0.9em] italic text-muted-foreground">{summary}</p> : null}
            <Divider className="mt-6" />
          </header>
        ) : null}
        <Markdown text={pages[n - 1] ?? ""} />
        {n === count ? (
          <footer className="mt-8 text-center">
            <p className="font-display text-xl text-gold">{t.ui.library.end}</p>
            {data.next ? (
              <Link to="/library/$book/$chapter" params={{ book: data.book.slug, chapter: data.next.slug }} className="mt-5 inline-flex items-center gap-2 rounded-full bg-saffron px-5 py-2.5 font-sans text-base font-semibold text-primary-foreground shadow-glow">
                {t.ui.library.nextChapter}: {pick(data.next.title, lang)} <ArrowRight className="size-4 shrink-0" />
              </Link>
            ) : null}
          </footer>
        ) : null}
      </div>
      <p className="mt-6 text-center font-display text-sm text-muted-foreground">— {num(n, lang)} —</p>
    </article>
  );

  const next = flip !== null && flip.dir > 0;
  const spread = flip === null ? (
    <div className="grid lg:grid-cols-2">
      {renderPage(left, "left", left === current)}
      {renderPage(left + 1, "right", left + 1 === current)}
    </div>
  ) : flip.wide ? (
    <div className="book-flip grid grid-cols-2">
      <div className="col-start-1 row-start-1 grid">{renderPage(next ? flip.from : flip.to, "left")}</div>
      <div className="col-start-2 row-start-1 grid">{renderPage((next ? flip.to : flip.from) + 1, "right")}</div>
      <div key={flip.id} inert aria-hidden="true" className={cn("book-leaf row-start-1", next ? "book-leaf-next col-start-2" : "book-leaf-prev col-start-1")}>
        <div className="book-leaf-face">{next ? renderPage(flip.from + 1, "right") : renderPage(flip.from, "left")}</div>
        <div className="book-leaf-face book-leaf-back">{next ? renderPage(flip.to, "left") : renderPage(flip.to + 1, "right")}</div>
      </div>
    </div>
  ) : (
    <div className="book-flip relative grid">
      {renderPage(next ? flip.to : flip.from, sideOf(next ? flip.to : flip.from))}
      <div key={flip.id} inert aria-hidden="true" className={cn("book-sheet", next ? "book-sheet-out" : "book-sheet-in")}>
        {renderPage(next ? flip.from : flip.to, sideOf(next ? flip.from : flip.to))}
      </div>
    </div>
  );
  // The stacks of page edges on each side grow and shrink as the reader moves through the chapter.
  const read = count > 1 ? (current - 1) / (count - 1) : 0;

  return (
    <section className="relative overflow-hidden bg-secondary py-8 md:py-12">
      <Mandala className="animate-spin-slow absolute -right-40 -top-40 h-[34rem] w-[34rem] text-gold/15" />
      <Mandala className="animate-spin-slow absolute -bottom-48 -left-48 h-[34rem] w-[34rem] text-gold/10" />
      <div ref={top} className="relative mx-auto max-w-6xl scroll-mt-28 px-3 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-secondary-foreground">
          <Link to="/library/$book" params={{ book: data.book.slug }} className="inline-flex min-w-0 items-center gap-2 rounded-full border border-gold/50 px-4 py-2 text-sm text-gold hover:bg-gold hover:text-secondary">
            <List className="size-4 shrink-0" /> <span className="truncate">{t.ui.library.backToBook}</span>
          </Link>
          <p className="order-last w-full text-center font-display text-lg text-gold sm:order-none sm:w-auto">{t.ui.library.page} {num(current, lang)} {t.ui.library.of} {num(count, lang)}</p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="icon" aria-label={t.ui.library.smaller} disabled={size === 0} onClick={() => resize(-1)} className="rounded-full border-gold/50 bg-transparent text-gold hover:bg-gold hover:text-secondary"><Minus /></Button>
            <span className="font-display text-lg text-gold" aria-hidden="true">अ</span>
            <Button type="button" variant="outline" size="icon" aria-label={t.ui.library.larger} disabled={size === SIZES.length - 1} onClick={() => resize(1)} className="rounded-full border-gold/50 bg-transparent text-gold hover:bg-gold hover:text-secondary"><Plus /></Button>
          </div>
        </div>

        {bodyLang && bodyLang !== lang ? <p className="mb-4 text-center text-sm text-secondary-foreground/80">{t.ui.library.shownIn} {t.ui.library.languages[bodyLang]}</p> : null}

        <div
          className="relative rounded-md bg-wood p-2 shadow-book sm:p-3"
          style={{ ["--reader-size" as string]: SIZES[size] }}
          onTouchStart={(e) => { touch.current = e.touches[0]?.clientX ?? null; }}
          onTouchEnd={(e) => {
            const start = touch.current;
            const end = e.changedTouches[0]?.clientX;
            touch.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < 60) return;
            turn(end < start ? 1 : -1);
          }}
        >
          <div className="flex items-stretch">
            <span className="page-stack rounded-l-xs" style={{ width: `${3 + read * 11}px` }} aria-hidden="true" />
            <div className="book-block min-w-0 flex-1">{spread}</div>
            <span className="page-stack rounded-r-xs" style={{ width: `${3 + (1 - read) * 11}px` }} aria-hidden="true" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between sm:gap-3">
          <Button type="button" onClick={() => turn(-1)} disabled={current <= 1} className={cn("h-auto min-w-0 whitespace-normal rounded-full bg-paper px-3 py-3 text-base sm:px-5 text-secondary hover:bg-gold", left <= 1 && "lg:invisible")}>
            <ChevronLeft /> {t.ui.library.prevPage}
          </Button>
          <Button type="button" onClick={() => turn(1)} disabled={current >= count} className={cn("h-auto min-w-0 whitespace-normal rounded-full bg-paper px-3 py-3 text-base sm:px-5 text-secondary hover:bg-gold", !wideHasNext && "lg:invisible")}>
            {t.ui.library.nextPage} <ChevronRight />
          </Button>
        </div>

        <nav className="mt-6 grid gap-3 text-secondary-foreground sm:grid-cols-2">
          {data.prev ? (
            <Link to="/library/$book/$chapter" params={{ book: data.book.slug, chapter: data.prev.slug }} className="flex min-w-0 items-center gap-3 rounded-lg border border-gold/30 px-4 py-3 hover:border-gold">
              <ArrowLeft className="size-4 shrink-0 text-gold" />
              <span className="min-w-0"><span className="block text-xs text-gold">{t.ui.library.prevChapter}</span><span className="block truncate">{pick(data.prev.title, lang)}</span></span>
            </Link>
          ) : <span />}
          {data.next ? (
            <Link to="/library/$book/$chapter" params={{ book: data.book.slug, chapter: data.next.slug }} className="flex min-w-0 items-center justify-end gap-3 rounded-lg border border-gold/30 px-4 py-3 text-right hover:border-gold">
              <span className="min-w-0"><span className="block text-xs text-gold">{t.ui.library.nextChapter}</span><span className="block truncate">{pick(data.next.title, lang)}</span></span>
              <ArrowRight className="size-4 shrink-0 text-gold" />
            </Link>
          ) : null}
        </nav>
      </div>
    </section>
  );
}
