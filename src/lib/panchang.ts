import { devToGuj, pick, type L10n } from "./localized";
import type { Lang } from "./site";
// Panchang calculation carried over from the earlier Tulsipatra site (Meeus-style solar and lunar positions, Lahiri ayanamsa).
// Pure functions only: no DOM, no module-scope side effects.
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const rev = (x: number) => { const r = x % 360; return r < 0 ? r + 360 : r; };
const sin = (d: number) => Math.sin(d * D2R);
const cos = (d: number) => Math.cos(d * D2R);
const TITHI: readonly string[] = ["Pratipada|प्रतिपदा","Dwitiya|द्वितीया","Tritiya|तृतीया","Chaturthi|चतुर्थी","Panchami|पंचमी","Shashthi|षष्ठी","Saptami|सप्तमी","Ashtami|अष्टमी","Navami|नवमी","Dashami|दशमी","Ekadashi|एकादशी","Dwadashi|द्वादशी","Trayodashi|त्रयोदशी","Chaturdashi|चतुर्दशी","Purnima|पूर्णिमा","Pratipada|प्रतिपदा","Dwitiya|द्वितीया","Tritiya|तृतीया","Chaturthi|चतुर्थी","Panchami|पंचमी","Shashthi|षष्ठी","Saptami|सप्तमी","Ashtami|अष्टमी","Navami|नवमी","Dashami|दशमी","Ekadashi|एकादशी","Dwadashi|द्वादशी","Trayodashi|त्रयोदशी","Chaturdashi|चतुर्दशी","Amavasya|अमावस्या"];
const NAK: readonly string[] = ["Ashwini|अश्विनी","Bharani|भरणी","Krittika|कृत्तिका","Rohini|रोहिणी","Mrigashira|मृगशिरा","Ardra|आर्द्रा","Punarvasu|पुनर्वसु","Pushya|पुष्य","Ashlesha|आश्लेषा","Magha|मघा","Purva Phalguni|पूर्वा फाल्गुनी","Uttara Phalguni|उत्तरा फाल्गुनी","Hasta|हस्त","Chitra|चित्रा","Swati|स्वाति","Vishakha|विशाखा","Anuradha|अनुराधा","Jyeshtha|ज्येष्ठा","Mula|मूल","Purva Ashadha|पूर्वाषाढ़ा","Uttara Ashadha|उत्तराषाढ़ा","Shravana|श्रवण","Dhanishta|धनिष्ठा","Shatabhisha|शतभिषा","Purva Bhadrapada|पूर्वभाद्रपद","Uttara Bhadrapada|उत्तरभाद्रपद","Revati|रेवती"];
const YOGA: readonly string[] = ["Vishkambha|विष्कम्भ","Priti|प्रीति","Ayushman|आयुष्मान","Saubhagya|सौभाग्य","Shobhana|शोभन","Atiganda|अतिगण्ड","Sukarma|सुकर्मा","Dhriti|धृति","Shula|शूल","Ganda|गण्ड","Vriddhi|वृद्धि","Dhruva|ध्रुव","Vyaghata|व्याघात","Harshana|हर्षण","Vajra|वज्र","Siddhi|सिद्धि","Vyatipata|व्यतीपात","Variyana|वरीयान","Parigha|परिघ","Shiva|शिव","Siddha|सिद्ध","Sadhya|साध्य","Shubha|शुभ","Shukla|शुक्ल","Brahma|ब्रह्म","Indra|इन्द्र","Vaidhriti|वैधृति"];
const KARANA_MOV: readonly string[] = ["Bava|बव","Balava|बालव","Kaulava|कौलव","Taitila|तैतिल","Gara|गर","Vanija|वणिज","Vishti|विष्टि"];
const VARA: readonly string[] = ["Ravivara|रविवार","Somavara|सोमवार","Mangalavara|मंगलवार","Budhavara|बुधवार","Guruvara|गुरुवार","Shukravara|शुक्रवार","Shanivara|शनिवार"];
const RASHI: readonly string[] = ["Mesha|मेष","Vrishabha|वृषभ","Mithuna|मिथुन","Karka|कर्क","Simha|सिंह","Kanya|कन्या","Tula|तुला","Vrishchika|वृश्चिक","Dhanu|धनु","Makara|मकर","Kumbha|कुम्भ","Meena|मीन"];
const CHOG: readonly (readonly [string, number])[] = [["Udveg|उद्वेग", 0], ["Char|चर", 2], ["Labh|लाभ", 1], ["Amrit|अमृत", 1], ["Kaal|काल", 0], ["Shubh|शुभ", 1], ["Rog|रोग", 0]];

