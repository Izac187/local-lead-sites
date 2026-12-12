#!/usr/bin/env bash
# Installs the monthly off-site brief as a launchd job (1st of the month, 08:00). It runs from
# its own clone of origin/main at ~/.lead-sites/repo.
# Idempotent. Remove with: scripts/offsite/install.sh --uninstall
set -euo pipefail

LABEL="com.ias.lead-sites-offsite"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DIR="$HOME/.lead-sites"
CLONE="$DIR/repo"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
if [[ "${1:-}" == "--uninstall" ]]; then
  rm -f "$PLIST"
  echo "Removed $LABEL (history and log kept in $DIR)"
  exit 0
fi

mkdir -p "$DIR"
[[ -d "$CLONE/.git" ]] || git clone -q "$(git -C "$REPO" remote get-url origin)" "$CLONE"
git -C "$CLONE" pull -q --ff-only
[[ -f "$CLONE/scripts/offsite-brief.mjs" ]] || { echo "origin/main has no scripts/offsite-brief.mjs yet; merge it first"; exit 1; }

# Pull main, then draft the brief. Research needs no packages installed.
cat > "$DIR/offsite-run.sh" <<EOF
#!/usr/bin/env bash
cd "$CLONE" || exit 1
git pull -q --ff-only 2>/dev/null
exec node scripts/offsite-brief.mjs
EOF
chmod +x "$DIR/offsite-run.sh"

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/bash</string><string>$DIR/offsite-run.sh</string></array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>HOME</key><string>$HOME</string>
    <key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string>
  </dict>
  <key>StartCalendarInterval</key>
  <dict><key>Day</key><integer>1</integer><key>Hour</key><integer>8</integer><key>Minute</key><integer>0</integer></dict>
  <key>StandardOutPath</key><string>$DIR/offsite.log</string>
  <key>StandardErrorPath</key><string>$DIR/offsite.log</string>
</dict>
</plist>
EOF

launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Installed $LABEL: 1st of each month 08:00, log at $DIR/offsite.log"
echo "Run now: launchctl kickstart gui/$(id -u)/$LABEL"
