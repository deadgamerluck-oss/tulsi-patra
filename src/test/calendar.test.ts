import { describe, expect, it } from "vitest";
import { festivalGuide, monthFestivals, type DayNote } from "@/lib/calendar-festivals";
import { computePanchang, DEFAULT_PLACE } from "@/lib/panchang";
import { monthCells, shiftMonth } from "@/lib/panchang";

describe("month calendar grid", () => {
  it("starts December 2026 on a Tuesday and lists all 31 days", () => {
    const cells = monthCells("2026-12");
    expect(cells.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
    expect(cells.filter(Boolean)).toHaveLength(31);
    expect(cells.at(-1)).toBe("2026-12-31");
  });
  it("gives February 29 days in a leap year", () => {
    expect(monthCells("2028-02").filter(Boolean)).toHaveLength(29);
  });
  it("moves across the year boundary", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  });
});


describe("monthly festival details", () => {
  it.each([
    ["Holi", "holi"], ["दीपावली", "diwali"], ["નવરાત્રિ", "navratri"], ["राम नवमी", "ramnavami"],
    ["Janmashtami", "janmashtami"], ["मकर संक्रांति", "sankranti"], ["Ganesh Chaturthi", "ganesh"], ["महाशिवरात्रि", "mahashivratri"],
  ] as const)("matches %s with its own significance guide", (name, kind) => {
    expect(festivalGuide({ hi: name })).toBe(kind);
  });
  it("does not describe a monthly Krishna observance as the annual birth festival", () => {
    expect(festivalGuide({ hi: "मासिक कृष्ण जन्माष्टमी" })).toBe("festival");
  });
  const empty: DayNote = { day: "2030-02-01", note: {}, tithi: {}, art: null, details: {} };
  it.each([[10, "Ekadashi"], [25, "Ekadashi"], [12, "Pradosh Vrat"], [27, "Pradosh Vrat"], [18, "Sankashti Chaturthi"], [28, "Monthly Shivratri"], [14, "Purnima"], [29, "Amavasya"]] as const)("shows the monthly observance for tithi %i", (tithiIndex, title) => {
    const result = monthFestivals(new Map([[empty.day, { tithiIndex }]]), []);
    expect(result[0]?.note.en).toBe(title);
    expect(result[0]?.calculated).toBe(true);
  });
  it("keeps saved festival details and picture ahead of calculated suggestions", () => {
    const row = { ...empty, note: { en: "A confirmed festival" }, details: { en: "The manager's explanation" }, art: "ram" };
    expect(monthFestivals(new Map([[row.day, { tithiIndex: 10 }]]), [row])).toEqual([{ ...row, calculated: false, guide: "festival" }]);
  });
  it("does not call an ordinary day a festival or repeat a tithi across consecutive dates", () => {
    expect(monthFestivals(new Map([["2030-02-01", { tithiIndex: 1 }]]), [])).toEqual([]);
    expect(monthFestivals(new Map([["2030-02-01", { tithiIndex: 10 }], ["2030-02-02", { tithiIndex: 10 }]]), [])).toHaveLength(1);
  });
  it("avoids repeating a manager-confirmed observance on a nearby calculated date", () => {
    const row = { ...empty, note: { hi: "प्रदोष व्रत, मासिक शिवरात्रि" } };
    const days = new Map([[row.day, { tithiIndex: 27 }], ["2030-02-02", { tithiIndex: 28 }]]);
    expect(monthFestivals(days, [row])).toHaveLength(1);
  });
  it("provides illustrated monthly observances throughout a future year", () => {
    for (let m = 1; m <= 12; m++) {
      const days = new Map(monthCells(`2030-${String(m).padStart(2, "0")}`).flatMap((iso) => iso ? [[iso, computePanchang(iso, DEFAULT_PLACE)] as const] : []));
      const festivals = monthFestivals(days, []);
      expect(festivals.length).toBeGreaterThanOrEqual(4);
      expect(festivals.some((f) => f.guide === "ekadashi")).toBe(true);
      expect(festivals.every((f) => f.note.en && f.note.hi && f.note.gu && f.calculated)).toBe(true);
    }
  });
});
