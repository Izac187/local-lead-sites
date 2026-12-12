#!/usr/bin/env bash
# Installs the health watchdog as a launchd job (every 15 minutes). The job runs from
# its own clone of origin/main at ~/.lead-sites/repo.
# Idempotent. Remove with: scripts/watchdog/install.sh --uninstall
set -euo pipefail

LABEL="com.ias.lead-sites-watchdog"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DIR="$HOME/.lead-sites"
CLONE="$DIR/repo"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
if [[ "${1:-}" == "--uninstall" ]]; then
  rm -f "$PLIST"
  echo "Removed $LABEL (state and log kept in $DIR)"
  exit 0
fi

mkdir -p "$DIR"
[[ -d "$CLONE/.git" ]] || git clone -q "$(git -C "$REPO" remote get-url origin)" "$CLONE"
git -C "$CLONE" pull -q --ff-only
[[ -f "$CLONE/scripts/watchdog.mjs" ]] || { echo "origin/main has no scripts/watchdog.mjs yet; merge it first"; exit 1; }
[[ -f "$DIR/watchdog.env" ]] || echo "Note: $DIR/watchdog.env (WATCHDOG_TOKEN) is missing; the lead-delivery check will be skipped"

# A failed pull (offline, GitHub down) must not stop the checks: run what is there.
cat > "$DIR/watchdog-run.sh" <<EOF
#!/usr/bin/env bash
cd "$CLONE" || exit 1
git pull -q --ff-only 2>/dev/null
exec node scripts/watchdog.mjs
EOF
chmod +x "$DIR/watchdog-run.sh"

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/bash</string><string>$DIR/watchdog-run.sh</string></array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>HOME</key><string>$HOME</string>
    <key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string>
  </dict>
  <key>StartInterval</key><integer>900</integer>
  <key>StandardOutPath</key><string>$DIR/watchdog.log</string>
  <key>StandardErrorPath</key><string>$DIR/watchdog.log</string>
</dict>
</plist>
EOF

launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Installed $LABEL: every 15 minutes, log at $DIR/watchdog.log"
echo "Run now: launchctl kickstart gui/$(id -u)/$LABEL"
