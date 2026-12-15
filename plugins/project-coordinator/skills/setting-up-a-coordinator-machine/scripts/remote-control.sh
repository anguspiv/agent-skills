#!/usr/bin/env bash
# Turn Claude Code Remote Control on or off as a login agent on macOS, so
# Claude Projects (desktop, claude.ai, phone) can run threads on this Mac.
#
# usage: remote-control.sh on [repo-folder] | off | status
set -euo pipefail

LABEL="com.anguspiv.claude-remote-control"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG="$HOME/Library/Logs/claude-remote-control.log"
MANAGED="/Library/Application Support/ClaudeCode/managed-settings.json"
DOMAIN="gui/$(id -u)"

die() { echo "remote-control: $*" >&2; exit 1; }

[[ "$(uname -s)" == "Darwin" ]] || die "this script is for macOS"

xml_escape() {
  local s=$1
  s=${s//&/&amp;}; s=${s//</&lt;}; s=${s//>/&gt;}
  printf '%s' "$s"
}

case "${1:-status}" in
  on)
    dir="${2:-$PWD}"
    dir="$(cd "$dir" && pwd)" || die "no such folder: ${2:-$PWD}"
    git -C "$dir" rev-parse --is-inside-work-tree >/dev/null 2>&1 \
      || die "$dir is not a git repository (worktree spawn mode needs one)"
    claude_bin="$(command -v claude)" || die "claude is not on PATH"
    if [[ -f "$MANAGED" ]] && grep -qi 'remote' "$MANAGED"; then
      die "managed settings mention Remote Control; check $MANAGED with your admin first"
    fi
    name="$(hostname -s)"
    mkdir -p "$(dirname "$PLIST")" "$(dirname "$LOG")"
    cat >"$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$(xml_escape "$claude_bin")</string>
    <string>remote-control</string>
    <string>--spawn</string><string>worktree</string>
    <string>--name</string><string>$(xml_escape "$name")</string>
  </array>
  <key>WorkingDirectory</key><string>$(xml_escape "$dir")</string>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>$(xml_escape "$PATH")</string></dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$(xml_escape "$LOG")</string>
  <key>StandardErrorPath</key><string>$(xml_escape "$LOG")</string>
</dict>
</plist>
EOF
    launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
    launchctl bootstrap "$DOMAIN" "$PLIST"
    echo "Remote Control is on for $dir as \"$name\". Log: $LOG"
    echo "Keep the Mac awake: System Settings > Energy > Prevent automatic sleeping."
    ;;
  off)
    launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
    rm -f "$PLIST"
    echo "Remote Control is off."
    ;;
  status)
    if launchctl print "$DOMAIN/$LABEL" >/dev/null 2>&1; then
      echo "on"; tail -n 5 "$LOG" 2>/dev/null || true
    else
      echo "off"
    fi
    ;;
  *) die "usage: remote-control.sh on [repo-folder] | off | status" ;;
esac
