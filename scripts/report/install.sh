#!/usr/bin/env bash
# Installs the weekly lead-sites report as a launchd job (Mondays 07:00).
# The job runs from its own clone of origin/main at ~/.lead-sites/repo, so the branch
# checked out in your working copy never affects it.
# Idempotent. Remove with: scripts/report/install.sh --uninstall
set -euo pipefail

LABEL="com.ias.lead-sites-report"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DIR="$HOME/.lead-sites-report"
CLONE="$HOME/.lead-sites/repo"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
if [[ "${1:-}" == "--uninstall" ]]; then
  rm -f "$PLIST"
  echo "Removed $LABEL (logs kept in $DIR)"
  exit 0
fi

mkdir -p "$DIR"
[[ -d "$CLONE/.git" ]] || git clone -q "$(git -C "$REPO" remote get-url origin)" "$CLONE"
git -C "$CLONE" pull -q --ff-only
[[ -f "$CLONE/scripts/weekly-report.mjs" ]] || { echo "origin/main has no scripts/weekly-report.mjs yet; merge it first"; exit 1; }
cat > "$DIR/run.sh" <<EOF
#!/usr/bin/env bash
cd "$CLONE" && echo "--- \$(date)" && git pull -q --ff-only && exec node scripts/weekly-report.mjs
EOF
chmod +x "$DIR/run.sh"

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/bash</string><string>$DIR/run.sh</string></array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>HOME</key><string>$HOME</string>
    <key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string>
  </dict>
  <key>StartCalendarInterval</key>
  <dict><key>Weekday</key><integer>1</integer><key>Hour</key><integer>7</integer><key>Minute</key><integer>0</integer></dict>
  <key>StandardOutPath</key><string>$DIR/report.log</string>
  <key>StandardErrorPath</key><string>$DIR/report.log</string>
</dict>
</plist>
EOF

launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Installed $LABEL: Mondays 07:00, log at $DIR/report.log"
echo "Run now: launchctl kickstart gui/$(id -u)/$LABEL"
