<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Site architecture
- Resolve the home banner through `getHomeHero` and the public `home_hero` site setting; the manager chooses among the supplied stage photographs in `home-hero.ts`, while `TempleBackground` keeps the temple video muted, looping and paused for reduced motion.
- Read the latest YouTube uploads from the fixed official channel's public Atom feed through a server function, with bounded parsing and HTTP caching rather than shared server memory; this needs no account credentials and preserves original video titles.
- Character stories use `/kids/$character` with a fixed illustration slug whitelist and the matching `kids-<slug>` book's chapters; the optional `story` search parameter selects a chapter and falls back to `story`, so every event remains shareable and manager-editable without embedding growing prose in code.
- Display children's deity figures in a manual, swipeable carousel shared by KidsIntro placements; compact rows save space without autoplay or blurred artwork.
- Keep children's presentation in `KidsWorld` with sharp transparent deity cutouts referenced through `photos.ts` in the same order as trilingual labels; use existing database books, never blur or rotate mascots, and leave scripture text and page-turn logic unchanged so comic treatment stays presentation-only.
- Keep authored translations in the typed dictionaries and switch language through the shared provider; this prevents partial machine-translated pages.
- Keep public page sections in individual TanStack routes with shared navigation in the root; every content page needs its own metadata.
- Submit bookings through a validated server function using insert-only RLS; booking details must never be readable by public visitors.
- Keep reduced-motion alternatives for all decorative animations; devotional content must remain readable without animation.
- Keep books, chapters, events, day notes and top-bar/popup settings in the database and read them one item at a time through `src/lib/content.functions.ts`; growing text must not live in code files.
- Store reader-facing text as per-language JSON and resolve it with `pick`/`pickLang` from `src/lib/localized.ts`; scriptures stay in their original language when no translation exists.
- Split chapter text into pages only with `paginate` (pure, deterministic) and keep the page number in the URL; server and browser must agree on page counts.
- Manager writes go through the browser client under admin-only RLS (`has_role`); admin rights are granted only by `claim_admin_role` from the `admin_invites` list, never from client state.
- Read dates, saved places and other device state after mount; the first render must match the server.
- Refer to photos through `src/lib/photos.ts`; uploaded media lives as asset pointers, with only the favicon in `public/`.
- Animate a page turn only through the reader's `flip` state, which draws the old and new pages together and clears on a timer; reduced-motion visitors skip it, so the turn must never depend on an animation event.
- Use `SectionTitle` from `src/components/site/decor.tsx` for section headings; one heading style keeps pages consistent.
- Build titled page sections with `Band`, `ItemGrid` and `InviteSteps` from `src/components/site/sections.tsx`, with their text in `src/lib/translations.pages.ts`; shared bands keep pages consistent and fully translated.
- Sign the manager in with email and password only, accepting just the official address from `SITE.email` on `/auth`, with `/reset-password` for recovery and no sign-up path (sign-ups are switched off in the backend); the site has a single manager account.
- Keep each manager screen in its own file under `src/components/admin`, built from `kit.tsx` (card grids, `Editor` slide-in form, one-language-at-a-time `LangTabs`), with the open screen in the `/admin` URL search; the manager must stay tap-simple for non-technical staff.
- Generate web address names and order numbers for new books and pages (`src/lib/admin.ts`) instead of asking the manager for them; staff should only type reader-facing text.
- Keep ambient decoration (`TulsiLeaves`, `Om`, `Swastik` in `src/components/site/decor.tsx`) decorative only: `aria-hidden`, low opacity, static under reduced motion; give symbols their own grid or flow space so content never covers them, and keep devotional art from competing with reading.
- Show the upcoming event only through `EventChakra` (bottom-left, fed by `getChrome`), with the katha button bottom-right; one floating item per corner keeps popups from colliding.
- Give each kind of devotional text its own shelf value in `SECTIONS` (`stuti` beside `chalisa` and `aarti`), with a label in every language and in the manager's `SHELF` map; shelves are code, books and prayers are database rows.
- Resolve a day's picture through `FestivalArt`: `festivalArtKey` uses the manager's `day_notes.art` or the festival name, and `dailyArtKey(tithiIndex)` illustrates ordinary days; one rule keeps the Calendar, Panchang and manager showing the same picture.

- Resolve recurring monthly observances through `monthFestivals` in `src/lib/calendar-festivals.ts`; saved festival dates take priority, calculated sunrise-tithi dates stay labelled as estimates, and per-day `details` remain manager-editable.

- Store gallery albums/photos in `gallery_albums`/`gallery_photos`, resolving supplied-photo keys through `gallery.ts`; store public form wording in the whitelisted `form_text` setting and normalize known fields before display, so manager edits preserve existing media and form validation.
- Keep the manager's code library private: `code_snippets` stores typed code and .txt file contents as text, with admin-only RLS; never render or execute it on public pages without an explicit user request and a separate safety review.
