import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("is-visible"), io.unobserve(e.target))),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("reveal", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function Mandala({ className }: { className?: string }) {
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="0.6">
      <circle cx="100" cy="100" r="96" />
      <circle cx="100" cy="100" r="80" strokeDasharray="2 3" />
      <circle cx="100" cy="100" r="30" />
      <circle cx="100" cy="100" r="18" />
      {petals.map((a) => (
        <g key={a} transform={`rotate(${a} 100 100)`}>
          <path d="M100 30 C112 50 112 62 100 72 C88 62 88 50 100 30Z" />
          <path d="M100 6 C106 16 106 22 100 28 C94 22 94 16 100 6Z" />
        </g>
      ))}
    </svg>
  );
}

export function Diya({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path className="animate-flicker" d="M32 6 C38 16 38 24 32 28 C26 24 26 16 32 6Z" fill="var(--primary-glow)" />
      <path d="M32 12 C35 18 35 22 32 25 C29 22 29 18 32 12Z" fill="var(--primary)" />
      <path d="M6 34 H58 C56 48 46 54 32 54 C18 54 8 48 6 34Z" fill="var(--gold)" />
      <path d="M6 34 H58" stroke="var(--secondary)" strokeWidth="2" />
    </svg>
  );
}

/** The auspicious swastik with its four dots, drawn so it looks the same on every device. */
export function Swastik({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("swastik-mark", className)} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3V21M3 12H21M12 3H21M21 12V21M12 21H3M3 12V3" />
      <g fill="currentColor" stroke="none">
        <circle cx="7.5" cy="7.5" r="1.3" /><circle cx="16.5" cy="7.5" r="1.3" /><circle cx="7.5" cy="16.5" r="1.3" /><circle cx="16.5" cy="16.5" r="1.3" />
      </g>
    </svg>
  );
}

/** Sudarshan Chakra: a ring of flame-edged blades around an eight-spoked wheel. */
export function Chakra({ className }: { className?: string }) {
  const blades = Array.from({ length: 24 }, (_, i) => i * 15);
  const spokes = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      <g fill="var(--gold)">
        {blades.map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -49C6 -45 7 -40 4 -35L-5 -35C-5 -40 -4 -45 0 -49Z" />)}
      </g>
      <circle r="35" fill="var(--secondary)" stroke="var(--gold)" strokeWidth="4" />
      <circle r="28.5" fill="none" stroke="var(--gold)" strokeWidth="0.8" opacity="0.7" />
      <g fill="var(--gold)">
        {spokes.map((a) => <path key={a} transform={`rotate(${a})`} d="M0 -28C3.2 -20 3.2 -14 0 -8C-3.2 -14 -3.2 -20 0 -28Z" />)}
      </g>
      <circle r="9" fill="var(--primary)" stroke="var(--gold)" strokeWidth="2" />
      <circle r="3" fill="var(--gold)" />
    </svg>
  );
}

/** The moon as it looks on a tithi (0-29: 14 is Purnima, 29 Amavasya), lit from the right while waxing. */
export function MoonPhase({ tithi, className }: { tithi: number; className?: string }) {
  const angle = (((tithi % 30) + 1) / 30) * 360;
  const waxing = angle <= 180;
  const a = waxing ? angle : 360 - angle;
  const rx = Math.abs(Math.cos((a * Math.PI) / 180)) * 10;
  return (
    <svg viewBox="-12 -12 24 24" className={cn("moon-phase shrink-0", className)} aria-hidden="true">
      <circle r="10" fill="var(--secondary)" opacity="0.85" />
      <path transform={waxing ? undefined : "scale(-1 1)"} d={`M0 -10A10 10 0 0 1 0 10A${rx.toFixed(2)} 10 0 0 ${a < 90 ? 0 : 1} 0 -10Z`} fill="var(--moon)" />
      <circle r="10" fill="none" stroke="var(--gold)" strokeWidth="0.8" />
    </svg>
  );
}

