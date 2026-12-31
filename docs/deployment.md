# Primitive AI production deployment

[Primitive AI](https://primitive-ai.com/) serves the compiled Vite build directly through Nginx. Only the files under `/var/www/primitive-ai.com/dist` are public. The website has no dependency on a running Node or PM2 process. Development and local preview bind to loopback.

## Verify and publish

Use Node.js 22.18+ or 24+ with npm 11. Configure the SSH target and key path in the ignored `.env.deploy.local` using `.env.deploy.example`. Run these commands in the project root.

```sh
npm ci
npm audit
bash scripts/deploy-production.sh --check
bash scripts/deploy-production.sh --publish
```

The read-only check verifies the static site configuration, document root and index file. It requires identical content on disk, at the local Nginx HTTPS origin with the correct hostname, and at the public URL. An unexpected root, a symlink, an active proxy or mismatched content stops publication.

Publication runs the site and deployment tests, type checks, lint and the production build. It validates file types and paths, checks for credentials and records the SHA-256 digest of each file. The server verifies the uploaded build and checks the current release again while holding the deployment lock.

The release directory under `/var/www/primitive-ai.com/.website-releases` contains a manifest, source commit, verification logs and a `backup-dist` snapshot. This snapshot uses hard links to conserve disk space. Keep it immutable. The deployment replaces files by rename, retains older hashed assets and publishes the new entry page last. It checks seven routes, all live file hashes and public JavaScript and CSS. Failed verification restores the previous build. After success, the server removes the redundant upload archive and staging copy.

Check analytics separately using [the GA4 verification guide](analytics.md). No routine release requires a PM2 command or Nginx reload.

## Nginx configuration

The HTTPS virtual host in `/etc/nginx/sites-enabled/primitive-ai.com` includes `/etc/nginx/snippets/primitive-ai-static.conf`. The source is [hosting/primitive-ai-static.conf](../hosting/primitive-ai-static.conf). The old domain uses the same static files. Certificate issuance, renewal and DNS remain separate.

The page entry must revalidate. Hashed assets may be cached for a year. Direct application routes fall back to the entry page. Missing static assets return HTTP 404. If changing this configuration, back up the active files, validate with `nginx -t`, reload gracefully and verify both HTTPS hostnames and direct route loads.

## Restore a previous website release

Use the backup associated with the release being rolled back. Confirm the current release before restoring. Run the following on the server as the deploy user with `RELEASE` set to the verified release ID. Preserve old assets for people who still have the previous page open.

```bash
set -euo pipefail
base=/var/www/primitive-ai.com
[[ "$RELEASE" =~ ^[A-Za-z0-9_-]+$ ]]
exec 9>"$base/.website-releases/.deploy.lock"
flock -n 9
backup="$base/.website-releases/$RELEASE/backup-dist"
test -s "$backup/index.html"
rsync -ac --exclude=index.html "$backup/" "$base/dist/"
install -m 644 "$backup/index.html" "$base/dist/.index-rollback.next"
mv -f "$base/dist/.index-rollback.next" "$base/dist/index.html"
curl -fsS --compressed https://primitive-ai.com/ | cmp - "$backup/index.html"
```

Run the read-only deployment check again and verify the restored routes in a browser.
