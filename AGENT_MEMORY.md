# Agent Memory — Davidsons Lens

Durable operational context. Append dated entries; do not rewrite history.

---

## 2026-10-02 — Infrastructure facts (validated)

- **Production**: single EC2 box (public IP in the gitignored `private/ops-notes.md`; us-east-2 / Ohio), Ubuntu, 1 vCPU / 1 GB RAM
  + 2 GB swap. Next.js runs under PM2 as `davidsons-lens` on :3000; nginx reverse-proxies
  :80/:443. Cloudflare sits in front (DNS + proxy). Let's Encrypt cert via certbot.
- **Deploy path**: local build/commit → push to GitHub → SSH to box → `git pull` → `npm run build`
  → `pm2 restart davidsons-lens`. SSH key: `C:\Users\james\Documents\Claude\TestWeb.pem`.
- **Recurring pitfall — SSH lockout**: the EC2 security group `sg-0d98684bae3908d62`
  (`launch-wizard-1`) pins inbound SSH (rule `sgr-0de58ca5582856ba3`) to a single `/32`.
  The user's home IP is dynamic and has rotated at least 4 times (history in the gitignored `private/ops-notes.md`), silently breaking SSH each time while the
  website stays up. **Always check SSH reachability before planning a deploy.** Ports 80/443
  are `0.0.0.0/0` and unaffected. Claude Code runs on the user's machine, so "my" egress IP
  and the user's IP are the same address.
- **SSH posture**: key-only — `passwordauthentication no`, `permitrootlogin prohibit-password`.
  Brute force is not a viable threat, which is why widening the SSH CIDR is a defensible
  option if the lockouts keep costing time.
- **nginx gotcha**: dropping a file into `/etc/nginx/conf.d/` broke `nginx -t` on this box
  (a bare `server_tokens off;` there failed validation). Put directives in the site config
  under `sites-available/` instead. Cloudflare already masks the origin `Server` header.
- **Image pipeline**: WebP only — **never re-enable AVIF**; AVIF encoding on 1 vCPU caused a
  real slow-loading incident. `scripts/optimize-images.mjs` handles resize/compress/EXIF and
  backs originals up to the gitignored `public/assets/_originals/`.
- **Secrets**: `RESEND_API_KEY` / `CONTACT_EMAIL` live only in `/home/ubuntu/davidsons-lens/.env.local`
  on the box (chmod 600, gitignored). Nothing sensitive is tracked in git.

## 2026-10-02 — Maintenance mode added

