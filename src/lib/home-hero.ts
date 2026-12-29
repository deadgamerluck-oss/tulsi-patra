/** The manager may choose one of the nine newly supplied stage photographs for the home banner. */
export const HOME_HERO_DEFAULT = 34;
export const HOME_HERO_PHOTOS = [26, 27, 28, 29, 30, 31, 32, 33, 34] as const;

export function homeHeroPhoto(value: unknown): number {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const selected = (value as Record<string, unknown>)["photo"];
    if (typeof selected === "number" && HOME_HERO_PHOTOS.some((n) => n === selected)) return selected;
  }
  return HOME_HERO_DEFAULT;
}
