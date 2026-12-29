import type { Lang } from "./site";

/** Text stored per language. A language may be missing: scriptures stay in the language they were written in. */
export type L10n = Partial<Record<Lang, string>>;

const FALLBACK: Record<Lang, Lang[]> = { en: ["en", "hi", "gu"], hi: ["hi", "en", "gu"], gu: ["gu", "hi", "en"] };

/** The language actually available for a visitor reading in `lang`, or null when the text is empty. */
export function pickLang(text: L10n | null | undefined, lang: Lang): Lang | null {
  if (!text) return null;
  return FALLBACK[lang].find((l) => (text[l] ?? "").trim() !== "") ?? null;
}

export function pick(text: L10n | null | undefined, lang: Lang): string {
  const l = pickLang(text, lang);
  return l && text ? (text[l] ?? "") : "";
}

/** Reads a jsonb value from the database as per-language text. */
export function asL10n(value: unknown): L10n {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const v = value as Record<string, unknown>;
  const out: L10n = {};
  for (const l of ["en", "hi", "gu"] as const) {
    const s = v[l];
    if (typeof s === "string" && s !== "") out[l] = s;
  }
  return out;
}

/** Devanagari to Gujarati script (the two Unicode blocks are parallel). For names such as tithis and festivals, not sentences. */
export function devToGuj(text: string): string {
  let out = "";
  for (const ch of text) {
    const c = ch.codePointAt(0) ?? 0;
    out += c >= 0x0901 && c <= 0x094d ? String.fromCodePoint(c + 0x180) : c >= 0x0966 && c <= 0x096f ? String.fromCodePoint(c + 0x180) : ch;
  }
  return out;
}

const DIGITS: Record<Lang, string> = { en: "0123456789", hi: "०१२३४५६७८९", gu: "૦૧૨૩૪૫૬૭૮૯" };
export function num(n: number, lang: Lang): string {
  return String(n).replace(/\d/g, (d) => DIGITS[lang][Number(d)] ?? d);
}

const LOCALE: Record<Lang, string> = { en: "en-GB", hi: "hi-IN", gu: "gu-IN" };
/** Formats a calendar date (YYYY-MM-DD) without shifting it across time zones. */
export function formatDay(iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }): string {
  const [y = 2000, m = 1, d = 1] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(LOCALE[lang], { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function localIso(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
