#!/usr/bin/env bash
set -euo pipefail

# Cadence · 晨读 Studio — macOS 原生 LaunchAgents 后台守护与每日同步管理器
# 用法:
#   bash scripts/macos_daemon.sh install    # 安装并启动：1) Telegram 24h 语音/查词监听  2) 每日 07:10 自动同步云端新刊与 Gist 词库至 Obsidian
#   bash scripts/macos_daemon.sh status     # 查看两个守护服务的实时运行状态与最近日志
#   bash scripts/macos_daemon.sh sync-now   # 立即执行一次云端新刊拉取 + Gist 词库同步 + Obsidian 重建
#   bash scripts/macos_daemon.sh uninstall  # 停止并卸载后台守护服务

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
LOG_DIR="${REPO_ROOT}/data/logs"
LAUNCH_DIR="${HOME}/Library/LaunchAgents"

BOT_LABEL="com.cadence.telegram-bot"
SYNC_LABEL="com.cadence.morning-sync"
BOT_PLIST="${LAUNCH_DIR}/${BOT_LABEL}.plist"
SYNC_PLIST="${LAUNCH_DIR}/${SYNC_LABEL}.plist"

PYTHON_BIN="$(command -v python3 || echo "/usr/bin/python3")"
PATH_ENV="/opt/homebrew/bin:/usr/local/bin:${HOME}/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

mkdir -p "${LOG_DIR}" "${LAUNCH_DIR}"

run_sync_now() {
  export PATH="${PATH_ENV}"
  cd "${REPO_ROOT}"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting Cadence morning sync..."

  # 1. Pull latest daily issue & MP3s published by GitHub Actions (only if working tree is clean on tracked files)
  if git diff --quiet && git diff --cached --quiet; then
    git pull --ff-only origin main || echo "[Warn] git pull skipped or offline"
  else
    echo "[Info] Local workspace has uncommitted changes; skipping git pull --ff-only."
  fi

  # 2. Pull mobile/web vocab, SRS progress & WPM records from Private Gist into Obsidian
  if grep -qE '^SYNC_GIST_ID=.+' "${REPO_ROOT}/.env" 2>/dev/null; then
    "${PYTHON_BIN}" "${REPO_ROOT}/scripts/sync_cloud.py" pull || echo "[Warn] Gist pull skipped"
  fi

  # 3. Rebuild local Obsidian 4D Vault & link any unlinked voice notes
  "${PYTHON_BIN}" "${REPO_ROOT}/scripts/build_day.py"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Cadence sync complete."
}

install_agents() {
  cat > "${BOT_PLIST}" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${BOT_LABEL}</string>
  <key>WorkingDirectory</key>
  <string>${REPO_ROOT}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>${PATH_ENV}</string>
    <key>PYTHONUNBUFFERED</key>
    <string>1</string>
  </dict>
  <key>ProgramArguments</key>
  <array>
    <string>${PYTHON_BIN}</string>
    <string>-u</string>
    <string>${REPO_ROOT}/scripts/telegram_bot.py</string>
    <string>serve</string>
  </array>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>ThrottleInterval</key>
  <integer>10</integer>
  <key>StandardOutPath</key>
  <string>${LOG_DIR}/telegram-bot.log</string>
  <key>StandardErrorPath</key>
  <string>${LOG_DIR}/telegram-bot.err.log</string>
</dict>
</plist>
EOF

  cat > "${SYNC_PLIST}" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${SYNC_LABEL}</string>
  <key>WorkingDirectory</key>
  <string>${REPO_ROOT}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>${PATH_ENV}</string>
  </dict>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/bash</string>
    <string>${REPO_ROOT}/scripts/macos_daemon.sh</string>
    <string>sync-now</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key>
    <integer>7</integer>
    <key>Minute</key>
    <integer>10</integer>
  </dict>
  <key>StandardOutPath</key>
  <string>${LOG_DIR}/morning-sync.log</string>
  <key>StandardErrorPath</key>
  <string>${LOG_DIR}/morning-sync.err.log</string>
</dict>
</plist>
EOF

  UID_VAL="$(id -u)"
  launchctl bootout "gui/${UID_VAL}/${BOT_LABEL}" 2>/dev/null || true
  launchctl bootout "gui/${UID_VAL}/${SYNC_LABEL}" 2>/dev/null || true
  # 清理任何手动遗留的 telegram_bot.py serve 进程，避免 Telegram getUpdates 409 冲突
  pkill -f "scripts/telegram_bot.py serve" 2>/dev/null || true
  sleep 1

  launchctl bootstrap "gui/${UID_VAL}" "${BOT_PLIST}"
  launchctl bootstrap "gui/${UID_VAL}" "${SYNC_PLIST}"

  echo "✅ 已安装并启动 macOS 后台守护服务："
  echo "   • ${BOT_LABEL}（24h 静默监听 Telegram 查词与 60s 复述语音入库 Obsidian）"
  echo "   • ${SYNC_LABEL}（每日 07:10 自动拉取 GitHub 新刊与 Gist 词库至本地 Obsidian）"
  echo "   • 日志目录：${LOG_DIR}"
}

uninstall_agents() {
  UID_VAL="$(id -u)"
  launchctl bootout "gui/${UID_VAL}/${BOT_LABEL}" 2>/dev/null || true
  launchctl bootout "gui/${UID_VAL}/${SYNC_LABEL}" 2>/dev/null || true
  rm -f "${BOT_PLIST}" "${SYNC_PLIST}"
  echo "✅ 已停止并移除 Cadence 后台守护服务。"
}

show_status() {
  echo "=== Cadence LaunchAgents 状态 ==="
  launchctl list | grep -E "com\.cadence\." || echo "（当前未安装或未运行）"
  echo ""
  if [ -f "${LOG_DIR}/telegram-bot.log" ]; then
    echo "--- telegram-bot.log (最近 5 行) ---"
    tail -n 5 "${LOG_DIR}/telegram-bot.log"
  fi
  if [ -f "${LOG_DIR}/morning-sync.log" ]; then
    echo "--- morning-sync.log (最近 5 行) ---"
    tail -n 5 "${LOG_DIR}/morning-sync.log"
  fi
}

ACTION="${1:-status}"
case "${ACTION}" in
  install)   install_agents ;;
  uninstall) uninstall_agents ;;
  status)    show_status ;;
  sync-now)  run_sync_now ;;
  *)
    echo "用法: bash scripts/macos_daemon.sh {install|uninstall|status|sync-now}"
    exit 1
    ;;
esac
