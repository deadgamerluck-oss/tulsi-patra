export const SITE = {
  email: "contact@snehalthaker.org",
  instagram: "https://www.instagram.com/snehalthaker_official/",
  instagramChannel: "https://www.instagram.com/channel/XbPcuYicTfbyxg5L/",
  facebook: "https://www.facebook.com/kishkindhadham/",
  youtube: "https://www.youtube.com/@snehthaker",
  spotify: "https://open.spotify.com/show/2xrwfcQsUZW94G4mwcgLys",
  spotifyEmbed: "https://open.spotify.com/embed/show/2xrwfcQsUZW94G4mwcgLys?theme=0",
  whatsapp: "https://whatsapp.com/channel/0029VbChExZ17EmqHWkPv747",
} as const;

export const LANGS = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिन्दी", short: "हिं" },
  { code: "gu", label: "ગુજરાતી", short: "ગુ" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];
export const SERVICE_SLUGS = ["ram-katha", "sundarkand", "hanuman-chalisa", "jeevan-mantra"] as const;
export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

/** Shelves of the library, in display order. Each book's `section` names its shelf. */
export const SECTIONS = ["ramayan", "katha", "chalisa", "aarti", "stuti", "knowledge", "kids"] as const;
export type Section = (typeof SECTIONS)[number];
