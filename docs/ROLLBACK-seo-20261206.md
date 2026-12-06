# Rollback: SEO homepage text (branch `seo-homepage-text`, 2026-12-06)

## What changes on deploy

- `src/app/page.tsx`: homepage wrapped in `<main>`; new "Photography and video in northern New
  Jersey" section (descriptive text + links to the six service pages) between the intro and the
  contact invitation.
- `src/lib/text-link.ts` (new): shared inline-link style, now used by `GallerySubPage.tsx` too.
- No nginx, Cloudflare, URL, redirect or metadata changes.

## Known-good state before the change

- Production commit: `9c6a86e` (local tag `pre-seo-20261206`).
- Private backup on the server (outside the web root, `chmod 700`, files `600`):
  `/home/ubuntu/backups/seo-20261206/`
  - `deployed-commit.txt`: the commit that was live (`9c6a86e…`)
  - `next-build.tgz`: the live `.next` build (cache excluded)
  - `repo-at-deploy.bundle`: git bundle of the deployed history
  - `nginx-davidsons-lens.conf`: the live nginx site config (contains the preview secret, keep private)

## Rollback, fast (no rebuild, about 10 seconds of restart)

```bash
ssh -i <key> ubuntu@<server-ip>
cd ~/davidsons-lens
git checkout 9c6a86e -- .          # or: git reset --hard 9c6a86e (only if nothing else changed)
tar -xzf /home/ubuntu/backups/seo-20261206/next-build.tgz   # restores the old .next in place
pm2 restart davidsons-lens
```

Then check `curl -s https://davidsonslens.com/ | grep -c services-heading` returns 0.
Do not `rm -rf .next` first (site would be down during the restore).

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
