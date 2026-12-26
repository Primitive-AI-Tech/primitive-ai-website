#!/usr/bin/env bash
# Use from the owner's local terminal. Never put actual SSH values in Git.
set -euo pipefail
cd "$(dirname "$0")/.."
mode="${1:---check}"
if [[ "$mode" != --check && "$mode" != --publish ]]; then
  echo "Usage: bash scripts/deploy-production.sh [--check|--publish]" >&2
  exit 2
fi
[[ -r .env.deploy.local ]] || { echo "Copy .env.deploy.example to .env.deploy.local and configure access." >&2; exit 2; }
# shellcheck disable=SC1091
source .env.deploy.local
server="${PRAI_DEPLOY_SERVER:?Configure PRAI_DEPLOY_SERVER}"
key="${PRAI_SSH_KEY:?Configure PRAI_SSH_KEY}"
[[ -r "$key" ]] || { echo "Configured SSH identity is not readable." >&2; exit 2; }
ssh_opts=(-i "$key" -o BatchMode=yes -o ConnectTimeout=10)
# Verify an actual online Vite preview process by matching its built entry
# with BOTH the listening origin and public HTTPS domain. Names may differ
# from the repository's PM2 example. Overrides are assertions, never bypasses.
pm2_name="${PRAI_PM2_NAME:-auto}"
app_dir="${PRAI_APP_DIR:-auto}"
app_port="${PRAI_APP_PORT:-auto}"
[[ "$pm2_name" =~ ^[a-zA-Z0-9._-]+$ ]] || { echo "Invalid PM2 name assertion" >&2; exit 2; }
[[ "$app_dir" == auto || "$app_dir" =~ ^/[a-zA-Z0-9._/-]+$ ]] || { echo "Invalid app directory assertion" >&2; exit 2; }
[[ "$app_port" == auto || "$app_port" =~ ^[0-9]{1,5}$ ]] || { echo "Invalid app port assertion" >&2; exit 2; }
if ! preflight=$(ssh "${ssh_opts[@]}" "$server" node --input-type=commonjs - "$pm2_name" "$app_dir" "$app_port" < scripts/discover-production.cjs); then
  echo "Preflight failed; no production files changed. Share the sanitized process diagnostics above." >&2
  exit 1
fi
cwd=$(printf '%s\n' "$preflight" | sed -n '1p')
previous_hash=$(printf '%s\n' "$preflight" | sed -n '2p')
detected_name=$(printf '%s\n' "$preflight" | sed -n '3p')
detected_port=$(printf '%s\n' "$preflight" | sed -n '4p')
[[ "$previous_hash" =~ ^[a-f0-9]{64}$ ]] || { echo "Invalid preflight hash" >&2; exit 1; }
[[ "$cwd" =~ ^/[a-zA-Z0-9._/-]+$ && "$cwd" != / && "$cwd" != *"/../"* ]] || { echo "Invalid detected working directory" >&2; exit 1; }
[[ "$detected_name" =~ ^[a-zA-Z0-9._-]+$ && "$detected_port" =~ ^[0-9]{1,5}$ ]] || { echo "Invalid process discovery result" >&2; exit 1; }
echo "Verified PM2 process: $detected_name (port $detected_port)"
echo "Detected application directory: $cwd"
[[ "$mode" == --publish ]] || exit 0

npm run test:site
node --test tests/deploy-discovery.test.cjs
npm run typecheck
npm run lint -- --quiet
npm run build
# Finder metadata must not be shipped publicly.
find dist -name .DS_Store -type f -delete
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
release="$(date -u +%Y%m%dT%H%M%SZ)-$(git rev-parse --short HEAD)-$(shasum -a 256 dist/index.html | cut -c1-12)"
base="$cwd/.website-releases"
remote="$base/$release"
python3 - "$stage/public-manifest.sha256" <<'PY'
from pathlib import Path
import hashlib, re, sys
root=Path("dist")
patterns=[rb"-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----", rb"AKIA[A-Z0-9]{16}", rb"gh[pousr]_[a-zA-Z0-9]{30,}"]
allowed={".html",".js",".css",".woff",".woff2",".png",".jpg",".jpeg",".webp",".ico",".svg",".txt"}
with open(sys.argv[1],"w") as manifest:
    for p in sorted(root.rglob("*")):
        if p.is_symlink(): raise SystemExit("Unexpected symlink in artifact")
        if not p.is_file(): continue
        name=p.relative_to(root).as_posix()
        if not re.fullmatch(r"[a-zA-Z0-9._/-]+",name) or any(part.startswith(".") for part in p.relative_to(root).parts) or p.suffix.lower() not in allowed:
            raise SystemExit("Unexpected public artifact path/type: "+name)
        data=p.read_bytes()
        if any(re.search(pattern,data) for pattern in patterns): raise SystemExit("Possible credential in public artifact: "+name)
        manifest.write(hashlib.sha256(data).hexdigest()+"  "+name+"\n")
