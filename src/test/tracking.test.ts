import { describe, expect, it } from "vitest";
import { extractTrackingCode, normalizeTrackingSettings } from "@/lib/tracking";

describe("Website analytics and verification codes", () => {
  it("extracts only the Google Analytics measurement ID from a full snippet", () => {
    expect(extractTrackingCode("googleAnalytics", "gtag('config', 'G-abc123xyz');")).toBe("G-ABC123XYZ");
    expect(extractTrackingCode("googleAnalytics", "G-ABC123XYZ")).toBe("G-ABC123XYZ");
    expect(extractTrackingCode("googleAnalytics", "not a measurement ID")).toBeNull();
  });

  it("extracts the Search Console token from either attribute order", () => {
    expect(extractTrackingCode("searchConsole", '<meta name="google-site-verification" content="abc123_xyz789" />')).toBe("abc123_xyz789");
    expect(extractTrackingCode("searchConsole", '<meta content="abc123_xyz789" name="google-site-verification" />')).toBe("abc123_xyz789");
    expect(extractTrackingCode("searchConsole", "abc123_xyz789")).toBe("abc123_xyz789");
  });

  it("extracts only the Facebook Pixel ID and normalizes saved settings", () => {
    expect(extractTrackingCode("facebookPixel", "fbq('init', '123456789012345');")).toBe("123456789012345");
    expect(extractTrackingCode("facebookPixel", "123456789012345")).toBe("123456789012345");
    expect(extractTrackingCode("facebookPixel", "fbq('track', 'PageView');")).toBeNull();
    expect(normalizeTrackingSettings({ google_analytics: "G-abc123xyz", search_console: "abc123_xyz789", facebook_pixel: "123456789012345" })).toEqual({ googleAnalytics: "G-ABC123XYZ", searchConsole: "abc123_xyz789", facebookPixel: "123456789012345" });
    expect(normalizeTrackingSettings(null)).toEqual({ googleAnalytics: "", searchConsole: "", facebookPixel: "" });
  });
});