- Added static, nginx-served maintenance mode so it survives the Next app being stopped or
  rebuilt (the exact window it's needed). Returns **503 + Retry-After** so Google treats the
  outage as temporary rather than deindexing the freshly-ranked site.
- Files: `deploy/maintenance/maintenance.html`, `deploy/nginx/davidsons-lens.conf.template`
  (placeholder `__PREVIEW_SECRET__`), `deploy/maintenance-mode.sh`.
- Toggle: `sudo touch /var/www/maintenance/.enabled` (on) / `rm -f` (off). Checked per request,
  so **no nginx reload needed**.
- Preview bypass: `/preview-access?key=<secret>` sets a 7-day cookie so the owner can view the
  real site while the public sees maintenance. The real secret lives in the gitignored
  `deploy/nginx/.preview-secret`; the generated config is also gitignored.

## 2026-10-03 — Maintenance page redesign

- Rewrote the maintenance page: full-bleed Gail water portrait background
  (`water-portrait-bernardsville-nj.jpg`, object-position `center 35%` — the crop already
  validated for the homepage hero), flat black scrim at 15%, content centered on top,
  Instagram / YouTube / email buttons (52px tap targets), tightened type scale and rhythm.
- Pinterest deliberately omitted: its URL was never confirmed (still a placeholder in
  `SocialLinks.tsx`). Do not ship a Pinterest link until the real handle is supplied.
- **Pitfall solved**: during maintenance `location /` returns 503, which would also gate the
  background photo. Added an ungated exact-prefix `location ^~ /maintenance-assets/`
  (alias `/var/www/maintenance/assets/`) in BOTH server blocks so the image still loads.
- **Open legibility tradeoff**: at the requested 15% the scrim barely darkens the photo.
  Text relies on a `text-shadow` to stay readable, and on mobile the crop centers on the
  subject's brightly-lit face, which is the weakest-contrast case. Raising the scrim to
  ~35-45% would fix it; left at 15% pending the owner's call.

## 2026-10-05 — Conversion audit + rebuild plan

- Owner reports the site isn't converting. Audit + phased rebuild plan written to
  `docs/REBUILD_PLAN.md`. Owner's directives: drop the landing "wall" for a one-page homepage with
  a portfolio grid; remove Behind the Scenes, the blog, and all basketball imagery; make dogs a
  flagship; rewrite Creative Services.
- **Pitfall:** all 12 `public/assets/sports/` images are NJ Cyclones basketball, so removing
  basketball removes the entire Sports section (hero slide, `/photo` tile, sitemap, copy).
- **Pitfall:** removed URLs (`/photo/sports`, `/photo/behind-the-scenes`, `/blog`, `/blog/*`) are
  indexed and in the sitemap — they need 301s, not 404s.
- **Finding:** no analytics are installed (`NEXT_PUBLIC_GA_ID` unset); the Cloudflare Web Analytics
  beacon is blocked by our CSP on every page. Conversion cannot currently be measured.
- **Finding:** speed is not the problem (TTFB 70-390 ms; hero images 57-310 KB desktop).
- A hidden Browser pane pauses rAF, so framer-motion hero content stays at opacity 0 in screenshots
  taken then — an artifact of the pane, not a site bug.
- Maintenance mode was still ON on 2026-10-05 (since 2026-10-03). Recommend turning it off during a
  local rebuild and gating only the final cutover.

## 2026-10-05 (later) — Maintenance OFF + Phase 1 removals (local, NOT deployed)

- **Maintenance mode turned OFF** on the server (`sudo rm -f /var/www/maintenance/.enabled`) at the
  owner's request. Verified with no cookie: every page 200, homepage `index, follow`,
  `cf-cache-status: DYNAMIC` (Cloudflare not caching the maintenance page), sitemap + robots normal.
  SSH worked from the current IP. Plan: rebuild locally; re-enable maintenance only briefly at cutover.
- **Owner decisions:** Sports removed entirely for now ("bringing it back soon"); Pets renamed
  to **Dogs**; wants Google-review testimonials; will use his Instagram profile photo for About;
  has plenty of dog photos but few with owners (a dog-owner shoot is booked for November 2026);
  struggling to name starting prices.
- **Phase 1 done locally** (`npm run build` passes, 13 routes): sports, behind-the-scenes, blog
  pages/images/content/`src/lib/blog.ts` moved to gitignored `archive/removed-2026-10-05/`
  (`archive` also excluded in `tsconfig.json` — otherwise tsc type-checks the parked pages).
  `public/assets/pets` -> `public/assets/dogs`, `src/app/photo/pets` -> `dogs`.
  `next.config.ts` now has permanent redirects (Next emits **308**, which Google treats like 301):
  `/photo/pets`->`/photo/dogs`, `/assets/pets/*`->`/assets/dogs/*`, `/photo/sports` and
  `/photo/behind-the-scenes`->`/photo`, `/blog` and `/blog/*`->`/`. Unsplash removed from
  `remotePatterns` and the CSP `img-src`. Sitemap, footer, homepage hero (4 slides), `/photo`
  (4 tiles, lg:grid-cols-4) and site metadata/keywords updated (no athletes/sports/web design).
- **Pitfall:** after deleting routes, `npm run build` fails type-check on stale
  `.next/dev/types/validator.ts`; `rm -rf .next` fixes it (cache, not code).
- **Pitfall:** a long multi-line bash heredoc containing quotes/backticks failed to parse in this
  harness and wrote nothing; use the Write tool (or a node script) for file content.
- Remaining dog copy still says generic things; full Dogs rewrite is Phase 3. `marked` and
  `gray-matter` deps are now unused until the blog returns.

## 2026-10-05 (deploy) — Phase 1 live

- Deployed commit 9ced1a4 to production (pull, build, `pm2 restart davidsons-lens`). Verified: all pages 200, old URLs 308 to the right targets, sitemap has 9 URLs, CSP img-src no longer lists Unsplash, dogs images serve through the optimizer.
- **Pitfall:** do NOT `rm -rf .next` on the server before `npm run build` — PM2 serves from `.next`, so the site is down for the whole build (about a minute or two on the 1-core box). Build in place and restart afterwards; the build replaces `.next` itself. The stale-types error seen locally only mattered after deleting routes in dev.

## 2026-10-05 (inputs) — Pricing + bio direction from owner

- **Pricing decided:** Portraits and dogs "From $250"; Video "From $750"; consulting stays $150 / $50. Small business is deliberately NOT priced publicly (internal numbers are kept in the gitignored `private/` notes, never in tracked files). Business CTA = free intro call, not a price.
- Portraits are moving from unlimited deliverables to defined limits; the limits (session length, image count, locations, turnaround, travel radius, add-ons) are still to be supplied by the owner before the Services copy is written.
- Typical effort per the owner: shoot plus travel 3-5 hours, editing 1-5 hours.
- **Bio facts (owner-supplied, draft pending approval):** started shooting as a kid in New York; moved to NJ; first subject was his dog Charlie; practiced on best friend Gail, whose confidence in front of the camera led others to say the same; core promise is removing the intimidation of being on camera so people leave confident; business goal is following the owner and story behind a brand (no such client yet, so do not claim it as done); consulting covers posting consistency, content pillars, captions, hashtags, hooks, plus the psychology of following through. Nothing is published until the owner approves the wording.

## 2026-10-05 (scope limits) — Offer definitions from owner

- **Portraits/dogs, from $250:** 45-minute session, 1 location, 15 edited images, 3-5 day turnaround, travel free within 10 miles (beyond: quoted, wording is my default, unconfirmed). Add-ons deliberately not priced yet; copy says extra images/time "on request".
- **Video, from $750:** 2-hour shoot; 3-5 reels OR one long-form video cut into 3-5 reels; 3 revisions (assumed total per project, unconfirmed).
- Small business stays unpriced publicly; a free intro-call CTA was proposed but not yet confirmed.

## 2026-10-05 (Phase 2) — One-page homepage built locally, NOT deployed

- New homepage (`src/app/page.tsx`): hero (3-frame crossfade water/dog/music, headline "Photos that make you feel like yourself." — working copy, owner has not explicitly approved the headline), portfolio grid, Dogs feature, video band, pricing cards, short bio, contact band. `HomepageClient.tsx` deleted. New `/about` (long bio + owner-requested close-out + Contact button), added to sitemap and footer. Shared `src/lib/categories.ts` drives homepage grid and `/photo`. Header now shows on the homepage with a persistent **Book a Shoot** button (mobile: compact "Book"). `HeroGallery` gained an `overlayClassName` prop (hero uses a bottom gradient instead of a flat 55%).
- **Owner approved the bio** (including naming Charlie and Gail) and asked for a close-out on the long version: "Let me help you feel more confident on camera. Click the contact button and let us get to work." The homepage heading "Hi, I am James." is my wording, not yet confirmed.
- E:\Dogs holds exactly the 9 dog photos already on the site (byte-identical to `_originals/pets`); no new dog images yet. E:\Dog Portfolio has one extra (mountain-dog.jpg), unused.
- **Correction to the audit:** GA IS configured locally (`NEXT_PUBLIC_GA_ID` in `.env.local`), but the production build has no GA ID and the CSP `connect-src` blocked analytics.google.com / www.google.com / stats.g.doubleclick.net. CSP now allows those plus the Cloudflare Web Analytics beacon (script-src static.cloudflareinsights.com, connect-src cloudflareinsights.com). GA now loads in production builds only so local previews never hit the real property. To enable GA in production the ID must be added to the SERVER `.env.local` and the site rebuilt (NEXT_PUBLIC vars are inlined at build time).
- **Pitfall:** the Turbopack dev server cached a stale Tailwind scan, so a newly added class (`md:grid-cols-4`) was not generated until `rm -rf .next` and a restart. If a class appears in the DOM but has no effect in dev, clear `.next` before debugging the code.
- **Pitfall:** screenshots in the Browser pane can come back cropped/misscaled mid-session; trust DOM measurements (`scrollWidth`, `getBoundingClientRect`) over a single odd screenshot.

- **Mobile de-cluttering pass (owner said the mobile homepage felt too crowded):** tighter section padding (py-14 vs py-28), smaller hero headline/eyebrow, header logo shrunk so logo + Book + menu fit at 375px, tile descriptions hidden except on the Dogs tile, one Dogs CTA and 2 dog thumbnails on phones, video band text anchored to the bottom with a shorter button label, shorter small-business button label, no duplicate social row (contact band) and no footer About blurb on phones. Verified by DOM measurement (no horizontal overflow at 375px, header fits, eyebrow on one line) plus screenshots.

## 2026-10-29 — Homepage "Selected Work" portfolio (branch `homepage-selected-work`, NOT deployed)

- Owner brief: make the homepage scroll straight into a mixed portfolio (reference: dannyclinch.com),
  preserving the CURRENT LIVE hero. Live was still the Phase 1 splash; local `main` (b753bad, 2 commits
  ahead of origin, never deployed) held the Oct 5 one-page homepage. Built on a branch off `main` so
  both stay available. On this branch the homepage = live splash hero (restored `HomepageClient`) +
  `SelectedWork` + CTA + footer; the Oct 5 homepage sections (dogs band, pricing cards, short bio) are
  NOT on this homepage. `/about`, CSP analytics fixes, interior-page Book button from main remain.
- Reference findings (dannyclinch.com): black page, 3 equal masonry columns at ~1200px, ~15px gutters,
  natural aspect ratios, subjects and B&W/color interleaved, no captions/overlays; single full-width
  column on phones. We deliberately did NOT copy the masonry (unclear reading order): used justified
  rows of 1-3 photos (flex-grow = aspect ratio -> equal heights, no crop) for clear L-to-R order and
  varied scale.
- Data: `src/lib/selected-work.ts` (8 rows, 16 photos: 5 dogs, 4 portraits, 4 business, 3 music; the 4
  hero photos excluded). Width/height are stored per photo (sharp is not a direct dependency, so not
  read at build time).
- Hero: `min-h-[100svh]`, cue in normal flow (cannot overlap controls), `MotionConfig reducedMotion="user"`.
  `globals.css` smooth scroll now only under `prefers-reduced-motion: no-preference`. Header hidden on
  the homepage again (hero carries the nav).
- **Pitfall:** in a trio, `basis-full sm:basis-auto sm:[flex:var(--ar)_1_0%]` let `sm:basis-auto` win
  and the lead photo took its intrinsic width; never mix a `basis-*` variant with the flex shorthand at
  the same breakpoint.
- **Pitfall:** the local dev image optimizer queues first-time encodes; scrolling fast makes photos
  look "stuck" for 30s+. Not a file problem (live optimizer served the same files in 0.5-1.0s). After
  deploying, warm the cache for homepage photos (1-core server encodes on first request).
- Verified: tsc clean, build passes (18 routes), lint shows only 2 PRE-EXISTING findings (Navigation
  setState-in-effect error, unused Link in GallerySubPage) identical on main; CLS 0 at 375px; no
  horizontal overflow; cue scrolls exactly to the section; hero fits 375x812 and 375x667 with clear
  space above the cue; gallery/contact routes 200.
- Inaccurate existing gallery alt text noticed (not changed): studio-headshot (actually outdoors),
  live-band-performance (a B&W solo guitarist), barrister-coffee-roast-close-up (a roaster at work).

## 2026-10-29 (deploy) — Selected Work homepage live

- Fast-forwarded `main` to `homepage-selected-work` (88d62de) and deployed (pull, build in place, `pm2 restart`). This also shipped the previously undeployed Oct 5 commits: `/about`, footer About link, interior-page header Book button, Dogs-first `/photo` tiles, CSP allowances for GA + Cloudflare beacon (GA still inactive: no `NEXT_PUBLIC_GA_ID` on the server).
- Verified live: all pages 200, redirects 308, homepage has Selected Work + Explore the work, no horizontal overflow at 375px, hero = one viewport. Warmed the optimizer cache for all 20 homepage photos x widths 384/640/828/1080/1920 (100 variants, 0 failures, ~28s); repeat hit 0.09s.
- **Pitfall:** in Git Bash, passing `/assets/...` as an argument to node.exe gets MSYS path-converted to `C:/Program Files/Git/assets/...`, so a warm-up script built URLs that all 400d. Encode in the shell instead: `printf %s "$s" | sed "s#/#%2F#g"`.
- **Pitfall:** when the Browser pane is not on screen it stops rendering, so native `loading="lazy"` images are never requested (0 of 16 loaded) even though markup and a manual `new Image()` load were fine. Verify lazy images from the server side (curl) or with the pane visible.

## 2026-10-29 (later) — Homepage positioning line, intro, single contact invitation (deployed 0ed9bac)

- Owner-supplied copy, used verbatim (do not reword without approval): hero positioning line under the
  wordmark; "The person behind the camera" intro after Selected Work; bottom invitation "Let’s talk about
  the details of your shoot." / "Click below and tell me what you have in mind." / button "Tell me about
  your shoot" -> /contact. The hero "Let's Work Together" button was removed; the homepage now has exactly
  one contact invitation (plus the nav/footer Contact links). Other pages' CTAs unchanged.
- No verified photo of James exists in the repo (no about/profile image; the Instagram profile photo is
  still owed). Intro is text-only by design; never assume a person in the portfolio is James.
- Hero copy legibility: existing `bg-black/55` overlay + soft text-shadow (no box). Measured with sharp
  over the paragraph's crop region of all 4 hero photos at 375x812 and 1440x900: even the single brightest
  pixel gives >= 4.6:1 for #F5F5F5 text; medians 9-18:1. No extra darkening needed.
- Fit: hero = one viewport at 375x812 (161px above the cue) and 375x667 (89px); at 320x568 it grows to
  612px via min-h (no clipping). No horizontal overflow. Button label fits on one line from 375px via
  `max-sm:px-6 max-sm:tracking-[0.15em]` (balanced wrap at 320).
- **Pitfall:** after `resize_window` in a hidden Browser pane, `getComputedStyle` can return stale media-query
  results (desktop showed the phone padding). Reload the page before measuring breakpoint-dependent styles.
- Checks: tsc clean, build 18/18, lint = same 2 pre-existing findings. Live: copy present, old wording 0,
  1 h1, order hero -> Selected Work -> intro -> invitation -> footer, cue scrolls to #selected-work (top 0),
  button lands on /contact, no console errors, all main routes 200.

## 2026-10-29 (night) — Homepage header + hero redesign (deployed 9cbc48d)

- Owner brief superseded the earlier "preserve the hero" requirement. Homepage now: `HomeHeader` (homepage-only;
  wordmark is the page H1; desktop text links; phone "Menu" disclosure with aria-expanded/controls, Escape ->
  focus back to button, outside click / tab-away closes) -> positioning line "Photography & film. Northern
  New Jersey." -> `HeroGallery` with no overlay and nothing on the photo -> Selected Work -> intro (now ends
  "Helping you feel comfortable on camera is a big part of that.") -> invitation -> footer.
  `HomepageClient.tsx` deleted. `Navigation` exports `navLinks` and still renders nothing on "/".
