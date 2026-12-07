# Rollback: SEO homepage text (branch `seo-homepage-text`, 2026-12-06)

## What changes on deploy

- `src/app/page.tsx`: homepage wrapped in `<main>`; new "Photography and video in northern New
  Jersey" section (descriptive text + links to the six service pages) between the intro and the
  contact invitation.
- `src/lib/text-link.ts` (new): shared inline-link style, now used by `GallerySubPage.tsx` too.
- No nginx, Cloudflare, URL, redirect or metadata changes.

## Known-good state before the change

- Production commit: `da9aa28` (local tag `pre-seo-20261206`). It was `9c6a86e` before the 2026-12-06 history rewrite; same files.
- Private backup on the server (outside the web root, `chmod 700`, files `600`):
  `/home/ubuntu/backups/seo-20261206/`
  - `deployed-commit.txt`: the commit that was live (`9c6a86e…`, which is `da9aa28` after the history rewrite)
  - `next-build.tgz`: the live `.next` build (cache excluded)
  - `repo-at-deploy.bundle`: git bundle of the deployed history
  - `nginx-davidsons-lens.conf`: the live nginx site config (contains the preview secret, keep private)

## Rollback, fast (no rebuild, about 10 seconds of restart)

```bash
ssh -i <key> ubuntu@<server-ip>   # IP in the gitignored private/ops-notes.md
cd ~/davidsons-lens
git reset --hard da9aa28           # source back to the known-good commit
mv .next .next-seo-failed && tar -xzf /home/ubuntu/backups/seo-20261206/next-build.tgz && pm2 restart davidsons-lens
```

The `mv` + extract + restart takes a few seconds; requests in that window may fail. `.next/cache`
(optimized images) is not in the tarball; copy it back with `cp -a .next-seo-failed/cache .next/`
before the restart, or warm the image variants afterwards.

Then check `curl -s https://davidsonslens.com/ | grep -c services-heading` returns 0.
Do not `rm -rf .next` and rebuild as a rollback (site would be down for the whole build).
Delete `.next-seo-failed` once the rollback is confirmed.

## Rollback, clean (via git)

```bash
# locally
git revert <merge-or-commit-of-seo-homepage-text>   # on main
git push
# server
cd ~/davidsons-lens && git pull && npm run build && pm2 restart davidsons-lens
```

## nginx (unchanged by this work, restore only if needed)

```bash
sudo cp /home/ubuntu/backups/seo-20261206/nginx-davidsons-lens.conf /etc/nginx/sites-available/davidsons-lens
sudo nginx -t && sudo systemctl reload nginx
```

Remove the backup folder once the change has been live and accepted for a while.
