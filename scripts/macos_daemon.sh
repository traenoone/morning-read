#!/usr/bin/env bash
set -euo pipefail

# Cadence · 晨读 Studio — macOS 原生 LaunchAgents 后台守护与每日同步管理器
# 用法:
#   bash scripts/macos_daemon.sh install        # 安装并启动：1) Telegram 24h 监听  2) 每日 08:15 云端准点触发看门狗  3) 每日 08:25 同步新刊与词库至 Obsidian
#   bash scripts/macos_daemon.sh status         # 查看三个守护服务的实时运行状态与最近日志
#   bash scripts/macos_daemon.sh trigger-cloud  # 立即检查云端今日是否已推，未推则秒级派发 workflow_dispatch
#   bash scripts/macos_daemon.sh sync-now       # 立即执行一次云端新刊拉取 + Gist 词库同步 + Obsidian 重建
#   bash scripts/macos_daemon.sh uninstall      # 停止并卸载后台守护服务

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd -P)"
LOG_DIR="${REPO_ROOT}/data/logs"
LAUNCH_DIR="${HOME}/Library/LaunchAgents"

BOT_LABEL="com.cadence.telegram-bot"
TRIGGER_LABEL="com.cadence.morning-trigger"
SYNC_LABEL="com.cadence.morning-sync"
BOT_PLIST="${LAUNCH_DIR}/${BOT_LABEL}.plist"
TRIGGER_PLIST="${LAUNCH_DIR}/${TRIGGER_LABEL}.plist"
SYNC_PLIST="${LAUNCH_DIR}/${SYNC_LABEL}.plist"

F5_PY="${HOME}/.local/share/cadence/f5venv/bin/python"
if [ -x "${F5_PY}" ]; then
  PYTHON_BIN="${F5_PY}"
else
  PYTHON_BIN="$(command -v python3 || echo "/usr/bin/python3")"
fi
PATH_ENV="${HOME}/.local/share/cadence/f5venv/bin:/opt/homebrew/bin:/usr/local/bin:${HOME}/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

mkdir -p "${LOG_DIR}" "${LAUNCH_DIR}"

wait_for_network() {
  local max_wait="${1:-60}"
  local elapsed=0
  while [ "${elapsed}" -lt "${max_wait}" ]; do
    if curl -sfI --max-time 4 "https://api.github.com" >/dev/null 2>&1; then
      return 0
    fi
    sleep 3
    elapsed=$((elapsed + 3))
  done
  return 1
}

resolve_gh_repo() {
  local remote_url
  remote_url="$(git -C "${REPO_ROOT}" remote get-url origin 2>/dev/null || true)"
  if [[ "${remote_url}" =~ github\.com[:/]([^/]+/[^/.]+)(\.git)?$ ]]; then
    echo "${BASH_REMATCH[1]}"
  else
    echo "traenoone/morning-read"
  fi
}

run_trigger_cloud() {
  export PATH="${PATH_ENV}"
  cd "${REPO_ROOT}"
  local today_hkt
  today_hkt="$(TZ=Asia/Hong_Kong date +%Y-%m-%d)"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Checking cloud workflow status for ${today_hkt} (HKT)..."

  if ! wait_for_network 60; then
    echo "[Warn] Network still unavailable after 60s (Mac likely offline); relying on GitHub Actions cloud cron fallback."
    return 0
  fi

  local gh_bin
  gh_bin="$(command -v gh || true)"
  if [ -z "${gh_bin}" ]; then
    echo "[Warn] gh CLI not found in PATH; skipping precision cloud trigger."
    return 0
  fi

  local gh_repo
  gh_repo="$(resolve_gh_repo)"

  local runs_json
  if ! runs_json="$("${gh_bin}" run list -R "${gh_repo}" --workflow daily_morning_read.yml --limit 8 --json status,conclusion,createdAt,event 2>&1)"; then
    echo "[Warn] Unable to query GitHub Actions runs (keychain locked or auth issue?): ${runs_json}"
    return 0
  fi

  local check_out
  check_out="$("${PYTHON_BIN}" - "${today_hkt}" "${runs_json}" <<'PY'
import json, sys
from datetime import datetime, timedelta, timezone

today_hkt = sys.argv[1]
runs = json.loads(sys.argv[2])
hkt = timezone(timedelta(hours=8))

for r in runs:
    raw_ts = (r.get("createdAt") or "").replace("Z", "+00:00")
    try:
        dt_hkt = datetime.fromisoformat(raw_ts).astimezone(hkt)
    except Exception:
        continue
    if dt_hkt.strftime("%Y-%m-%d") != today_hkt:
        continue
    status = r.get("status") or ""
    conclusion = r.get("conclusion") or ""
    if status in ("queued", "in_progress", "waiting", "pending") or (status == "completed" and conclusion == "success"):
        print(f"SKIP|{dt_hkt.strftime('%H:%M:%S')}|{r.get('event','')}|{status}/{conclusion}")
        sys.exit(0)

print("DISPATCH")
PY
)"

  if [[ "${check_out}" == SKIP\|* ]]; then
    echo "✅ 云端今日 (${today_hkt}) 流水线已触发/完成 (${check_out#SKIP|})，无需补触发。"
    return 0
  fi

  echo "🚀 云端今日 (${today_hkt}) 尚未运行（避开 GitHub cron 延迟），立即派发 workflow_dispatch..."
  if "${gh_bin}" workflow run daily_morning_read.yml -R "${gh_repo}" -f mode=auto; then
    echo "✅ 已成功派发 daily_morning_read.yml (${gh_repo})。"
  else
    echo "[Warn] gh workflow run 派发失败，将由 GitHub Actions 云端 cron 兜底。"
  fi
}