export type Named = { en: string; hi: string };
const named = (pair: string | undefined): Named => { const [en = "", hi = ""] = (pair ?? "|").split("|"); return { en, hi }; };

const jd = (date: Date) => date.getTime() / 86400000 + 2440587.5;
const fromJD = (j: number) => new Date((j - 2440587.5) * 86400000);

function sunLon(T: number) {
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C = (1.914602 - 0.004817 * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
  return rev(L0 + C - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * T));
}
function moonPos(T: number) {
  const Lp = 218.3164477 + 481267.88123421 * T;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T;
  const F = 93.272095 + 483202.0175233 * T;
  const lon = Lp + 6.289 * sin(Mp) - 1.274 * sin(2 * D - Mp) + 0.658 * sin(2 * D)
    - 0.186 * sin(M) - 0.059 * sin(2 * Mp - 2 * D) - 0.057 * sin(Mp - 2 * D + M)
    + 0.053 * sin(Mp + 2 * D) + 0.046 * sin(2 * D - M) + 0.041 * sin(Mp - M)
    - 0.035 * sin(D) - 0.031 * sin(Mp + M) - 0.015 * sin(2 * F - 2 * D) + 0.011 * sin(Mp - 4 * D);
  const lat = 5.128 * sin(F) + 0.281 * sin(Mp + F) - 0.278 * sin(F - Mp) - 0.173 * sin(F - 2 * D)
    + 0.055 * sin(2 * D + F - Mp) - 0.046 * sin(2 * D + Mp - F) + 0.033 * sin(2 * D + F) + 0.017 * sin(2 * Mp + F);
  return { lon: rev(lon), lat };
}
const ayanamsa = (T: number) => 22.460148 + 0.0139694 * (2000 + T * 100 - 1900);
function eclToEq(lon: number, lat: number, T: number) {
  const e = 23.439291 - 0.0130042 * T;
  const ra = Math.atan2(sin(lon) * cos(e) - Math.tan(lat * D2R) * sin(e), cos(lon)) * R2D;
  const dec = Math.asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)) * R2D;
  return { ra: rev(ra), dec };
}
const gmst = (j: number) => rev(280.46061837 + 360.98564736629 * (j - 2451545.0));
type Body = "sun" | "moon";
function altitude(j: number, lat: number, lon: number, body: Body) {
  const T = (j - 2451545.0) / 36525.0;
  let eq;
  if (body === "sun") eq = eclToEq(sunLon(T), 0, T);
  else { const m = moonPos(T); eq = eclToEq(m.lon, m.lat, T); }
  const H = rev(gmst(j) + lon - eq.ra);
  return Math.asin(sin(lat) * sin(eq.dec) + cos(lat) * cos(eq.dec) * cos(H)) * R2D;
}
function refine(a: number, b: number, lat: number, lon: number, body: Body, target: number) {
  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2;
    const fa = altitude(a, lat, lon, body) - target;
    const fm = altitude(m, lat, lon, body) - target;
    if ((fa < 0) === (fm < 0)) a = m; else b = m;
  }
  return (a + b) / 2;
}
function findEvents(j0: number, j1: number, lat: number, lon: number, body: Body, target: number) {
  const step = 1 / 144;
  let rise: number | null = null, set: number | null = null;
  let prevJ = j0, prevA = altitude(j0, lat, lon, body) - target;
  for (let j = j0 + step; j <= j1 + 1e-9; j += step) {
    const a = altitude(j, lat, lon, body) - target;
    if (prevA < 0 && a >= 0 && rise === null) rise = refine(prevJ, j, lat, lon, body, target);
    if (prevA > 0 && a <= 0 && set === null) set = refine(prevJ, j, lat, lon, body, target);
    prevJ = j; prevA = a;
  }
  return { rise, set };
}
function elementEnd(j: number, kind: "tithi" | "nak" | "yoga", index: number, size: number) {
  let lo = j, hi = j + 2;
  const val = (t: number) => {
    const T = (t - 2451545.0) / 36525.0;
    const s = sunLon(T), m = moonPos(T).lon, ay = ayanamsa(T);
    if (kind === "tithi") return rev(m - s);
    if (kind === "nak") return rev(m - ay);
    return rev(rev(m - ay) + rev(s - ay));
  };
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const v = val(mid);
    const cur = Math.floor(v / size);
    const passed = cur !== index && !(rev(v - index * size) > 300);
    if (passed) hi = mid; else lo = mid;
  }
  return hi;
}

