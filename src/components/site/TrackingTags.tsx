import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { canTrack, onConsentChange } from "@/lib/consent";
import { trackingQuery } from "@/lib/content.queries";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; loaded?: boolean; version?: string };
type TrackingWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; fbq?: Fbq; _fbq?: Fbq };

function loadGoogleAnalytics(id: string) {
  const w = window as TrackingWindow;
  w.dataLayer ??= [];
  if (!w.gtag) w.gtag = function (..._args: unknown[]) { w.dataLayer?.push(arguments); };
  w.gtag("set", "developer_id.dZjgwMW", true);
  w.gtag("js", new Date());
  w.gtag("config", id);
  if (document.getElementById("google-analytics")) return;
  const script = document.createElement("script");
  script.id = "google-analytics";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

function loadFacebookPixel(id: string) {
  const w = window as TrackingWindow;
  if (!w.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    w.fbq = fbq;
    w._fbq = fbq;
  }
  if (!document.getElementById("facebook-pixel")) {
    const script = document.createElement("script");
    script.id = "facebook-pixel";
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  w.fbq("init", id, {}, { agent: "lovable" });
  w.fbq("track", "PageView");
}

/** Loads manager-saved tags only after the relevant consent choice permits them. */
export function TrackingTags() {
  const query = useQuery(trackingQuery);
  const ga = query.data?.googleAnalytics || "G-C63E2CTH3Y";
  const pixel = query.data?.facebookPixel ?? "";
  const loaded = useRef({ ga: "", pixel: "" });

  useEffect(() => {
    let cancelled = false;
    const sync = async () => {
      const [gaAllowed, pixelAllowed] = await Promise.all([
        ga ? canTrack("analytics") : false,
        pixel ? canTrack("advertising") : false,
      ]);
      if (cancelled) return;
      const w = window as TrackingWindow;
      if (ga && gaAllowed && loaded.current.ga !== ga) {
        loadGoogleAnalytics(ga);
        loaded.current.ga = ga;
      }
      if (pixel && pixelAllowed && loaded.current.pixel !== pixel) {
        loadFacebookPixel(pixel);
        loaded.current.pixel = pixel;
      } else if (pixel && loaded.current.pixel === pixel) {
        w.fbq?.("consent", pixelAllowed ? "grant" : "revoke");
      }
    };
    void sync();
    const unsubscribe = onConsentChange(() => { void sync(); });
    return () => { cancelled = true; unsubscribe(); };
  }, [ga, pixel]);

  return null;
}
