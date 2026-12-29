import { describe, expect, it } from "vitest";
import { splitEvents } from "@/components/site/EventCard";
import type { EventItem } from "@/lib/content.functions";
import { devToGuj, pick, pickLang } from "@/lib/localized";

const ev = (id: string, startsOn: string, endsOn: string | null = null): EventItem => ({ id, title: {}, description: {}, location: "", startsOn, endsOn, timeText: "", link: null });

describe("events", () => {
  it("keeps an event upcoming through its last day, soonest first", () => {
    const { upcoming, past } = splitEvents([ev("later", "2026-12-20"), ev("running", "2026-12-07", "2026-12-09"), ev("old", "2026-12-08")], "2026-12-09");
    expect(upcoming.map((e) => e.id)).toEqual(["running", "later"]);
    expect(past.map((e) => e.id)).toEqual(["old"]);
  });
});

describe("text shown in the reader's language", () => {
  it("uses the chosen language when it exists", () => {
    expect(pick({ en: "Ram", hi: "राम" }, "hi")).toBe("राम");
  });
  it("shows Hindi to Gujarati readers before English, and says which language it used", () => {
    expect(pickLang({ en: "Ram", hi: "राम" }, "gu")).toBe("hi");
    expect(pickLang({ hi: "राम" }, "en")).toBe("hi");
    expect(pickLang({}, "en")).toBeNull();
  });
  it("writes Hindi tithi names in Gujarati script", () => {
    expect(devToGuj("एकादशी")).toBe("એકાદશી");
  });
});
