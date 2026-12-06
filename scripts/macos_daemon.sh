#!/usr/bin/env bash
set -euo pipefail

# Cadence · 晨读 Studio — macOS 原生 LaunchAgents 后台守护与每日同步管理器
# 用法:
#   bash scripts/macos_daemon.sh install    # 安装并启动：1) Telegram 24h 语音/查词监听  2) 每日 07:10 自动同步云端新刊与 Gist 词库至 Obsidian
#   bash scripts/macos_daemon.sh status     # 查看两个守护服务的实时运行状态与最近日志
#   bash scripts/macos_daemon.sh sync-now   # 立即执行一次云端新刊拉取 + Gist 词库同步 + Obsidian 重建
#   bash scripts/macos_daemon.sh uninstall  # 停止并卸载后台守护服务

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd -P)"
LOG_DIR="${REPO_ROOT}/data/logs"
LAUNCH_DIR="${HOME}/Library/LaunchAgents"

BOT_LABEL="com.cadence.telegram-bot"
SYNC_LABEL="com.cadence.morning-sync"
BOT_PLIST="${LAUNCH_DIR}/${BOT_LABEL}.plist"
SYNC_PLIST="${LAUNCH_DIR}/${SYNC_LABEL}.plist"

F5_PY="${HOME}/.local/share/cadence/f5venv/bin/python"
if [ -x "${F5_PY}" ]; then
  PYTHON_BIN="${F5_PY}"
else
  PYTHON_BIN="$(command -v python3 || echo "/usr/bin/python3")"
fi
PATH_ENV="${HOME}/.local/share/cadence/f5venv/bin:/opt/homebrew/bin:/usr/local/bin:${HOME}/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

mkdir -p "${LOG_DIR}" "${LAUNCH_DIR}"

run_sync_now() {
  export PATH="${PATH_ENV}"
  cd "${REPO_ROOT}"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting Cadence morning sync..."

  # 1. Pull latest daily issue & MP3s published by GitHub Actions (--autostash preserves local Obsidian notes/vocab)
  git pull --rebase --autostash origin main || echo "[Warn] git pull skipped or offline"

  # 2. Pull mobile/web vocab, SRS progress & WPM records from Private Gist into Obsidian
  if grep -qE '^SYNC_GIST_ID=.+' "${REPO_ROOT}/.env" 2>/dev/null; then
    "${PYTHON_BIN}" "${REPO_ROOT}/scripts/sync_cloud.py" pull || echo "[Warn] Gist pull skipped"
  fi

  # 3. Rebuild local Obsidian 4D Vault, link voice notes & auto-upgrade any cloud issue to cloned Baritone Studio voice
  "${PYTHON_BIN}" "${REPO_ROOT}/scripts/build_day.py"

  # 4. If a newly pulled cloud issue had its audio upgraded to local Baritone Studio voice, push upgraded MP3s & marks to GitHub Pages
  if [ -n "$(git status --porcelain -- audio/ content/ archive/)" ]; then
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Detected Baritone Studio audio upgrade; syncing to GitHub Pages..."
    git add -- audio/ content/ archive/
    if ! git diff --cached --quiet; then
      git commit -m "chore(audio): auto-upgrade new issue to Chinese baritone studio voice" || true
      git push origin main || echo "[Warn] git push of upgraded baritone audio skipped"
    fi
  fi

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
  rm -f "${LOG_DIR}/telegram-bot.err.log"
  sleep 1

  launchctl bootstrap "gui/${UID_VAL}" "${BOT_PLIST}"
  launchctl bootstrap "gui/${UID_VAL}" "${SYNC_PLIST}"
  sleep 2

  # 检测 macOS TCC 桌面/文稿目录保护（仓库位于 ~/Desktop 或 ~/Documents 时 launchd 默认无读取权限）
  if grep -q "Operation not permitted" "${LOG_DIR}/telegram-bot.err.log" 2>/dev/null; then
    launchctl bootout "gui/${UID_VAL}/${BOT_LABEL}" 2>/dev/null || true
    launchctl bootout "gui/${UID_VAL}/${SYNC_LABEL}" 2>/dev/null || true
    rm -f "${BOT_PLIST}" "${SYNC_PLIST}"
    echo "⚠️ 检测到当前仓库位于 macOS TCC 受保护目录（${REPO_ROOT}），launchd 无法直接读取 ~/Desktop。"
    echo "   → 已自动切换为当前会话后台守护模式（nohup）启动 Telegram 监听！"
    echo "   💡 若需开机自启 LaunchAgent，可将仓库移至 ~/Projects/reading（非 Desktop/Documents 目录）后重新运行 install。"
    start_bg
    return 0
  fi

  echo "✅ 已安装并启动 macOS LaunchAgents 后台守护服务："
  echo "   • ${BOT_LABEL}（24h 静默监听 Telegram 查词与 60s 复述语音入库 Obsidian）"
  echo "   • ${SYNC_LABEL}（每日 07:10 自动拉取 GitHub 新刊与 Gist 词库至本地 Obsidian）"
  echo "   • 日志目录：${LOG_DIR}"
}

start_bg() {
  pkill -f "scripts/telegram_bot.py serve" 2>/dev/null || true
  sleep 1
  cd "${REPO_ROOT}"
  nohup "${PYTHON_BIN}" -u "${REPO_ROOT}/scripts/telegram_bot.py" serve >> "${LOG_DIR}/telegram-bot.log" 2>> "${LOG_DIR}/telegram-bot.err.log" < /dev/null &
  BG_PID=$!
  echo "${BG_PID}" > "${LOG_DIR}/telegram-bot.pid"
  echo "✅ Telegram 后台监听守护已启动 (PID: ${BG_PID})，日志：${LOG_DIR}/telegram-bot.log"
}

uninstall_agents() {
  UID_VAL="$(id -u)"
  launchctl bootout "gui/${UID_VAL}/${BOT_LABEL}" 2>/dev/null || true
  launchctl bootout "gui/${UID_VAL}/${SYNC_LABEL}" 2>/dev/null || true
  rm -f "${BOT_PLIST}" "${SYNC_PLIST}" "${LOG_DIR}/telegram-bot.pid"
  pkill -f "scripts/telegram_bot.py serve" 2>/dev/null || true
  echo "✅ 已停止并移除 Cadence 后台守护服务。"
}

show_status() {
  echo "=== Cadence 守护进程状态 ==="
  launchctl list | grep -E "com\.cadence\." || echo "• LaunchAgents: 未挂载"
  pgrep -fl "scripts/telegram_bot.py serve" || echo "• 后台进程 (nohup): 未运行"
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
  start)     start_bg ;;
  uninstall|stop) uninstall_agents ;;
  status)    show_status ;;
  sync-now)  run_sync_now ;;
  *)
    echo "用法: bash scripts/macos_daemon.sh {install|start|stop|uninstall|status|sync-now}"
    exit 1
    ;;
esac
