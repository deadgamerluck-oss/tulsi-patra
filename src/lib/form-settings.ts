import { asL10n, type L10n } from "./localized";

/** Visitor-facing wording that the manager can change without editing the form's behaviour. */
export const BOOKING_FORM_FIELDS = ["name", "phone", "email", "city", "service", "dates", "audience", "message", "send", "sending", "success", "another", "required", "error"] as const;
export type BookingFormField = (typeof BOOKING_FORM_FIELDS)[number];
export const SUBSCRIBE_FORM_FIELDS = ["name", "email", "submit", "sending", "later", "success", "invalid", "error"] as const;
export type SubscribeFormField = (typeof SUBSCRIBE_FORM_FIELDS)[number];

export type FormSettings = {
  booking: Record<BookingFormField, L10n>;
  subscribe: Record<SubscribeFormField, L10n>;
};

function readGroup<K extends string>(value: unknown, fields: readonly K[]): Record<K, L10n> {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  return fields.reduce((out, key) => { out[key] = asL10n(source[key]); return out; }, {} as Record<K, L10n>);
}

/** Reads only the known fields and language keys, so malformed settings cannot break a public form. */
export function normalizeFormSettings(value: unknown): FormSettings {
  const root = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  return { booking: readGroup(root["booking"], BOOKING_FORM_FIELDS), subscribe: readGroup(root["subscribe"], SUBSCRIBE_FORM_FIELDS) };
}
