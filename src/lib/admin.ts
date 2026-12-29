/** Small pure helpers for the content manager. */

export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** A web address name nobody else on the same shelf is using: `base`, then `base-2`, `base-3`… */
export function uniqueSlug(base: string, taken: readonly string[]): string {
  if (!taken.includes(base)) return base;
  let n = 2;
  while (taken.includes(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/** Turns any ordinary YouTube or Spotify link into the player address the website can show; null when it is neither. */
export function toEmbed(link: string): string | null {
  let u: URL;
  try { u = new URL(link.trim()); } catch { return null; }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^(www|m)\./, "");
  const seg = u.pathname.split("/").filter(Boolean);
  const yt = (id: string | null | undefined) => (id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube.com/embed/${id}` : null);
  if (host === "youtu.be") return yt(seg[0]);
  if (host === "youtube.com") {
    if (seg[0] === "watch") return yt(u.searchParams.get("v"));
    if (seg[0] === "embed" || seg[0] === "live" || seg[0] === "shorts") return yt(seg[1]);
    return null;
  }
  if (host === "open.spotify.com") {
    const [kind, id] = seg[0] === "embed" ? seg.slice(1) : seg;
    return kind && id && /^(show|episode|track|playlist|album)$/.test(kind) && /^[\w]+$/.test(id) ? `https://open.spotify.com/embed/${kind}/${id}` : null;
  }
  return null;
}
