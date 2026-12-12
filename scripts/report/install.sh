#!/usr/bin/env bash
# Installs the weekly lead-sites report as a launchd job (Mondays 07:00).
# Idempotent. Remove with: scripts/report/install.sh --uninstall
set -euo pipefail

LABEL="com.ias.lead-sites-report"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DIR="$HOME/.lead-sites-report"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
if [[ "${1:-}" == "--uninstall" ]]; then
  rm -f "$PLIST"
  echo "Removed $LABEL (logs kept in $DIR)"
  exit 0
fi

mkdir -p "$DIR"
cat > "$DIR/run.sh" <<EOF
#!/usr/bin/env bash
cd "$REPO" && echo "--- \$(date)" && exec node scripts/weekly-report.mjs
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