- Opening = `min-h-[76svh] md:min-h-[80svh]` flex column with the hero as `flex-1 min-h-[240px]` (grows on
  short screens instead of clipping). Measured: 76% at 320/375 phones, 80% tablet/desktop; first portfolio
  photo visible above the fold at 375x812 (83px), 768x1024 (97px), 1440x900 (72px); at 320x568 the
  Selected Work heading + links are visible but the photo starts 8px below.
- HeroGallery: overlay is now opt-in (`overlayClassName`, none by default); auto-rotation is skipped when
  `prefers-reduced-motion: reduce`.
- Hero focal points: water `center 30%`, music `30% 40%`, dog `75% 22%`, acai `center 40%`. Phones show
  only the middle ~45% of a landscape photo, so the HORIZONTAL value decides whether a face survives;
  desktop (~2.2:1) uses only the vertical value. The dog at `55%` cut an eye on phones.
- **Pitfall:** headless Chrome `--screenshot --window-size=375,...` does NOT give a 375px layout (min window
  width ~500), so narrow screenshots are wrong (Menu button pushed off-canvas). Use CDP
  `Emulation.setDeviceMetricsOverride` (scratch script driving Chrome over `--remote-debugging-port` with
  Node 22's built-in WebSocket) for real phone screenshots. Screenshots saved in `docs/screenshots/`.
- Checks: tsc clean, build 18/18, lint = same 2 pre-existing findings; no horizontal overflow at
  320/375/768/1440; live: 1 h1, old paragraph/cue/overlay gone, Instagram link only in footer, all 10 pages
  200 with interior headers intact, menu opens/closes/links (/video), 16 hero variants warmed.

## 2026-11-09 — Added Desktop `Portfolio` photos to the four galleries (local, NOT deployed or committed yet)

- Source: `C:\Users\james\Desktop\Portfolio\{Business,Dogs,Music,Portraits}` (28 JPGs; left untouched). portfolio-09 and portfolio-15 are the same frames as the existing `brindle-dog-portrait-nj` and `yellow-lab-relaxing-porch-nj`, so they were skipped; 26 added.
- Galleries now: dogs 16, portraits 16, music 15, business 16; new photos spread evenly through each `images` list. Homepage Selected Work unchanged.
- EXIF descriptions now come from `scripts/image-descriptions.json` (keyed by path under `public/assets`, ASCII only), falling back to the filename. Add new photos there so a `--force` re-run keeps real descriptions.
- **Pitfall (fixed):** the pets -> dogs rename left the gitignored backups in `_originals/pets`, so the optimizer saw all dog photos as new and would have re-compressed them. Renamed the backup folder to `_originals/dogs`. Any future section rename must move its `_originals` folder too.
- Location labels: the six Music studio photos and portfolio-02 / portfolio-30 have no `-nj` / "New Jersey", because their camera time zones don't match NJ and nothing in the images confirms the place. Owner to confirm.
- Breeds (French bulldog, doodle) are read from the photos, not confirmed by the owner. No people are named.
- Verified: 26/26 EXIF, no GPS, long edge <= 2400, 9.6 MB total; tsc clean, build 18/18, lint = same 2 pre-existing findings; all gallery images load with alt text, no overflow, no console errors (emulated Chrome, 1440 and 375).

## 2026-11-09 (later) — Owner confirmed shoot details for the new photos (still NOT deployed or committed)

- Supersedes the location note above: the boxing-ring portrait was shot in NJ (now `-nj`). The six Music studio photos are from Bunker Studios, Brooklyn, a session for jazz composer Chris Hajian; names, alt text and EXIF say so. Which person in the frames is Hajian is unconfirmed, so captions credit the session and never identify an individual. The stone-wall portrait (portfolio-30) still has no location.

## 2026-11-09 (deploy) — New gallery photos live

- Studio name corrected by the owner to "The Bunker Studio" (Brooklyn); this replaces "Bunker Studios" in the note above. The stone-wall portrait is confirmed NJ (now `-nj`). Keep the exact spot out of public copy: it is near the owner's home.

## 2026-11-09 — Homepage photos re-curated, one portrait removed (local, NOT deployed at time of writing)

- Owner disliked `man-framing-face-with-hands-dusk-portrait-nj.jpg`: removed from `/photo/portraits`, `scripts/image-descriptions.json`, `public/assets` and `_originals` (source remains in Desktop `Portfolio`). Do not re-add it. Portraits gallery is now 15 photos.
- Owner asked Claude to choose better homepage photos and change the hierarchy. Hero order now: water portrait (`center 30%`), brindle French bulldog (`55% 35%`), Bunker grand piano session (`60% 35%`), San Remo espresso detail (`80% 45%`).
- Selected Work is still 16 photos in `src/lib/selected-work.ts`, none repeating the hero, in a 3/1/3/1/3/2/3 row rhythm: warm close-ups, bearded portrait full width, Bunker session trio, Barrister roaster offset, bright trio, low-light pair, friendly closing trio.
- Pitfall: the Barrister roaster photo looks noticeably grainy at hero size (face also turned down); use it at 3/4 width or smaller.
- Verified locally: desktop 1440 and phone 375, 20 homepage images, 0 broken, 0 missing alt, no sideways overflow, 0 console errors; tsc, eslint on changed files and `npm run build` pass. When deploying, warm the new hero/Selected Work image variants.

## 2026-11-10 — Homepage: rounded hero block, Selected Work bar, grid cut to 8 (local, NOT deployed at time of writing)

- Owner asked to confirm the goal first, then sent a reference screenshot (a "Folioblox" portfolio template): photo fills a rounded-bottom hero with the nav on top of it, and a lighter band with rounded bottom corners tucks underneath. Built to that reference. This supersedes the 2026-10-29 "nothing on the photo" rule for the header and positioning line only.
- Owner's answers: order = hero block -> Selected Work bar -> grid; rounding on the header block and the bar ONLY (photos, buttons, other pages stay sharp); Claude picks the 8; the bar scrolls with the page (not sticky).
- Implementation: `page.tsx` hero block `relative z-10 overflow-hidden rounded-b-[28px] md:rounded-b-[48px]` with `HeroGallery` filling it and a top gradient overlay; `HomeHeader` is transparent with a text shadow; `SelectedWork.tsx` bar uses `-mt-7 md:-mt-12` + matching top padding to sit under the hero's corners (radius and margin must stay in step).
- Selected Work is now 8 photos, rows 3/1/3/1: amber brindle dog, woman's eyes, puppy bond | bearded portrait full width | denim portrait, Bunker drummer (B&W), Labradors on the beach | Barrister roaster offset right. Piano hero position changed to `60% 22%` so the standing man's head clears the nav.
- Verified locally at 1440, 768, 375 and 320 wide: 12 images, 0 broken, 0 missing alt, no sideways overflow, 0 console errors, one H1; phone menu opens over the photo, Escape closes it and returns focus; tsc, eslint and `npm run build` pass.
- Still uncommitted together with the 2026-11-09 changes (portrait removal, new hero set). Owner said more design changes follow before moving on.

## 2026-11-10 (later) — Gold header, transparent phone dropdown, stronger top fade (local, NOT deployed)

- Owner request: header title, links and positioning line in gold (`#C9A84C`); phone dropdown transparent when open; black gradient over the top half of the hero photos. Owner first said "around 15%", then "so the menu, title and links are legible": 15% left gold unreadable on the sand, wood and tile photos, so the fade is `from-black/80 via-black/60 via-[18%] to-black/0 to-50%` plus a tight dark text shadow. Owner saw it in the preview and approved ("great").
- Pitfall: `globals.css` sets `h1-h4 { color: #fff }` unlayered, which beats Tailwind `text-*` classes; the gold wordmark needs an inline `color`.
- The positioning line moved from `page.tsx` into `HomeHeader.tsx` so the phone dropdown opens below it instead of on top of it. Desktop keeps inline links (a desktop dropdown was a misread and was reverted).
- Verified at 1440/768/375/320: 12 images, 0 broken, no overflow, 0 console errors, one H1, phone menu opens/closes with Escape returning focus; tsc and eslint clean.

## 2026-11-10 (photo removals) — four Business photos removed at owner's request (local, NOT deployed)

- Removed from the site, `public/assets/business` and `_originals/business`: `sobol-acai-bowl-fruit-topping-nj`, `sobol-acai-bowl-close-up-nj`, `sobol-acai-bowl-branding-nj`, `barrister-coffee-roast-close-up-nj`. Do not re-add. Business gallery is now 12 photos. The web-size copies remain in git history (commit a79c770 and earlier); the full-size `_originals` copies were deleted with them.
- Selected Work closer (8th photo) is now `barrister-coffee-house-brand-photography-basking-ridge-nj.jpg` (barista from behind at the espresso machine), still offset right at 3/4 width.
- Owner workflow: they name files to remove or swap; deleting a file from the folder alone would leave a broken image, so pages, descriptions JSON and files are changed together.

## 2026-11-10 (evening) — Gold text tried and reverted; hero photo swap; pre-deploy audit

- Gold text is OUT. The owner approved a gold header, then asked for all site text in gold, then on seeing it said "the gold is distracting. Lets revert to the old way, keep the black gradient". All text is back to the original colors (white headings, `#F5F5F5` body, `#A0A0A0` secondary); the 2026-11-10 "(later)" entry's gold header no longer applies. Kept from that round: the black fade on the hero, the text shadow, the transparent phone dropdown, and the positioning line living in `HomeHeader.tsx`.
- Hero slide 4 is now `sobol-acai-bowls-spread-nj.jpg` (`center 40%`) instead of the San Remo espresso detail, at the owner's request. Hero order: water portrait, French bulldog, Bunker piano session, SoBol spread.
- Pre-deploy audit method (reusable): serve the production build locally (`next start -p 3100`) and drive headless Chrome over CDP through all 10 pages at 320, 390, 768, 1440 and 1920 wide, plus the homepage at 375, 414, 844x390, 1024, 1280 and 2560. Checks: broken images, missing alt, sideways overflow, clipped text, H1 count, console errors, failed requests, header/bar geometry, phone menu open/Escape.
- Note: the local production build loads Google Analytics (a `NEXT_PUBLIC_GA_ID` exists in the local env), so local audits can log failed analytics image requests. Those are not site bugs.

## 2026-11-10 (night) — Deployed f027b86; /photo card copy rewritten (local, NOT deployed)

- Deployed `f027b86` (rounded hero block, Selected Work bar, 8-photo grid, five photos removed, hero slide 4 = SoBol spread, white text). Server: pulled, built in place, PM2 online; 60/60 homepage image variants warmed; 10 routes 200, `/photo/pets` 308, removed photo URLs 404. Live audit at 11 screen sizes: 0 problems.
- `/photo` cards: owner-supplied copy, verbatim, in `src/lib/categories.ts` as `audience` + `description` (two lines per card). Dogs: "For dog owners. / Personality led portraits." Portraits: "For individuals. / Headshots and personal portraits." Music: "For bands and artists. / Live, studio, and press." Business: "For food and drink businesses. / Cafes, bakeries, and product." Owner wrote the last label as "Businesses"; the card title was left as "Business" to match the nav, homepage bar and gallery page (asked the owner).
- Pitfall: after `git checkout -- src/app/globals.css` the dev server kept serving the old CSS from Turbopack's persistent cache, even across a restart. Fix: stop the preview, delete LOCAL `.next/dev`, start again. (The never-delete-`.next` rule is for the production server only.)

## 2026-11-11 — Three family portraits added; Selected Work panel wraps the grid (local, NOT deployed)

- New photos from Desktop `portfolio-31/32/33.jpg` (family session in an autumn park), added to `/photo/portraits` (now 18 photos) with EXIF descriptions: `man-hugging-young-boy-autumn-park-family-portrait-nj`, `woman-coral-dress-hugging-boy-autumn-park-family-portrait-nj`, `family-of-five-beneath-tree-autumn-park-portrait-nj`. Captions describe what is visible and do not state family relationships. There is no separate Family gallery yet.
- Selected Work is now 9 photos in 4 full-width rows (3 / 1 / 3 / 2): the last row pairs the Barrister espresso-bar photo with the family-of-five photo (owner asked for #33 at the bottom).
- Owner feedback: the lighter-black bar did not read as belonging to the photos, so the `#1A1A1A` panel now contains the heading, links and the whole grid. Owner also said "Make the grid consistent. There should be no gaps": offset / 3/4-width rows are banned; `size`/`align` on a row should not be used.
- Still pending deploy from the previous round: the `/photo` card copy.

## 2026-11-11 (later) — Pasted brief: hub reorder + gallery reorder done locally; its homepage task NOT applied

- The owner pasted a brief written against the old live state (16-photo Selected Work, "Cloudflare Pages"). Applied locally, NOT deployed: `/photo` cards reordered to Portraits, Music, Business, Dogs; hub intro "Photography across northern New Jersey. Choose what you need."; Dogs line now "Personality-led portraits."; photos reordered inside each gallery (arrays only, nothing added, removed or renamed).
- Gallery order rules from the brief: Business = SoBol block, coffee block, bakery block (product, then space, then detail). Music = live block, then the Chris Hajian studio block in session order (drums, piano, mixing desk, control room). Portraits = headshots, then environmental (the three family portraits sit here), then musician portraits last. Dogs = grouped by dog, portraits first, moving shots last.
- NOT applied: the brief's Task 1 (a fixed list of 8 Selected Work photos, first one full width). It conflicts with the owner's own instructions from the same two days: one listed photo (`barrister-coffee-roast-close-up-nj`) was deleted at their request, another was removed from the hero, and they asked for the family photo at the bottom of a grid they had just approved. Asked the owner which should win.
- The brief's standing rules worth keeping: no em dashes in visible copy written from now on; do not change URLs; no Sports gallery until there are keepers; Business copy must not claim salons, retail or offices (food and drink only).
- Preview pitfall: two hero images hung on the dev server's image optimizer (requests never returned) until the preview was restarted; the production build and the live site were unaffected.

## 2026-11-11 (deploy) — 7968d02 live

- Owner said "deploy" without choosing the pasted brief's homepage list, so the current 9-photo Selected Work set went live as is. The brief's Task 1 remains unapplied and unanswered.
- Server: pulled, built in place, PM2 online. Warmed 366/366 image variants across `/`, `/photo` and the four galleries (0 failures, 17s). 10 routes 200. Live `/photo` shows the new intro and card copy; live homepage and Portraits gallery include the family portraits. Live layout audit at 11 screen sizes: 0 problems.
- This notes entry is uncommitted locally; include it in the next commit.

## 2026-11-16 — SEO structural audit (findings only, NO fixes made; owner asked for the list first)

- Duplicate addresses: `http://davidsonslens.com`, `http://www.`, `https://www.` and the bare origin IP (http and https) all return 200 with indexable pages; no redirect to `https://davidsonslens.com` and no `<link rel="canonical">` on any page. `og:url`, `og:title` and `og:description` are the homepage's on every page (inherited from `layout.tsx`).
- No JSON-LD anywhere. Interior titles and H1s are one generic word ("Dogs | Davidsons Lens", H1 "Dogs"); homepage H1 is the brand name only.
- Thin text: homepage 83 words of main content, `/photo` 54, galleries 120-160.
- `PageTransition` renders `<main>` at `opacity:0` in the server HTML on every interior page (and each gallery photo sits in a `ScrollReveal` at opacity 0). Lab LCP on a throttled phone (4x CPU, slow 4G): `/` 1.3s, `/about` and `/contact` 1.9s, galleries 2.7s, `/photo` 3.5s. CLS measured 0 on all six pages, including after scrolling.
- Galleries have 2 inbound internal pages each (home, `/photo`); no cross-links or breadcrumbs. Sitemap has no `lastmod`. Four meta descriptions exceed ~160 chars (About 168, Music 170, Business 175, Video 186).
- Optimized images (`/_next/image`) return `cf-cache-status: DYNAMIC`, so Cloudflare does not cache them and every request hits the origin.
- A web search index still lists `http://davidsonslens.com/videos` titled "Videos - Chris Davidson" (an older site on the domain); `/videos` now 404s. Other guessed legacy paths also 404.
- Fine as is: robots.txt (Cloudflare-managed block is AI/training crawlers only; Googlebot allowed), real 404 status with noindex, 308s for old sections and trailing slashes, `/coming-soon` noindex, viewport tag, alt text on every image, hero image preloaded.
- Audit scripts in the session scratchpad: `seo-crawl.mjs` (head tags, headings, links per page) and `cwv.mjs` (LCP/CLS via CDP with throttling).


## 2026-11-17 — SEO code-only fixes (branch `seo-structure`, local, NOT deployed)

Owner said "fix all the code-only items and show me". Done on a branch, built and verified locally; nothing pushed or deployed.

- Canonical + per-page sharing tags: new `src/lib/seo.ts` `pageMetadata()`; all 10 indexable pages use it. Each page now has `<link rel="canonical">` to its `https://davidsonslens.com/...` address and its own `og:url`, `og:title`, `og:description`, Twitter tags. Galleries share their hero photo as the card image; other pages keep `/og-image.jpg`. Titles and H1s were NOT changed (need owner-approved wording).
- Pages visible at first paint: `PageTransition` is now a plain `<main class="page-enter">` (CSS fade from 0.4, no JavaScript). `ScrollReveal` and gallery photos use the new `useReveal` hook: content is visible in the HTML, the script hides only blocks that are entirely below the screen and fades them in on scroll (`[data-reveal]` in `globals.css`). Server HTML for `/photo/dogs` went from 21 `opacity:0` blocks to 0. framer-motion is now only used by `Navigation` (mobile menu).
- Galleries: breadcrumb trail (Home / Photo / Gallery) above the description plus BreadcrumbList JSON-LD, and a "More galleries" row of text links to the other three galleries after the CTA. Each gallery now has inbound links from 5 pages instead of 2. New visible words: "Home", "Photo", "More galleries" (flagged to the owner).
- Sitemap: `lastmod` on every URL, taken from the last git commit touching that page's content files (falls back to no date if git is unavailable at build).
- Redirect: `/videos` -> `/video` (308), for the old-site address still in search indexes.
- Meta descriptions trimmed to under 160 characters: About 168 -> 158, Music 170 -> 153, Business 175 -> 148, Video 186 -> 158. Only the hidden search description changed, not the visible page text.
- Verification (local production build): `npm run build` passes; layout audit at 11 screen sizes x 10 pages 0 problems; H1 effective opacity 1 at load on every interior page; all scroll fade-ins fire; 0 console exceptions. ESLint: only the old `Navigation` setState-in-effect finding remains (the unused `Link` import in `GallerySubPage` is now used).
- Pitfall: gallery pages grow taller while lazy photos load (masonry placeholders are 800x600, real shapes differ), so a scripted "scroll to the bottom" must re-read the page height or it stops short and reports reveals as stuck.
- Still NOT done from the audit (not code-only): http/www/origin-IP redirects and locking the origin to Cloudflare, Cloudflare cache rule for `/_next/image`, business structured data (needs owner's public details), titles/H1 wording, more page text, Search Console setup.
- Timing, simulated slow phone (4x CPU, slow 4G) on the LOCAL production build: largest content visible at `/photo` 0.9s, `/photo/dogs` 1.3s, `/photo/portraits` 0.9s, `/about` 0.9s, `/contact` 0.8s; layout shift 0. Live before the change: 3.5s, 2.7s, 2.7s, 1.9s, 1.9s. Local runs about 0.3s quicker than live (the unchanged homepage measured 1.0s local vs 1.3s live), so re-measure on live after deploy.

## 2026-11-17 (deploy) — 2554fb2 live

- Owner said "deploy" after seeing the screenshots. Merged `seo-structure` into main (fast-forward), pushed, pulled on the server, built in place, PM2 online. Warmed 366/366 image variants (0 failures). 10 routes 200; `/videos` 308 to `/video`.
- Live crawl: every indexable page has its own canonical, `og:url`, `og:title` and `og:description`; no duplicate titles or descriptions; all descriptions under 160 characters; sitemap has `lastmod` on all 10 URLs; galleries have 5 inbound pages each (was 2); `/photo/dogs` HTML has 0 `opacity:0` blocks (was 21). Live layout audit at 11 screen sizes: 0 problems.
- Live timing, simulated slow phone (4x CPU, slow 4G), largest content visible, before -> after: `/photo` 3.5s -> 1.5s, `/photo/dogs` 2.7s -> 1.9s, `/photo/portraits` 2.7s -> 1.3s, `/about` 1.9s -> 1.0s, `/contact` 1.9s -> 1.0s, `/` 1.3s unchanged. Layout shift 0. Lab numbers, not Google field data (Search Console is still not set up).


## 2026-11-17 — One official address + Cloudflare-only origin (nginx, LIVE)

- Owner approved ("yes you can do the redirecting"). Commit 0e50d6d: `deploy/nginx/davidsons-lens.conf.template` + `deploy/nginx/update-cloudflare-ips.sh`. Applied to `/etc/nginx/sites-available/davidsons-lens` by generating from the template on the server (preview secret substituted there, never printed). Previous config backed up at `/home/ubuntu/nginx-davidsons-lens.backup-20261117`.
- Cloudflare's SSL mode is Full: it connects to the origin with the visitor's own scheme (checked with a temporary header-echo location, since removed). The http detection uses the `CF-Visitor` header anyway, so a later SSL-mode change cannot cause a redirect loop.
- Verified live: http and www (any combination) give one 301 to `https://davidsonslens.com` with the same path and query; direct visits to the IP (http, https, and a Host-header spoof with `--resolve`) get the connection closed; `/.well-known/acme-challenge/` is not redirected; `certbot renew --dry-run` succeeded (cert expires 2026-12-26, `certbot.timer` renews); contact API answers through Cloudflare.
- `/etc/nginx/cloudflare-ips.conf` (22 ranges) is generated by `/usr/local/sbin/update-cloudflare-ips` and refreshed weekly by `/etc/cron.weekly/update-cloudflare-ips` (syslog tag `update-cloudflare-ips`). It keeps the old list if a download looks wrong and restores it if `nginx -t` fails. If visitors ever get closed connections after Cloudflare adds ranges, run that script by hand first.
- Side effect: `cf-connecting-ip` can no longer be spoofed by calling the origin directly, so the contact-form rate-limit bypass (open since October) is closed.
- To change nginx later: edit the template, push, pull on the server, regenerate with `sed "s|__PREVIEW_SECRET__|<secret>|g"` (secret from the gitignored `deploy/nginx/.preview-secret`, passed via env, not printed), `nginx -t`, reload. `nginx -t` fails if `cloudflare-ips.conf` is missing.
- Pitfall: locally, port 3100 may be held by another project's server (Young Benny). Use a different port (3117 worked) for local production tests and check the page `<title>` before trusting results.


## 2026-11-17 — Search titles and descriptive H1s (branch `seo-titles`, local, NOT deployed)

- Owner: "yes to the page titles and heading" (wording written by Claude, shown to the owner before deploy). Next phase after this: more page text.
- Search titles (all <= 65 chars, no em dashes): `/` "Photographer & Videographer in Bernardsville, NJ | Davidsons Lens"; `/photo` "Photography in Bernardsville & Northern NJ"; Portraits "Portrait Photographer in Bernardsville, NJ"; Dogs "Dog Photographer in Bernardsville, NJ"; Music "Music & Band Photographer in New Jersey"; Business "Food & Small Business Photographer in NJ"; Video "Videographer in Bernardsville, NJ"; Creative Services "Social Media Management in Bernardsville, NJ"; About "About James, Photographer in Bernardsville, NJ"; Contact "Book a Shoot in Bernardsville, NJ" (interior ones get " | Davidsons Lens").
- H1s use the new `PageTitle` component: big title in the display face + a smaller line in the body face, both inside one `<h1>`. Photo "Photography / in Bernardsville, NJ"; galleries "Portrait|Dog|Music|Business Photography" + "in Bernardsville and northern New Jersey" / "for bands and artists across New Jersey" / "for food and drink businesses in northern New Jersey"; Video "Video Production / in Bernardsville and northern New Jersey"; Creative Services "/ Social media management and consulting in Bernardsville, NJ"; About "About James / Photographer and videographer in Bernardsville, NJ"; Contact "Book a Shoot / Photo and video across northern New Jersey". Breadcrumbs and gallery link labels keep the short names (Dogs, Music...).
- Homepage: the owner's positioning line ("Photography & film. Northern New Jersey.", words unchanged) is now the H1 and the wordmark is a `<p>`. Computed font, size, weight, color, spacing and position checked identical to live at 390px and 1440px.
- Big titles are `text-4xl` below 640px so single long words ("Photography") never overflow at 320px.
- Verified on a local production build: one H1 per page, no overflow at 320/390/1440, layout audit 0 real problems (1 Google Analytics request noise from the local GA ID), 0 exceptions. The audit script now finds the homepage wordmark by its text, not as the H1.

## 2026-11-17 — Google Business Profile check + business structured data (branch `seo-titles`, NOT deployed)

- Owner shared their verified Business Profile (knowledge-graph id `/g/11xfk6w1s4`, share link https://share.google/A4l2hk24gpswurYTv). Profile: "Davidsons Lens", category "Media company", 5.0 from 9 reviews, no phone, no public street address (service area), cover photo is a client storefront.
- FOUND: the profile's Website button points to the OLD Adobe Portfolio site `https://davidsonslens.myportfolio.com/` (still online, not in Google's index). Owner must change it to `https://davidsonslens.com` in the profile (Claude did not edit the profile). Also suggested: primary category "Photographer" instead of "Media company"; fix hours (Wed shows 6PM-12AM, Thu 12AM-6PM, likely an AM/PM slip); unpublish the old Portfolio site once the profile points here.
- Added `businessJsonLd` (ProfessionalService + WebSite) in `src/lib/seo.ts`, rendered on the homepage: name, url, town-level address (Bernardsville, NJ; never a street address), service areas, services, sameAs Instagram/YouTube/Google profile. Hours deliberately left out until the profile hours are fixed; no review ratings (Google ignores self-published review markup). Pinterest left out (placeholder URL).

## 2026-11-17 (deploy) — ff33ba0 live: search titles, descriptive H1s, business structured data

- Owner: "make the changes and then deploy. we'll worry about extra text later". Fast-forwarded `seo-titles` into main, pushed, pulled + built in place on the server, PM2 online, warmed 366/366 image variants (0 failures).
- Live check: all 10 pages show the new titles and exactly one H1; homepage carries the business JSON-LD, galleries carry breadcrumbs. Live layout audit at 11 screen sizes: 0 problems.
- Fixed before deploy: `jsonLdHtml` in `src/lib/seo.ts` had lost a backslash (it replaced `<` with `<`), so it did not escape; now writes `\u003c` like GallerySubPage. Pitfall: bash heredocs and the Edit tool both mangled the backslash; a byte-exact Node script fixed it. Check `grep u003c` after touching that line.
- Owner says the Google Business Profile is fixed (website link, category, hours). On recheck the public panel still showed "Media company" and the old Wednesday hours: edits were likely still in Google's review. Recheck later; once the hours are right they can be added to `businessJsonLd`.
- Pitfall: while re-checking the profile, a click meant for the hours toggle hit the panel's Save button (layout had shifted) and saved the business to the owner's Google list; undone at once ("Item removed from all lists"). Take a fresh screenshot before clicking in Google panels.
- Next (owner's order): more page text, later.

## 2026-11-17 — Business Profile edit review (read-only look in the owner's Business Profile Manager)

- Owner reported "the change violated some policy". Cause: the primary-category change Media company -> Photographer was NOT APPROVED ("You cannot make significant changes to your business identity"). Advice given: keep Media company as primary, add Photographer and Video production service as additional categories; if those are also refused, ask Business Profile support to change the primary category. Google has no "Videographer" category.
- Website field now `http://davidsonslens.com/` (accepted; suggested switching to https). Hours still show Wed 6PM-12AM and Thu 12AM-6PM. Service area: New Jersey, Bridgewater NJ + 4 more; no public address (matches the town-only JSON-LD).
- The profile lists social links not on the site: Pinterest `https://www.pinterest.com/davidsonslens_/` (the site's Pinterest icon still uses the placeholder `/davidsonslens/`) and TikTok `@davidsonmediaco`. Owner to confirm before the site uses them. Profile description spells the name "Davidson Lens" and mentions web design.
- Nothing was saved or changed in the profile; the editor was closed with X.


## 2026-11-17 — Real Pinterest + TikTok links

- Owner confirmed both accounts on the Google Business Profile are theirs. `SocialLinks.tsx` now links Instagram, TikTok (`https://www.tiktok.com/@davidsonmediaco`), Pinterest (`https://www.pinterest.com/davidsonslens_/`, replacing the old placeholder `/davidsonslens/`), YouTube. Both added to `sameAs` in `businessJsonLd`. The placeholder open item is closed. Maintenance page left as is (Instagram / YouTube / email only).

- Deployed 961963c 2026-11-17: live footer shows TikTok + real Pinterest, sameAs live, warm 366/366, live audit 0 problems.
- Business Profile: the main category change to Photographer went through later the same day (owner reported it now says Photographer), after first showing "NOT APPROVED".


## 2026-11-18 — Business Profile re-check; hours added to JSON-LD (branch `gbp-hours`)

- Profile (read only): main category Photographer; description fixed ("Davidsons Lens", no web design); hours Sun-Fri 9:00 AM-8:00 PM, Saturday closed (owner's choice: hours = when they answer inquiries, shoots by appointment); Planning attribute "Appointment required"; no booking link yet; website still `http://`. Profile's Instagram link is `instagram.com/davidsonslens/` (no underscore), not the real `davidsonslens_`; owner told to fix. A "Your edit is being reviewed" notice was present.
- `businessJsonLd` now has `openingHoursSpecification` Sun-Fri 09:00-20:00 to match. Keep it in sync if the profile hours change.
- Update same day: owner reopened Saturday (pending Google review when checked). Profile hours are now every day 9:00 AM-8:00 PM; JSON-LD changed to all seven days, 09:00-20:00.

## 2026-12-06 — SEO re-audit vs September findings; homepage descriptive text (branch `seo-homepage-text`, NOT deployed)

- Re-checked live (server and local `main` both at 9c6a86e): http, www and https-www all 301 to `https://davidsonslens.com`; the bare IP gets its connection closed (http and https); all 10 indexable pages have their own canonical; titles and H1s are descriptive; no H1 starts hidden; homepage has ProfessionalService + WebSite JSON-LD (hours every day 09:00-20:00), galleries have BreadcrumbList. Only open September item: thin homepage text (about 70 words of body copy) and the homepage had no `<main>` landmark.
- SSH as `ubuntu` worked from the owner's current IP (the one the security group allows); an earlier timeout was most likely the dynamic-IP lockout described on 2026-10-02.
- Change: homepage wrapped in `<main>`; new section "Photography and video in northern New Jersey" after the intro (one paragraph + six service links with one-line descriptions, intro grid style, white text, gold-underlined links). Homepage main text 216 words. Copy written by Claude, NOT yet approved by the owner (owner-supplied copy elsewhere is untouched). Shared inline-link class moved to `src/lib/text-link.ts`.
- Private server backup before deploy: `/home/ubuntu/backups/seo-20261206/` (live commit, `.next` tarball, git bundle, nginx config). Rollback steps in `docs/ROLLBACK-seo-20261206.md`; local tag `pre-seo-20261206` = 9c6a86e.
- Not changed: nginx, Cloudflare (no API/dashboard access used), `X-Powered-By: Next.js` header still sent (`poweredByHeader: false` would hide it; not an SEO issue).
- Same day: owner changed the new section's wording from "food and drink" to "small business" (paragraph, link label "Small business photography", and its line "...cafes, bakeries and other small businesses"). This supersedes the 2026-11-11 "food and drink only" rule for this section. The Business gallery page (H1 line "for food and drink businesses", `/photo` card) still says food and drink; not changed.
- Same day: owner said the bottom text sections looked like "chunks of text" with no separation. Added `SectionRule` in `page.tsx`: a thin full-width line (`h-px bg-white/10`, inside the 1400px container) before the services section and before the contact invitation; those sections' top padding dropped to `pt-12 md:pt-16` so the line sits between them. Checked at 853 and 375 wide, no overflow.
- Owner approved the section rules ("Looks good") and had already reviewed the section wording (asked only for the small-business change). Ready to deploy on the owner's word.

## 2026-12-06 (deploy) — a1f581b live: homepage services section + section rules

- Owner said "deploy". Fast-forwarded `seo-homepage-text` into main, pushed, pulled + built in place on the server, PM2 online. Warmed 366/366 image variants (0 failures, 8s).
- Live check: all 10 indexable pages 200 with their own canonical and one H1; homepage has `<main>`, the services section (216 words of main text), the two section rules, business JSON-LD, and no "food and drink" wording; http/www still 301 to https apex; 0 broken images, no sideways overflow.
- Rollback backup stays at `/home/ubuntu/backups/seo-20261206/` (see `docs/ROLLBACK-seo-20261206.md`); delete it once the change has been accepted for a while.

## 2026-12-06 — "Food and drink" replaced with "small business" site-wide (local, NOT deployed)

- Owner: anything saying "food and drink business" should say "small business". Changed the Business gallery H1 line to "for small businesses in northern New Jersey" and the `/photo` Business card audience to "For small businesses." No other "food and drink" wording remains in tracked files. Supersedes the 2026-11-11 "food and drink only" Business copy rule.
- Left as is (not "food and drink" wording): Business page title "Food & Small Business Photographer in NJ", JSON-LD `knowsAbout` "Food and small business photography", image alt text describing food photos, and the homepage line "Food, drinks, products and spaces for cafes, bakeries and other small businesses."
- Same day, owner: "I want it to be optimized to reach small business owners searching the internet. I don't care to be pocketed into one singular thing." Business is now positioned broadly, not food-only: page title "Small Business & Brand Photographer in NJ"; description "Small business and brand photography and video in Bernardsville, NJ. Products, spaces and people, shot to build trust and pull customers in. Northern NJ." (153 chars); `/photo` card second line "Products, spaces, and people." (replaces owner-supplied "Cafes, bakeries, and product."); homepage service line "Your products, your space and the people behind your business."; JSON-LD `knowsAbout` "Small business and brand photography" + "Product photography". Image alt text still describes the actual (food) photos. Do not reintroduce food-only Business wording.

## 2026-12-06 (deploy) — 691f9bf live: Business positioned as small business and brand

- Owner said "deploy". Pushed, pulled + built in place on the server, PM2 online, warmed 366/366 image variants (0 failures).
- Live check: 10 indexable pages 200 with canonical and one H1; Business title "Small Business & Brand Photographer in NJ"; "food and drink" appears 0 times on `/`, `/photo`, `/photo/business`; new card line, service line and `knowsAbout` entries present.
- Advice given: the Business gallery is still all food and drink photos; non-food business shoots would widen ranking more than wording.

## 2026-12-06 — Homepage content pass (branch `homepage-content`, NOT deployed)

- Owner pasted a brief (more visible homepage content, keep the photographic style, ask which services to prioritise). Answers: wants to sell all four, in this order: small business & brand, portraits & dogs, video, social media; replace the H1 with "Photography & Video Production in Bernardsville, NJ"; add an inquiry button after the services intro (hero stays photo-only).
- Built: H1 changed (same small body-text style in the hero, fits one line at 375px). Services section moved to directly after Selected Work and rewritten: H2 "Photo, video and social media for northern New Jersey", intro paragraph (Bernardsville base; Somerset, Morris and northern NJ, named once), three blocks (Photography -> /photo with specialty links Small business & brand / Portraits / Dogs / Music; Video production -> /video; Social media management -> /creative-services) and a "Book a shoot" CTAButton. Then rule, "The person behind the camera", rule, closing invitation. Homepage meta description and business JSON-LD description now lead with small business (157 chars).
- Copy is all server-rendered (in the initial HTML), no hidden text, no testimonials or new claims beyond facts on the existing service pages. Checked at desktop and 375px: one H1, no overflow.
- Owner approved the copy as shown ("Copy is good"), including the "Book a shoot" button label. Ready to deploy on the owner's word.

## 2026-12-06 (deploy) — f6e9413 live: homepage content pass

- Owner said "deploy". Fast-forwarded `homepage-content` into main, pushed, pulled + built in place on the server, PM2 online, warmed 366/366 image variants (0 failures).
- Live check: 10 indexable pages 200 with canonical and one H1; homepage H1 "Photography & Video Production in Bernardsville, NJ", services section with all three blocks and specialty links, both inquiry buttons ("Book a shoot", "Tell me about your shoot"), new meta description, business JSON-LD present; 242 words of main text; 0 broken images, no overflow.

## 2026-12-06 — Title / H1 / description review (branch `seo-meta-review`, NOT deployed)

- Owner pasted a brief (distinct service + location titles, descriptive H1s, improve weak descriptions, no duplicate brand). Audit: all 10 titles were already distinct and descriptive with the brand once; og/twitter titles and descriptions match the page tags. No titles changed. The brief's examples "Pet Photography" and "Business Photography in Northern NJ" were NOT used: the gallery is dogs only (Pets was renamed Dogs on 2026-10-05) and the owner chose "Small Business & Brand" today.
- Changed: descriptions for `/photo` (sales order, dropped em dash), `/photo/portraits` (headshots, portraits, family sessions), `/creative-services` (was 100 chars and vague), `/contact` (dropped "Let's work together"); H1s for Business ("Small Business & Brand Photography / in Bernardsville and northern New Jersey", was "Business Photography for small businesses...") and Creative Services ("Social Media Services / Management and consulting for businesses in Bernardsville and northern New Jersey"; "Social Media Management" was tried but repeated the H2 right below it). Nav label and URL stay "Creative Services" / `/creative-services`.
- Verified on a local production build: all descriptions 149-158 chars, no duplicate titles, descriptions or H1s, one H1 per page, no overflow at 320 and 1440.

## 2026-12-06 — Business cover = baseball cookie photo; espresso machine photo removed (branch `seo-meta-review`, NOT deployed)

- Owner asked for Desktop `baseball cookie deco.jpg` as the Business cover. It is pixel-identical to the existing `baker-decorating-baseball-cookies-overhead-nj.jpg` (3456x5184), so no new asset; the cover now points at that file with `position: 'center 42%'`. `GallerySubPage` `heroImage` gained an optional `position` (object-position) because the cover is a wide band and this photo is tall. It is also the page's share image.
- Removed `san-remo-espresso-machine-detail-nj.jpg` (green/gold espresso machine, the old cover) from the cover, the gallery list and `public/assets/business` (git rm; still in history). Its full-size original was MOVED (not deleted) to the gitignored `archive/removed-2026-12-06/_originals/business/`. Do not re-add. Business gallery is now 11 photos. The other San Remo photo (`san-remo-espresso-machine-nj.jpg`, close-up of the SANREMO badge) was kept.
- Checked at 1440 and 375: cover loads, cookie and piping hands visible, no overflow, 0 references to the removed file.

## 2026-12-06 (deploy) — 9257c65 live: descriptions/H1 review + Business cover swap

- Owner said "deploy". Fast-forwarded `seo-meta-review` into main, pushed, pulled + built in place on the server, PM2 online, warmed 360/360 image variants (0 failures; 6 fewer than before because the espresso photo is gone).
- Live check: rendered titles, H1s, descriptions, og/twitter tags and canonicals on all 10 pages identical to the local build; no duplicates; brand once per title. Business cover = baseball cookie photo (also og:image), 0 references to the removed espresso photo, its old URL returns 404.

## 2026-12-06 — Anton for interior page titles (branch `anton-headings`, NOT deployed)

- Owner: "change the font of the headings on each subpage to ANTON". Applied to the big title line of every interior H1 (`PageTitle`: Photo, the four galleries, Video, Creative Services, About, Contact). The smaller descriptive line in the H1, section headings (H2/H3) and the homepage are unchanged (Playfair/Outfit); offered to extend.
- Anton loaded with next/font (self-hosted, weight 400, no CSP change) as `--font-anton`; `--font-page-title` (Anton, Impact, Arial Narrow) lives in a plain `:root` block in `globals.css`.
- Pitfall: a variable added inside `@theme inline` that is only used from a JSX inline style is dropped by Tailwind v4 (resolved to nothing, so the title silently stayed Playfair). Define such variables in `:root`.
- Checked all 9 interior pages at 320 and 1440: computed font Anton, no overflow.
- Same day: owner asked for the "Davidsons Lens" heading in Anton too. The wordmark now uses `var(--font-page-title)` in all three places: `HomeHeader` (homepage), `Navigation` (interior pages) and `Footer`. Sizes and letter spacing unchanged; Anton is narrower, so the interior phone header now fits the name on one line at 320px (it wrapped before). Checked 320 and 1440, no overflow.
- Same day: owner asked whether Anton on ALL headings would cause issues ("I want consistency across board"). Tested in the preview first (long 8-9 word headings readable, no overflow), owner said "Yes, all Anton". `--font-display` now points at Anton, so every heading (homepage sections, Selected Work, /photo cards, Creative Services H2s, contact form success, phone menu links) is Anton. Playfair Display removed from `layout.tsx` (one fewer font download). Homepage section H2s bumped to `text-3xl md:text-4xl`, H3s to `text-2xl md:text-3xl`, invitation to `text-3xl md:text-5xl`, Selected Work to `text-2xl md:text-3xl`. Homepage H1 caption stays body text. Checked all 10 pages at 320 and 1440: no overflow, no heading wider than its box, layout shift 0 on the homepage. Static maintenance page still Playfair (not changed).
- Owner also asked about Montelisa (headings) and Magisans (body), both paid Din Studio fonts not on Google Fonts; parked until the owner supplies licensed web font files. Body stays Outfit.

## 2026-12-06 (deploy) — 080ab61 live: Anton headings + wordmark, Playfair removed

- Owner said "deploy". Fast-forwarded `anton-headings`, pushed, pulled + built in place (server build fetched Anton via next/font fine), PM2 online, warmed 360/360 image variants. Live: headings and wordmark compute to Anton, Playfair not loaded, 10 pages with unique titles/descriptions/H1s, no overflow.

## 2026-12-06 — Homepage: denim portrait swapped for "dad and son" (branch `homepage-dad-son`, NOT deployed)

- Owner: replace the girl in the denim jumpsuit on the homepage with Desktop `dad and son.jpg`. New photo (not a duplicate; same autumn-park session as the other family portraits), added as `public/assets/portraits/man-lifting-smiling-boy-autumn-park-family-portrait-nj.jpg` via the optimizer (4000x6000 -> 1600x2400, 724 KB, EXIF description, no GPS) with an entry in `scripts/image-descriptions.json`. Caption describes what is visible, no stated relationship (same rule as the other family photos).
- `selected-work.ts` trio row 3, slot 1: denim portrait -> new photo (same 2:3 shape, so the row still fills the width). The denim portrait stays in the Portraits gallery; the new photo is on the homepage only.
- Checked 1440 and 375: loads, 0 broken images, no overflow.
- Same day: owner asked to add the new photo to the Portraits gallery too, keeping the denim portrait there ("dont remove denim pic from that page"). Added to `src/app/photo/portraits/page.tsx` right after the man-hugging-young-boy photo (same session), so the gallery is now 19 photos and the denim portrait stays. This supersedes "new photo is on the homepage only" above. Checked 1440 and 375: new photo loads, denim present, no overflow; build passes.
- Same day: owner saw headings back in the old font in the local preview. Cause: the local dev server's Turbopack cache (`.next/dev`) was serving a stale compiled `globals.css` (still `--font-display: var(--font-playfair)`), and with Playfair no longer loaded every heading fell back to Outfit. Source and the live site were correct (live CSS checked: Anton). Restarting `next dev` alone did NOT fix it (the cache persists across restarts). Fix: stop the dev server, move `.next/dev` aside (local dev cache only, never the server's `.next`), start again; Anton back on all headings and the wordmark. If the local preview ever disagrees with `globals.css`, check the served CSS before changing code.

## 2026-12-06 (deploy) — 6b91725 live: homepage family photo + Portraits addition

- Owner said "deploy". Fast-forwarded `homepage-dad-son` into main (branch was local only), pushed, pulled + built in place on the server, PM2 online, warmed 366/366 image variants. Live: homepage Selected Work shows the new autumn family photo (denim portrait no longer on the homepage), Portraits gallery has the new photo AND still the denim portrait, headings Anton, no overflow, titles/descriptions/H1s unique.

## 2026-12-06 — Service pages work started (branch `service-pages`, nothing public changed)

- Owner brief: make service pages say what clients can book, starting with the highest priorities (small business & brand, then portraits & dogs, then video). No invented prices, policies, delivery promises or experience; unanswered details stay private; no town pages.
- The GitHub repo is PUBLIC, so owner answers and unconfirmed facts live in the gitignored `drafts/service-pages-draft.md` (added `/drafts/` to `.gitignore`). Do not copy private pricing into this file or any tracked file.
- Business direction (owner, 2026-12-06): one-time shoots (photo + video) and monthly content (two visits a month); free intro / "qualifying" call; NO guaranteed results unless a specific goal is agreed, so public copy must never promise growth, sales or reach. Numbers and the rest of the answers are in the draft. The owner is still answering the rest of priority 1.

## 2026-12-06 — Privacy scrub of tracked files (repo is PUBLIC)

- Owner asked to fix the privacy issue. Removed from tracked files: the owner's home IP history, the server's public IP (AGENT_MEMORY + rollback doc), internal business pricing and a past project fee. Moved to the gitignored `private/ops-notes.md` (`/private/` added to `.gitignore`); service-page answers stay in the gitignored `drafts/`.
- Audit of full git history: no `.env`, `.pem`, preview secret, nginx config with secret, or API keys were ever committed. The removed details are still in OLD commits; scrubbing history needs a history rewrite + force push (not done; owner's call).
- Rule going forward: never write IPs, internal prices, client fees or other private facts into tracked files; put them in `private/` or `drafts/`.

## 2026-12-06 — Git history rewritten to remove private details (force-pushed)

- Owner asked to scrub old commits too. `git filter-branch --index-filter` rewrote `AGENT_MEMORY.md` and `docs/ROLLBACK-seo-20261206.md` in every commit on all local branches and tags: IPs became `<server-ip>` / `<home-ip>`, internal pricing removed. 54 of 74 commits got new IDs (first changed: the nginx maintenance-mode commit). Verified 0 commits still contain the details; the current files did not change. Force-pushed `main` with a lease. GitHub had no PRs and no forks; the remote branch `claude/sobol-instagram-audit-o3Ogq` was never affected and was left alone.
- **Commit IDs in entries above this one are the OLD (pre-rewrite) IDs.** Old -> new map: gitignored `private/commit-map-pre-scrub.txt` (for example 9c6a86e -> da9aa28, 6b91725 -> cf52bde). The rollback doc now uses `da9aa28`.
- Server repo realigned once (`git fetch && git reset --hard origin/main`; no site files differed, so no rebuild). `git pull --ff-only` works again. The server's backups still hold old history (private, fine).
- Full pre-rewrite backup: `C:\Users\james\backups\davidsons-lens-pre-scrub-20261206.bundle` (contains the private details; keep it off GitHub).
- GitHub still serves old commits by direct ID until GitHub Support purges cached views. That request is the owner's to send; the details are in gitignored `private/github-support-purge.md`.
- Any other clone made before this rewrite must be re-cloned or reset; never push from an old clone (it would bring the old history back).

## 2026-12-06 — Business page: booking details (branch `service-pages`, NOT deployed)

- New reusable `src/components/ServiceDetails.tsx`: "What you can book" (offer cards with starting price), a practical note, "How it works" (numbered steps), "Questions", and its own inquiry button. Server-rendered. `GallerySubPage` takes an optional `details` prop, shown after the gallery in place of the generic CTA.
- `/photo/business` now shows (all owner-supplied 2026-12-06): one-time shoot from $500 (photo + video), monthly content from $1,500 a month (twice-a-month visits, at least 14 pieces per two weeks of posting), shoots at the client's location (studio/other location at the client's cost), flat $50 beyond 25 miles from Bernardsville, free 15-30 minute phone call first, previews same day/night, first finished piece in 48-72 hours, usage agreed on the call, tag/collab request, portfolio use unless NDA, no guaranteed results. Button "Book a free call" -> /contact. Prices are shown on purpose (owner: weed out people who aren't serious).
- FAQ wording was written from the owner's facts at his request; he has not explicitly approved the final wording yet.
- "25 miles from Bernardsville": the owner said "from my location"; Bernardsville is the assumed base.
- Checked 1440 and 375: Anton headings, no overflow, content in the server HTML, no em dashes; build passes.

## 2026-12-06 — Warren headshot on homepage + Portraits (branch `service-pages`, NOT deployed)

- Owner: replace the big-beard headshot on the homepage with `WARRENJPG-1` from the LaCie drive (`PHOTOGRAPHY\PEOPLE\WARREN\FINALS FOR WARREN`; the drive mounted as **F:** this time, not E:; check `Get-PSDrive` if a path is missing). Added as `public/assets/portraits/man-white-beard-flat-cap-motorcycle-field-portrait-nj.jpg` via the optimizer (5184x3456 -> 2400x1600, 289 KB, EXIF description, no GPS).
- `selected-work.ts` row 2 (single full-width standout): `outdoor-headshot-portrait-nj.jpg` -> the new photo (both wide, so the row keeps its look). The bearded headshot stays in the Portraits gallery. The new photo is also in Portraits, 2nd, before the denim portrait (gallery now 20).
- AGENTS.md pricing rule updated: business starting prices are now public by owner decision; private facts stay in `private/` / `drafts/`.
- Checked 1440 and 375: loads, 0 broken, no overflow; build passes.

## 2026-12-06 (deploy) — 8075d2e live: Business booking details + Warren portrait

- Owner said "deploy". Fast-forwarded `service-pages` into main, pushed, pulled + built in place, PM2 online, warmed 372/372 image variants. Live: `/photo/business` shows What you can book (from $500 / from $1,500 a month), How it works, Questions, "Book a free call"; headings Anton, one H1, no overflow. Homepage standout row is the Warren portrait (bearded headshot gone from the homepage, still in Portraits); Portraits has Warren, the bearded headshot and the denim portrait. Titles/descriptions/H1s still unique.
- Next on the service-pages brief: portraits & dogs (confirm the October package and how the new $50-beyond-25-miles travel rule relates to "free within 10 miles"), then video. Open questions are in `drafts/service-pages-draft.md`.