const SPARKS = [
  { left: "6%", dur: 9, delay: 0 }, { left: "17%", dur: 12, delay: 3 }, { left: "29%", dur: 10, delay: 6 }, { left: "44%", dur: 13, delay: 1 },
  { left: "58%", dur: 11, delay: 5 }, { left: "71%", dur: 9, delay: 2 }, { left: "83%", dur: 12, delay: 7 }, { left: "94%", dur: 10, delay: 4 },
] as const;
/** Tiny golden sparks rising like the glow of an aarti; they sit behind the banner text. */
export function Sparks() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {SPARKS.map((s) => <span key={s.left} className="spark" style={{ left: s.left, animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s` }} />)}
    </div>
  );
}

/** A thin saffron line under the top of the window that fills as the page is read. */
export function ScrollProgress() {
  return <div className="scroll-progress" aria-hidden="true" />;
}

export function Om({ className }: { className?: string }) {
  return <span aria-hidden="true" lang="hi" className={cn("om-mark select-none", className)}>ॐ</span>;
}

export function Divider({ className, mark = "swastik" }: { className?: string; mark?: "swastik" | "om" }) {
  return (
    <div className={cn("relative z-10 flex items-center justify-center gap-3 text-gold", className)} aria-hidden="true">
      <span className="h-px w-16 bg-gold/60" />
      {mark === "om" ? <Om className="text-2xl leading-none" /> : (
        <span className="flex items-center gap-1.5 text-xl leading-none">॥<Swastik className="size-5" />॥</span>
      )}
      <span className="h-px w-16 bg-gold/60" />
    </div>
  );
}

const LEAVES = [
  { left: "4%", rest: "18vh", size: 22, dur: 46, delay: -3, drift: "6vw" },
  { left: "13%", rest: "64vh", size: 16, dur: 58, delay: -31, drift: "-4vw" },
  { left: "24%", rest: "38vh", size: 26, dur: 52, delay: -17, drift: "5vw" },
  { left: "36%", rest: "82vh", size: 18, dur: 64, delay: -44, drift: "-6vw" },
  { left: "48%", rest: "12vh", size: 20, dur: 49, delay: -9, drift: "4vw" },
  { left: "59%", rest: "55vh", size: 24, dur: 61, delay: -36, drift: "-5vw" },
  { left: "70%", rest: "28vh", size: 17, dur: 55, delay: -22, drift: "6vw" },
  { left: "80%", rest: "74vh", size: 27, dur: 67, delay: -50, drift: "-4vw" },
  { left: "89%", rest: "44vh", size: 19, dur: 50, delay: -13, drift: "3vw" },
  { left: "96%", rest: "8vh", size: 23, dur: 59, delay: -40, drift: "-7vw" },
] as const;

/** Tulsi leaves drifting slowly behind the whole site; they show only where a section leaves the page bare. */
export function TulsiLeaves() {
  const path = useLocation({ select: (l) => l.pathname });
  if (path.startsWith("/admin") || path.startsWith("/auth") || path.startsWith("/reset-password")) return null;
  return (
    <div className="tulsi-sky" aria-hidden="true">
      {LEAVES.map((l) => (
        <span key={l.left} className="tulsi-leaf" style={{ left: l.left, "--rest": l.rest, "--drift": l.drift, animationDuration: `${l.dur}s`, animationDelay: `${l.delay}s` } as CSSProperties}>
          <svg viewBox="0 0 24 32" width={l.size} height={(l.size * 4) / 3} style={{ animationDuration: `${l.dur / 6}s` }}>
            <path d="M12 1C18 6 22 12 21 19C20 26 16 30 12 31C8 30 4 26 3 19C2 12 6 6 12 1Z" fill="var(--leaf)" />
            <path d="M12 3V31M12 10L7 13M12 10L17 13M12 16L6 20M12 16L18 20M12 22L8 25M12 22L16 25" stroke="var(--background)" strokeWidth="0.8" strokeLinecap="round" fill="none" opacity="0.7" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** The one heading style for every page section: title with a short gold rule beneath it. */
export function SectionTitle({ children, align = "left", className }: { children: ReactNode; align?: "left" | "center" | "responsive"; className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-3xl font-semibold text-balance sm:text-4xl md:text-5xl">{children}</h2>
      <span className={cn("title-rule mt-4 block h-0.5 w-16 rounded-full bg-gold", align === "center" && "mx-auto", align === "responsive" && "mx-auto md:mx-0")} aria-hidden="true" />
    </div>
  );
}

export function Petals() {
  const items = [
    { left: "8%", dur: "14s", delay: "0s" },
    { left: "22%", dur: "18s", delay: "4s" },
    { left: "41%", dur: "16s", delay: "8s" },
    { left: "63%", dur: "20s", delay: "2s" },
    { left: "79%", dur: "15s", delay: "6s" },
    { left: "92%", dur: "19s", delay: "10s" },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((p) => (
        <span key={p.left} className="petal" style={{ left: p.left, animationDuration: p.dur, animationDelay: p.delay }} />
      ))}
    </div>
  );
}

export function PageHeader({ title, sub, mantra }: { title: string; sub: string; mantra: string }) {
  return (
    <section className="relative overflow-hidden bg-secondary py-12 text-secondary-foreground md:py-20">
      <Mandala className="animate-spin-slow absolute -right-32 -top-32 h-[28rem] w-[28rem] text-gold/25" />
      <Mandala className="animate-spin-slow absolute -bottom-40 -left-40 h-[26rem] w-[26rem] text-gold/15" />
      <Sparks />
      <div className="page-banner-grid relative mx-auto max-w-6xl px-6">
        <Om className="page-banner-om animate-halo block text-4xl leading-none text-gold md:text-5xl" />
        <div className="page-banner-copy text-center">
          <p className="animate-fade-up text-sm tracking-widest text-gold">{mantra}</p>
          <h1 className="animate-fade-up mx-auto mt-4 max-w-3xl text-4xl font-semibold md:text-5xl lg:text-6xl" style={{ animationDelay: "120ms" }}>{title}</h1>
          <p className="animate-fade-up mx-auto mt-4 max-w-2xl text-lg opacity-85" style={{ animationDelay: "240ms" }}>{sub}</p>
        </div>
      </div>
    </section>
  );
}
