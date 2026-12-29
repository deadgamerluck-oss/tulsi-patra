import { pick, type L10n } from "./localized";

export type FestivalGuide = "ekadashi" | "pradosh" | "sankashti" | "shivratri" | "purnima" | "amavasya" | "holi" | "diwali" | "navratri" | "ramnavami" | "janmashtami" | "sankranti" | "ganesh" | "mahashivratri" | "festival";
export type DayNote = { day: string; note: L10n; tithi: L10n; art: string | null; details: L10n };
export type CalendarFestival = DayNote & { calculated: boolean; guide: FestivalGuide };
const RECURRING: Partial<Record<number, { guide: FestivalGuide; note: L10n }>> = {
  10: { guide: "ekadashi", note: { en: "Ekadashi", hi: "एकादशी", gu: "એકાદશી" } },
  25: { guide: "ekadashi", note: { en: "Ekadashi", hi: "एकादशी", gu: "એકાદશી" } },
  12: { guide: "pradosh", note: { en: "Pradosh Vrat", hi: "प्रदोष व्रत", gu: "પ્રદોષ વ્રત" } },
  27: { guide: "pradosh", note: { en: "Pradosh Vrat", hi: "प्रदोष व्रत", gu: "પ્રદોષ વ્રત" } },
  18: { guide: "sankashti", note: { en: "Sankashti Chaturthi", hi: "संकष्टी चतुर्थी", gu: "સંકષ્ટી ચતુર્થી" } },
  28: { guide: "shivratri", note: { en: "Monthly Shivratri", hi: "मासिक शिवरात्रि", gu: "માસિક શિવરાત્રિ" } },
  14: { guide: "purnima", note: { en: "Purnima", hi: "पूर्णिमा", gu: "પૂર્ણિમા" } },
  29: { guide: "amavasya", note: { en: "Amavasya", hi: "अमावस्या", gu: "અમાવાસ્યા" } },
};
export function festivalGuide(note: L10n): FestivalGuide {
  const text = `${note.hi ?? ""} ${note.en ?? ""} ${note.gu ?? ""}`;
  if (/महाशिवरात्रि|maha shiv|મહાશિવરાત્રિ/i.test(text)) return "mahashivratri";
  if (/दीपावली|दिवाली|diwali|deepavali|દિવાળી|દીપાવલી/i.test(text)) return "diwali";
  if (/होली|होलिका|holi|હોળી|હોલિકા/i.test(text)) return "holi";
  if (/नवरात्र|navratri|નવરાત્ર/i.test(text)) return "navratri";
  if (/राम नवमी|ram navami|રામ નવમી/i.test(text)) return "ramnavami";
  if (/मासिक.*जन्माष्टमी|monthly.*janmashtami|માસિક.*જન્માષ્ટમી/i.test(text)) return "festival";
  if (/जन्माष्टमी|janmashtami|જન્માષ્ટમી/i.test(text)) return "janmashtami";
  if (/संक्रांति|sankranti|સંક્રાંતિ/i.test(text)) return "sankranti";
  if (/गणेश|ganesh|ગણેશ/i.test(text)) return "ganesh";
  if (/एकादशी|ekadashi|એકાદશી/i.test(text)) return "ekadashi";
  if (/प्रदोष|pradosh|પ્રદોષ/i.test(text)) return "pradosh";
  if (/संकष्टी|sankashti|સંકષ્ટી/i.test(text)) return "sankashti";
  if (/शिवरात्रि|shivratri|shivaratri|શિવરાત્રિ/i.test(text)) return "shivratri";
  if (/पूर्णिमा|purnima|પૂર્ણિમા/i.test(text)) return "purnima";
  if (/अमावस्या|amavasya|અમાવાસ્યા/i.test(text)) return "amavasya";
  return "festival";
}
/** Saved dates win. Recurring tithis are estimates, not a ritual-time festival almanac. */
export function monthFestivals(days: ReadonlyMap<string, { tithiIndex: number }>, rows: readonly DayNote[]): CalendarFestival[] {
  const saved = new Map(rows.map((r) => [r.day, r]));
  const result: CalendarFestival[] = [];
  let previousIndex: number | undefined;
  for (const [day, p] of days) {
    const row = saved.get(day);
    const recurring = RECURRING[p.tithiIndex];
    if (row && pick(row.note, "en").trim()) result.push({ ...row, calculated: false, guide: festivalGuide(row.note) });
    else if (recurring && previousIndex !== p.tithiIndex && !rows.some((s) => Math.abs(Date.parse(s.day) - Date.parse(day)) <= 2 * 86400000 && (festivalGuide(s.note) === recurring.guide || !!(recurring.note.hi && s.note.hi?.includes(recurring.note.hi))))) result.push({ day, note: recurring.note, tithi: row?.tithi ?? {}, art: row?.art ?? null, details: row?.details ?? {}, calculated: true, guide: recurring.guide });
    previousIndex = p.tithiIndex;
  }
  return result;
}
