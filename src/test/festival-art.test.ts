import { describe, expect, it } from "vitest";
import { dailyArtKey, FESTIVAL_ART_KEYS, festivalArtKey } from "@/lib/festival-art";
import { computePanchang, DEFAULT_PLACE } from "@/lib/panchang";

describe("festival pictures", () => {
  it("chooses a picture from the festival name", () => {
    expect(festivalArtKey("मकर संक्रांति, पोंगल, उत्तरायण")).toBe("surya");
    expect(festivalArtKey("प्रदोष व्रत, मासिक शिवरात्रि")).toBe("shiv");
    expect(festivalArtKey("सकट चौथ, संकष्टी चतुर्थी")).toBe("ganesh");
    expect(festivalArtKey("मौनी अमावस्या, दर्श अमावस्या")).toBe("amavasya");
    expect(festivalArtKey("परशुराम जयंती")).toBe("vishnu");
  });
  it("lets the manager's choice win, and ignores an unknown one", () => {
    expect(festivalArtKey("मकर संक्रांति", "hanuman")).toBe("hanuman");
    expect(festivalArtKey("मकर संक्रांति", "nothing")).toBe("surya");
  });
  it("falls back to the diya for other festivals and shows nothing on plain days", () => {
    expect(festivalArtKey("कालाष्टमी")).toBe("diya");
    expect(festivalArtKey("")).toBeNull();
  });
  it("gives every lunar day a picture, including ordinary days in both pakshas", () => {
    expect(dailyArtKey(3)).toBe("ganesh");
    expect(dailyArtKey(18)).toBe("ganesh");
    expect(dailyArtKey(10)).toBe("vishnu");
    expect(dailyArtKey(14)).toBe("purnima");
    expect(dailyArtKey(29)).toBe("amavasya");
    for (let tithi = 0; tithi < 30; tithi += 1) expect(FESTIVAL_ART_KEYS).toContain(dailyArtKey(tithi));
  });
});

describe("moon phase", () => {
  it("numbers the tithi so Purnima and Amavasya fall on 14 and 29", () => {
    // 3 January 2026 was Paush Purnima and 18 January 2026 Mauni Amavasya.
    expect(computePanchang("2026-01-03", DEFAULT_PLACE).tithiIndex).toBe(14);
    expect(computePanchang("2026-01-18", DEFAULT_PLACE).tithiIndex).toBe(29);
  });
});
