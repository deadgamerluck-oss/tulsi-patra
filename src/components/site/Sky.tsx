import { MoonPhase } from "@/components/site/decor";
import { FESTIVAL_ART, PANCHANG_SKY } from "@/lib/photos";
import { dailyArtKey, festivalArtKey } from "@/lib/festival-art";
import { cn } from "@/lib/utils";

/** Festival or manager-chosen art first; when a tithi is supplied, ordinary days get devotional art too. */
export function FestivalArt({ name, chosen, tithi, className }: { name: string; chosen?: string | null; tithi?: number; className?: string }) {
  const key = festivalArtKey(name, chosen) ?? (tithi === undefined ? null : dailyArtKey(tithi));
  return key ? <img src={FESTIVAL_ART[key]} alt="" width={320} height={320} loading="lazy" decoding="async" className={cn("shrink-0 rounded-full object-cover", className)} /> : null;
}

// The sun follows a curve from the painted sunrise on the left to the evening sky on the right.
const P0 = [40, 150] as const, P1 = [200, -70] as const, P2 = [360, 150] as const;
const at = (t: number) => [(1 - t) ** 2 * P0[0] + 2 * t * (1 - t) * P1[0] + t ** 2 * P2[0], (1 - t) ** 2 * P0[1] + 2 * t * (1 - t) * P1[1] + t ** 2 * P2[1]] as const;

type Row = { label: string; value: string };
/** Painted river sky with the sun on its daily path, the day's moon, and the four rise and set times. */
export function SkyCard({ label, sunrise, sunset, now, tithi, moonName, rows, className }: {
  label: string; sunrise: Date | null; sunset: Date | null; now: Date | null; tithi: number; moonName: string; rows: readonly Row[]; className?: string;
}) {
  const live = now && sunrise && sunset && now >= sunrise && now <= sunset;
  const night = now && sunrise && sunset && !live;
  const f = live ? (now.getTime() - sunrise.getTime()) / (sunset.getTime() - sunrise.getTime()) : 0.5;
  const [x, y] = at(f);
  return (
    <figure className={cn("overflow-hidden rounded-3xl border border-gold/50 bg-card shadow-book", className)} data-testid="sky-card">
      <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[21/9]">
        <img src={PANCHANG_SKY.url} alt="" width={PANCHANG_SKY.width} height={PANCHANG_SKY.height} fetchPriority="high" decoding="async" className="sky-art absolute inset-0 size-full object-cover" />
        <svg viewBox="0 0 400 170" preserveAspectRatio="none" className="absolute inset-0 size-full" role="img" aria-label={label}>
          <path className="sky-arc" pathLength={1} d={`M${P0[0]} ${P0[1]}Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`} fill="none" stroke="var(--moon)" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" vectorEffect="non-scaling-stroke" />
        </svg>
        {night ? null : (
          <span className="absolute size-9 -translate-x-1/2 -translate-y-1/2 sm:size-12" style={{ left: `${(x / 400) * 100}%`, top: `${(y / 170) * 100}%` }} data-testid="sky-sun" data-live={live ? "yes" : "no"} aria-hidden="true">
            {live ? <span className="sky-sun-halo absolute -inset-2 rounded-full bg-primary-glow" /> : null}
            <span className="absolute inset-0 rounded-full border-2 border-moon bg-saffron shadow-glow" />
          </span>
        )}
        <span className="absolute right-4 top-4 grid justify-items-center gap-1 sm:right-8 sm:top-6">
          <MoonPhase tithi={tithi} className="moon-glow size-14 sm:size-20" />
          <span className="rounded-full bg-secondary/85 px-3 py-0.5 text-sm font-semibold text-secondary-foreground">{moonName}</span>
        </span>
      </div>
      <figcaption className="grid grid-cols-2 divide-x divide-border border-t border-gold/40 sm:grid-cols-4">
        {rows.map((r, i) => (
          <span key={r.label} className={cn("min-w-0 px-4 py-3 text-center", i >= 2 && "border-t border-border sm:border-t-0")}>
            <span className="block text-sm font-semibold tracking-wide text-primary">{r.label}</span>
            <span className="block font-display text-xl text-secondary tabular-nums">{r.value}</span>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