run_sync_now() {
  export PATH="${PATH_ENV}"
  cd "${REPO_ROOT}"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting Cadence morning sync..."

  if wait_for_network 60; then
    # 1. Pull latest daily issue & MP3s published by GitHub Actions (--autostash preserves local Obsidian notes/vocab)
    git pull --rebase --autostash origin main || echo "[Warn] git pull skipped or failed"

    # 2. Pull mobile/web vocab, SRS progress & WPM records from Private Gist into Obsidian
    if grep -qE '^SYNC_GIST_ID=.+' "${REPO_ROOT}/.env" 2>/dev/null; then
      "${PYTHON_BIN}" "${REPO_ROOT}/scripts/sync_cloud.py" pull || echo "[Warn] Gist pull skipped"
    fi
  else
    echo "[Warn] Network unavailable after 60s wake wait; skipping git pull and Gist pull."
  fi

  # 3. Rebuild local Obsidian 4D Vault & link voice notes only (never overwrite cloud MP3s or push binary commits)
  # Note: Manual local Baritone voice mastering remains available on demand via:
  #   python3 scripts/build_day.py --date YYYY-MM-DD --upgrade-voice
  "${PYTHON_BIN}" "${REPO_ROOT}/scripts/build_day.py" --obsidian-only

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

  cat > "${TRIGGER_PLIST}" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${TRIGGER_LABEL}</string>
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
    <string>trigger-cloud</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key>
    <integer>8</integer>
    <key>Minute</key>
    <integer>15</integer>
  </dict>
  <key>StandardOutPath</key>
  <string>${LOG_DIR}/morning-trigger.log</string>
  <key>StandardErrorPath</key>
  <string>${LOG_DIR}/morning-trigger.err.log</string>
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
    <integer>8</integer>
    <key>Minute</key>
    <integer>25</integer>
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
  launchctl bootout "gui/${UID_VAL}/${TRIGGER_LABEL}" 2>/dev/null || true
  launchctl bootout "gui/${UID_VAL}/${SYNC_LABEL}" 2>/dev/null || true
  # 清理任何手动遗留的 telegram_bot.py serve 进程，避免 Telegram getUpdates 409 冲突
  pkill -f "scripts/telegram_bot.py serve" 2>/dev/null || true
  rm -f "${LOG_DIR}/telegram-bot.err.log"
  sleep 1

  launchctl bootstrap "gui/${UID_VAL}" "${BOT_PLIST}"
  launchctl bootstrap "gui/${UID_VAL}" "${TRIGGER_PLIST}"
  launchctl bootstrap "gui/${UID_VAL}" "${SYNC_PLIST}"
  sleep 2

  # 检测 macOS TCC 桌面/文稿目录保护（仓库位于 ~/Desktop 或 ~/Documents 时 launchd 默认无读取权限）
  if grep -q "Operation not permitted" "${LOG_DIR}/telegram-bot.err.log" 2>/dev/null; then
    launchctl bootout "gui/${UID_VAL}/${BOT_LABEL}" 2>/dev/null || true
    launchctl bootout "gui/${UID_VAL}/${TRIGGER_LABEL}" 2>/dev/null || true
    launchctl bootout "gui/${UID_VAL}/${SYNC_LABEL}" 2>/dev/null || true
    rm -f "${BOT_PLIST}" "${TRIGGER_PLIST}" "${SYNC_PLIST}"
    echo "⚠️ 检测到当前仓库位于 macOS TCC 受保护目录（${REPO_ROOT}），launchd 无法直接读取 ~/Desktop。"
    echo "   → 已自动切换为当前会话后台守护模式（nohup）启动 Telegram 监听！"
    echo "   💡 若需开机自启 LaunchAgent，可将仓库移至 ~/Projects/reading（非 Desktop/Documents 目录）后重新运行 install。"
    start_bg
    return 0
  fi

  echo "✅ 已安装并启动 macOS LaunchAgents 后台守护服务："
  echo "   • ${BOT_LABEL}（24h 静默监听 Telegram 查词与 60s 复述语音入库 Obsidian）"
  echo "   • ${TRIGGER_LABEL}（每日 08:15 准点巡检云端流水线，若 GH cron 延迟则秒级补触发）"
  echo "   • ${SYNC_LABEL}（每日 08:25 自动拉取 GitHub 新刊与 Gist 词库至本地 Obsidian，含断网重试）"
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
  launchctl bootout "gui/${UID_VAL}/${TRIGGER_LABEL}" 2>/dev/null || true
  launchctl bootout "gui/${UID_VAL}/${SYNC_LABEL}" 2>/dev/null || true
  rm -f "${BOT_PLIST}" "${TRIGGER_PLIST}" "${SYNC_PLIST}" "${LOG_DIR}/telegram-bot.pid"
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
  if [ -f "${LOG_DIR}/morning-trigger.log" ]; then
    echo "--- morning-trigger.log (最近 5 行) ---"
    tail -n 5 "${LOG_DIR}/morning-trigger.log"
  fi
  if [ -f "${LOG_DIR}/morning-sync.log" ]; then
    echo "--- morning-sync.log (最近 5 行) ---"
    tail -n 5 "${LOG_DIR}/morning-sync.log"
  fi
}

ACTION="${1:-status}"
case "${ACTION}" in
  install)       install_agents ;;
  start)         start_bg ;;
  uninstall|stop) uninstall_agents ;;
  status)        show_status ;;
  trigger-cloud) run_trigger_cloud ;;
  sync-now)      run_sync_now ;;
  *)
    echo "用法: bash scripts/macos_daemon.sh {install|start|stop|uninstall|status|trigger-cloud|sync-now}"
    exit 1
    ;;
esac
