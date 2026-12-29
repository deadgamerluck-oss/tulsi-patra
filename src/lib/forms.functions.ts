import { createServerFn } from "@tanstack/react-start";
import { publicDb } from "./content.server";
import { normalizeFormSettings, type FormSettings } from "./form-settings";

/** Public wording for the katha-request and subscriber forms. */
export const getFormSettings = createServerFn({ method: "GET" }).handler(async (): Promise<FormSettings> => {
  const { data, error } = await publicDb().from("site_settings").select("value").eq("key", "form_text").maybeSingle();
  if (error) throw new Error("Could not load the form wording");
  return normalizeFormSettings(data?.value);
});