/** Minutes that `tz` is ahead of UTC at `date`. */
export function tzOffsetMin(date: Date, tz: string) {
  const dtf = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const p: Record<string, string> = {};
  for (const x of dtf.formatToParts(date)) p[x.type] = x.value;
  const asUTC = Date.UTC(Number(p["year"]), Number(p["month"]) - 1, Number(p["day"]), Number(p["hour"]) % 24, Number(p["minute"]), Number(p["second"]));
  return (asUTC - Math.floor(date.getTime() / 1000) * 1000) / 60000;
}

export type Place = { name: string; lat: number; lon: number; tz: string };
export const DEFAULT_PLACE: Place = { name: "Ayodhya, India", lat: 26.7922, lon: 82.1998, tz: "Asia/Kolkata" };

export type Span = { start: Date; end: Date };
export type Chog = Span & { name: Named; quality: "good" | "bad" | "neutral" };
export type Panchang = {
  /** 0-29 through the lunar month: 14 is Purnima, 29 Amavasya. */
  tithiIndex: number;
  tithi: Named; tithiEnds: Date; paksha: Named; nakshatra: Named; nakshatraEnds: Date; yoga: Named; yogaEnds: Date;
  karana: Named; vara: Named; rashi: Named;
  sunrise: Date | null; sunset: Date | null; moonrise: Date | null; moonset: Date | null;
  rahu: Span | null; yamaganda: Span | null; gulika: Span | null; abhijit: Span | null; brahma: Span | null;
  dayChog: Chog[]; nightChog: Chog[];
};