PY
COPYFILE_DISABLE=1 tar -C dist -czf "$stage/site.tar.gz" .
{
  printf 'Source commit: %s\n' "$(git rev-parse HEAD)"
  if [[ -z "$(git status --porcelain)" ]]; then echo 'Working tree: clean'; else echo 'Working tree: includes local changes'; fi
  printf 'Release ID: %s\n' "$release"
  printf 'Public entry SHA256: %s\n' "$(shasum -a 256 dist/index.html | cut -d' ' -f1)"
} > "$stage/release.txt"
ssh "${ssh_opts[@]}" "$server" "umask 077; mkdir -p '$base'; mkdir '$remote'"
scp "${ssh_opts[@]}" "$stage/site.tar.gz" "$stage/public-manifest.sha256" "$stage/release.txt" "$server:$remote/"
ssh "${ssh_opts[@]}" "$server" bash -s -- "$cwd" "$base" "$remote" "$previous_hash" "$detected_port" <<'REMOTE'
set -euo pipefail
cwd=$1; base=$2; release=$3; expected_previous=$4; port=$5; live="$cwd/dist"
mkdir "$release/site"
tar -xzf "$release/site.tar.gz" -C "$release/site"
(cd "$release/site" && sha256sum -c "$release/public-manifest.sha256" > "$release/staged-verification.txt")
test -f "$release/site/index.html"
exec 9>"$base/.deploy.lock"
flock -n 9
test -f "$live/index.html"
test ! -L "$live"
# Reconfirm the live target under lock, ensuring a new release has not
# been staged over a different root or a changed proxy.
previous=$(sha256sum "$live/index.html" | awk '{print $1}')
old_public=$(curl -fsS --compressed --max-time 20 https://primitive-ai.com/ | sha256sum | awk '{print $1}')
old_origin=$(curl -fsS --compressed --max-time 20 -H 'Host: primitive-ai.com' "http://127.0.0.1:$port/" | sha256sum | awk '{print $1}')
[[ "$previous" == "$old_public" && "$previous" == "$expected_previous" && "$previous" == "$old_origin" ]] || { echo "Live release changed since preflight; rerun the deployment." >&2; exit 1; }
mkdir "$release/backup-dist"
cp -a "$live/." "$release/backup-dist/"
# The SPA has content-hashed bundles. Public images/fonts may have fixed
# names: copy individual files atomically, retaining old hashed assets.
# Reject changed non-media shared URLs to avoid inconsistent code/data.
while IFS= read -r line; do
  path="${line#*  }"
  [[ "$path" != index.html ]] || continue
  [[ ! -L "$live/$path" ]] || { echo "Unexpected live symlink: $path" >&2; exit 1; }
  if [[ -f "$live/$path" ]] && ! cmp -s "$live/$path" "$release/site/$path"; then
    case "$path" in
      *.png|*.jpg|*.JPG|*.jpeg|*.webp|*.ico|*.svg|*.woff|*.woff2|robots.txt) ;;
      *) echo "Changed shared non-media asset, manual release required: $path" >&2; exit 1 ;;
    esac
  fi
done < "$release/public-manifest.sha256"
rollback() {
  echo "Release verification failed; restoring the previous website." >&2
  rsync -a --exclude=index.html "$release/backup-dist/" "$live/"
  cp "$release/backup-dist/index.html" "$live/.index-rollback.next"
  mv -f "$live/.index-rollback.next" "$live/index.html"
  restored=$(curl -fsS --compressed --max-time 20 https://primitive-ai.com/ | sha256sum | awk '{print $1}')
  [[ "$restored" == "$previous" ]] && echo "Previous public entry restored and verified." >&2
}
# rsync's default temporary-file rename prevents partially written assets.
# Never delete old hashed assets still used by visitors.
if ! rsync -a --exclude=index.html "$release/site/" "$live/"; then rollback; exit 1; fi
if ! (cp "$release/site/index.html" "$live/.index-release.next" && mv -f "$live/.index-release.next" "$live/index.html"); then rollback; exit 1; fi
expected=$(sha256sum "$release/site/index.html" | awk '{print $1}')
verify() {
  origin=$(curl -fsS --compressed --max-time 20 -H 'Host: primitive-ai.com' "http://127.0.0.1:$port/" | sha256sum | awk '{print $1}') || return 1
  [[ "$origin" == "$expected" ]] || return 1
  for route in / /products /services /about /update /contact /privacy; do
    actual=$(curl -fsS --compressed --max-time 20 "https://primitive-ai.com$route" | sha256sum | awk '{print $1}') || return 1
    [[ "$actual" == "$expected" ]] || return 1
  done
  # Verify on-disk files and public JS/CSS, which catches accidental SPA fallbacks.
  (cd "$live" && sha256sum -c "$release/public-manifest.sha256" > "$release/live-files-verification.txt") || return 1
  while IFS= read -r line; do
    path="${line#*  }"
    case "$path" in *.js|*.css)
      digest="${line%%  *}"
      actual=$(curl -fsS --compressed --max-time 20 "https://primitive-ai.com/$path" | sha256sum | awk '{print $1}') || return 1
      [[ "$actual" == "$digest" ]] || return 1
      ;;
    esac
  done < "$release/public-manifest.sha256"
}
if ! verify; then rollback; exit 1; fi
printf 'Verified entry: %s\n' "$expected" > "$release/public-verification.txt"
date -u +%FT%TZ > "$release/deployed-at.txt"
echo "Published and verified: https://primitive-ai.com/"
echo "Release: $release"
echo "PM2 process and Nginx configuration unchanged."
REMOTE
