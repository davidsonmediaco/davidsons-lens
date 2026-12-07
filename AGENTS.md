# Davidsons Lens — Agent Guide

Production marketing/portfolio site for **Davidsons Lens** (James Davidson) — a photo, video,
and creative-services business in Bernardsville, NJ. Live at **https://davidsonslens.com**
(indexed by search engines — this is a real, public, revenue-facing site, not a sandbox).

Your primary lane in this repo is **design and UI**. Infrastructure, deployment, security
hardening, and SEO plumbing are handled separately — leave them intact unless explicitly asked.

## Commands

```bash
npm run dev                                     # dev server on :3000
npm run build                                   # production build — MUST pass before any change is done
node scripts/optimize-images.mjs public/assets  # optimize/rename-safe image pipeline (see Images)
```

There is no test suite; `npm run build` (compile + TypeScript) is the verification gate.

## Stack

- **Next.js 16 (App Router) + TypeScript**, Turbopack
- **Tailwind CSS v4** — CSS-first config via `@theme` in `src/app/globals.css` (no tailwind.config)
- **framer-motion** is used only for the interior mobile menu (`Navigation`). Page and scroll
  fades are plain CSS: `PageTransition` (`.page-enter`) and `ScrollReveal` / gallery photos
  (`useReveal` + `[data-reveal]` in `globals.css`)
- **next/font** Google fonts: Anton → `--font-anton` (used by `--font-display` and `--font-page-title`), Outfit → `--font-body`
- **Resend** powers the contact API (`src/app/api/contact/route.ts`)
- **marked + gray-matter** are installed for the (currently removed) blog — unused for now

## Design system (follow exactly)

**Colors**
| Token | Value | Use |
|---|---|---|
| Background | `#0D0D0D` | page background everywhere |
| Surface | `#1A1A1A` | cards, inputs |
| Primary text | `#F5F5F5` | ALL readable body copy, lists, lead paragraphs |
| Secondary text | `#A0A0A0` | ONLY labels, captions, footer, dates, meta |
| Gold accent | `#C9A84C` | CTAs, links, eyebrows, dividers, active nav |
| Gold hover | `#DFC070` | hover state on gold text links |

**Text-color rule (a past user-reported bug — do not regress):** any sentence a visitor reads
is `#F5F5F5`. `#A0A0A0` is strictly for secondary UI. Never introduce a third gray.

**Typography:** headings use `style={{ fontFamily: 'var(--font-display)' }}`, which is **Anton**
(owner, 2026-12-06; replaced Playfair Display site-wide, Playfair is no longer loaded); everything
else `var(--font-body)` (Outfit). The wordmark and `PageTitle` big line use `var(--font-page-title)`
(also Anton, defined in `:root` in `globals.css`). Anton has ONE weight and no italic: never add
bold/italic classes to headings. It reads smaller than Playfair at the same size, so homepage
section headings were bumped one step. The homepage H1 (the caption line on the hero photo) is
deliberately body text, not Anton. The static maintenance page still uses Playfair. Nav/labels/buttons are uppercase with wide
tracking (`tracking-[0.2em]`–`[0.3em]`). Gold hairline divider: `w-12 h-px bg-[#C9A84C]`.

**Buttons:** sharp corners — **no rounded corners anywhere**, with ONE owner-requested exception
(2026-11-10): on the homepage, the hero block and the Selected Work panel have rounded BOTTOM corners
(28px phones / 48px md+). Photos, buttons and every other page stay sharp. Gold outline
(`border border-[#C9A84C]`), gold text, hover fills gold with `#0D0D0D` text. Reuse
`CTAButton`. Interactive things must LOOK interactive (boxed/underlined) — plain text lists
must not look like buttons (another past user complaint; see the "What I Shoot" list pattern
on `/video`).

**Aesthetic:** dark, cinematic, premium, editorial. Generous whitespace, restrained motion
(fades/reveals, ~0.3–0.9s), no flashy effects.

