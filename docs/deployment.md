# Primitive AI production deployment

Production is https://primitive-ai.com/. The read-only preflight discovers the running Vite preview process and its listening port, then verifies that the server’s built entry matches both the local origin and the public HTTPS site. The December 26, 2026 preflight confirmed that match. Keep SSH settings in the ignored `.env.deploy.local` file.

Run locally from this repository:

```sh
bash scripts/deploy-production.sh --check
bash scripts/deploy-production.sh --publish
```

The first command makes no production file changes: it discovers an online Vite preview process using its actual command, working directory, process-tree listening ports (or explicit/configured preview port if process socket metadata is unavailable), and static dist root. It verifies that both the local origin and public HTTPS body match the entry hash, rejects ambiguous candidates, and displays the detected process, directory and port. If any assertion fails, stop and inspect the actual runtime / reverse proxy. To configure a different approved identity, copy `.env.deploy.example` to the ignored `.env.deploy.local` and fill its fields without sharing private credentials. Optionally assert the expected directory in PRAI_APP_DIR, process in PRAI_PM2_NAME, or port in PRAI_APP_PORT. These assertions never bypass content checks. If no candidate matches, the script prints sanitized PM2 names, states, directories and rejection reasons, not PM2 environment variables.

Publishing reruns tests/typecheck/lint/build, removes Finder metadata from the generated artifact, scans and hashes the public files, uploads only that artifact plus a release manifest, then verifies staged files. It checks the initial live digest again under a release lock, backs up dist, syncs compatible assets before atomically replacing index.html, and leaves the running PM2/Nginx configuration alone. Changed fixed-name non-media assets fail preflight instead of being overwritten; changed fixed-name media may appear in already-open sessions. Older hashed bundles remain available. All on-disk hashes, seven public route entries and public JS/CSS hashes are verified; failed verification restores the backup. Releases and rollback backups are stored outside the public document root in the application directory's .website-releases folder.

A successful run prints the release ID and backup location. Afterward complete the actual GA4 receipt checks in [analytics.md](analytics.md). The actual frontend rendering and GA4 receipt are separate from artifact checks. Do not implicitly change DNS, TLS, PM2 boot config or other applications.

The December 16, 2026 analytics re-audit passed its local checks; read-only SSH target discovery still failed with `Operation not permitted` before any production changes. Deployment was not executed by the restricted execution environment. On December 17, 2026, the owner reported successful deployment, and the public HTTPS browser loaded the matching local build entry asset `/assets/index-BK430K-t.js` on the live website. All seven canonical routes rendered and GA4 Realtime received the custom events and readable section/duration parameters; see [analytics.md](analytics.md). Remote byte hashes, process identity and rollback location were not independently rechecked from this environment.
