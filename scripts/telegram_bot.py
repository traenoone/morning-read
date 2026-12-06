#!/usr/bin/env python3
"""
Zero-dependency Telegram Bot for Daily Bilingual Reading & Fluency Trainer.

Commands:
  python3 scripts/telegram_bot.py whoami              # Auto-detect your TELEGRAM_CHAT_ID after messaging your bot
  python3 scripts/telegram_bot.py push [--date DATE]  # Push daily card + bilingual MP3 audio + Mini App button
  python3 scripts/telegram_bot.py serve               # Run interactive bot (/today, /history, word lookup, voice archive)
"""

from __future__ import annotations

import argparse
import html
import json
import mimetypes
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
AUDIO_DIR = ROOT / "audio"
CARDS_DIR = ROOT / "assets" / "cards"
RECORDINGS_DIR = ROOT / "recordings"
ENV_PATH = ROOT / ".env"


def load_dotenv() -> None:
    if not ENV_PATH.exists():
        return
    for raw_line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v


def tg_api(token: str, method: str, payload: dict | None = None, timeout: int = 35) -> dict:
    url = f"https://api.telegram.org/bot{token}/{method}"
    data = json.dumps(payload or {}).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        res = json.loads(resp.read().decode("utf-8"))
    if not res.get("ok"):
        raise RuntimeError(f"Telegram API error on {method}: {res}")
    return res["result"]