**Motion (do not regress, 2026-11-17):** content must be visible in the server HTML. Never ship a
block at `opacity: 0` that waits for JavaScript (`motion.* initial={{ opacity: 0 }}` did this to
every interior page and pushed first visible content past 2.5s on phones). `useReveal` renders
blocks visible and only hides ones still below the screen, then fades them in on scroll;
`.page-enter` starts partly visible. Reuse those.

The homepage hero (`HeroGallery`) is a stack of absolutely-positioned images
cross-dissolved with CSS opacity. Do NOT rewrite it with AnimatePresence `mode="wait"` —
that caused a black flash between slides.

## Layout map

- `/` — one rounded-bottom hero block (about 76% of the visible height on phones / 80% on md+): the
  rotating 4-image `HeroGallery` fills it edge to edge, and the homepage-only header (`HomeHeader.tsx`) sits ON
  the photo in the normal white text colors: wordmark (a plain `<p>`), text links on desktop, the positioning
  line ("Photography & Video Production in Bernardsville, NJ", owner-approved 2026-12-06, which is the page H1, styled as body text), and on phones a "Menu" disclosure whose dropdown is
  transparent (no panel; links sit on the photo, in normal flow below the positioning line). `Navigation`
  renders nothing on "/". A black fade covers the top half of the photo (`overlayClassName` in `page.tsx`,
  80% -> 60% -> 0) and the owner asked to keep it; do not weaken it. Gold text (header-only, then site-wide)
  was tried on 2026-11-10 and rejected by the owner as distracting: do not reintroduce it. Per-photo
  `position` values in `page.tsx` are tuned for the tall phone crop (horizontal) and wide desktop crop
  (vertical); keep faces clear of the header strip. Directly under
  it, tucked beneath the hero's rounded corners with a negative margin, is the **Selected Work** panel
  (`SelectedWork.tsx`): ONE lighter-black (`#1A1A1A`) sheet with rounded bottom corners that holds the
  heading, the gallery text links AND the whole photo grid (the owner wants it obvious that the heading
  belongs to the photos). The grid is a curated, mixed-category sequence of justified rows (photos keep
  their natural shape, sharp corners, no overlays/hover/captions). Every row must fill the full width:
  no offset or 3/4-width rows, no empty space beside a photo (owner: "no gaps");
  then the services section ("Photo, video and social media for northern New Jersey": intro paragraph,
  Photography / Video production / Social media management blocks in the owner's sales order, photo
  specialty links Small business & brand / Portraits / Dogs / Music, and a "Book a shoot" button), a thin
  `SectionRule`, the text-only "The person behind the camera" intro (add a portrait only once a verified photo of James
  exists), another `SectionRule`, the closing contact invitation ("Tell me about your shoot" -> /contact), footer (the only place
  social icons appear on the homepage). Positioning line, intro and invitation copy is owner-supplied; do
  not reword it without approval. The photo list and order live in `src/lib/selected-work.ts` (edit there,
  not in the component).
- `/about` — long bio + contact CTA.
- `/photo` — portfolio hub: 4 image-tile category cards (Portraits, Music, Dogs, Business) with hover zoom +
  gradient labels. Dogs is the owner's favorite subject and a planned flagship.
- `/photo/*` — gallery sub-pages via `GallerySubPage` (wide hero, breadcrumb trail "Home / Photo / <Gallery>"
  with matching BreadcrumbList JSON-LD, description, masonry grid, CTA, then "More galleries" text links to
  the other three galleries). Each page passes its own `path`.
- `/video` — featured YouTube embed (youtube-nocookie) + "What I Shoot" list.
- `/creative-services`, `/contact` (form → `/api/contact`), `/coming-soon` (unlinked). The blog was removed on
  2026-10-05 and will return after the rebuild.
- Interior pages: `Navigation` header (logo left, links right, hamburger on mobile) + `Footer`
  (nav, about, social icons).

## Images

