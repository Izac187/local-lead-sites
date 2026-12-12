#!/usr/bin/env bash
# Installs the weekly content pipeline as a launchd job (Mondays 07:30, after the
# 07:00 report). The job runs from its own clone of origin/main at ~/.lead-sites/repo.
# Idempotent. Remove with: scripts/content/install.sh --uninstall
set -euo pipefail

LABEL="com.ias.lead-sites-content"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DIR="$HOME/.lead-sites"
CLONE="$DIR/repo"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
if [[ "${1:-}" == "--uninstall" ]]; then
  rm -f "$PLIST"
  echo "Removed $LABEL (clone and log kept in $DIR)"
  exit 0
fi

mkdir -p "$DIR"
[[ -d "$CLONE/.git" ]] || git clone -q "$(git -C "$REPO" remote get-url origin)" "$CLONE"
git -C "$CLONE" pull -q --ff-only
[[ -f "$CLONE/scripts/content-pipeline.mjs" ]] || { echo "origin/main has no scripts/content-pipeline.mjs yet; merge it first"; exit 1; }

# Pull main, reinstall packages only when the lockfile changed, then run.
cat > "$DIR/content-run.sh" <<EOF
#!/usr/bin/env bash
cd "$CLONE" && echo "--- \$(date)" && git pull -q --ff-only || exit 1
[[ node_modules/.package-lock.json -nt package-lock.json ]] || npm ci --silent || exit 1
exec node scripts/content-pipeline.mjs
EOF
chmod +x "$DIR/content-run.sh"

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/bash</string><string>$DIR/content-run.sh</string></array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>HOME</key><string>$HOME</string>
    <key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string>
  </dict>
  <key>StartCalendarInterval</key>
  <dict><key>Weekday</key><integer>1</integer><key>Hour</key><integer>7</integer><key>Minute</key><integer>30</integer></dict>
  <key>StandardOutPath</key><string>$DIR/content.log</string>
  <key>StandardErrorPath</key><string>$DIR/content.log</string>
</dict>
</plist>
EOF

launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Installed $LABEL: Mondays 07:30, log at $DIR/content.log"
echo "Run now: launchctl kickstart gui/$(id -u)/$LABEL"
