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
import base64
import hashlib
import html
import json
import mimetypes
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
AUDIO_DIR = ROOT / "audio"
CARDS_DIR = ROOT / "assets" / "cards"
RECORDINGS_DIR = ROOT / "recordings"
OBSIDIAN_DIR = ROOT / "obsidian"
DATA_DIR = ROOT / "data"
SUBSCRIBERS_PATH = DATA_DIR / "subscribers.json"
PUSH_STATE_PATH = DATA_DIR / "push_state.json"
GIST_SUBSCRIBERS_FILENAME = "telegram_subscribers.json"
GIST_PUSH_STATE_FILENAME = "telegram_push_state.json"
ENV_PATH = ROOT / ".env"
GH_BIN = "/opt/homebrew/bin/gh" if Path("/opt/homebrew/bin/gh").exists() else "gh"
ISSUE_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def _mask_chat_id(chat_id: str | int) -> str:
    """Return a non-reversible short log tag so subscriber chat IDs never appear in public CI logs."""
    raw = str(chat_id).strip()
    if not raw:
        return "chat:unknown"
    return f"chat:{hashlib.sha256(raw.encode('utf-8')).hexdigest()[:8]}"


def is_owner_chat_id(chat_id: str | int, owner_chat_id: str | None = None) -> bool:
    owner = (owner_chat_id if owner_chat_id is not None else os.environ.get("TELEGRAM_CHAT_ID", "")).strip()
    return bool(owner) and str(chat_id).strip() == owner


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
    date_clean = str(date_str).strip()
    if not ISSUE_DATE_RE.match(date_clean):
        raise ValueError(f"Invalid issue date format: {date_clean!r}")
    issue_file = (CONTENT_DIR / f"{date_clean}.json").resolve()
    if issue_file.parent != CONTENT_DIR.resolve():
        raise ValueError(f"Invalid issue path: {date_clean!r}")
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


def pick_closing_quote(issue: dict) -> dict | None:
    capsules = issue.get("capsules", [])
    if not capsules:
        return None
    last_sents = capsules[-1].get("sentences", [])
    if last_sents:
        return last_sents[-1]
    return pick_challenge_sentence(issue)


def format_daily_card(issue: dict, web_url: str, has_cover: bool = True) -> tuple[str, dict | None]:
    """
    Xiaohongshu / Instagram Editorial Feed Caption:
    - Zero AI HUD jargon, zero walls of blockquotes, zero spoiler dumps.
    - 1 sharp rhetorical question + 1 concise contrast insight + 1 italic English golden line + clean tags.
    """
    d = issue["date"]
    raw_hook = (issue.get("hook_zh") or issue["mental_model"].get("summary_zh") or "").strip()
    cat = issue.get("category", "每日精读")
    tags = [t for t in issue.get("tags", [])[:3] if t]

    text_parts: list[str] = []
    if not has_cover:
        text_parts.extend(
            [
                f"<b>{html.escape(issue['title_zh'])}</b>",
                f"<i>{html.escape(issue['title_en'])}</i>",
                "",
            ]
        )

    if raw_hook:
        if "？" in raw_hook:
            q_part, rest_part = raw_hook.split("？", 1)
            text_parts.append(f"<b>{html.escape(q_part.strip() + '？')}</b>")
            if rest_part.strip():
                text_parts.append("")
                text_parts.append(html.escape(rest_part.strip()))
        else:
            text_parts.append(f"<b>{html.escape(raw_hook)}</b>")

    closing = pick_closing_quote(issue)
    if closing and closing.get("en"):
        text_parts.append("")
        text_parts.append(f"<i>“{html.escape(closing['en'])}”</i>")

    tag_tokens = [f"#{html.escape(t)}" for t in [*tags, cat]]
    if tag_tokens:
        text_parts.append("")
        text_parts.append("  ".join(dict.fromkeys(tag_tokens)))

    reply_markup = None
    if web_url:
        sep = "&" if "?" in web_url else "?"
        read_link = f"{web_url}{sep}date={d}"
        deck_link = f"{web_url}{sep}deck=1"
        if read_link.startswith("https://"):
            reply_markup = {
                "inline_keyboard": [
                    [
                        {
                            "text": "展开本篇精读",
                            "web_app": {"url": read_link},
                        },
                        {
                            "text": "随心翻牌换一篇",
                            "web_app": {"url": deck_link},
                        },
                    ]
                ]
            }
        else:
            text_parts.append("")
            text_parts.append(f"早读地址：{html.escape(read_link)}")

    return "\n".join(text_parts), reply_markup


DANGEROUS_GH_SCOPES = frozenset(
    {"repo", "public_repo", "workflow", "admin:org", "delete_repo", "user", "admin:public_key"}
)
GIST_ONLY_TOKEN_URL = (
    "https://github.com/settings/tokens/new?scopes=gist&description=Cadence-Morning-Read-Gist-Sync"
)


def _resolve_gist_token() -> str:
    """Only use an explicit dedicated SYNC_GIST_TOKEN (or legacy GITHUB_GIST_TOKEN); never fall back to `gh auth token`."""
    return (os.environ.get("SYNC_GIST_TOKEN") or os.environ.get("GITHUB_GIST_TOKEN") or "").strip()


def _inspect_github_token_scopes(token: str) -> tuple[bool, list[str]]:
    """Return (is_valid, scopes_list) by checking GitHub rate_limit response headers."""
    if not token:
        return False, []
    try:
        req = urllib.request.Request(
            "https://api.github.com/rate_limit",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
                "User-Agent": "cadence-morning-read",
            },
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            raw_scopes = resp.headers.get("X-OAuth-Scopes") or ""
            scopes = [s.strip() for s in raw_scopes.split(",") if s.strip()]
            return True, scopes
    except urllib.error.HTTPError as exc:
        if exc.code in (401, 403):
            return False, []
        return True, []
    except Exception:
        return True, []


def _pull_learning_state_from_gist() -> dict | None:
    """Best-effort pull of morning-read-state.json from Private Gist for weekend review digest."""
    gist_id = os.environ.get("SYNC_GIST_ID", "").strip()
    token = _resolve_gist_token()
    if not gist_id or not token:
        return None
    try:
        req = urllib.request.Request(
            f"https://api.github.com/gists/{gist_id}",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
                "User-Agent": "cadence-morning-read",
            },
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            gist = json.loads(resp.read().decode("utf-8"))
        fobj = (gist.get("files") or {}).get("morning-read-state.json")
        if not fobj or not fobj.get("content"):
            return None
        parsed = json.loads(fobj["content"])
        return parsed if isinstance(parsed, dict) else None
    except Exception as exc:
        print(f"[WeeklyReview] Gist state pull skipped: {exc}", file=sys.stderr, flush=True)
        return None


def _pull_subscribers_from_gist() -> dict[str, dict] | None:
    gist_id = os.environ.get("SYNC_GIST_ID", "").strip()
    token = _resolve_gist_token()
    if not gist_id or not token:
        return None
    try:
        req = urllib.request.Request(
            f"https://api.github.com/gists/{gist_id}",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
                "User-Agent": "cadence-morning-read",
            },
        )
        with urllib.request.urlopen(req, timeout=12) as resp:
            gist = json.loads(resp.read().decode("utf-8"))
        fobj = (gist.get("files") or {}).get(GIST_SUBSCRIBERS_FILENAME)
        if not fobj or not fobj.get("content"):
            return None
        parsed = json.loads(fobj["content"])
        subs = parsed.get("subscribers") if isinstance(parsed, dict) else None
        return subs if isinstance(subs, dict) else None
    except Exception as exc:
        print(f"[Subscribers] Gist pull skipped: {exc}", file=sys.stderr, flush=True)
        return None


def _push_subscribers_to_gist(store: dict) -> bool:
    gist_id = os.environ.get("SYNC_GIST_ID", "").strip()
    token = _resolve_gist_token()
    if not gist_id or not token:
        return False
    try:
        body = json.dumps(
            {
                "files": {
                    GIST_SUBSCRIBERS_FILENAME: {
                        "content": json.dumps(store, ensure_ascii=False, indent=2) + "\n"
                    }
                }
            },
            ensure_ascii=False,
        ).encode("utf-8")
        req = urllib.request.Request(
            f"https://api.github.com/gists/{gist_id}",
            data=body,
            method="PATCH",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
                "Content-Type": "application/json",
                "User-Agent": "cadence-morning-read",
            },
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            return 200 <= resp.status < 300
    except Exception as exc:
        print(f"[Subscribers] Gist push skipped: {exc}", file=sys.stderr, flush=True)
        return False


def _pull_push_state_from_gist() -> dict | None:
    gist_id = os.environ.get("SYNC_GIST_ID", "").strip()
    token = _resolve_gist_token()
    if not gist_id or not token:
        return None
    try:
        req = urllib.request.Request(
            f"https://api.github.com/gists/{gist_id}",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
                "User-Agent": "cadence-morning-read",
            },
        )
        with urllib.request.urlopen(req, timeout=12) as resp:
            gist = json.loads(resp.read().decode("utf-8"))
        fobj = (gist.get("files") or {}).get(GIST_PUSH_STATE_FILENAME)
        if not fobj or not fobj.get("content"):
            return None
        parsed = json.loads(fobj["content"])
        return parsed if isinstance(parsed, dict) else None
    except Exception as exc:
        print(f"[PushState] Gist pull skipped: {exc}", file=sys.stderr, flush=True)
        return None


def _push_push_state_to_gist(state: dict) -> bool:
    gist_id = os.environ.get("SYNC_GIST_ID", "").strip()
    token = _resolve_gist_token()
    if not gist_id or not token:
        return False
    try:
        body = json.dumps(
            {
                "files": {
                    GIST_PUSH_STATE_FILENAME: {
                        "content": json.dumps(state, ensure_ascii=False, indent=2) + "\n"
                    }
                }
            },
            ensure_ascii=False,
        ).encode("utf-8")
        req = urllib.request.Request(
            f"https://api.github.com/gists/{gist_id}",
            data=body,
            method="PATCH",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
                "Content-Type": "application/json",
                "User-Agent": "cadence-morning-read",
            },
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            return 200 <= resp.status < 300
    except Exception as exc:
        print(f"[PushState] Gist push skipped: {exc}", file=sys.stderr, flush=True)
        return False