def tg_upload_multipart(
    token: str,
    method: str,
    fields: dict[str, str],
    files: dict[str, Path],
) -> dict:
    boundary = f"----CadenceBoundary{uuid.uuid4().hex}"
    body = bytearray()

    for k, v in fields.items():
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(f'Content-Disposition: form-data; name="{k}"\r\n\r\n'.encode("utf-8"))
        body.extend(f"{v}\r\n".encode("utf-8"))

    for field_name, file_path in files.items():
        mime_type = mimetypes.guess_type(file_path.name)[0] or "application/octet-stream"
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(
            f'Content-Disposition: form-data; name="{field_name}"; filename="{file_path.name}"\r\n'.encode("utf-8")
        )
        body.extend(f"Content-Type: {mime_type}\r\n\r\n".encode("utf-8"))
        body.extend(file_path.read_bytes())
        body.extend(b"\r\n")

    body.extend(f"--{boundary}--\r\n".encode("utf-8"))

    url = f"https://api.telegram.org/bot{token}/{method}"
    req = urllib.request.Request(
        url,
        data=bytes(body),
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        res = json.loads(resp.read().decode("utf-8"))
    if not res.get("ok"):
        raise RuntimeError(f"Telegram upload error on {method}: {res}")
    return res["result"]


def load_issue(date_str: str | None = None) -> dict:
    if not date_str:
        idx_file = CONTENT_DIR / "index.json"
        if idx_file.exists():
            issues = json.loads(idx_file.read_text(encoding="utf-8")).get("issues", [])
            if issues:
                date_str = issues[0]["date"]
    if not date_str:
        raise FileNotFoundError("No issues found in content/index.json")
    issue_file = CONTENT_DIR / f"{date_str}.json"
    if not issue_file.exists():
        raise FileNotFoundError(f"Issue file not found: {issue_file}")
    return json.loads(issue_file.read_text(encoding="utf-8"))


def ensure_issue_art(date_str: str) -> tuple[Path | None, Path | None]:
    cover_png = CARDS_DIR / f"{date_str}-cover.png"
    thumb_jpg = CARDS_DIR / f"{date_str}-thumb.jpg"
    if not cover_png.exists() or not thumb_jpg.exists():
        renderer = ROOT / "scripts" / "render_card.py"
        if renderer.exists():
            subprocess.run([sys.executable, str(renderer), "--date", date_str], check=False)
    return (
        cover_png if cover_png.exists() else None,
        thumb_jpg if thumb_jpg.exists() else None,
    )


def pick_challenge_sentence(issue: dict) -> dict | None:
    capsules = issue.get("capsules", [])
    if not capsules:
        return None
    part1_sents = capsules[0].get("sentences", [])
    if part1_sents:
        # Climax sentence of Part 01 carries the sharpest contrast & spoken rhythm
        return part1_sents[-1]
    return None


def format_daily_card(issue: dict, web_url: str, has_cover: bool = True) -> tuple[str, dict | None]:
    d = issue["date"]
    raw_hook = (issue.get("hook_zh") or issue["mental_model"].get("summary_zh") or "").strip()
    expressions = issue.get("expressions", [])

    text_parts: list[str] = []
    if not has_cover:
        cat = html.escape(issue.get("category", "每日精读"))
        issue_no = issue.get("issue_number", 1)
        text_parts.extend(
            [
                f"<b>CADENCE  //  ISSUE #{issue_no:02d}  ·  {cat}</b>",
                "",
                f"<b>{html.escape(issue['title_zh'])}</b>",
                f"<i>{html.escape(issue['title_en'])}</i>",
                "",
            ]
        )

    if raw_hook:
        if "？" in raw_hook:
            q_part, rest_part = raw_hook.split("？", 1)
            text_parts.append(f"<b>{html.escape(q_part + '？')}</b>")
            if rest_part.strip():
                text_parts.append(html.escape(rest_part.strip()))
        else:
            text_parts.append(f"<b>{html.escape(raw_hook)}</b>")

    challenge = pick_challenge_sentence(issue)
    if challenge:
        en_chunk = html.escape(challenge.get("en_chunked") or challenge["en"])
        zh_line = html.escape(challenge["zh"])
        text_parts.append("")
        text_parts.append(
            "<blockquote>"
            "<b>今日 10 秒开口挑战 · 试试一口气顺下来</b>\n"
            f"<b>{en_chunk}</b>\n"
            f"<i>{zh_line}</i>"
            "</blockquote>"
        )

    if expressions:
        exp_blocks = [f"<b>解锁今日 {len(expressions)} 组高分表达语块 · 点此预习</b>"]
        for exp in expressions:
            en_txt = html.escape(exp["en"])
            zh_txt = html.escape(exp["zh"])
            exp_blocks.append(f"\n<b>{en_txt}</b>\n{zh_txt}")
        drawer_inner = "\n".join(exp_blocks)
        tag = "blockquote expandable" if len(expressions) > 2 else "blockquote"
        text_parts.append("")
        text_parts.append(f"<{tag}>{drawer_inner}</blockquote>")

    reply_markup = None
    if web_url:
        sep = "&" if "?" in web_url else "?"
        full_link = f"{web_url}{sep}date={d}"
        if full_link.startswith("https://"):
            reply_markup = {
                "inline_keyboard": [
                    [
                        {
                            "text": "⚡️ 进入交互精读 · 测测今日语速  →",
                            "web_app": {"url": full_link},
                        }
                    ]
                ]
            }
        else:
            text_parts.append("")
            text_parts.append(f"早读地址：{html.escape(full_link)}")

    return "\n".join(text_parts), reply_markup


def push_issue(token: str, chat_id: str, date_str: str | None, web_url: str) -> None:
    issue = load_issue(date_str)
    d = issue["date"]
    cover_png, thumb_jpg = ensure_issue_art(d)
    caption_html, reply_markup = format_daily_card(issue, web_url, has_cover=(cover_png is not None))

    if cover_png is not None:
        photo_fields: dict[str, str] = {
            "chat_id": str(chat_id),
            "caption": caption_html,
            "parse_mode": "HTML",
        }
        if reply_markup:
            photo_fields["reply_markup"] = json.dumps(reply_markup, ensure_ascii=False)
        try:
            tg_upload_multipart(
                token,
                "sendPhoto",
                fields=photo_fields,
                files={"photo": cover_png},
            )
        except Exception:
            # Fallback if older client/API rejects expandable attribute
            photo_fields["caption"] = caption_html.replace("<blockquote expandable>", "<blockquote>")
            tg_upload_multipart(
                token,
                "sendPhoto",
                fields=photo_fields,
                files={"photo": cover_png},
            )
        print(f"[Telegram] Sent editorial cover card ({d}) to chat {chat_id}", flush=True)
    else:
        payload: dict = {
            "chat_id": chat_id,
            "text": caption_html,
            "parse_mode": "HTML",
            "disable_web_page_preview": True,
        }
        if reply_markup:
            payload["reply_markup"] = reply_markup
        tg_api(token, "sendMessage", payload)
        print(f"[Telegram] Sent text card ({d}) to chat {chat_id}", flush=True)

    bi_mp3 = AUDIO_DIR / f"{d}-bilingual.mp3"
    if bi_mp3.exists():
        main_title = issue["title_zh"].split("：")[0].split(":")[0].strip()
        issue_no = issue.get("issue_number", 1)
        cat = issue.get("category", "双语伴听")
        audio_files: dict[str, Path] = {"audio": bi_mp3}
        if thumb_jpg is not None:
            audio_files["thumbnail"] = thumb_jpg

        tg_upload_multipart(
            token,
            "sendAudio",
            fields={
                "chat_id": str(chat_id),
                "title": main_title,
                "performer": f"Cadence · Issue {issue_no:02d} · {cat}",
            },
            files=audio_files,
        )
        print(f"[Telegram] Uploaded bilingual audio {bi_mp3.name} with custom cover", flush=True)


def save_chat_id_if_empty(cid: str | int) -> bool:
    if not ENV_PATH.exists():
        return False
    raw = ENV_PATH.read_text(encoding="utf-8")
    if re.search(r"^TELEGRAM_CHAT_ID=\s*$", raw, flags=re.MULTILINE):
        updated = re.sub(
            r"^TELEGRAM_CHAT_ID=\s*$",
            f"TELEGRAM_CHAT_ID={cid}",
            raw,
            count=1,
            flags=re.MULTILINE,
        )
        ENV_PATH.write_text(updated, encoding="utf-8")
        return True
    return False


def configure_bot_profile(token: str, web_url: str) -> None:
    me = tg_api(token, "getMe")
    tg_api(
        token,
        "setMyCommands",
        {
            "commands": [
                {"command": "today", "description": "获取最新一期双语精读海报与伴听音频"},
                {"command": "history", "description": "浏览往期归档并点选重温"},
                {"command": "help", "description": "使用指南：点词发音 · 60秒复述归档"},
            ]
        },
    )
    tg_api(
        token,
        "setMyDescription",
        {
            "description": (
                "Cadence · 晨读 Studio\n\n"
                "每天 12 分钟 1:1 双语刻意练习：\n"
                "意群扫读 (3')  ·  双语测速朗读 (5')  ·  思维脚手架复述 (4')\n\n"
                "点击下方 Start 即可接收今日精读刊面与锁屏伴听音频。"
            )
        },
    )
    tg_api(
        token,
        "setMyShortDescription",
        {
            "short_description": "Cadence · 晨读 Studio — 每天 12 分钟双语朗读测速与结构化表达训练"
        },
    )
    if web_url.startswith("https://"):
        tg_api(
            token,
            "setChatMenuButton",
            {
                "menu_button": {
                    "type": "web_app",
                    "text": "晨读",
                    "web_app": {"url": web_url},
                }
            },
        )
    print(f"✅ 已完成 @{me.get('username')} 菜单按钮、指令列表与欢迎页配置", flush=True)


def cmd_whoami(token: str) -> None:
    me = tg_api(token, "getMe")
    print(f"✅ Bot 验证成功: @{me.get('username')} ({me.get('first_name')})", flush=True)
    updates = tg_api(token, "getUpdates", {"limit": 10})
    if not updates:
        print(
            f"\n⚠️ 尚未收到消息。请先在手机 Telegram 搜索 @{me.get('username')} 点击 Start（或随便发个“早”字），然后再运行一次本命令即可自动获取你的 CHAT_ID！",
            flush=True,
        )
        return

    seen = {}
    for u in updates:
        msg = u.get("message") or u.get("edited_message")
        if msg and "chat" in msg:
            chat = msg["chat"]
            seen[chat["id"]] = f"{chat.get('first_name', '')} (@{chat.get('username', '-')})"

    print("\n📬 检测到的对话 ID：", flush=True)
    for cid, label in seen.items():
        saved = save_chat_id_if_empty(cid)
        suffix = "  [已自动写入 .env]" if saved else ""
        print(f"   TELEGRAM_CHAT_ID={cid}   # {label}{suffix}", flush=True)


def lookup_word_quick(word: str) -> str:
    clean = re.sub(r"[^a-zA-Z'-]", "", word).lower()
    if not clean:
        return "请输入有效的英文单词，例如发送：reversible"

    lines = [f"🔤 <b>{html.escape(clean)}</b>"]
    # Check local issues glossary first
    for jf in sorted(CONTENT_DIR.glob("*.json"), reverse=True):
        if jf.name == "index.json":
            continue
        data = json.loads(jf.read_text(encoding="utf-8"))
        gl = data.get("glossary", {})
        for k, val in gl.items():
            if k == clean or val.get("word", "").lower() == clean:
                lines.append(f"音标：<code>{html.escape(val.get('ipa', ''))}</code>  <i>{html.escape(val.get('pos', ''))}</i>")
                lines.append(f"释义：<b>{html.escape(val.get('zh_context', ''))}</b>")
                if val.get("chunk"):
                    lines.append(f"搭配：{html.escape(val['chunk'])}")
                return "\n".join(lines)

    # Online fallback
    try:
        with urllib.request.urlopen(
            f"https://api.dictionaryapi.dev/api/v2/entries/en/{urllib.parse.quote(clean)}", timeout=8
        ) as r:
            entry = json.loads(r.read().decode("utf-8"))[0]
            ipa = entry.get("phonetic") or ""
            m0 = (entry.get("meanings") or [{}])[0]
            pos = m0.get("partOfSpeech", "")
            en_def = ((m0.get("definitions") or [{}])[0]).get("definition", "")
            if ipa or pos:
                lines.append(f"音标：<code>{html.escape(ipa)}</code>  <i>{html.escape(pos)}</i>")
            if en_def:
                lines.append(f"英释：{html.escape(en_def)}")
    except Exception:
        pass

    try:
        with urllib.request.urlopen(
            f"https://api.mymemory.translated.net/get?q={urllib.parse.quote(clean)}&langpair=en|zh-CN", timeout=8
        ) as r:
            zh = json.loads(r.read().decode("utf-8")).get("responseData", {}).get("translatedText", "")
            if zh:
                lines.append(f"中文：<b>{html.escape(zh)}</b>")
    except Exception:
        pass

    return "\n".join(lines)


def cmd_serve(token: str, allowed_chat_id: str | None, web_url: str) -> None:
    me = tg_api(token, "getMe")
    print(f"🤖 @{me.get('username')} 正在监听消息 (Ctrl+C 退出)...", flush=True)
    offset = 0

    while True:
        try:
            updates = tg_api(token, "getUpdates", {"offset": offset, "timeout": 25}, timeout=35)
            for u in updates:
                offset = u["update_id"] + 1

                if "callback_query" in u:
                    cb = u["callback_query"]
                    cid = str(cb["message"]["chat"]["id"])
                    if allowed_chat_id and cid != str(allowed_chat_id):
                        continue
                    data = cb.get("data", "")
                    tg_api(token, "answerCallbackQuery", {"callback_query_id": cb["id"]})
                    if data.startswith("issue:"):
                        d_target = data.split(":", 1)[1]
                        push_issue(token, cid, d_target, web_url)
                    continue

                msg = u.get("message")
                if not msg:
                    continue
                cid = str(msg["chat"]["id"])
                if not allowed_chat_id:
                    allowed_chat_id = cid
                    if save_chat_id_if_empty(cid):
                        chat_info = msg.get("chat", {})
                        print(
                            f"✨ 已自动绑定 TELEGRAM_CHAT_ID={cid} ({chat_info.get('first_name', '')} @{chat_info.get('username', '-')})",
                            flush=True,
                        )
                elif cid != str(allowed_chat_id):
                    continue

                # Voice note archiving for 60s retelling practice
                if "voice" in msg:
                    voice = msg["voice"]
                    file_info = tg_api(token, "getFile", {"file_id": voice["file_id"]})
                    remote_path = file_info["file_path"]
                    dl_url = f"https://api.telegram.org/file/bot{token}/{remote_path}"
                    today_dir = RECORDINGS_DIR / datetime.now().strftime("%Y-%m-%d")
                    today_dir.mkdir(parents=True, exist_ok=True)
                    ts = datetime.now().strftime("%H%M%S")
                    local_ogg = today_dir / f"retell_{ts}.ogg"
                    with urllib.request.urlopen(dl_url, timeout=30) as r:
                        local_ogg.write_bytes(r.read())

                    dur = voice.get("duration", 0)
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "text": (
                                f"🎙 <b>已归档你的脱稿复述语音（{dur} 秒）！</b>\n"
                                f"保存位置：<code>recordings/{today_dir.name}/{local_ogg.name}</code>\n\n"
                                "💡 自检小贴士：回听一遍刚才的语音，看看自己在句与句之间是用「嗯、那个…」填充，还是用上了今天的逻辑路标词（如 However / Therefore / 往深处看）？"
                            ),
                            "parse_mode": "HTML",
                        },
                    )
                    continue

                text = (msg.get("text") or "").strip()
                if not text:
                    continue

                if text.startswith("/start"):
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": (
                                f"👋 欢迎来到 <b>Cadence · 晨读 Studio</b>！（已绑定 Chat ID: <code>{cid}</code>）\n\n"
                                "每天 12 分钟 1:1 双语刻意练习：\n"
                                "• /today — 获取最新一期双语精读卡片 + 锁屏伴听音频\n"
                                "• /history — 查看历史归档列表并点选重温\n"
                                "• 直接发送<b>单个英文词</b>（如 <code>reversible</code>）— 即刻返回音标、释义与发音\n"
                                "• 直接按住麦克风发送<b>语音消息</b> — 自动归档你的 60 秒脱稿复述录音\n\n"
                                "👇 正在为你推送今日第一期早读卡片与音频…"
                            ),
                        },
                    )
                    push_issue(token, cid, None, web_url)
                elif text.startswith("/help"):
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": (
                                f"🧭 <b>Cadence · 晨读 Studio 使用指南</b>（Chat ID: <code>{cid}</code>）\n\n"
                                "• 点击左下角蓝色 <b>「📖 晨读」</b> 按钮或卡片内按钮，直接打开早读小程序（点词发音、意群切分、测速朗读、按住偷看复述）\n"
                                "• /today — 重新推送最新一期早读卡片 + 音频\n"
                                "• /history — 浏览最近归档列表\n"
                                "• 发送<b>单个英文词</b>（如 <code>reversible</code>）— 聊天窗极速查词\n"
                                "• 发送<b>语音消息</b> — 自动归档你的脱稿复述录音"
                            ),
                        },
                    )
                elif text.startswith("/today"):
                    push_issue(token, cid, None, web_url)
                elif text.startswith("/history"):
                    idx = json.loads((CONTENT_DIR / "index.json").read_text(encoding="utf-8"))
                    issues = idx.get("issues", [])[:10]
                    kb = [
                        [{"text": f"{it['date']}｜{it['title_zh'][:18]}", "callback_data": f"issue:{it['date']}"}]
                        for it in issues
                    ]
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "text": "📚 <b>最近历史早读归档</b>（点击任一期即可推送卡片与音频）：",
                            "parse_mode": "HTML",
                            "reply_markup": {"inline_keyboard": kb},
                        },
                    )
                elif re.match(r"^(/word\s+)?[a-zA-Z][a-zA-Z'-]{1,28}$", text):
                    target_word = text.replace("/word", "").strip()
                    reply = lookup_word_quick(target_word)
                    pron_url = f"https://dict.youdao.com/dictvoice?audio={urllib.parse.quote(target_word)}&type=2"
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "text": f"{reply}\n🔊 <a href=\"{pron_url}\">点击播放美式发音</a>",
                            "parse_mode": "HTML",
                            "disable_web_page_preview": True,
                        },
                    )
        except KeyboardInterrupt:
            print("\n已停止监听。")
            break
        except Exception as exc:
            print(f"[Warn] Polling error: {exc}", file=sys.stderr, flush=True)
            time.sleep(3)


