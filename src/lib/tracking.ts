/** Analytics and verification settings. Full snippets are reduced to their safe public IDs. */
export type TrackingKind = "googleAnalytics" | "searchConsole" | "facebookPixel";
export type TrackingSettings = Record<TrackingKind, string>;

export const EMPTY_TRACKING: TrackingSettings = { googleAnalytics: "", searchConsole: "", facebookPixel: "" };

/** Returns an empty string for an empty field, or null when a non-empty snippet has no usable ID. */
export function extractTrackingCode(kind: TrackingKind, input: string): string | null {
  const value = input.trim();
  if (!value) return "";
  if (kind === "googleAnalytics") {
    const id = value.match(/\bG-[A-Z0-9]{6,20}\b/i)?.[0];
    return id ? id.toUpperCase() : null;
  }
  if (kind === "facebookPixel") {
    if (/^\d{5,25}$/.test(value)) return value;
    return value.match(/fbq\(\s*["']init["']\s*,\s*["'](\d{5,25})["']/)?.[1] ?? null;
  }
  const meta = value.match(/<meta\b[^>]*>/i)?.[0];
  if (meta && /name\s*=\s*["']google-site-verification["']/i.test(meta)) {
    const token = meta.match(/content\s*=\s*["']([^"']+)["']/i)?.[1]?.trim();
    return token || null;
  }
  return /^[\w-]{10,}$/.test(value) ? value : null;
}

export function normalizeTrackingSettings(value: unknown): TrackingSettings {
  const raw = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const read = (key: string, kind: TrackingKind) => {
    const input = raw[key];
    return typeof input === "string" ? extractTrackingCode(kind, input) ?? "" : "";
  };
  return {
    googleAnalytics: read("google_analytics", "googleAnalytics"),
    searchConsole: read("search_console", "searchConsole"),
    facebookPixel: read("facebook_pixel", "facebookPixel"),
  };
}
