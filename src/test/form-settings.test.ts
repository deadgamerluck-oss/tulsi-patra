import { describe, expect, it } from "vitest";
import { BOOKING_FORM_FIELDS, SUBSCRIBE_FORM_FIELDS, normalizeFormSettings } from "@/lib/form-settings";

describe("Form wording settings", () => {
  it("keeps known trilingual fields and ignores unknown or empty values", () => {
    const settings = normalizeFormSettings({
      booking: { name: { en: "Your name", hi: "आपका नाम", gu: "", fr: "Nom" }, unknown: { en: "Not a field" } },
      subscribe: { email: { en: "Email address" } },
    });
    expect(settings.booking.name).toEqual({ en: "Your name", hi: "आपका नाम" });
    expect(settings.subscribe.email).toEqual({ en: "Email address" });
    expect(settings.booking.phone).toEqual({});
    expect(settings.booking).not.toHaveProperty("unknown");
    for (const key of BOOKING_FORM_FIELDS) expect(settings.booking).toHaveProperty(key);
    for (const key of SUBSCRIBE_FORM_FIELDS) expect(settings.subscribe).toHaveProperty(key);
  });

  it("returns a complete empty shape when no setting has been saved", () => {
    const settings = normalizeFormSettings(null);
    expect(settings.booking.send).toEqual({});
    expect(settings.subscribe.success).toEqual({});
  });
});