def main() -> None:
    load_dotenv()
    parser = argparse.ArgumentParser(description="Telegram Bot for Daily Bilingual Reading.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("setup", help="Configure bot commands, welcome description, and Mini App menu button")
    sub.add_parser("whoami", help="Verify bot token and print your TELEGRAM_CHAT_ID")
    p_push = sub.add_parser("push", help="Push daily reading card + MP3 audio")
    p_push.add_argument("--date", help="Issue date YYYY-MM-DD (defaults to latest)")
    sub.add_parser("serve", help="Run interactive bot listener")

    args = parser.parse_args()
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    web_url = os.environ.get("WEB_APP_URL", "").strip()

    if not token:
        print(
            "❌ 未检测到 TELEGRAM_BOT_TOKEN！请复制 .env.example 为 .env 并填入你在 @BotFather 创建的 Token。",
            file=sys.stderr,
        )
        sys.exit(1)

    if args.cmd == "setup":
        configure_bot_profile(token, web_url)
    elif args.cmd == "whoami":
        cmd_whoami(token)
    elif args.cmd == "push":
        if not chat_id:
            print("❌ 未配置 TELEGRAM_CHAT_ID！请先给 Bot 发条消息并运行: python3 scripts/telegram_bot.py whoami", file=sys.stderr)
            sys.exit(1)
        push_issue(token, chat_id, args.date, web_url)
    elif args.cmd == "serve":
        cmd_serve(token, chat_id or None, web_url)


if __name__ == "__main__":
    main()
