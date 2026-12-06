#!/usr/bin/env python3
"""
Cloud State <-> Local Obsidian Vault Sync Bridge (via Private GitHub Gist).

Commands:
  python3 scripts/sync_cloud.py init   # Create a Private Secret Gist using `gh` CLI and save GIST_ID to .env
  python3 scripts/sync_cloud.py pull   # Pull latest mobile/web vocab, WPM, and check-ins into Obsidian Markdown
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OBSIDIAN_PERSONAL_DIR = ROOT / "obsidian" / "04-个人成长与词库"
DATA_DIR = ROOT / "data"
ENV_PATH = ROOT / ".env"
GH_BIN = "/opt/homebrew/bin/gh" if Path("/opt/homebrew/bin/gh").exists() else "gh"


def load_dotenv() -> dict[str, str]:
    vals: dict[str, str] = {}
    if not ENV_PATH.exists():
        return vals
    for raw in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k, v = k.strip(), v.strip().strip('"').strip("'")
        vals[k] = v
        if k and k not in os.environ:
            os.environ[k] = v
    return vals


def upsert_env(key: str, val: str) -> None:
    lines = ENV_PATH.read_text(encoding="utf-8").splitlines() if ENV_PATH.exists() else []
    replaced = False
    new_lines = []
    for line in lines:
        if line.strip().startswith(f"{key}="):
            new_lines.append(f"{key}={val}")
            replaced = True
        else:
            new_lines.append(line)
    if not replaced:
        new_lines.append(f"{key}={val}")
    ENV_PATH.write_text("\n".join(new_lines) + "\n", encoding="utf-8")


def cmd_init() -> None:
    env_vals = load_dotenv()
    existing_id = env_vals.get("SYNC_GIST_ID") or os.environ.get("SYNC_GIST_ID")
    if existing_id:
        print(f"ℹ️ 已配置 SYNC_GIST_ID={existing_id}")
        return

    initial_state = {
        "schema_version": 1,
        "updated_at": datetime.utcnow().isoformat() + "Z",
        "vocab": [],
        "checkins": {},
        "wpm_history": [],
        "telemetry": {},
    }
    payload = {
        "description": "Morning Read Studio - Private Cross-Device Learning State",
        "public": False,
        "files": {
            "morning-read-state.json": {
                "content": json.dumps(initial_state, ensure_ascii=False, indent=2)
            }
        },
    }

    proc = subprocess.run(
        [GH_BIN, "api", "/gists", "-X", "POST", "--input", "-"],
        input=json.dumps(payload).encode("utf-8"),
        capture_output=True,
        check=True,
    )
    res = json.loads(proc.stdout.decode("utf-8"))
    gist_id = res["id"]
    upsert_env("SYNC_GIST_ID", gist_id)
    print(f"✅ 已创建私密云同步 Gist (Private): {gist_id}")
    print(f"   已自动写入 .env -> SYNC_GIST_ID={gist_id}")


def fetch_gist_state(gist_id: str) -> dict:
    token = os.environ.get("GITHUB_GIST_TOKEN", "").strip()
    if token:
        req = urllib.request.Request(
            f"https://api.github.com/gists/{gist_id}",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
            },
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            gist_obj = json.loads(resp.read().decode("utf-8"))
    else:
        proc = subprocess.run(
            [GH_BIN, "api", f"/gists/{gist_id}"],
            capture_output=True,
            check=True,
        )
        gist_obj = json.loads(proc.stdout.decode("utf-8"))

    file_obj = gist_obj.get("files", {}).get("morning-read-state.json")
    if not file_obj:
        raise RuntimeError("morning-read-state.json not found in Gist")
    return json.loads(file_obj["content"])


def cmd_pull() -> None:
    load_dotenv()
    gist_id = os.environ.get("SYNC_GIST_ID", "").strip()
    if not gist_id:
        print("❌ 未找到 SYNC_GIST_ID，请先运行: python3 scripts/sync_cloud.py init", file=sys.stderr)
        sys.exit(1)

    state = fetch_gist_state(gist_id)
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    (DATA_DIR / "cloud_snapshot.json").write_text(
        json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    OBSIDIAN_PERSONAL_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Write Vocabulary Note
    vocab = state.get("vocab", [])
    v_lines = [
        "---",
        "type: personal-vocabulary",
        f"updated_at: {datetime.now().strftime('%Y-%m-%d %H:%M')}",
        f"total_words: {len(vocab)}",
        "tags: [生词本, SRS]",
        "---",
        "",
        f"# 📒 个人生词与语块本（共 {len(vocab)} 项）",
        "",
        "> 本文件由手机端（Telegram Mini App）与 Mac 网页端通过私密 GitHub Gist 自动汇聚同步。",
        "",
    ]
    if not vocab:
        v_lines.append("*目前还没有收藏生词。在手机或电脑早读页点击任意英文词即可一键加入词库。*")
    else:
        for idx, item in enumerate(vocab, 1):
            w = item.get("word", "")
            ipa = item.get("ipa", "")
            zh = item.get("zh", "")
            sent = item.get("sentence", "")
            d_str = item.get("date", "")
            pron_url = f"https://dict.youdao.com/dictvoice?audio={w}&type=2"
            v_lines.append(f"### {idx}. {w} `{ipa}` #SRS/待巩固")
            v_lines.append(f"- **释义**：{zh}")
            if sent:
                v_lines.append(f"- **语境原句**：*{sent}* （期次：`{d_str}`）")
            v_lines.append(f"- **发音**：[🔊 美式读音]({pron_url})")
            v_lines.append("")

    (OBSIDIAN_PERSONAL_DIR / "个人生词本.md").write_text("\n".join(v_lines), encoding="utf-8")

    # 2. Write WPM & Check-in Telemetry Note
    wpm_hist = state.get("wpm_history", [])
    checkins = state.get("checkins", {})
    w_lines = [
        "---",
        "type: reading-telemetry",
        f"total_checkins: {len(checkins)}",
        f"total_wpm_tests: {len(wpm_hist)}",
        "tags: [阅读配速, 打卡记录]",
        "---",
        "",
        "# 📈 阅读配速 (WPM) 与三环打卡日志",
        "",
        f"- **累计完成打卡**：`{len(checkins)}` 天",
        f"- **累计朗读测速**：`{len(wpm_hist)}` 次",
        "",
        "## 一、 朗读配速历史记录",
        "",
        "| 测试时间 | 对应期次 | 语种 | 实测速度 | 耗时(秒) |",
        "| :--- | :--- | :--- | :--- | :--- |",
    ]
    for h in reversed(wpm_hist):
        ts_short = (h.get("ts") or "")[:16].replace("T", " ")
        lang_label = "🇺🇸 英文 (WPM)" if h.get("lang") == "en" else "🇨🇳 中文 (字/分)"
        w_lines.append(
            f"| `{ts_short}` | `{h.get('date', '-')}` | {lang_label} | **{h.get('rate', '-')}** | {h.get('seconds', '-')}s |"
        )

    w_lines.extend(["", "## 二、 每日三环达成日期", ""])
    for d_key in sorted(checkins.keys(), reverse=True):
        w_lines.append(f"- [x] `{d_key}`（完成时间：`{str(checkins[d_key])[:19].replace('T', ' ')}`）")
    w_lines.append("")

    (OBSIDIAN_PERSONAL_DIR / "阅读配速与打卡日志.md").write_text("\n".join(w_lines), encoding="utf-8")
    print(f"✅ 已同步云端数据至 Obsidian：生词 {len(vocab)} 项，测速 {len(wpm_hist)} 条，打卡 {len(checkins)} 天。")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Sync Private Gist cloud state with local Obsidian vault.")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("init", help="Initialize secret Private Gist")
    sub.add_parser("pull", help="Pull latest cloud state into Obsidian Markdown notes")
    args = parser.parse_args()
    if args.cmd == "init":
        cmd_init()
    elif args.cmd == "pull":
        cmd_pull()