/** Panchang for the civil date `iso` (YYYY-MM-DD) at a place, taken at local sunrise. */
export function computePanchang(iso: string, place: Place): Panchang {
  const [y = 2000, mo = 1, da = 1] = iso.split("-").map(Number);
  const off = tzOffsetMin(new Date(Date.UTC(y, mo - 1, da, 12)), place.tz);
  const dayStart = jd(new Date(Date.UTC(y, mo - 1, da, 0, 0) - off * 60000));
  const dayEnd = dayStart + 1;
  const sunEv = findEvents(dayStart, dayEnd, place.lat, place.lon, "sun", -0.833);
  const moonEv = findEvents(dayStart, dayEnd, place.lat, place.lon, "moon", 0.125);
  const sr = sunEv.rise, ss = sunEv.set;
  const ref = sr ?? dayStart + 0.25;
  const T = (ref - 2451545.0) / 36525.0;
  const sl = sunLon(T), ml = moonPos(T).lon, ay = ayanamsa(T);
  const sid = rev(ml - ay), sidSun = rev(sl - ay);
  const diff = rev(ml - sl);
  const ti = Math.floor(diff / 12);
  const nk = Math.floor(sid / 13.3333333);
  const yg = Math.floor(rev(sid + sidSun) / 13.3333333);
  const ki = Math.floor(diff / 6);
  const karana = ki === 0 ? "Kimstughna|किंस्तुघ्न" : ki >= 57 ? ["Shakuni|शकुनि", "Chatushpada|चतुष्पद", "Naga|नाग"][ki - 57] : KARANA_MOV[(ki - 1) % 7];
  const wd = fromJD(ref + off / 1440).getUTCDay();
  const d = (j: number | null) => (j === null ? null : fromJD(j));
  const span = (a: number, b: number): Span => ({ start: fromJD(a), end: fromJD(b) });
  const out: Panchang = {
    tithiIndex: ti, tithi: named(TITHI[ti]), tithiEnds: fromJD(elementEnd(ref, "tithi", ti, 12)),
    paksha: ti < 15 ? { en: "Shukla Paksha", hi: "शुक्ल पक्ष" } : { en: "Krishna Paksha", hi: "कृष्ण पक्ष" },
    nakshatra: named(NAK[nk]), nakshatraEnds: fromJD(elementEnd(ref, "nak", nk, 13.3333333)),
    yoga: named(YOGA[yg]), yogaEnds: fromJD(elementEnd(ref, "yoga", yg, 13.3333333)),
    karana: named(karana), vara: named(VARA[wd]), rashi: named(RASHI[Math.floor(sid / 30)]),
    sunrise: d(sr), sunset: d(ss), moonrise: d(moonEv.rise), moonset: d(moonEv.set),
    rahu: null, yamaganda: null, gulika: null, abhijit: null, brahma: null, dayChog: [], nightChog: [],
  };
  if (sr !== null && ss !== null) {
    const dayLen = ss - sr, seg = dayLen / 8;
    const rahuIdx = ([8, 2, 7, 5, 6, 4, 3][wd] ?? 1) - 1;
    const yamaIdx = ([5, 4, 3, 2, 1, 7, 6][wd] ?? 1) - 1;
    const gulIdx = ([7, 6, 5, 4, 3, 2, 1][wd] ?? 1) - 1;
    out.rahu = span(sr + rahuIdx * seg, sr + (rahuIdx + 1) * seg);
    out.yamaganda = span(sr + yamaIdx * seg, sr + (yamaIdx + 1) * seg);
    out.gulika = span(sr + gulIdx * seg, sr + (gulIdx + 1) * seg);
    out.abhijit = span(sr + (dayLen * 7) / 15, sr + (dayLen * 8) / 15);
    out.brahma = span(sr - 96 / 1440, sr - 48 / 1440);
    const nextSr = findEvents(dayEnd - 0.1, dayEnd + 1, place.lat, place.lon, "sun", -0.833).rise ?? sr + 1;
    const list = (start: number, end: number, first: number, step: number): Chog[] => {
      const len = (end - start) / 8;
      return Array.from({ length: 8 }, (_, i) => {
        const c = CHOG[(first + i * step) % 7] ?? CHOG[0]!;
        return { name: named(c[0]), quality: c[1] === 1 ? "good" : c[1] === 0 ? "bad" : "neutral", ...span(start + i * len, start + (i + 1) * len) };
      });
    };
    out.dayChog = list(sr, ss, [0, 3, 6, 2, 5, 1, 4][wd] ?? 0, 1);
    out.nightChog = list(ss, nextSr, [5, 1, 4, 0, 3, 6, 2][wd] ?? 0, 5);
  }
  return out;
}

export const PLACE_KEY = "tulsipatra-place";
/** The place the visitor last chose on this device; call only after the page has mounted. */
export function savedPlace(): Place {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(PLACE_KEY) ?? "null");
    if (saved && typeof saved === "object") {
      const s = saved as Record<string, unknown>;
      const name = s["name"], lat = s["lat"], lon = s["lon"], tz = s["tz"];
      if (typeof name === "string" && typeof lat === "number" && typeof lon === "number" && typeof tz === "string") return { name, lat, lon, tz };
    }
  } catch { /* keep the default place */ }
  return DEFAULT_PLACE;
}

export function nameOf(n: Named, lang: Lang): string {
  return lang === "en" ? n.en : lang === "gu" ? devToGuj(n.hi) : n.hi;
}
/** Festival and tithi names are kept in Hindi; Gujarati readers get them in Gujarati script when no Gujarati text exists. */
export function festivalName(text: L10n, lang: Lang): string {
  return lang === "gu" && !text.gu && text.hi ? devToGuj(text.hi) : pick(text, lang);
}

/** Cells of a month grid (YYYY-MM) whose weeks start on Sunday: null for the blanks before the 1st, then each date. */
export function monthCells(month: string): (string | null)[] {
  const [y = 2000, m = 1] = month.split("-").map(Number);
  const blanks = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [...Array.from({ length: blanks }, () => null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
}
export function shiftMonth(month: string, by: number): string {
  const [y = 2000, m = 1] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
