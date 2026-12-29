import { createServerFn } from "@tanstack/react-start";
import { publicDb } from "./content.server";
import { normalizeTrackingSettings, type TrackingSettings } from "./tracking";

/** Public analytics/verification IDs only; full snippets are never returned. */
export const getTrackingSettings = createServerFn({ method: "GET" }).handler(async (): Promise<TrackingSettings> => {
  const { data, error } = await publicDb().from("site_settings").select("value").eq("key", "tracking").maybeSingle();
  if (error) throw new Error("Could not load website settings");
  return normalizeTrackingSettings(data?.value);
});