- All photos live in `public/assets/<section>/`; `public/assets/_originals/` holds pristine
  backups and is **gitignored — never reference or ship it**.
- Filenames are SEO: kebab-case, descriptive, location keyword (e.g.
  `dramatic-labrador-portrait-nj.jpg`). Keep that convention for anything new.
- New/changed photos MUST go through `node scripts/optimize-images.mjs public/assets/<section>`
  (caps 2400px, mozjpeg q82, embeds EXIF, backs up originals) before use.
- Always use `next/image`. Crops are tuned per image with `style={{ objectPosition }}` —
  when changing hero/tile imagery, verify the subject survives the tall MOBILE crop, not just
  desktop.
- `next.config.ts` serves **WebP only. Never re-enable AVIF** — the 1-core production server
  cannot afford AVIF encoding (this caused a real slow-loading incident).

## Hard constraints — do not change without explicit request

1. **Security headers/CSP in `next.config.ts`.** If you add an external script/frame/font,
   you must extend the CSP accordingly or it will be silently blocked in production.
2. **Contact API protections** (`src/app/api/contact/route.ts`): rate limiting, honeypot,
   length caps, HTML escaping. The honeypot field name `company` must stay in sync between
   `ContactForm.tsx` and the route.
3. **SEO state:** site is live and indexable — `robots` metadata, `robots.txt`, `sitemap.ts`
   stay as-is. New pages get added to `src/app/sitemap.ts` (its "last updated" dates come from
   git at build time; list the files a page's content comes from). Every indexable page builds
   its metadata with `pageMetadata()` from `src/lib/seo.ts`, which sets the canonical address and
   that page's own Open Graph / Twitter tags; do not go back to a bare `{ title, description }`.
   Titles say what and where (e.g. "Dog Photographer in Bernardsville, NJ"). Interior H1s use
   `PageTitle` (big short title + smaller descriptive line inside one H1); keep exactly one H1 per page.
4. **Perf budget:** production is a 1GB/1-core EC2 box. No heavy new dependencies; prefer
   CSS over JS animation; keep pages lean.
5. **Secrets:** never read, print, or commit `.env*` files, API keys, or `.pem` files.
   `RESEND_API_KEY` / `CONTACT_EMAIL` exist only on the server.
6. **Brand facts:** Instagram is `@davidsonslens_` (trailing underscore matters), YouTube is
   `@davidsonslens`, contact email `davidsonmediaco@gmail.com`, sender
   `hello@davidsonslens.com`. Social icons live in `SocialLinks.tsx`.
7. **Pricing wording is owner-approved:** Portraits/Dogs from $250 (45 min, 1 location, 15 images,
   3-5 day turnaround, travel free within 10 miles); Video from $750 (2-hour shoot, 3-5 reels or
   one long-form cut into 3-5 reels, 3 revisions). Small business: owner decided 2026-12-06 to SHOW
   starting prices (one-time shoot from $500, monthly content from $1,500 a month; "to weed out
   people who aren't serious"); see `ServiceDetails` on `/photo/business`. Never publish internal
   numbers or anything beyond what the owner supplied. The repo is PUBLIC: private facts and
   owner answers live in the gitignored `private/` and `drafts/` folders, never in tracked files.
8. Category data (homepage grid + `/photo`) lives in `src/lib/categories.ts`.

## Deploying

You do NOT deploy. Verify with `npm run build`, commit with a clear message, and stop.
Deployment (git push → SSH to EC2 → build → PM2 restart) is handled by James / Claude Code.
Never attempt SSH, PM2, nginx, certbot, or DNS operations.

## Known open items

- `/video` still features a single music video (no full reel yet); `/coming-soon` is retired
  but intentionally kept.
- Sports, Behind the Scenes, and Blog were removed 2026-10-05 (files parked in the gitignored
  `archive/`). `next.config.ts` 301s their old URLs; `/photo/pets` → `/photo/dogs`. Sports is
  expected to return — drop its redirect then. See `docs/REBUILD_PLAN.md` for the active rebuild.