def _normalize_date_list(items: object) -> list[str]:
    if not isinstance(items, list):
        return []
    cleaned = sorted({str(x).strip() for x in items if re.match(r"^\d{4}-\d{2}-\d{2}$", str(x).strip())})
    return cleaned[-60:]


def load_push_state(sync_remote: bool = True) -> dict:
    daily_set: set[str] = set()
    weekly_set: set[str] = set()
    if PUSH_STATE_PATH.exists():
        try:
            raw = json.loads(PUSH_STATE_PATH.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                daily_set.update(_normalize_date_list(raw.get("daily")))
                weekly_set.update(_normalize_date_list(raw.get("weekly")))
        except Exception:
            pass
    if sync_remote:
        remote = _pull_push_state_from_gist()
        if isinstance(remote, dict):
            daily_set.update(_normalize_date_list(remote.get("daily")))
            weekly_set.update(_normalize_date_list(remote.get("weekly")))
    return {
        "updated_at": datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"),
        "daily": sorted(daily_set)[-60:],
        "weekly": sorted(weekly_set)[-60:],
    }


def record_push_done(kind: str, date_str: str) -> None:
    if kind not in ("daily", "weekly") or not re.match(r"^\d{4}-\d{2}-\d{2}$", date_str):
        return
    state = load_push_state(sync_remote=True)
    merged = sorted(set(state.get(kind, [])) | {date_str})[-60:]
    state[kind] = merged
    state["updated_at"] = datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")
    try:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        PUSH_STATE_PATH.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    except Exception as exc:
        print(f"[PushState] Local write skipped: {exc}", file=sys.stderr, flush=True)
    _push_push_state_to_gist(state)


def load_subscribers(sync_remote: bool = False) -> dict:
    local_subs: dict[str, dict] = {}
    if SUBSCRIBERS_PATH.exists():
        try:
            raw = json.loads(SUBSCRIBERS_PATH.read_text(encoding="utf-8"))
            if isinstance(raw, dict) and isinstance(raw.get("subscribers"), dict):
                local_subs = raw["subscribers"]
        except Exception:
            local_subs = {}

    if sync_remote:
        remote_subs = _pull_subscribers_from_gist()
        if remote_subs:
            # Merge by updated_at (newest wins per chat_id)
            merged = dict(local_subs)
            for cid, r_rec in remote_subs.items():
                l_rec = merged.get(cid)
                if not l_rec or str(r_rec.get("updated_at", "")) >= str(l_rec.get("updated_at", "")):
                    merged[str(cid)] = r_rec
            local_subs = merged

    return {"updated_at": datetime.now().isoformat(timespec="seconds"), "subscribers": local_subs}


def save_subscribers(store: dict, sync_remote: bool = True) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    store["updated_at"] = datetime.now().isoformat(timespec="seconds")
    SUBSCRIBERS_PATH.write_text(json.dumps(store, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if sync_remote:
        _push_subscribers_to_gist(store)


def upsert_subscriber(
    chat_id: str | int,
    first_name: str = "",
    username: str = "",
    active: bool = True,
    role: str = "subscriber",
    status: str | None = None,
    sync_remote: bool = True,
) -> tuple[bool, dict]:
    """Add or update a subscriber. Returns (is_newly_added, record)."""
    cid = str(chat_id).strip()
    store = load_subscribers(sync_remote=False)
    subs = store["subscribers"]
    now_iso = datetime.now().isoformat(timespec="seconds")
    existed = cid in subs
    rec = dict(subs.get(cid) or {})
    rec["chat_id"] = cid
    if first_name:
        rec["first_name"] = first_name.strip()
    elif "first_name" not in rec:
        rec["first_name"] = ""
    if username:
        rec["username"] = username.strip().lstrip("@")
    elif "username" not in rec:
        rec["username"] = ""
    rec["role"] = rec.get("role") if rec.get("role") == "owner" else role
    rec["active"] = bool(active)
    rec["status"] = status or ("active" if active else "unsubscribed")
    rec.setdefault("subscribed_at", now_iso)
    rec["updated_at"] = now_iso
    subs[cid] = rec
    save_subscribers(store, sync_remote=sync_remote)
    return (not existed), rec


def deactivate_subscriber(chat_id: str | int, reason: str = "unsubscribed", sync_remote: bool = True) -> bool:
    cid = str(chat_id).strip()
    store = load_subscribers(sync_remote=False)
    subs = store["subscribers"]
    now_iso = datetime.now().isoformat(timespec="seconds")
    rec = dict(subs.get(cid) or {"chat_id": cid, "subscribed_at": now_iso})
    was_active = bool(rec.get("active", True))
    rec["active"] = False
    rec["status"] = reason
    rec["updated_at"] = now_iso
    subs[cid] = rec
    save_subscribers(store, sync_remote=sync_remote)
    return was_active


def remove_subscriber(chat_id: str | int, sync_remote: bool = True) -> bool:
    cid = str(chat_id).strip()
    store = load_subscribers(sync_remote=False)
    subs = store["subscribers"]
    if cid not in subs:
        return False
    del subs[cid]
    save_subscribers(store, sync_remote=sync_remote)
    return True


def get_broadcast_chat_ids(owner_chat_id: str | None, sync_remote: bool = True) -> list[str]:
    store = load_subscribers(sync_remote=sync_remote)
    subs = store["subscribers"]
    ordered: list[str] = []
    seen: set[str] = set()

    def _add(cid_val: str) -> None:
        c = cid_val.strip()
        if c and c not in seen:
            seen.add(c)
            ordered.append(c)

    # 1. Owner is included by default unless explicitly deactivated in store
    if owner_chat_id:
        o_cid = str(owner_chat_id).strip()
        o_rec = subs.get(o_cid)
        if o_rec is None or o_rec.get("active", True):
            _add(o_cid)

    # 2. Optional comma-separated TELEGRAM_SUBSCRIBER_IDS env var (works cleanly in GitHub Actions Secrets)
    extra_env = os.environ.get("TELEGRAM_SUBSCRIBER_IDS", "").strip()
    if extra_env:
        for raw in re.split(r"[\s,;]+", extra_env):
            if raw:
                rec = subs.get(raw)
                if rec is None or rec.get("active", True):
                    _add(raw)

    # 3. Active subscribers from local / Gist store
    for cid, rec in subs.items():
        if rec.get("active", True):
            _add(cid)

    return ordered


def format_subscribers_report(owner_chat_id: str | None) -> str:
    store = load_subscribers(sync_remote=True)
    subs = store["subscribers"]
    active_ids = get_broadcast_chat_ids(owner_chat_id, sync_remote=False)

    lines = [
        f"👥 <b>Cadence 晨读 · 订阅者管理</b>",
        f"当前每日推送人数：<b>{len(active_ids)}</b> 人\n",
    ]
    if not active_ids and not subs:
        lines.append("暂无订阅者。")
    else:
        for idx, cid in enumerate(active_ids, 1):
            rec = subs.get(cid) or {}
            name = html.escape(rec.get("first_name") or ("管理员" if cid == str(owner_chat_id) else "未命名"))
            uname = f" @{html.escape(rec['username'])}" if rec.get("username") else ""
            tag = " 👑" if cid == str(owner_chat_id) else ""
            lines.append(f"{idx}. <b>{name}</b>{uname}{tag} — <code>{cid}</code>")

        inactive = [(cid, r) for cid, r in subs.items() if not r.get("active", True)]
        if inactive:
            lines.append(f"\n<i>已退订/停用（{len(inactive)}）：</i>")
            for cid, r in inactive[:10]:
                name = html.escape(r.get("first_name") or "用户")
                st = html.escape(r.get("status") or "inactive")
                lines.append(f"• {name} (<code>{cid}</code>) — {st}")

    lines.append(
        "\n🛠 <b>管理指令</b>：\n"
        "• <code>/subscribers add &lt;chat_id&gt; [备注]</code>\n"
        "• <code>/subscribers remove &lt;chat_id&gt;</code>\n"
        "• <code>/broadcast &lt;公告内容&gt;</code>"
    )
    return "\n".join(lines)


def push_issue(
    token: str,
    chat_id: str,
    date_str: str | None,
    web_url: str,
    cached_photo_id: str | None = None,
    cached_audio_id: str | None = None,
) -> tuple[str | None, str | None]:
    issue = load_issue(date_str)
    d = issue["date"]
    cover_png, thumb_jpg = ensure_issue_art(d)
    caption_html, reply_markup = format_daily_card(issue, web_url, has_cover=(cover_png is not None))
    out_photo_id = cached_photo_id
    out_audio_id = cached_audio_id

    if cover_png is not None:
        if cached_photo_id:
            payload_photo: dict = {
                "chat_id": str(chat_id),
                "photo": cached_photo_id,
                "caption": caption_html,
                "parse_mode": "HTML",
            }
            if reply_markup:
                payload_photo["reply_markup"] = reply_markup
            try:
                tg_api(token, "sendPhoto", payload_photo)
            except Exception:
                payload_photo["caption"] = caption_html.replace("<blockquote expandable>", "<blockquote>")
                tg_api(token, "sendPhoto", payload_photo)
        else:
            photo_fields: dict[str, str] = {
                "chat_id": str(chat_id),
                "caption": caption_html,
                "parse_mode": "HTML",
            }
            if reply_markup:
                photo_fields["reply_markup"] = json.dumps(reply_markup, ensure_ascii=False)
            try:
                res_photo = tg_upload_multipart(
                    token,
                    "sendPhoto",
                    fields=photo_fields,
                    files={"photo": cover_png},
                )
            except Exception:
                # Fallback if older client/API rejects expandable attribute
                photo_fields["caption"] = caption_html.replace("<blockquote expandable>", "<blockquote>")
                res_photo = tg_upload_multipart(
                    token,
                    "sendPhoto",
                    fields=photo_fields,
                    files={"photo": cover_png},
                )
            photos = res_photo.get("photo") if isinstance(res_photo, dict) else None
            if isinstance(photos, list) and photos:
                out_photo_id = photos[-1].get("file_id")
        print(f"[Telegram] Sent editorial cover card ({d}) to {_mask_chat_id(chat_id)}", flush=True)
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
        print(f"[Telegram] Sent text card ({d}) to {_mask_chat_id(chat_id)}", flush=True)

    bi_mp3 = AUDIO_DIR / f"{d}-bilingual.mp3"
    if bi_mp3.exists():
        main_title = issue["title_zh"].split("：")[0].split(":")[0].strip()
        issue_no = issue.get("issue_number", 1)
        cat = issue.get("category", "双语伴听")
        if cached_audio_id:
            tg_api(
                token,
                "sendAudio",
                {
                    "chat_id": str(chat_id),
                    "audio": cached_audio_id,
                    "title": main_title,
                    "performer": f"Cadence · Issue {issue_no:02d} · {cat}",
                },
            )
            print(f"[Telegram] Sent cached bilingual audio to {_mask_chat_id(chat_id)}", flush=True)
        else:
            audio_files: dict[str, Path] = {"audio": bi_mp3}
            if thumb_jpg is not None:
                audio_files["thumbnail"] = thumb_jpg

            res_audio = tg_upload_multipart(
                token,
                "sendAudio",
                fields={
                    "chat_id": str(chat_id),
                    "title": main_title,
                    "performer": f"Cadence · Issue {issue_no:02d} · {cat}",
                },
                files=audio_files,
            )
            if isinstance(res_audio, dict) and isinstance(res_audio.get("audio"), dict):
                out_audio_id = res_audio["audio"].get("file_id")
            print(f"[Telegram] Uploaded bilingual audio {bi_mp3.name} with custom cover", flush=True)

    return out_photo_id, out_audio_id


def push_to_all_subscribers(
    token: str,
    owner_chat_id: str | None,
    date_str: str | None,
    web_url: str,
    target_chat_id: str | None = None,
    force: bool = False,
) -> tuple[int, int]:
    resolved_issue = load_issue(date_str)
    resolved_date = str(resolved_issue.get("date") or date_str or "").strip()

    if not target_chat_id and not force and resolved_date:
        state = load_push_state(sync_remote=True)
        if resolved_date in state.get("daily", []):
            print(
                f"⏭️ 期数 {resolved_date} 已向全体订阅者广播过，跳过重复推送（如需强制重推请加 --force）。",
                flush=True,
            )
            return 0, 0

    targets = [target_chat_id.strip()] if target_chat_id else get_broadcast_chat_ids(owner_chat_id, sync_remote=True)
    if not targets:
        print("❌ 没有可推送的订阅者，请先配置 TELEGRAM_CHAT_ID 或添加订阅者。", file=sys.stderr)
        sys.exit(1)

    photo_id: str | None = None
    audio_id: str | None = None
    ok_count = 0
    fail_count = 0

    for idx, cid in enumerate(targets):
        try:
            photo_id, audio_id = push_issue(
                token,
                cid,
                resolved_date or date_str,
                web_url,
                cached_photo_id=photo_id,
                cached_audio_id=audio_id,
            )
            ok_count += 1
        except urllib.error.HTTPError as exc:
            fail_count += 1
            if exc.code == 403:
                print(f"[Telegram] {_mask_chat_id(cid)} blocked the bot (403); marking inactive.", file=sys.stderr, flush=True)
                deactivate_subscriber(cid, reason="blocked", sync_remote=True)
            else:
                print(f"[Telegram] Failed pushing to {_mask_chat_id(cid)} (HTTP {exc.code}): {exc}", file=sys.stderr, flush=True)
        except Exception as exc:
            fail_count += 1
            print(f"[Telegram] Failed pushing to {_mask_chat_id(cid)}: {exc}", file=sys.stderr, flush=True)
        if idx + 1 < len(targets):
            time.sleep(0.15)

    if not target_chat_id and ok_count > 0 and resolved_date:
        record_push_done("daily", resolved_date)

    print(f"📬 推送完成：成功 {ok_count}/{len(targets)}，失败 {fail_count}", flush=True)
    return ok_count, fail_count


def format_weekly_review_card(
    web_url: str,
    is_owner: bool = False,
    weekday_num: int | None = None,
    cloud_state: dict | None = None,
) -> tuple[str, dict | None]:
    """Build Saturday/Sunday zero-backlog review digest from the latest 5 issues & optional Gist vocab/WPM."""
    bj_now = datetime.now(timezone(timedelta(hours=8)))
    dow = weekday_num if weekday_num is not None else bj_now.isoweekday()
    today_iso = bj_now.strftime("%Y-%m-%d")
    cutoff_iso = (bj_now - timedelta(days=7)).strftime("%Y-%m-%d")

    idx_path = CONTENT_DIR / "index.json"
    issues_meta = []
    if idx_path.exists():
        issues_meta = json.loads(idx_path.read_text(encoding="utf-8")).get("issues", [])
    recent_issues = issues_meta[:5]

    if dow == 7:
        header = "🎙 <b>周日开口收官 · 60 秒串联复述挑战</b>"
        sub_note = "周末停更不追新，用 5 分钟把本周读过的思想真正说出来。"
    else:
        header = "🌿 <b>周末轻复盘 · 本周核心表达与思维串联</b>"
        sub_note = "周末停更不追新，给大脑留白消化，彻底告别未读负罪感。"

    lines: list[str] = [header, f"<i>{sub_note}</i>", ""]

    if recent_issues:
        lines.append("<b>📚 本周精读回顾（最近 5 期）</b>")
        for it in recent_issues:
            title_zh = html.escape((it.get("title_zh") or "").split("：")[0].split(":")[0].strip())
            mm_name = html.escape(it.get("mental_model_name") or "")
            mm_suffix = f"（{mm_name}）" if mm_name else ""
            lines.append(f"• <b>{title_zh}</b>{mm_suffix}")
        lines.append("")

    # Gather up to 5 high-leverage expressions/vocab items (owner's Gist saves first, then week's issue expressions)
    review_items: list[tuple[str, str]] = []
    seen_en: set[str] = set()
    srs_due_count = 0
    wpm_line = ""

    if is_owner and isinstance(cloud_state, dict):
        vocab_list = cloud_state.get("vocab") or []
        if isinstance(vocab_list, list):
            recent_saved = []
            for v in vocab_list:
                if not isinstance(v, dict) or not v.get("word"):
                    continue
                next_rev = str(v.get("nextReview") or "")
                if next_rev and next_rev <= today_iso:
                    srs_due_count += 1
                saved_at = str(v.get("reviewedAt") or v.get("savedAt") or "")
                if saved_at[:10] >= cutoff_iso or (next_rev and next_rev <= today_iso):
                    recent_saved.append(v)
            recent_saved.sort(key=lambda x: str(x.get("reviewedAt") or x.get("savedAt") or ""), reverse=True)
            for v in recent_saved[:3]:
                en_txt = str(v.get("word") or "").strip()
                zh_txt = str(v.get("zh") or v.get("meaning") or "").strip()
                if en_txt and en_txt.lower() not in seen_en:
                    seen_en.add(en_txt.lower())
                    review_items.append((en_txt, zh_txt or "个人收藏"))

        wpm_hist = cloud_state.get("wpm_history") or []
        if isinstance(wpm_hist, list) and len(wpm_hist) >= 2:
            valid_wpm = [
                int(h.get("wpm"))
                for h in wpm_hist
                if isinstance(h, dict) and str(h.get("wpm", "")).isdigit() and int(h.get("wpm")) > 0
            ]
            if len(valid_wpm) >= 2:
                latest_wpm = valid_wpm[-1]
                prev_avg = round(sum(valid_wpm[:-1]) / len(valid_wpm[:-1]))
                delta = latest_wpm - prev_avg
                sign = "+" if delta >= 0 else ""
                wpm_line = f"📈 朗读配速：最新 <b>{latest_wpm} WPM</b>（较历史均值 {prev_avg} WPM，{sign}{delta}）"

    for it in recent_issues:
        if len(review_items) >= 5:
            break
        try:
            full_issue = load_issue(it["date"])
        except Exception:
            continue
        for exp in full_issue.get("expressions") or []:
            en_txt = str(exp.get("en") or "").strip()
            zh_txt = str(exp.get("zh") or "").strip()
            if en_txt and en_txt.lower() not in seen_en:
                seen_en.add(en_txt.lower())
                review_items.append((en_txt, zh_txt))
                break

    if review_items:
        lines.append("<b>🧩 本周精选可迁移句式 / 词块</b>")
        for en_txt, zh_txt in review_items[:5]:
            zh_part = f" — {html.escape(zh_txt)}" if zh_txt else ""
            lines.append(f"• <code>{html.escape(en_txt)}</code>{zh_part}")
        lines.append("")

    if is_owner and (srs_due_count > 0 or wpm_line):
        if srs_due_count > 0:
            lines.append(f"🗂 待复习 SRS 卡片：<b>{srs_due_count}</b> 项")
        if wpm_line:
            lines.append(wpm_line)
        lines.append("")

    lines.append(
        "🎯 <b>60 秒周末开口挑战</b>：\n"
        "任选本周最触动你的 1 个观点，试着套用上方至少 1 个英文句式，"
        "发一段 60 秒语音或默念复述，本周即算圆满收官，零未读负担！"
    )

    reply_markup = None
    if web_url and web_url.startswith("https://"):
        sep = "&" if "?" in web_url else "?"
        vocab_link = f"{web_url}{sep}vocab=1"
        deck_link = f"{web_url}{sep}deck=1"
        reply_markup = {
            "inline_keyboard": [
                [
                    {"text": "📒 打开生词与句式本", "web_app": {"url": vocab_link}},
                    {"text": "🃏 随心抽一篇回顾", "web_app": {"url": deck_link}},
                ]
            ]
        }

    return "\n".join(lines), reply_markup


def push_weekly_to_all_subscribers(
    token: str,
    owner_chat_id: str | None,
    web_url: str,
    target_chat_id: str | None = None,
    dry_run: bool = False,
    force: bool = False,
) -> tuple[int, int]:
    today_hkt = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d")
    if not dry_run and not target_chat_id and not force:
        state = load_push_state(sync_remote=True)
        if today_hkt in state.get("weekly", []):
            print(
                f"⏭️ 周末复盘（{today_hkt}）今日已向全体订阅者广播过，跳过重复推送（如需强制重推请加 --force）。",
                flush=True,
            )
            return 0, 0

    cloud_state = _pull_learning_state_from_gist()
    if dry_run:
        text_html, markup = format_weekly_review_card(web_url, is_owner=True, cloud_state=cloud_state)
        print("=== [DRY-RUN] Weekend Review Digest ===")
        print(text_html)
        if markup:
            print("\nInline Keyboard:", json.dumps(markup, ensure_ascii=False))
        return 1, 0

    targets = [target_chat_id.strip()] if target_chat_id else get_broadcast_chat_ids(owner_chat_id, sync_remote=True)
    if not targets:
        print("❌ 没有可推送的订阅者，请先配置 TELEGRAM_CHAT_ID 或添加订阅者。", file=sys.stderr)
        sys.exit(1)

    ok_count = 0
    fail_count = 0
    for idx, cid in enumerate(targets):
        is_owner = bool(owner_chat_id and str(cid) == str(owner_chat_id).strip())
        text_html, reply_markup = format_weekly_review_card(
            web_url,
            is_owner=is_owner,
            cloud_state=cloud_state if is_owner else None,
        )
        payload: dict = {
            "chat_id": str(cid),
            "text": text_html,
            "parse_mode": "HTML",
            "disable_web_page_preview": True,
        }
        if reply_markup:
            payload["reply_markup"] = reply_markup
        try:
            tg_api(token, "sendMessage", payload)
            ok_count += 1
            print(f"[Telegram] Sent weekend review digest to {_mask_chat_id(cid)}", flush=True)
        except urllib.error.HTTPError as exc:
            fail_count += 1
            if exc.code == 403:
                print(f"[Telegram] {_mask_chat_id(cid)} blocked the bot (403); marking inactive.", file=sys.stderr, flush=True)
                deactivate_subscriber(cid, reason="blocked", sync_remote=True)
            else:
                print(f"[Telegram] Failed weekend push to {_mask_chat_id(cid)} (HTTP {exc.code}): {exc}", file=sys.stderr, flush=True)
        except Exception as exc:
            fail_count += 1
            print(f"[Telegram] Failed weekend push to {_mask_chat_id(cid)}: {exc}", file=sys.stderr, flush=True)
        if idx + 1 < len(targets):
            time.sleep(0.15)

    if not target_chat_id and ok_count > 0:
        record_push_done("weekly", today_hkt)

    print(f"🌿 周末复盘推送完成：成功 {ok_count}/{len(targets)}，失败 {fail_count}", flush=True)
    return ok_count, fail_count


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


def set_bot_avatar(token: str, avatar_path: Path | None = None) -> None:
    target = avatar_path or (ROOT / "assets" / "bot-avatar.png")
    if not target.exists():
        raise FileNotFoundError(f"Avatar file not found: {target}")

    me = tg_api(token, "getMe")
    with tempfile.TemporaryDirectory() as tmp_dir:
        upload_file = target
        if target.suffix.lower() != ".jpg" and target.suffix.lower() != ".jpeg":
            jpg_tmp = Path(tmp_dir) / "bot-avatar.jpg"
            sips_bin = Path("/usr/bin/sips")
            if sips_bin.exists():
                subprocess.run(
                    [str(sips_bin), "-s", "format", "jpeg", "-s", "formatOptions", "95", str(target), "--out", str(jpg_tmp)],
                    capture_output=True,
                    check=True,
                )
                upload_file = jpg_tmp
            else:
                try:
                    from PIL import Image  # type: ignore

                    Image.open(target).convert("RGB").save(jpg_tmp, format="JPEG", quality=95)
                    upload_file = jpg_tmp
                except Exception:
                    upload_file = target

        tg_upload_multipart(
            token,
            "setMyProfilePhoto",
            fields={"photo": json.dumps({"type": "static", "photo": "attach://avatar_file"})},
            files={"avatar_file": upload_file},
        )
    print(f"✅ 已将 @{me.get('username')} 的线上头像更新为 {target.relative_to(ROOT) if target.is_relative_to(ROOT) else target}", flush=True)


def load_tracks_hydrated() -> list[dict]:
    tracks_path = CONTENT_DIR / "tracks.json"
    idx_path = CONTENT_DIR / "index.json"
    if not tracks_path.exists() or not idx_path.exists():
        return []
    try:
        raw_tracks = json.loads(tracks_path.read_text(encoding="utf-8")).get("tracks", [])
        issues = json.loads(idx_path.read_text(encoding="utf-8")).get("issues", [])
    except Exception:
        return []
    manifest_map = {it.get("date"): it for it in issues if it.get("date")}
    hydrated: list[dict] = []
    for trk in raw_tracks:
        seen: set[str] = set()
        items: list[dict] = []
        for dt in trk.get("dates") or []:
            if dt in manifest_map and dt not in seen:
                seen.add(dt)
                items.append(manifest_map[dt])
        cat = trk.get("category")
        if cat:
            extras = sorted(
                (it for it in issues if it.get("category") == cat and it.get("date") not in seen),
                key=lambda x: x.get("date", ""),
            )
            for it in extras:
                seen.add(it["date"])
                items.append(it)
        if items:
            hydrated.append({**trk, "items": items})
    return hydrated


def get_subscriber_track_state(cid: str) -> tuple[str, dict[str, int]]:
    store = load_subscribers(sync_remote=False)
    rec = (store.get("subscribers") or {}).get(str(cid)) or {}
    active_track = str(rec.get("active_track") or "")
    raw_cursors = rec.get("track_cursors") or {}
    cursors = {str(k): int(v) for k, v in raw_cursors.items() if isinstance(v, (int, float))}
    return active_track, cursors


def update_subscriber_track_state(cid: str, track_id: str, cursor_idx: int | None = None) -> None:
    cid_str = str(cid).strip()
    store = load_subscribers(sync_remote=False)
    subs = store.setdefault("subscribers", {})
    rec = subs.get(cid_str)
    if not rec:
        rec = {
            "chat_id": cid_str,
            "first_name": "",
            "username": "",
            "role": "owner" if is_owner_chat_id(cid_str) else "subscriber",
            "active": True,
            "subscribed_at": datetime.now().isoformat(timespec="seconds"),
        }
        subs[cid_str] = rec
    rec["active_track"] = track_id
    cursors = rec.setdefault("track_cursors", {})
    if cursor_idx is not None:
        cursors[track_id] = max(0, int(cursor_idx))
    rec["updated_at"] = datetime.now().isoformat(timespec="seconds")
    save_subscribers(store, sync_remote=True)


def send_tracks_menu(token: str, cid: str, web_url: str) -> None:
    tracks = load_tracks_hydrated()
    if not tracks:
        tg_api(token, "sendMessage", {"chat_id": cid, "text": "📚 暂未配置专题路径。"})
        return
    active_track, cursors = get_subscriber_track_state(cid)
    lines = [
        "🧭 <b>Cadence · 体系化专题学习路径</b>",
        "不想翻日期目录？选一条专题路径，按推荐顺序逐课领取历史精读（卡片 + 双语音频）：",
        "",
    ]
    kb: list[list[dict]] = []
    for trk in tracks:
        tid = trk["id"]
        total = len(trk["items"])
        done = min(cursors.get(tid, 0), total)
        mark = "⭐️ " if trk.get("featured") else ("▶️ " if tid == active_track else "📘 ")
        prog = "已通关 ✅" if done >= total else f"{done}/{total} 课"
        lines.append(f"{mark}<b>{html.escape(trk['title'])}</b>（{prog}）")
        kb.append([{"text": f"{mark}{trk['title']} · {prog}", "callback_data": f"track_pick:{tid}"}])
    tg_api(
        token,
        "sendMessage",
        {
            "chat_id": cid,
            "parse_mode": "HTML",
            "text": "\n".join(lines),
            "reply_markup": {"inline_keyboard": kb},
        },
    )


def send_track_detail(token: str, cid: str, track_id: str, web_url: str) -> None:
    tracks = load_tracks_hydrated()
    trk = next((t for t in tracks if t["id"] == track_id), None)
    if not trk:
        tg_api(token, "sendMessage", {"chat_id": cid, "text": "未找到该专题路径，请发 /tracks 重新选择。"})
        return
    _, cursors = get_subscriber_track_state(cid)
    total = len(trk["items"])
    cursor = min(cursors.get(track_id, 0), total)
    next_idx = cursor if cursor < total else 0
    update_subscriber_track_state(cid, track_id)

    lines = [
        f"🎯 <b>{html.escape(trk['title'])}</b>",
        f"<i>{html.escape(trk.get('subtitle', ''))}</i>",
        "",
        "<b>课表顺序：</b>",
    ]
    for i, it in enumerate(trk["items"]):
        main_title = (it.get("title_zh") or "").split("：")[0].split(":")[0].strip()
        if i < cursor:
            icon = "✅"
        elif i == next_idx:
            icon = "👉"
        else:
            icon = f"{i + 1}."
        lines.append(f"{icon} 第 {i + 1} 课 · {html.escape(main_title)}")

    cta_text = (
        f"🎧 重温第 1/{total} 课"
        if cursor >= total
        else f"🎧 领取第 {next_idx + 1}/{total} 课（卡片+音频）"
    )
    kb: list[list[dict]] = [[{"text": cta_text, "callback_data": f"track_send:{track_id}:{next_idx}"}]]
    if web_url.startswith("https://"):
        sep = "&" if "?" in web_url else "?"
        kb.append(
            [
                {
                    "text": "📖 在晨读小程序开启本专题连播",
                    "web_app": {"url": f"{web_url}{sep}track={urllib.parse.quote(track_id)}"},
                }
            ]
        )
    kb.append([{"text": "⬅️ 返回全部专题", "callback_data": "track_menu"}])
    tg_api(
        token,
        "sendMessage",
        {
            "chat_id": cid,
            "parse_mode": "HTML",
            "text": "\n".join(lines),
            "reply_markup": {"inline_keyboard": kb},
        },
    )


def send_track_lesson(token: str, cid: str, track_id: str, idx: int, web_url: str) -> None:
    tracks = load_tracks_hydrated()
    trk = next((t for t in tracks if t["id"] == track_id), None)
    if not trk or idx < 0 or idx >= len(trk["items"]):
        tg_api(token, "sendMessage", {"chat_id": cid, "text": "该课程不存在，请发 /tracks 查看最新课表。"})
        return
    item = trk["items"][idx]
    total = len(trk["items"])
    push_issue(token, cid, item["date"], web_url)
    next_cursor = max(idx + 1, get_subscriber_track_state(cid)[1].get(track_id, 0))
    update_subscriber_track_state(cid, track_id, cursor_idx=next_cursor)

    if idx + 1 < total:
        next_item = trk["items"][idx + 1]
        next_title = (next_item.get("title_zh") or "").split("：")[0].split(":")[0].strip()
        kb = [
            [
                {
                    "text": f"⏭ 领取下一课（第 {idx + 2}/{total} 课 · {next_title[:12]}）",
                    "callback_data": f"track_send:{track_id}:{idx + 1}",
                }
            ],
            [{"text": "🧭 查看全部专题", "callback_data": "track_menu"}],
        ]
        msg_text = (
            f"📍 <b>{html.escape(trk['title'])}</b> · 已送达第 <b>{idx + 1}/{total}</b> 课\n"
            f"读完随时点击下方按钮，按顺序领取下一课。"
        )
    else:
        kb = [[{"text": "🧭 选择下一个专题", "callback_data": "track_menu"}]]
        msg_text = (
            f"🎉 <b>恭喜通关「{html.escape(trk['title'])}」全部 {total} 课！</b>\n"
            f"可以点击下方按钮开启下一条思维模型专题。"
        )
    tg_api(
        token,
        "sendMessage",
        {
            "chat_id": cid,
            "parse_mode": "HTML",
            "text": msg_text,
            "reply_markup": {"inline_keyboard": kb},
        },
    )


def configure_bot_profile(token: str, web_url: str) -> None:
    me = tg_api(token, "getMe")
    tg_api(
        token,
        "setMyCommands",
        {
            "commands": [
                {"command": "today", "description": "获取最新一期双语精读海报与伴听音频"},
                {"command": "tracks", "description": "选择体系化专题路径（含新手 7 日起跑线）"},
                {"command": "history", "description": "浏览往期归档并点选重温"},
                {"command": "subscribe", "description": "订阅每日 07:00 自动早读推送"},
                {"command": "unsubscribe", "description": "取消每日自动推送（可随时重新订阅）"},
                {"command": "topic", "description": "预约下一期想读的选题或外刊链接"},
                {"command": "source", "description": "查看当前信息源、题材池与选题队列"},
                {"command": "stats", "description": "查看打卡天数、WPM 配速与词库成绩单"},
                {"command": "sync", "description": "一键配对手机端私密 GitHub Gist 云同步"},
                {"command": "help", "description": "使用指南：点词发音 · 订阅推送 · 语音复盘"},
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
    default_avatar = ROOT / "assets" / "bot-avatar.png"
    if default_avatar.exists():
        try:
            set_bot_avatar(token, default_avatar)
        except Exception as exc:
            print(f"[Warn] 自动更新 Bot 头像失败: {exc}", file=sys.stderr, flush=True)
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
        if jf.name in ("index.json", "topics_config.json"):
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


VOICE_COACH_SCHEMA = {
    "type": "object",
    "properties": {
        "transcript": {"type": "string"},
        "structure_score": {"type": "string"},
        "connectors_used": {"type": "array", "items": {"type": "string"}},
        "fluency_diagnosis": {"type": "string"},
        "upgraded_expression": {"type": "string"},
    },
    "required": [
        "transcript",
        "structure_score",
        "connectors_used",
        "fluency_diagnosis",
        "upgraded_expression",
    ],
}


def evaluate_voice_retelling_with_gemini(ogg_path: Path, issue: dict) -> dict | None:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key or not ogg_path.exists():
        return None

    nodes_desc = "\n".join(
        f"- {n.get('step')}: {n.get('cue_zh')} (EN路标: {n.get('connector_en')} / 中路标: {n.get('connector_zh')})"
        for n in issue.get("mental_model", {}).get("nodes", [])
    )
    exps_desc = "; ".join(e.get("en", "") for e in issue.get("expressions", [])[:5])
    coach_prompt = f"""你是一位温和、敏锐的双语演讲与结构化表达教练。学习者刚学完以下早读材料，并录了一段脱稿复述语音（可能是英文、中文或中英双语）：
【今日主题】{issue.get('title_zh')} ({issue.get('title_en')})
【三维逻辑脚手架】
{nodes_desc}
【今日可迁移高分句式】{exps_desc}

请仔细听取音频并按 JSON 格式返回：
1. transcript：忠实转写学习者实际说出的内容（保留口头禅或停顿痕迹以便自检）。
2. structure_score：简评 3 个逻辑节点的覆盖度（如「3/3 节点完整推进」或「2/3 节点覆盖，缺少第三段实战落点」）。
3. connectors_used：列出学习者在录音中实际用上的逻辑路标连接词（若无则返回空数组）。
4. fluency_diagnosis：60-100 字温和但一针见血的流利度与衔接诊断（指出亮点与卡顿/填充词改进点）。
5. upgraded_expression：挑出学习者录音里表达稍显平淡或卡壳的一句话，套用今日高分句式给出 1 句更地道干脆的英文升格示范（附简短中文）。
"""
    b64_audio = base64.b64encode(ogg_path.read_bytes()).decode("ascii")
    body = {
        "model": "gemini-4-hydrogen",
        "input": [
            {"type": "text", "text": coach_prompt},
            {"type": "audio", "data": b64_audio, "mime_type": "audio/ogg"},
        ],
        "response_format": {
            "type": "text",
            "mime_type": "application/json",
            "schema": VOICE_COACH_SCHEMA,
        },
    }
    req = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "x-goog-api-key": api_key,
            "Content-Type": "application/json",
            "Api-Revision": "2026-05-20",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=65) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        out_txt = payload.get("output_text")
        if not out_txt:
            parts = []
            for st in payload.get("steps", []):
                if st.get("type") == "model_output":
                    for p in st.get("content", []):
                        if p.get("type") == "text":
                            parts.append(p.get("text", ""))
            out_txt = "".join(parts)
        return json.loads(out_txt) if out_txt else None
    except Exception as exc:
        print(f"[Warn] Gemini voice review skipped: {exc}", file=sys.stderr, flush=True)
        return None


def append_voice_note_to_obsidian(issue_date: str, rel_rec_path: str, duration: int, ai_review: dict | None = None) -> Path | None:
    daily_dir = OBSIDIAN_DIR / "01-每日精读"
    if not daily_dir.exists():
        return None
    rec_link = OBSIDIAN_DIR / "_recordings"
    if not rec_link.exists() and not rec_link.is_symlink():
        try:
            os.symlink("../recordings", rec_link)
        except OSError:
            pass

    candidates = sorted(daily_dir.glob(f"{issue_date}-*.md"))
    if not candidates:
        candidates = sorted(daily_dir.glob("*.md"), reverse=True)
    if not candidates:
        return None

    target_md = candidates[0]
    raw = target_md.read_text(encoding="utf-8")
    end_marker = "<!-- USER_NOTES_END -->"
    if end_marker not in raw:
        return None

    now_hm = datetime.now().strftime("%H:%M")
    entry_lines = [
        f"- **🎙 Telegram 脱稿复述录音 (`{now_hm}` · {duration}s)**：",
        f"  ![[_recordings/{rel_rec_path}]]",
    ]
    if ai_review:
        conn_txt = "、".join(ai_review.get("connectors_used") or []) or "未明显检出路标词"
        entry_lines.append(f"  - **原声转写**：{ai_review.get('transcript', '').strip()}")
        entry_lines.append(f"  - **结构与衔接**：{ai_review.get('structure_score', '')}（命中路标：`{conn_txt}`）")
        entry_lines.append(f"  - **教练点评**：{ai_review.get('fluency_diagnosis', '').strip()}")
        entry_lines.append(f"  - **表达升格**：`{ai_review.get('upgraded_expression', '').strip()}`")

    updated = raw.replace(end_marker, "\n".join(entry_lines) + f"\n{end_marker}")
    target_md.write_text(updated, encoding="utf-8")
    return target_md


def format_source_and_queue_info() -> str:
    cfg_path = CONTENT_DIR / "topics_config.json"
    if not cfg_path.exists():
        return "⚠️ 未找到 <code>content/topics_config.json</code>。"
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    lines = [
        "📡 <b>晨读信息源与选题配置</b>",
        f"难度定标：<code>{html.escape(cfg.get('cefr_target', 'CET-4'))}</code> ｜ 篇幅：<code>{cfg.get('word_count_range_en', [280, 360])[0]}–{cfg.get('word_count_range_en', [280, 360])[1]} 词</code>",
        "",
    ]
    for c in cfg.get("categories", []):
        ins = " · ".join(c.get("inspirations", [])[:4])
        feeds_cnt = len(c.get("rss_feeds") or [])
        lines.append(f"• <b>{html.escape(c['name'])}</b>（订阅 {feeds_cnt} 个外刊 RSS）")
        lines.append(f"  {html.escape(c.get('description', ''))}")
        lines.append(f"  <i>思想源：{html.escape(ins)}</i>")

    q = cfg.get("upcoming_queue") or []
    lines.append("")
    if q:
        lines.append(f"📌 <b>待出刊点单队列（共 {len(q)} 项，下期优先使用）：</b>")
        for i, item in enumerate(q, 1):
            lines.append(f"  {i}. {html.escape(str(item))}")
    else:
        lines.append("📌 <b>待出刊点单队列：</b>当前为空（按领域轮替 + RSS 最新外刊自动选题）")

    lines.extend([
        "",
        "💡 <b>如何随时点单：</b>",
        "直接发送 <code>/topic 你想看的话题或英文文章链接</code>（如 <code>/topic 供应链牛鞭效应</code>），即可排入下一期首优队列；发送 <code>/topic clear</code> 可清空队列。",
    ])
    return "\n".join(lines)


def update_topic_queue(arg_str: str) -> str:
    cfg_path = CONTENT_DIR / "topics_config.json"
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    q: list[str] = list(cfg.get("upcoming_queue") or [])

    if not arg_str:
        return format_source_and_queue_info()
    if arg_str.lower() in ("clear", "清空"):
        cfg["upcoming_queue"] = []
        cfg_path.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return "✅ 已清空手动点单队列，恢复按领域与外刊 RSS 自动轮替。"

    q.append(arg_str)
    cfg["upcoming_queue"] = q
    cfg_path.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return (
        f"✅ <b>已加入晨读选题队列（第 {len(q)} 顺位）：</b>\n"
        f"<code>{html.escape(arg_str)}</code>\n\n"
        "下一期自动生成时将优先围绕该主题（或链接原文）编写双语精读。"
    )


def format_stats_report() -> str:
    idx_file = CONTENT_DIR / "index.json"
    issues = json.loads(idx_file.read_text(encoding="utf-8")).get("issues", []) if idx_file.exists() else []
    rec_count = sum(1 for _ in RECORDINGS_DIR.rglob("*.ogg")) if RECORDINGS_DIR.exists() else 0

    cloud_state: dict = _pull_learning_state_from_gist() or {}
    gist_id = os.environ.get("SYNC_GIST_ID", "").strip()
    if not cloud_state and gist_id:
        try:
            proc = subprocess.run([GH_BIN, "api", f"/gists/{gist_id}"], capture_output=True, text=True, timeout=10)
            if proc.returncode == 0:
                gobj = json.loads(proc.stdout)
                fobj = (gobj.get("files") or {}).get("morning-read-state.json")
                if fobj and fobj.get("content"):
                    cloud_state = json.loads(fobj["content"])
        except Exception:
            pass
    if not cloud_state and (DATA_DIR / "cloud_snapshot.json").exists():
        try:
            cloud_state = json.loads((DATA_DIR / "cloud_snapshot.json").read_text(encoding="utf-8"))
        except Exception:
            pass

    checkins = cloud_state.get("checkins") or {}
    vocab = cloud_state.get("vocab") or []
    wpm_hist = cloud_state.get("wpm_history") or []
    en_wpm = next((h["rate"] for h in reversed(wpm_hist) if h.get("lang") == "en"), None)
    zh_cpm = next((h["rate"] for h in reversed(wpm_hist) if h.get("lang") == "zh"), None)

    word_cnt = sum(1 for v in vocab if v.get("kind") != "pattern")
    pat_cnt = sum(1 for v in vocab if v.get("kind") == "pattern")

    lines = [
        "📊 <b>Cadence · 晨读训练成绩单</b>",
        "",
        f"• 已发布精读期次：<b>{len(issues)} 期</b>",
        f"• 累计三环打卡：<b>{len(checkins)} 天</b>",
        f"• 最新英文配速：<b>{f'{en_wpm} WPM' if en_wpm else '待首测（目标 135 WPM）'}</b>",
        f"• 最新中文配速：<b>{f'{zh_cpm} 字/分' if zh_cpm else '待首测（目标 230 字/分）'}</b>",
        f"• 个人词库沉淀：<b>{len(vocab)} 项</b>（生词 {word_cnt} · 语块 {pat_cnt}）",
        f"• 归档复述语音：<b>{rec_count} 条</b>",
    ]
    if not gist_id:
        lines.extend(["", "<i>提示：发送 /sync 可一键绑定手机与电脑云同步。</i>"])
    return "\n".join(lines)


def build_mobile_sync_payload(cid: str, web_url: str) -> dict:
    gist_id = os.environ.get("SYNC_GIST_ID", "").strip()
    if not gist_id or not web_url.startswith("https://"):
        return {
            "chat_id": cid,
            "parse_mode": "HTML",
            "text": "⚠️ 尚未配置 <code>SYNC_GIST_ID</code> 或 HTTPS <code>WEB_APP_URL</code>。请先在电脑运行 <code>python3 scripts/sync_cloud.py init</code>。",
        }

    gh_tok = _resolve_gist_token()
    if not gh_tok:
        return {
            "chat_id": cid,
            "parse_mode": "HTML",
            "disable_web_page_preview": True,
            "text": (
                "🔒 <b>安全拦截：未配置专用 <code>SYNC_GIST_TOKEN</code></b>\n\n"
                "为防止高权限 GitHub 账号凭证泄露至手机端，已禁用 <code>gh auth token</code> 自动兜底。\n"
                "请先创建一个<b>仅勾选 <code>gist</code> 权限</b>的专用 Token，写入 <code>.env</code> 的 <code>SYNC_GIST_TOKEN</code> 后重试：\n"
                f"👉 <a href=\"{GIST_ONLY_TOKEN_URL}\">一键创建 Gist-only Token</a>"
            ),
        }

    is_valid, scopes = _inspect_github_token_scopes(gh_tok)
    if not is_valid:
        return {
            "chat_id": cid,
            "parse_mode": "HTML",
            "text": "⚠️ <code>SYNC_GIST_TOKEN</code> 无效或已过期，请更新后重试。",
        }

    excess_scopes = sorted(s for s in scopes if s in DANGEROUS_GH_SCOPES)
    if excess_scopes:
        return {
            "chat_id": cid,
            "parse_mode": "HTML",
            "disable_web_page_preview": True,
            "text": (
                "🛑 <b>安全拦截：拒绝向手机端下发高权限 GitHub Token</b>\n\n"
                f"检测到当前 <code>SYNC_GIST_TOKEN</code> 包含多余高危权限：<code>{html.escape(', '.join(excess_scopes))}</code>。\n"
                "请更换为<b>仅勾选 <code>gist</code> 权限</b>的最小权限 Token 后再重新配对：\n"
                f"👉 <a href=\"{GIST_ONLY_TOKEN_URL}\">一键创建 Gist-only Token</a>"
            ),
        }

    pair_url = f"{web_url}#sync={urllib.parse.quote(f'{gist_id}:{gh_tok}', safe='')}"
    return {
        "chat_id": cid,
        "parse_mode": "HTML",
        "protect_content": True,
        "text": (
            "🔐 <b>私密云同步一键配对</b>\n\n"
            f"目标 Gist：<code>{html.escape(gist_id[:10])}…</code>\n"
            "点击下方按钮进入小程序即可自动完成手机端绑定（绑定后凭证会自动从 URL 抹除，本消息已开启防转发保护）："
        ),
        "reply_markup": {
            "inline_keyboard": [
                [{"text": "🔗 一键绑定手机端 Gist 云同步  →", "web_app": {"url": pair_url}}]
            ]
        },
    }


def cmd_serve(token: str, allowed_chat_id: str | None, web_url: str) -> None:
    if not allowed_chat_id or not str(allowed_chat_id).strip():
        print(
            "❌ 安全拦截：未配置 TELEGRAM_CHAT_ID，拒绝启动 serve 监听（防止首个外部消息被自动绑定为管理员）。\n"
            "   请先运行 `python3 scripts/telegram_bot.py whoami` 获取你自己的 Chat ID 并写入 .env 的 TELEGRAM_CHAT_ID。",
            file=sys.stderr,
            flush=True,
        )
        sys.exit(1)
    allowed_chat_id = str(allowed_chat_id).strip()
    me = tg_api(token, "getMe")
    # Pull remote subscriber list once on startup so local cache is fresh
    load_subscribers(sync_remote=True)
    upsert_subscriber(allowed_chat_id, role="owner", active=True, sync_remote=False)
    print(f"🤖 @{me.get('username')} 正在监听消息（已开启多订阅者模式，Ctrl+C 退出）...", flush=True)
    offset = 0

    def _is_owner(chat_id_str: str) -> bool:
        return is_owner_chat_id(chat_id_str, allowed_chat_id)

    while True:
        try:
            updates = tg_api(token, "getUpdates", {"offset": offset, "timeout": 25}, timeout=35)
            for u in updates:
                offset = u["update_id"] + 1

                if "callback_query" in u:
                    cb = u["callback_query"]
                    cid = str(cb["message"]["chat"]["id"])
                    data = cb.get("data", "")
                    tg_api(token, "answerCallbackQuery", {"callback_query_id": cb["id"]})
                    if data.startswith("issue:"):
                        d_target = data.split(":", 1)[1].strip()
                        if ISSUE_DATE_RE.match(d_target):
                            push_issue(token, cid, d_target, web_url)
                    elif data == "track_menu":
                        send_tracks_menu(token, cid, web_url)
                    elif data.startswith("track_pick:"):
                        tid = data.split(":", 1)[1]
                        send_track_detail(token, cid, tid, web_url)
                    elif data.startswith("track_send:"):
                        parts = data.split(":")
                        if len(parts) == 3 and parts[2].isdigit():
                            send_track_lesson(token, cid, parts[1], int(parts[2]), web_url)
                    continue

                msg = u.get("message")
                if not msg:
                    continue
                cid = str(msg["chat"]["id"])
                chat_info = msg.get("chat", {})
                first_name = (chat_info.get("first_name") or "").strip()
                username = (chat_info.get("username") or "").strip()

                is_owner = _is_owner(cid)

                # Voice note archiving + AI Fluency Coach + Obsidian bi-directional embed (Owner only)
                if "voice" in msg:
                    if not is_owner:
                        tg_api(
                            token,
                            "sendMessage",
                            {
                                "chat_id": cid,
                                "text": "🎙 语音复述请直接在左下角「晨读」小程序内录制回听，Chat 语音归档至 Obsidian 目前仅对管理员开放。",
                            },
                        )
                        continue
                    voice = msg["voice"]
                    file_info = tg_api(token, "getFile", {"file_id": voice["file_id"]})
                    remote_path = file_info["file_path"]
                    dl_url = f"https://api.telegram.org/file/bot{token}/{remote_path}"
                    today_str = datetime.now().strftime("%Y-%m-%d")
                    today_dir = RECORDINGS_DIR / today_str
                    today_dir.mkdir(parents=True, exist_ok=True)
                    ts = datetime.now().strftime("%H%M%S")
                    local_ogg = today_dir / f"retell_{ts}.ogg"
                    with urllib.request.urlopen(dl_url, timeout=30) as r:
                        local_ogg.write_bytes(r.read())

                    dur = voice.get("duration", 0)
                    rel_rec = f"{today_dir.name}/{local_ogg.name}"
                    has_ai = bool(os.environ.get("GEMINI_API_KEY", "").strip())

                    sent_msg = tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "text": (
                                f"🎙 <b>已归档你的脱稿复述语音（{dur} 秒）！</b>\n"
                                f"保存位置：<code>recordings/{rel_rec}</code>\n\n"
                                + (
                                    "⏳ <i>正在调用 Gemini 听取录音，对照今日三维脚手架生成转写与表达诊断…</i>"
                                    if has_ai
                                    else "💡 自检小贴士：回听一遍刚才的语音，看看自己在句与句之间是用「嗯、那个…」填充，还是用上了今天的逻辑路标词（如 However / After all）？"
                                )
                            ),
                            "parse_mode": "HTML",
                        },
                    )

                    latest_issue = load_issue(None)
                    ai_review = evaluate_voice_retelling_with_gemini(local_ogg, latest_issue) if has_ai else None
                    linked_note = append_voice_note_to_obsidian(latest_issue["date"], rel_rec, dur, ai_review)

                    if ai_review:
                        conns = ai_review.get("connectors_used") or []
                        conn_html = " · ".join(f"<code>{html.escape(c)}</code>" for c in conns) if conns else "<i>未明显检出路标连接词</i>"
                        obs_hint = f"\n📓 已同步嵌入 Obsidian：<code>{html.escape(linked_note.name)}</code>" if linked_note else ""
                        coach_html = (
                            f"🎙 <b>脱稿复述 AI 诊断报告（{dur} 秒）</b>\n"
                            f"<code>recordings/{rel_rec}</code>{obs_hint}\n\n"
                            f"<b>🧭 结构推进：</b>{html.escape(ai_review.get('structure_score', ''))}\n"
                            f"<b>🔗 命中路标：</b>{conn_html}\n\n"
                            f"<b>💡 流利度点评：</b>\n{html.escape(ai_review.get('fluency_diagnosis', ''))}\n\n"
                            f"<b>✨ 地道表达升格：</b>\n<blockquote>{html.escape(ai_review.get('upgraded_expression', ''))}</blockquote>\n\n"
                            f"<blockquote expandable><b>📝 原声忠实转写</b>\n{html.escape(ai_review.get('transcript', ''))}</blockquote>"
                        )
                        try:
                            tg_api(
                                token,
                                "editMessageText",
                                {
                                    "chat_id": cid,
                                    "message_id": sent_msg["message_id"],
                                    "text": coach_html,
                                    "parse_mode": "HTML",
                                },
                            )
                        except Exception:
                            tg_api(
                                token,
                                "editMessageText",
                                {
                                    "chat_id": cid,
                                    "message_id": sent_msg["message_id"],
                                    "text": coach_html.replace("<blockquote expandable>", "<blockquote>"),
                                    "parse_mode": "HTML",
                                },
                            )
                    elif linked_note:
                        tg_api(
                            token,
                            "editMessageText",
                            {
                                "chat_id": cid,
                                "message_id": sent_msg["message_id"],
                                "text": (
                                    f"🎙 <b>已归档你的脱稿复述语音（{dur} 秒）！</b>\n"
                                    f"保存位置：<code>recordings/{rel_rec}</code>\n"
                                    f"📓 已双链嵌入 Obsidian：<code>{html.escape(linked_note.name)}</code>\n\n"
                                    "💡 自检小贴士：在 `.env` 配置 `GEMINI_API_KEY` 后，发送语音还将自动返回逐字转写与路标连接词点评。"
                                ),
                                "parse_mode": "HTML",
                            },
                        )
                    continue

                text = (msg.get("text") or "").strip()
                if not text:
                    continue

                if text.startswith("/start"):
                    is_new, _ = upsert_subscriber(
                        cid,
                        first_name=first_name,
                        username=username,
                        active=True,
                        role="owner" if is_owner else "subscriber",
                    )
                    if is_new and allowed_chat_id and cid != str(allowed_chat_id):
                        uname_str = f" (@{username})" if username else ""
                        try:
                            tg_api(
                                token,
                                "sendMessage",
                                {
                                    "chat_id": str(allowed_chat_id),
                                    "parse_mode": "HTML",
                                    "text": (
                                        f"🆕 <b>新订阅者加入晨读推送</b>\n"
                                        f"用户：{html.escape(first_name or '未命名')}{html.escape(uname_str)}\n"
                                        f"Chat ID：<code>{cid}</code>\n"
                                        f"如需管理请发 /subscribers"
                                    ),
                                },
                            )
                        except Exception:
                            pass

                    extra_owner_help = (
                        "• /stats — 查看打卡天数、WPM 配速与词库成绩单\n"
                        "• /sync — 一键绑定手机端私密 GitHub Gist 云同步\n"
                        "• /subscribers — 查看与管理订阅者列表\n"
                        "• 直接按住麦克风发送<b>语音消息</b> — 自动嵌入 Obsidian 并生成 AI 复述点评\n"
                        if is_owner
                        else ""
                    )
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": (
                                f"👋 欢迎来到 <b>Cadence · 晨读 Studio</b>！\n"
                                f"✅ 已为你开启<b>每日 07:00 自动早读推送</b>（随时可发 /unsubscribe 取消）。\n\n"
                                "每天 12 分钟 1:1 双语刻意练习：\n"
                                "• /today — 获取最新一期双语精读卡片 + 锁屏伴听音频\n"
                                "• /tracks — 选择体系化专题路径（新手推荐 7 日起跑线）\n"
                                "• /history — 查看历史归档列表并点选重温\n"
                                "• /subscribe / /unsubscribe — 开启或关闭每日自动推送\n"
                                f"{extra_owner_help}"
                                "• 直接发送<b>单个英文词</b>（如 <code>reversible</code>）— 即刻返回音标、释义与发音\n\n"
                                "👇 正在为你推送今日精读卡片与音频…"
                            ),
                        },
                    )
                    push_issue(token, cid, None, web_url)
                elif re.match(r"^/subscribers(@\S+)?(\s|$)", text):
                    if not is_owner:
                        tg_api(token, "sendMessage", {"chat_id": cid, "text": "🔒 /subscribers 仅限管理员使用。"})
                        continue
                    arg_str = re.sub(r"^/subscribers(@\S+)?", "", text).strip()
                    parts = arg_str.split(None, 2) if arg_str else []
                    if not parts or parts[0] == "list":
                        reply_txt = format_subscribers_report(allowed_chat_id)
                    elif parts[0] == "add" and len(parts) >= 2:
                        target_id = parts[1].strip()
                        note_name = parts[2].strip() if len(parts) >= 3 else ""
                        if not re.match(r"^-?\d+$", target_id):
                            reply_txt = "❌ Chat ID 必须为数字，例如：<code>/subscribers add 123456789 好友名</code>"
                        else:
                            upsert_subscriber(target_id, first_name=note_name, active=True, role="subscriber")
                            reply_txt = f"✅ 已添加订阅者 <code>{target_id}</code>{(' (' + html.escape(note_name) + ')') if note_name else ''}。"
                    elif parts[0] in ("remove", "rm", "del") and len(parts) >= 2:
                        target_id = parts[1].strip()
                        if target_id == str(allowed_chat_id):
                            reply_txt = "⚠️ 不能直接删除管理员自身；如需暂停推送请发 /unsubscribe。"
                        elif remove_subscriber(target_id):
                            reply_txt = f"🗑 已移除订阅者 <code>{html.escape(target_id)}</code>。"
                        else:
                            reply_txt = f"ℹ️ 订阅列表里未找到 <code>{html.escape(target_id)}</code>。"
                    else:
                        reply_txt = (
                            "用法：\n"
                            "• <code>/subscribers</code> — 查看订阅名单\n"
                            "• <code>/subscribers add &lt;chat_id&gt; [备注]</code>\n"
                            "• <code>/subscribers remove &lt;chat_id&gt;</code>"
                        )
                    tg_api(token, "sendMessage", {"chat_id": cid, "parse_mode": "HTML", "text": reply_txt})
                elif re.match(r"^/subscribe(@\S+)?(\s|$)", text):
                    is_new, _ = upsert_subscriber(
                        cid,
                        first_name=first_name,
                        username=username,
                        active=True,
                        role="owner" if is_owner else "subscriber",
                    )
                    if is_new and allowed_chat_id and cid != str(allowed_chat_id):
                        uname_str = f" (@{username})" if username else ""
                        try:
                            tg_api(
                                token,
                                "sendMessage",
                                {
                                    "chat_id": str(allowed_chat_id),
                                    "parse_mode": "HTML",
                                    "text": f"🆕 新订阅者：{html.escape(first_name or '未命名')}{html.escape(uname_str)} (<code>{cid}</code>)",
                                },
                            )
                        except Exception:
                            pass
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": "✅ <b>已开启每日 07:00 晨读推送！</b>\n每天早上准时为你送达双语精读封面卡与伴听音频。发送 /today 可立刻获取最新一期，发送 /unsubscribe 可随时退订。",
                        },
                    )
                elif re.match(r"^/unsubscribe(@\S+)?(\s|$)", text):
                    deactivate_subscriber(cid, reason="unsubscribed")
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": "🔕 <b>已取消每日自动推送。</b>\n你依然可以随时点击左下角「晨读」小程序或发 /today 自助阅读；想恢复推送时发送 /subscribe 即可。",
                        },
                    )
                elif re.match(r"^/broadcast(@\S+)?(\s|$)", text):
                    if not is_owner:
                        tg_api(token, "sendMessage", {"chat_id": cid, "text": "🔒 /broadcast 仅限管理员使用。"})
                        continue
                    b_msg = re.sub(r"^/broadcast(@\S+)?", "", text).strip()
                    if not b_msg:
                        tg_api(
                            token,
                            "sendMessage",
                            {"chat_id": cid, "parse_mode": "HTML", "text": "用法：<code>/broadcast 你好，今天的新刊已更新！</code>"},
                        )
                        continue
                    targets = get_broadcast_chat_ids(allowed_chat_id, sync_remote=True)
                    sent_ok = 0
                    for t_cid in targets:
                        try:
                            tg_api(token, "sendMessage", {"chat_id": t_cid, "text": b_msg})
                            sent_ok += 1
                        except urllib.error.HTTPError as exc:
                            if exc.code == 403:
                                deactivate_subscriber(t_cid, reason="blocked")
                        except Exception:
                            pass
                        time.sleep(0.08)
                    tg_api(token, "sendMessage", {"chat_id": cid, "text": f"📣 广播已送达 {sent_ok}/{len(targets)} 位活跃订阅者。"})
                elif text.startswith("/help"):
                    owner_lines = (
                        "• /stats — 查看训练成绩单与最新配速\n"
                        "• /sync — 发送手机端一键绑定 Gist 云同步按钮\n"
                        "• /subscribers — 查看与管理订阅者\n"
                        "• /broadcast &lt;文本&gt; — 给全部订阅者发公告\n"
                        "• 发送<b>语音消息</b> — 自动归档至 Obsidian 并生成流利度诊断\n"
                        if is_owner
                        else ""
                    )
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": (
                                f"🧭 <b>Cadence · 晨读 Studio 使用指南</b>（Chat ID: <code>{cid}</code>）\n\n"
                                "• 点击左下角蓝色 <b>「晨读」</b> 按钮或卡片内按钮，打开早读小程序（点词发音、内置复述录音、语块遮罩自测）\n"
                                "• /today — 重新推送最新一期早读卡片 + 音频\n"
                                "• /tracks — 选择体系化专题路径并逐课领取历史精读\n"
                                "• /history — 浏览最近归档列表\n"
                                "• /subscribe / /unsubscribe — 开启或退订每日 07:00 自动推送\n"
                                f"{owner_lines}"
                                "• 发送<b>单个英文词</b>（如 <code>reversible</code>）— 聊天窗极速查词"
                            ),
                        },
                    )
                elif text.startswith("/source"):
                    if not is_owner:
                        tg_api(token, "sendMessage", {"chat_id": cid, "text": "🔒 /source 仅限管理员使用。"})
                        continue
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": format_source_and_queue_info(),
                            "disable_web_page_preview": True,
                        },
                    )
                elif text.startswith("/topic"):
                    if not is_owner:
                        tg_api(token, "sendMessage", {"chat_id": cid, "text": "🔒 /topic 仅限管理员使用。"})
                        continue
                    arg_val = re.sub(r"^/topic(@\S+)?", "", text).strip()
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": update_topic_queue(arg_val),
                            "disable_web_page_preview": True,
                        },
                    )
                elif text.startswith("/stats"):
                    if not is_owner:
                        tg_api(token, "sendMessage", {"chat_id": cid, "text": "🔒 /stats 为管理员个人知识库成绩单，你的学习进度请直接在「晨读」小程序内查看。"})
                        continue
                    tg_api(
                        token,
                        "sendMessage",
                        {
                            "chat_id": cid,
                            "parse_mode": "HTML",
                            "text": format_stats_report(),
                        },
                    )
                elif text.startswith("/sync"):
                    if not is_owner:
                        tg_api(token, "sendMessage", {"chat_id": cid, "text": "🔒 /sync 仅限管理员绑定个人私密 Gist。"})
                        continue
                    tg_api(token, "sendMessage", build_mobile_sync_payload(cid, web_url))
                elif text.startswith("/today"):
                    push_issue(token, cid, None, web_url)
                elif text.startswith("/tracks"):
                    send_tracks_menu(token, cid, web_url)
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

    sub.add_parser("setup", help="Configure bot commands, welcome description, avatar, and Mini App menu button")
    p_avatar = sub.add_parser("avatar", help="Upload and replace bot profile photo via setMyProfilePhoto")
    p_avatar.add_argument("--file", help="Custom avatar image path (defaults to assets/bot-avatar.png)")
    sub.add_parser("whoami", help="Verify bot token and print your TELEGRAM_CHAT_ID")
    p_push = sub.add_parser("push", help="Push daily reading card + MP3 audio to all active subscribers")
    p_push.add_argument("--date", help="Issue date YYYY-MM-DD (defaults to latest)")
    p_push.add_argument("--chat-id", help="Optional single chat_id to push to instead of all subscribers")
    p_push.add_argument("--force", action="store_true", help="Force broadcast even if this issue date was already pushed")
    p_weekly = sub.add_parser("push-weekly", help="Push weekend zero-backlog review digest to active subscribers")
    p_weekly.add_argument("--chat-id", help="Optional single chat_id to push to instead of all subscribers")
    p_weekly.add_argument("--dry-run", action="store_true", help="Render weekend digest to stdout without calling Telegram API")
    p_weekly.add_argument("--force", action="store_true", help="Force broadcast even if today's weekend digest was already pushed")
    p_pstatus = sub.add_parser("push-status", help="Inspect cloud/local broadcast dedup history (no Telegram call)")
    p_pstatus.add_argument("--date", help="Optional YYYY-MM-DD date to check (defaults to today HKT)")
    p_subs = sub.add_parser("subscribers", help="Manage daily push subscribers (list/add/remove)")
    p_subs.add_argument("action", nargs="?", default="list", choices=["list", "add", "remove"])
    p_subs.add_argument("target_chat_id", nargs="?", help="Telegram chat_id for add/remove")
    p_subs.add_argument("name", nargs="?", default="", help="Optional display name for add")
    sub.add_parser("serve", help="Run interactive bot listener")

    args = parser.parse_args()
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    web_url = os.environ.get("WEB_APP_URL", "").strip()

    if args.cmd == "subscribers":
        if args.action == "list":
            store = load_subscribers(sync_remote=True)
            subs = store["subscribers"]
            active_ids = get_broadcast_chat_ids(chat_id or None, sync_remote=False)
            print(f"👥 当前活跃推送订阅者 ({len(active_ids)}):")
            for cid in active_ids:
                rec = subs.get(cid) or {}
                label = rec.get("first_name") or ("管理员" if cid == chat_id else "未命名")
                uname = f" @{rec['username']}" if rec.get("username") else ""
                tag = " [owner]" if cid == chat_id else ""
                print(f"  • {cid}  {label}{uname}{tag}")
            inactive = [(c, r) for c, r in subs.items() if not r.get("active", True)]
            if inactive:
                print(f"\n🔕 已退订/停用 ({len(inactive)}):")
                for c, r in inactive:
                    print(f"  • {c}  {r.get('first_name') or '用户'} ({r.get('status') or 'inactive'})")
        elif args.action == "add":
            if not args.target_chat_id:
                print("❌ 请提供 chat_id，例如: python3 scripts/telegram_bot.py subscribers add 123456789 好友名", file=sys.stderr)
                sys.exit(1)
            upsert_subscriber(args.target_chat_id, first_name=args.name, active=True, role="subscriber")
            print(f"✅ 已添加订阅者 {args.target_chat_id}" + (f" ({args.name})" if args.name else ""))
        elif args.action == "remove":
            if not args.target_chat_id:
                print("❌ 请提供 chat_id，例如: python3 scripts/telegram_bot.py subscribers remove 123456789", file=sys.stderr)
                sys.exit(1)
            if remove_subscriber(args.target_chat_id):
                print(f"🗑 已移除订阅者 {args.target_chat_id}")
            else:
                print(f"ℹ️ 未找到订阅者 {args.target_chat_id}")
        return

    if args.cmd == "push-status":
        state = load_push_state(sync_remote=True)
        check_date = args.date or datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d")
        print(f"📅 检查日期 (HKT): {check_date}")
        print(f"  • 日刊广播状态: {'✅ 已推' if check_date in state['daily'] else '⏳ 未推'} (最近: {', '.join(state['daily'][-5:]) or '无'})")
        print(f"  • 周末复盘状态: {'✅ 已推' if check_date in state['weekly'] else '⏳ 未推'} (最近: {', '.join(state['weekly'][-5:]) or '无'})")
        return

    if args.cmd == "push-weekly" and args.dry_run:
        push_weekly_to_all_subscribers("", chat_id or None, web_url, target_chat_id=args.chat_id, dry_run=True)
        return

    if not token:
        print(
            "❌ 未检测到 TELEGRAM_BOT_TOKEN！请复制 .env.example 为 .env 并填入你在 @BotFather 创建的 Token。",
            file=sys.stderr,
        )
        sys.exit(1)

    if args.cmd == "setup":
        configure_bot_profile(token, web_url)
    elif args.cmd == "avatar":
        set_bot_avatar(token, Path(args.file).expanduser().resolve() if args.file else None)
    elif args.cmd == "whoami":
        cmd_whoami(token)
    elif args.cmd == "push":
        push_to_all_subscribers(token, chat_id or None, args.date, web_url, target_chat_id=args.chat_id, force=args.force)
    elif args.cmd == "push-weekly":
        push_weekly_to_all_subscribers(token, chat_id or None, web_url, target_chat_id=args.chat_id, dry_run=False, force=args.force)
    elif args.cmd == "serve":
        cmd_serve(token, chat_id or None, web_url)


if __name__ == "__main__":
    main()
