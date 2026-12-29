import { EMBLEM } from "@/lib/photos";
import { cn } from "@/lib/utils";

/** A cloth-bound book cover with gold tooling. `tone` picks the cloth colour. */
export function BookCover({ title, subtitle, tone, imprint, className, large }: { title: string; subtitle?: string; tone: string; imprint: string; className?: string; large?: boolean }) {
  return (
    <div data-tone={tone} className={cn("book-cover relative flex aspect-[5/7] flex-col items-center overflow-hidden rounded-r-md rounded-l-sm text-center", large ? "p-8" : "p-4", className)}>
      <div className={cn("pointer-events-none absolute rounded-sm border border-current opacity-60", large ? "inset-4" : "inset-2")} />
      <div className={cn("pointer-events-none absolute rounded-sm border border-current opacity-30", large ? "inset-6" : "inset-3")} />
      <img src={EMBLEM} alt="" width={200} height={200} loading="lazy" className={cn("relative rounded-full bg-paper", large ? "mt-6 size-24" : "mt-3 size-10")} />
      <p className={cn("relative mt-auto font-display font-semibold leading-tight text-balance", large ? "text-4xl" : "text-base")}>{title}</p>
      {subtitle ? <p className={cn("relative mt-2 opacity-80 text-balance", large ? "text-base" : "line-clamp-2 text-[0.7rem] leading-snug")}>{subtitle}</p> : null}
      <p className={cn("relative mt-auto font-display tracking-[0.2em] opacity-80", large ? "pb-4 text-sm" : "pb-1 text-[0.6rem]")}>❁ {imprint} ❁</p>
    </div>
  );
}
