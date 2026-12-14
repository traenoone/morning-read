#!/usr/bin/env python3
"""
Build pipeline for Morning Read Studio (GitHub Pages + Telegram Mini App + Obsidian 4D Vault).
1. Validates daily JSON content files in content/YYYY-MM-DD.json
2. Exports plain archive Markdown (archive/) AND full Obsidian 4D Bi-directional Vault (obsidian/)
3. Synthesizes neural MP3 audio (en, zh, bilingual) into audio/
4. Updates content/index.json manifest
"""

from __future__ import annotations

import argparse
import asyncio
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
ARCHIVE_DIR = ROOT / "archive"
OBSIDIAN_DIR = ROOT / "obsidian"
AUDIO_DIR = ROOT / "audio"

VOICE_EN = "en-US-AndrewNeural"
VOICE_ZH = "zh-CN-YunxiNeural"
VOICE_ZH_RATE = "+18%"  # Brisk, natural studio Mandarin cadence (eliminates +30% rushed distortion)
AUDIO_PROFILE_VERSION = "studio-v2-40k"

NOTES_START = "<!-- USER_NOTES_START -->"
NOTES_END = "<!-- USER_NOTES_END -->"


def safe_filename(text: str) -> str:
    cleaned = re.sub(r'[\\/:*?"<>|()（）]', "", text)
    return cleaned.split("：")[0].split(" ")[0].strip()[:24]


def ensure_obsidian_audio_symlink() -> None:
    OBSIDIAN_DIR.mkdir(parents=True, exist_ok=True)
    (ROOT / "recordings").mkdir(parents=True, exist_ok=True)
    symlinks = {
        "_audio": "../audio",
        "_cards": "../assets/cards",
        "_recordings": "../recordings",
    }
    for name, target in symlinks.items():
        link_path = OBSIDIAN_DIR / name
        if not link_path.exists() and not link_path.is_symlink():
            try:
                os.symlink(target, link_path)
            except OSError:
                pass


def extract_preserved_notes(md_path: Path, date_str: str = "") -> str:
    default_block = (
        f"{NOTES_START}\n"
        "- **今日 60 秒脱稿复述自评**：\n"
        "- **可以迁移到近期工作/生活的一句话**：\n"
        f"{NOTES_END}"
    )
    block = default_block
    if md_path.exists():
        existing = md_path.read_text(encoding="utf-8")
        m = re.search(rf"{re.escape(NOTES_START)}.*?{re.escape(NOTES_END)}", existing, flags=re.DOTALL)
        if m:
            block = m.group(0)

    if date_str:
        rec_dir = ROOT / "recordings" / date_str
        if rec_dir.exists():
            new_embeds = []
            for rec_file in sorted(rec_dir.iterdir()):
                if rec_file.suffix.lower() in (".ogg", ".mp3", ".m4a", ".webm", ".wav"):
                    rel_ref = f"_recordings/{date_str}/{rec_file.name}"
                    if rel_ref not in block and rec_file.name not in block:
                        new_embeds.append(f"- **🎙 复述语音留档 (`{rec_file.name}`)**：\n  ![[{rel_ref}]]")
            if new_embeds:
                block = block.replace(NOTES_END, "\n".join(new_embeds) + f"\n{NOTES_END}")
    return block


def export_markdown(issue: dict) -> Path:
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)
    date_str = issue["date"]
    md_path = ARCHIVE_DIR / f"{date_str}.md"

    tags_str = ", ".join(issue.get("tags", []))
    lines = [
        "---",
        f"date: {date_str}",
        f"issue: {issue.get('issue_number', '')}",
        f"category: {issue.get('category', '')}",
        f"tags: [{tags_str}]",
        f"title_zh: \"{issue['title_zh']}\"",
        f"title_en: \"{issue['title_en']}\"",
        f"word_count_en: {issue.get('word_count_en', 0)}",
        f"char_count_zh: {issue.get('char_count_zh', 0)}",
        "---",
        "",
        f"# {date_str}｜{issue['title_zh']}",
        f"**{issue['title_en']}**",
        "",
        f"> 分类：`{issue.get('category', '')}` ｜ 难度：`{issue.get('cefr_level', '')}` ｜ 来源：{issue.get('source_inspiration', '')}",
        "",
        "## 一、思维脚手架（脱稿复述提纲）",
        f"- **模型名称**：{issue['mental_model']['name']}",
        f"- **推进公式**：`{issue['mental_model']['formula']}`",
        f"- **核心心法**：{issue['mental_model']['summary_zh']}",
        "",
    ]

    for node in issue["mental_model"]["nodes"]:
        lines.append(f"- **{node['step']}**：{node['cue_zh']}")
        lines.append(f"  - 中文路标：`{node['connector_zh']}`")
        lines.append(f"  - 英文路标：`{node['connector_en']}`")

    lines.extend(["", "## 二、三幕式 1:1 双语精读", ""])

    for cap in issue["capsules"]:
        lines.append(f"### {cap.get('part_code', '')} · {cap['label']}")
        lines.append(f"*{cap['focus']}*")
        lines.append("")
        for idx, s in enumerate(cap["sentences"], 1):
            lines.append(f"{idx}. **{s['en']}**")
            lines.append(f"   - 意群：`{s.get('en_chunked', s['en'])}`")
            lines.append(f"   - 中文：{s['zh']}")
        lines.append("")

    lines.extend(["## 三、可迁移高分表达句式", ""])
    for exp in issue.get("expressions", []):
        intent = exp.get("intent", "通用表达")
        lines.append(f"- **[{intent}] `{exp['en']}`** — {exp['zh']}")
        lines.append(f"  - 用法：{exp['usage']}")
        lines.append(f"  - 例句：{exp['example_en']} （{exp['example_zh']}）")

    lines.extend(["", "## 四、重点词汇速查", "", "| 单词 | 音标 | 词性 | 语境释义 | 文中搭配 |", "| :--- | :--- | :--- | :--- | :--- |"])
    seen_words = set()
    for _, item in issue.get("glossary", {}).items():
        w = item["word"]
        if w in seen_words:
            continue
        seen_words.add(w)
        lines.append(
            f"| **{w}** | `{item['ipa']}` | {item['pos']} | {item['zh_context']} | {item.get('chunk', '')} |"
        )

    lines.append("")
    md_path.write_text("\n".join(lines), encoding="utf-8")
    return md_path


def build_obsidian_vault(issues: list[dict]) -> None:
    """Build 4-dimensional Obsidian bi-directional linked knowledge graph."""
    ensure_obsidian_audio_symlink()
    daily_dir = OBSIDIAN_DIR / "01-每日精读"
    models_dir = OBSIDIAN_DIR / "02-思维模型库"
    patterns_dir = OBSIDIAN_DIR / "03-高分表达语块库"
    personal_dir = OBSIDIAN_DIR / "04-个人成长与词库"

    for d in (daily_dir, models_dir, patterns_dir, personal_dir):
        d.mkdir(parents=True, exist_ok=True)

    models_map: dict[str, dict] = {}
    patterns_map: dict[str, list[dict]] = {}
    daily_links: list[tuple[dict, str]] = []

    for issue in issues:
        date_str = issue["date"]
        short_title = safe_filename(issue["title_zh"])
        note_stem = f"{date_str}-{short_title}"
        note_path = daily_dir / f"{note_stem}.md"
        daily_links.append((issue, note_stem))

        model_zh_name = safe_filename(issue["mental_model"]["name"])
        model_link = f"[[02-思维模型库/{model_zh_name}|{model_zh_name}]]"

        if model_zh_name not in models_map:
            models_map[model_zh_name] = {
                "meta": issue["mental_model"],
                "issues": [],
            }
        models_map[model_zh_name]["issues"].append((date_str, note_stem, issue["title_zh"]))

        for exp in issue.get("expressions", []):
            intent = exp.get("intent", "通用高分句式")
            patterns_map.setdefault(intent, []).append(
                {
                    "exp": exp,
                    "date": date_str,
                    "note_stem": note_stem,
                    "title_zh": issue["title_zh"],
                }
            )

        preserved_notes = extract_preserved_notes(note_path, date_str=date_str)
        tags_yaml = "\n".join(f"  - {t}" for t in ["晨读精读", issue.get("category", "精选"), *issue.get("tags", [])])
        intent_links = sorted({exp.get("intent", "通用高分句式") for exp in issue.get("expressions", [])})
        intent_wikilinks = " · ".join(f"[[03-高分表达语块库/{it}|{it}]]" for it in intent_links)
        has_cover = (ROOT / "assets" / "cards" / f"{date_str}-cover.png").exists()
        hook_zh = (issue.get("hook_zh") or "").strip()

        lines = [
            "---",
            f"date: {date_str}",
            f"issue: {issue.get('issue_number', 1)}",
            f"category: {issue.get('category', '')}",
            f"mental_model: \"[[02-思维模型库/{model_zh_name}]]\"",
            f"word_count_en: {issue.get('word_count_en', 0)}",
            f"char_count_zh: {issue.get('char_count_zh', 0)}",
            f"target_wpm_en: {issue.get('target_wpm_en', 135)}",
            "tags:",
            tags_yaml,
            "---",
            "",
            f"# {issue['title_zh']}",
            f"*{issue['title_en']}*",
            "",
        ]
        if has_cover:
            lines.extend([f"![[_cards/{date_str}-cover.png]]", ""])
        if hook_zh:
            lines.extend([f"> [!quote] 导读悬念\n> {hook_zh}", ""])

        lines.extend([
            f"- **所属领域**：#{issue.get('category', '精选')} ｜ **思维模型**：{model_link}",
            f"- **句式分类**：{intent_wikilinks}",
            f"- **篇幅统计**：英文 `{issue.get('word_count_en', 0)}` 词 · 中文 `{issue.get('char_count_zh', 0)}` 字",
            "",
            "## 🎧 伴听与跟读音频",
            f"- **双语导读**：![[_audio/{date_str}-bilingual.mp3]]",
            f"- **纯英慢读**：![[_audio/{date_str}-en.mp3]]",
            f"- **纯中母语**：![[_audio/{date_str}-zh.mp3]]",
            "",
            "## 🧠 思维脚手架（合上正文做 60 秒复述）",
            f"> [!tip] {issue['mental_model']['name']}：`{issue['mental_model']['formula']}`",
            f"> {issue['mental_model']['summary_zh']}",
            "",
        ])

        for n in issue["mental_model"]["nodes"]:
            lines.append(f"- **{n['step']}**：{n['cue_zh']}")
            if n.get("cue_en"):
                lines.append(f"  - 🎯 EN Anchor: `{n['cue_en']}`")
            lines.append(f"  - 🇨🇳 `{n['connector_zh']}`")
            lines.append(f"  - 🇺🇸 `{n['connector_en']}`")

        lines.extend(["", "## 📖 三幕式 1:1 双语对照", ""])
        for cap in issue["capsules"]:
            lines.append(f"### {cap.get('part_code', '')} · {cap['label']}")
            lines.append(f"> {cap['focus']}")
            lines.append("")
            for i, s in enumerate(cap["sentences"], 1):
                lines.append(f"**{i:02d}.** {s['en']}")
                lines.append(f"- *意群*：`{s.get('en_chunked', s['en'])}`")
                lines.append(f"- *母语*：{s['zh']}")
                lines.append("")

        lines.extend(["## ⚡ 可迁移表达句式", ""])
        for exp in issue.get("expressions", []):
            intent = exp.get("intent", "通用高分句式")
            lines.append(f"- [[03-高分表达语块库/{intent}|{intent}]] ｜ **`{exp['en']}`** — {exp['zh']}")
            lines.append(f"  - {exp['usage']}")
            lines.append(f"  - *例：{exp['example_en']}（{exp['example_zh']}）*")

        lines.extend(["", "## 🔤 核心词汇表", "", "| 词汇 | 音标 | 语境精准释义 | 文中地道语块 |", "| :--- | :--- | :--- | :--- |"])
        seen = set()
        for _, g in issue.get("glossary", {}).items():
            w = g["word"]
            if w in seen:
                continue
            seen.add(w)
            lines.append(f"| **{w}** | `{g['ipa']}` | {g['zh_context']} | {g.get('chunk', '')} |")

        lines.extend(["", "## ✍️ 个人复盘与实战迁移笔记（重跑脚本不会覆盖此处）", "", preserved_notes, ""])
        note_path.write_text("\n".join(lines), encoding="utf-8")

    # 2. Write Mental Model Nodes (02-思维模型库)
    for m_name, bundle in models_map.items():
        meta = bundle["meta"]
        m_path = models_dir / f"{m_name}.md"
        m_lines = [
            "---",
            "type: mental-model",
            f"domain: {meta.get('domain', '通用思维')}",
            "tags: [思维模型]",
            "---",
            "",
            f"# 🧠 {meta['name']}",
            "",
            f"- **推进公式**：`{meta['formula']}`",
            f"- **适用场景**：{meta.get('domain', '结构化表达与决策')}",
            "",
            "## 核心心法",
            meta["summary_zh"],
            "",
            "## 标准路标连接词模板",
        ]
        for n in meta["nodes"]:
            m_lines.append(f"- **{n['step']}**")
            m_lines.append(f"  - 中文：`{n['connector_zh']}`")
            m_lines.append(f"  - 英文：`{n['connector_en']}`")
        m_lines.extend(["", "## 关联实战期次（双链聚合）"])
        for d_str, stem, t_zh in bundle["issues"]:
            m_lines.append(f"- `{d_str}` · [[01-每日精读/{stem}|{t_zh}]]")
        m_lines.append("")
        m_path.write_text("\n".join(m_lines), encoding="utf-8")

    # 3. Write Speaking Pattern Nodes by Intent (03-高分表达语块库)
    for intent, items in patterns_map.items():
        p_path = patterns_dir / f"{intent}.md"
        p_lines = [
            "---",
            "type: speaking-patterns",
            f"intent: {intent}",
            "tags: [表达语块]",
            "---",
            "",
            f"# ⚡ 高分表达语块 · {intent}",
            "",
            "> 开会发言、汇报观点或写邮件前，花 30 秒扫一眼本页句式即可直接套用。",
            "",
        ]
        for entry in items:
            exp = entry["exp"]
            p_lines.append(f"### `{exp['en']}`")
            p_lines.append(f"- **地道中文**：{exp['zh']}")
            p_lines.append(f"- **使用场景**：{exp['usage']}")
            p_lines.append(f"- **迁移例句**：{exp['example_en']}（{exp['example_zh']}）")
            p_lines.append(f"- **出处期次**：[[01-每日精读/{entry['note_stem']}|{entry['date']} · {entry['title_zh']}]]")
            p_lines.append("")
        p_path.write_text("\n".join(p_lines), encoding="utf-8")

    # 4. Ensure Personal Growth Files exist (04-个人成长与词库)
    vocab_md = personal_dir / "个人生词本.md"
    if not vocab_md.exists():
        vocab_md.write_text(
            "# 📒 个人生词与语块本\n\n> 运行 `python3 scripts/sync_cloud.py pull` 即可将手机与网页端收藏的生词自动同步至此。\n",
            encoding="utf-8",
        )
    wpm_md = personal_dir / "阅读配速与打卡日志.md"
    if not wpm_md.exists():
        wpm_md.write_text(
            "# 📈 阅读配速 (WPM) 与三环打卡日志\n\n> 运行 `python3 scripts/sync_cloud.py pull` 即可同步你在手机和 Mac 测出的朗读配速趋势。\n",
            encoding="utf-8",
        )

    # 5. Master Dashboard MOC (00-晨读总览看板.md)
    total_en_words = sum(int(it.get("word_count_en") or 0) for it, _ in daily_links)
    total_patterns = sum(len(v) for v in patterns_map.values())
    moc_path = OBSIDIAN_DIR / "00-晨读总览看板.md"
    moc_lines = [
        "---",
        "tags: [MOC, 晨读总览]",
        "---",
        "",
        "# ☀️ Cadence · 晨读四维知识资产总览",
        "",
        f"> [!abstract] 知识资产快照\n> 已沉淀精读 **`{len(daily_links)}`** 期 ｜ 累计精读 **`{total_en_words:,}`** 英文词 ｜ 思维模型 **`{len(models_map)}`** 个 ｜ 可迁移高分句式 **`{total_patterns}`** 组",
        "",
        "## 一、 个人训练档案",
        "- [[04-个人成长与词库/个人生词本|📒 个人生词与语块本（手机/Mac 云端同步）]]",
        "- [[04-个人成长与词库/阅读配速与打卡日志|📈 阅读配速 (WPM) 与打卡日志]]",
        "",
        "## 二、 思维模型索引库（按逻辑结构检索）",
    ]
    for m_name in sorted(models_map.keys()):
        moc_lines.append(f"- [[02-思维模型库/{m_name}|🧠 {m_name}]]（共 {len(models_map[m_name]['issues'])} 期）")

    moc_lines.extend(["", "## 三、 高分表达句式库（按沟通意图检索）"])
    for intent in sorted(patterns_map.keys()):
        moc_lines.append(f"- [[03-高分表达语块库/{intent}|⚡ {intent}]]（共 {len(patterns_map[intent])} 组）")

    moc_lines.extend(["", "## 四、 每日精读时间线", "", "| 日期 | 领域 | 标题 | 思维模型 | 英文词数 |", "| :--- | :--- | :--- | :--- | :--- |"])
    for issue, stem in daily_links:
        m_short = safe_filename(issue["mental_model"]["name"])
        moc_lines.append(
            f"| `{issue['date']}` | {issue.get('category', '')} | [[01-每日精读/{stem}|{issue['title_zh']}]] | [[02-思维模型库/{m_short}|{m_short}]] | {issue.get('word_count_en', 0)} |"
        )
    moc_lines.append("")
    moc_path.write_text("\n".join(moc_lines), encoding="utf-8")


CBR_BYTES_PER_SEC = 6000.0  # edge-tts 24kHz 48kbps mono CBR MP3 (exact 144B / 24ms frame, 0 header)


async def _tts_clip_bytes(text: str, voice: str, rate: str, sem: asyncio.Semaphore) -> bytes:
    import edge_tts

    clean_tts = re.sub(r"\.{2,}", ", ", text).strip()
    buf = bytearray()
    async def _fetch_once() -> bytes:
        local_buf = bytearray()
        comm = edge_tts.Communicate(text=clean_tts, voice=voice, rate=rate)
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                local_buf.extend(chunk["data"])
        return bytes(local_buf)

    async with sem:
        for attempt in range(5):
            try:
                data = await asyncio.wait_for(_fetch_once(), timeout=25.0)
                if data:
                    await asyncio.sleep(0.12)
                    return data
            except Exception:
                if attempt == 4:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))
    return bytes(buf)


def _resolve_local_clone_cfg() -> dict | None:
    if os.environ.get("CADENCE_NO_VOICE_CLONE") == "1":
        return None
    profile_path = ROOT / "data" / "voice" / "voice_profile.json"
    worker_script = ROOT / "scripts" / "clone_zh_batch.py"
    if not profile_path.exists() or not worker_script.exists():
        return None
    try:
        cfg = json.loads(profile_path.read_text(encoding="utf-8"))
        if not cfg.get("enabled", True):
            return None
        ref_rel = cfg.get("ref_audio", "data/voice/ppt_ref_9s.wav")
        ref_audio = Path(ref_rel) if Path(ref_rel).is_absolute() else (ROOT / ref_rel)
        if not ref_audio.exists():
            return None

        py_candidates = [
            os.environ.get("F5_PYTHON_BIN"),
            str(Path.home() / ".local" / "share" / "cadence" / "f5venv" / "bin" / "python"),
            cfg.get("python_bin"),
        ]
        py_bin = next((Path(p) for p in py_candidates if p and Path(p).exists()), None)
        if py_bin is None:
            return None

        return {
            **cfg,
            "_ref_audio_path": ref_audio,
            "_py_bin_path": py_bin,
            "_worker_path": worker_script,
        }
    except Exception:
        return None


def _try_clone_zh_clips(zh_texts: list[str]) -> tuple[list[bytes], str] | None:
    cfg = _resolve_local_clone_cfg()
    if cfg is None:
        return None
    try:
        ref_audio: Path = cfg["_ref_audio_path"]
        py_bin: Path = cfg["_py_bin_path"]
        worker_script: Path = cfg["_worker_path"]

        with tempfile.TemporaryDirectory() as tmp:
            in_json = Path(tmp) / "in.json"
            out_json = Path(tmp) / "out.json"
            in_json.write_text(
                json.dumps(
                    {
                        "ref_audio": str(ref_audio),
                        "ref_text": cfg["ref_text"],
                        "speed": cfg.get("speed", 1.02),
                        "post_tempo": cfg.get("post_tempo", 1.30),
                        "nfe_step": cfg.get("nfe_step", 28),
                        "cfg_strength": cfg.get("cfg_strength", 2.15),
                        "pitch_semitones": cfg.get("pitch_semitones", -0.25),
                        "texts": zh_texts,
                    },
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )
            subprocess.run([str(py_bin), str(worker_script), "--input", str(in_json), "--output", str(out_json)], check=True)
            res = json.loads(out_json.read_text(encoding="utf-8"))
            clips = [base64.b64decode(b64) for b64 in res["clips_b64"]]
            return clips, cfg.get("name", "Custom Voice Clone")
    except Exception as exc:
        print(f"[Warn] Local voice clone failed, falling back to {VOICE_ZH}: {exc}", file=sys.stderr, flush=True)
        return None


def _slice_existing_english_clips(issue: dict, en_path: Path, bi_path: Path) -> tuple[bytes, list[bytes], list[bytes], list[bytes]] | None:
    """Offline fallback: slice already-built English CBR MP3 frames if edge-tts network is unreachable."""
    try:
        if not en_path.exists():
            return None
        en_raw = en_path.read_bytes()
        flat_sents = [s for cap in issue.get("capsules", []) for s in cap.get("sentences", [])]
        if not flat_sents or not all("audio_en" in s for s in flat_sents):
            return None
        first_t0 = int(round(flat_sents[0]["audio_en"][0] * CBR_BYTES_PER_SEC))
        en_intro_b = en_raw[:first_t0]
        sent_en_clips = [
            en_raw[int(round(s["audio_en"][0] * CBR_BYTES_PER_SEC)) : int(round(s["audio_en"][1] * CBR_BYTES_PER_SEC))]
            for s in flat_sents
        ]
        exps = list(issue.get("expressions") or [])
        exp_en_clips: list[bytes] = []
        exp_ex_clips: list[bytes] = []
        if exps:
            if not bi_path.exists() or not all("audio_bi_en" in e and "audio_bi_example_en" in e for e in exps):
                return None
            bi_raw = bi_path.read_bytes()
            exp_en_clips = [
                bi_raw[int(round(e["audio_bi_en"][0] * CBR_BYTES_PER_SEC)) : int(round(e["audio_bi_en"][1] * CBR_BYTES_PER_SEC))]
                for e in exps
            ]
            exp_ex_clips = [
                bi_raw[int(round(e["audio_bi_example_en"][0] * CBR_BYTES_PER_SEC)) : int(round(e["audio_bi_example_en"][1] * CBR_BYTES_PER_SEC))]
                for e in exps
            ]
        return en_intro_b, sent_en_clips, exp_en_clips, exp_ex_clips
    except Exception:
        return None


async def _synthesize_issue_tracks_with_marks(
    issue: dict, en_path: Path, zh_path: Path, bi_path: Path, force_en: bool = False
) -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(int(os.environ.get("CADENCE_TTS_CONCURRENCY", "2")))

    flat_sents: list[dict] = [s for cap in issue.get("capsules", []) for s in cap.get("sentences", [])]
    exps: list[dict] = list(issue.get("expressions") or [])

    title_zh_clean = issue["title_zh"].strip()
    zh_intro_text = (
        f"今日晨读：{title_zh_clean}"
        if title_zh_clean.endswith(("。", "？", "！", "?", "!"))
        else f"今日晨读：{title_zh_clean}。"
    )
    exp_intro_text = "值得带走的表达："

    # Reuse already-built English CBR slices when upgrading Chinese voice offline/fast, or synthesize via edge-tts
    reused_en = None if force_en else _slice_existing_english_clips(issue, en_path, bi_path)

    en_intro_task = None
    sent_en_tasks: list[asyncio.Task[bytes]] = []
    exp_en_tasks: list[asyncio.Task[bytes]] = []
    exp_ex_tasks: list[asyncio.Task[bytes]] = []
    if reused_en is None:
        en_intro_task = asyncio.create_task(_tts_clip_bytes(f"{issue['title_en']}.", VOICE_EN, "-5%", sem))
        sent_en_tasks = [asyncio.create_task(_tts_clip_bytes(s["en"], VOICE_EN, "-5%", sem)) for s in flat_sents]
        exp_en_tasks = [asyncio.create_task(_tts_clip_bytes(e["en"], VOICE_EN, "-5%", sem)) for e in exps]
        exp_ex_tasks = [
            asyncio.create_task(_tts_clip_bytes(e.get("example_en") or e["en"], VOICE_EN, "-5%", sem))
            for e in exps
        ]

    # Prefer 9-second PPT cloned Chinese voice if configured locally; otherwise fallback to edge-tts VOICE_ZH
    all_zh_texts = [zh_intro_text] + [s["zh"] for s in flat_sents] + ([exp_intro_text] + [e["zh"] for e in exps] if exps else [])
    cloned = _try_clone_zh_clips(all_zh_texts)

    if cloned is not None:
        zh_all_clips, voice_label = cloned
        zh_intro_b = zh_all_clips[0]
        n_sents = len(flat_sents)
        sent_zh_clips = zh_all_clips[1 : 1 + n_sents]
        if exps:
            exp_intro_b = zh_all_clips[1 + n_sents]
            exp_zh_clips = zh_all_clips[2 + n_sents :]
        else:
            exp_intro_b = b""
            exp_zh_clips = []
        issue["zh_voice"] = voice_label
        issue["zh_rate"] = "1.3x"
    else:
        zh_intro_task = asyncio.create_task(_tts_clip_bytes(zh_intro_text, VOICE_ZH, VOICE_ZH_RATE, sem))
        sent_zh_tasks = [asyncio.create_task(_tts_clip_bytes(s["zh"], VOICE_ZH, VOICE_ZH_RATE, sem)) for s in flat_sents]
        exp_intro_task = asyncio.create_task(_tts_clip_bytes(exp_intro_text, VOICE_ZH, VOICE_ZH_RATE, sem)) if exps else None
        exp_zh_tasks = [asyncio.create_task(_tts_clip_bytes(e["zh"], VOICE_ZH, VOICE_ZH_RATE, sem)) for e in exps]
        zh_intro_b = await zh_intro_task
        sent_zh_clips = await asyncio.gather(*sent_zh_tasks)
        exp_intro_b = await exp_intro_task if exp_intro_task else b""
        exp_zh_clips = await asyncio.gather(*exp_zh_tasks) if exp_zh_tasks else []
        issue["zh_voice"] = VOICE_ZH
        issue["zh_rate"] = "1.3x"

    if reused_en is not None:
        en_intro_b, sent_en_clips, exp_en_clips, exp_ex_clips = reused_en
    else:
        assert en_intro_task is not None
        en_intro_b = await en_intro_task
        sent_en_clips = await asyncio.gather(*sent_en_tasks)
        exp_en_clips = await asyncio.gather(*exp_en_tasks) if exp_en_tasks else []
        exp_ex_clips = await asyncio.gather(*exp_ex_tasks) if exp_ex_tasks else []

    # Studio Mastering + Sample-Accurate PCM Assembly + Slim 40kbps LAME q=0 MP3 Encoding
    try:
        sys.path.insert(0, str(ROOT / "scripts"))
        import audio_master as am  # type: ignore
        import numpy as np  # type: ignore

        sr = am.SAMPLE_RATE
        use_studio = True
    except Exception:
        use_studio = False

    if use_studio:
        def _master_clip(raw_mp3: bytes, lang: str) -> np.ndarray:
            if not raw_mp3:
                return np.zeros(0, dtype=np.float32)
            pcm = am.decode_mp3_to_pcm(raw_mp3, sr=sr)
            return am.master_studio_voice(pcm, sr=sr, lang=lang)

        en_intro_p = _master_clip(en_intro_b, "en")
        sent_en_p = [_master_clip(c, "en") for c in sent_en_clips]
        exp_en_p = [_master_clip(c, "en") for c in exp_en_clips]
        exp_ex_p = [_master_clip(c, "en") for c in exp_ex_clips]

        zh_intro_p = _master_clip(zh_intro_b, "zh")
        sent_zh_p = [_master_clip(c, "zh") for c in sent_zh_clips]
        exp_intro_p = _master_clip(exp_intro_b, "zh") if exp_intro_b else np.zeros(0, dtype=np.float32)
        exp_zh_p = [_master_clip(c, "zh") for c in exp_zh_clips]

        gap_intro = am.silence_pcm(0.30, sr)
        gap_sent = am.silence_pcm(0.22, sr)
        gap_pair = am.silence_pcm(0.13, sr)

        # 1. Pure English Track ({date}-en.mp3)
        en_parts: list[np.ndarray] = [en_intro_p, gap_intro]
        en_pos = len(en_intro_p) + len(gap_intro)
        for s_obj, clip_p in zip(flat_sents, sent_en_p):
            t0 = round(en_pos / sr, 3)
            en_parts.append(clip_p)
            en_pos += len(clip_p)
            t1 = round(en_pos / sr, 3)
            s_obj["audio_en"] = [t0, t1]
            en_parts.append(gap_sent)
            en_pos += len(gap_sent)
        en_path.write_bytes(am.encode_studio_mp3(np.concatenate(en_parts), sr=sr))

        # 2. Pure Chinese Track ({date}-zh.mp3)
        zh_parts: list[np.ndarray] = [zh_intro_p, gap_intro]
        zh_pos = len(zh_intro_p) + len(gap_intro)
        for s_obj, clip_p in zip(flat_sents, sent_zh_p):
            t0 = round(zh_pos / sr, 3)
            zh_parts.append(clip_p)
            zh_pos += len(clip_p)
            t1 = round(zh_pos / sr, 3)
            s_obj["audio_zh"] = [t0, t1]
            zh_parts.append(gap_sent)
            zh_pos += len(gap_sent)
        zh_path.write_bytes(am.encode_studio_mp3(np.concatenate(zh_parts), sr=sr))

        # 3. 1:1 Sentence-Interleaved Bilingual Track ({date}-bilingual.mp3)
        bi_parts: list[np.ndarray] = [zh_intro_p, gap_pair, en_intro_p, gap_intro]
        bi_pos = sum(len(x) for x in bi_parts)
        for s_obj, clip_en, clip_zh in zip(flat_sents, sent_en_p, sent_zh_p):
            t_start = round(bi_pos / sr, 3)
            bi_parts.extend([clip_en, gap_pair, clip_zh])
            bi_pos += len(clip_en) + len(gap_pair) + len(clip_zh)
            t_end = round(bi_pos / sr, 3)
            s_obj["audio_bi"] = [t_start, t_end]
            bi_parts.append(gap_sent)
            bi_pos += len(gap_sent)

        if exps:
            bi_parts.extend([exp_intro_p, gap_pair])
            bi_pos += len(exp_intro_p) + len(gap_pair)
            for e_obj, clip_en, clip_zh, clip_ex in zip(exps, exp_en_p, exp_zh_p, exp_ex_p):
                e_en_start = round(bi_pos / sr, 3)
                bi_parts.append(clip_en)
                bi_pos += len(clip_en)
                e_en_end = round(bi_pos / sr, 3)

                bi_parts.extend([gap_pair, clip_zh, gap_pair])
                bi_pos += len(gap_pair) + len(clip_zh) + len(gap_pair)

                ex_start = round(bi_pos / sr, 3)
                bi_parts.append(clip_ex)
                bi_pos += len(clip_ex)
                ex_end = round(bi_pos / sr, 3)

                bi_parts.append(gap_sent)
                bi_pos += len(gap_sent)

                e_obj["audio_bi_en"] = [e_en_start, e_en_end]
                e_obj["audio_bi_example_en"] = [ex_start, ex_end]
                e_obj["audio_bi"] = [e_en_start, ex_end]

        bi_path.write_bytes(am.encode_studio_mp3(np.concatenate(bi_parts), sr=sr))
        issue["audio_profile"] = AUDIO_PROFILE_VERSION
        issue["zh_rate"] = VOICE_ZH_RATE
        return

    # Fallback: raw CBR MP3 byte concatenation when studio DSP libraries are unavailable
    en_buf = bytearray(en_intro_b)
    for s_obj, clip in zip(flat_sents, sent_en_clips):
        t0 = round(len(en_buf) / CBR_BYTES_PER_SEC, 3)
        en_buf.extend(clip)
        t1 = round(len(en_buf) / CBR_BYTES_PER_SEC, 3)
        s_obj["audio_en"] = [t0, t1]
    en_path.write_bytes(bytes(en_buf))

    zh_buf = bytearray(zh_intro_b)
    for s_obj, clip in zip(flat_sents, sent_zh_clips):
        t0 = round(len(zh_buf) / CBR_BYTES_PER_SEC, 3)
        zh_buf.extend(clip)
        t1 = round(len(zh_buf) / CBR_BYTES_PER_SEC, 3)
        s_obj["audio_zh"] = [t0, t1]
    zh_path.write_bytes(bytes(zh_buf))

    bi_buf = bytearray(zh_intro_b)
    bi_buf.extend(en_intro_b)
    for s_obj, clip_en, clip_zh in zip(flat_sents, sent_en_clips, sent_zh_clips):
        t_start = round(len(bi_buf) / CBR_BYTES_PER_SEC, 3)
        bi_buf.extend(clip_en)
        bi_buf.extend(clip_zh)
        t_end = round(len(bi_buf) / CBR_BYTES_PER_SEC, 3)
        s_obj["audio_bi"] = [t_start, t_end]

    if exps:
        bi_buf.extend(exp_intro_b)
        for e_obj, clip_en, clip_zh, clip_ex in zip(exps, exp_en_clips, exp_zh_clips, exp_ex_clips):
            e_en_start = round(len(bi_buf) / CBR_BYTES_PER_SEC, 3)
            bi_buf.extend(clip_en)
            e_en_end = round(len(bi_buf) / CBR_BYTES_PER_SEC, 3)
            bi_buf.extend(clip_zh)
            ex_start = round(len(bi_buf) / CBR_BYTES_PER_SEC, 3)
            bi_buf.extend(clip_ex)
            ex_end = round(len(bi_buf) / CBR_BYTES_PER_SEC, 3)
            e_obj["audio_bi_en"] = [e_en_start, e_en_end]
            e_obj["audio_bi_example_en"] = [ex_start, ex_end]
            e_obj["audio_bi"] = [e_en_start, ex_end]

    bi_path.write_bytes(bytes(bi_buf))


def generate_audio_for_issue(issue: dict, jf_path: Path, force: bool = False, allow_voice_upgrade: bool = True) -> dict:
    date_str = issue["date"]
    en_path = AUDIO_DIR / f"{date_str}-en.mp3"
    zh_path = AUDIO_DIR / f"{date_str}-zh.mp3"
    bi_path = AUDIO_DIR / f"{date_str}-bilingual.mp3"

    has_marks = all(
        "audio_en" in s and "audio_bi" in s
        for c in issue.get("capsules", [])
        for s in c.get("sentences", [])
    ) and all("audio_bi_example_en" in e for e in issue.get("expressions", []))

    clone_cfg = _resolve_local_clone_cfg()
    desired_zh_voice = clone_cfg.get("name", "Custom Voice Clone") if clone_cfg else None
    needs_voice_upgrade = bool(allow_voice_upgrade and desired_zh_voice and issue.get("zh_voice") != desired_zh_voice)

    if not force and not needs_voice_upgrade and has_marks and en_path.exists() and zh_path.exists() and bi_path.exists():
        return {
            "bilingual": f"audio/{bi_path.name}",
            "en": f"audio/{en_path.name}",
            "zh": f"audio/{zh_path.name}",
        }

    if needs_voice_upgrade and not force:
        print(
            f"[VoiceSync] Upgrading {date_str} Chinese voice ({issue.get('zh_voice') or 'cloud-default'} -> {desired_zh_voice})...",
            flush=True,
        )

    try:
        if not force and needs_voice_upgrade and has_marks and en_path.exists() and bi_path.exists():
            # Pure local MPS voice upgrade: reuses cloud English slices without needing edge_tts import
            asyncio.run(_synthesize_issue_tracks_with_marks(issue, en_path, zh_path, bi_path, force_en=False))
        else:
            import edge_tts  # noqa: F401

            asyncio.run(_synthesize_issue_tracks_with_marks(issue, en_path, zh_path, bi_path, force_en=force))
        jf_path.write_text(json.dumps(issue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    except ImportError:
        f5_py = Path.home() / ".local" / "share" / "cadence" / "f5venv" / "bin" / "python"
        uv_candidates = [
            shutil.which("uv"),
            str(Path.home() / ".local" / "bin" / "uv"),
            "/opt/homebrew/bin/uv",
        ]
        uv_bin = next((c for c in uv_candidates if c and Path(c).exists()), None)
        if f5_py.exists():
            cmd = [str(f5_py), str(__file__), "--date", date_str]
            if force:
                cmd.append("--force-audio")
            cmd.append("--audio-only")
            subprocess.run(cmd, check=True)
            reloaded = json.loads(jf_path.read_text(encoding="utf-8"))
            issue.clear()
            issue.update(reloaded)
        elif uv_bin:
            cmd = [str(uv_bin), "run", "--with", "edge-tts", "python3", str(__file__), "--date", date_str]
            if force or not has_marks:
                cmd.append("--force-audio")
            cmd.append("--audio-only")
            subprocess.run(cmd, check=True)
            # Reload updated timestamps written by child uv process
            reloaded = json.loads(jf_path.read_text(encoding="utf-8"))
            issue.clear()
            issue.update(reloaded)
        else:
            print("Warning: edge-tts and uv not found; skipping neural MP3 synthesis.", file=sys.stderr)

    return {
        "bilingual": f"audio/{bi_path.name}" if bi_path.exists() else None,
        "en": f"audio/{en_path.name}" if en_path.exists() else None,
        "zh": f"audio/{zh_path.name}" if zh_path.exists() else None,
    }


def build_all(
    target_date: str | None = None,
    force_audio: bool = False,
    force_cards: bool = False,
    audio_only: bool = False,
    upgrade_voice: bool = False,
    upgrade_all_voices: bool = False,
    obsidian_only: bool = False,
) -> None:
    json_files = sorted(
        [p for p in CONTENT_DIR.glob("*.json") if re.match(r"^\d{4}-\d{2}-\d{2}\.json$", p.name)],
        key=lambda p: p.stem,
        reverse=True,
    )
    manifest_items = []
    all_issues = []

    for jf in json_files:
        issue = json.loads(jf.read_text(encoding="utf-8"))
        # Recompute exact ground-truth word & spoken-character counts for accurate WPM/CPM telemetry
        all_en = " ".join(s["en"] for c in issue.get("capsules", []) for s in c.get("sentences", []))
        all_zh = "".join(s.get("zh", "") for c in issue.get("capsules", []) for s in c.get("sentences", []))
        total_sents = sum(len(c.get("sentences", [])) for c in issue.get("capsules", []))
        exact_wc = len(re.findall(r"[A-Za-z0-9'-]+", all_en))
        exact_cc = len(re.sub(r"[^\u4e00-\u9fff0-9A-Za-z]", "", all_zh))
        counts_changed = (issue.get("word_count_en") != exact_wc or issue.get("char_count_zh") != exact_cc)
        if counts_changed:
            issue["word_count_en"] = exact_wc
            issue["char_count_zh"] = exact_cc
            issue["cefr_level"] = f"CET-4 进阶 · {total_sents} 句精编"
            jf.write_text(json.dumps(issue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        all_issues.append(issue)
        date_str = issue["date"]
        should_process = (target_date is None) or (target_date == date_str)

        if should_process and not obsidian_only:
            if not audio_only:
                md_file = export_markdown(issue)
                print(f"[Archive]  Wrote {md_file.relative_to(ROOT)}")
                card_script = ROOT / "scripts" / "render_card.py"
                cover_png = ROOT / "assets" / "cards" / f"{date_str}-cover.png"
                thumb_jpg = ROOT / "assets" / "cards" / f"{date_str}-thumb.jpg"
                if card_script.exists() and (force_cards or counts_changed or not cover_png.exists() or not thumb_jpg.exists()):
                    subprocess.run([sys.executable, str(card_script), "--date", date_str], check=False)
            allow_upgrade = bool(upgrade_all_voices or upgrade_voice)
            audio_info = generate_audio_for_issue(issue, jf, force=force_audio, allow_voice_upgrade=allow_upgrade)
            if audio_only:
                return
            print(f"[Audio]    Ready for {date_str}")
        else:
            if should_process and obsidian_only and not audio_only:
                md_file = export_markdown(issue)
                print(f"[Archive]  Wrote {md_file.relative_to(ROOT)}")
            audio_info = {
                "bilingual": f"audio/{date_str}-bilingual.mp3" if (AUDIO_DIR / f"{date_str}-bilingual.mp3").exists() else None,
                "en": f"audio/{date_str}-en.mp3" if (AUDIO_DIR / f"{date_str}-en.mp3").exists() else None,
                "zh": f"audio/{date_str}-zh.mp3" if (AUDIO_DIR / f"{date_str}-zh.mp3").exists() else None,
            }

        # Pick the punchiest closing sentence for 5-second card-deck audio preview
        preview_sent = None
        caps = issue.get("capsules", [])
        if caps:
            last_sents = caps[-1].get("sentences", [])
            cand = last_sents[-1] if last_sents else (caps[0].get("sentences") or [None])[0]
            if cand:
                preview_sent = {
                    "en": cand.get("en", ""),
                    "zh": cand.get("zh", ""),
                    "audio_en": cand.get("audio_en"),
                }

        steps_brief = [
            {
                "step": (n.get("step", "").split("·", 1)[1].strip() if "·" in n.get("step", "") else n.get("step", "")),
                "cue_zh": n.get("cue_zh", ""),
            }
            for n in (issue.get("mental_model", {}).get("nodes") or [])[:3]
        ]

        manifest_items.append(
            {
                "date": date_str,
                "issue_number": issue.get("issue_number"),
                "category": issue.get("category"),
                "mood_tag": issue.get("mood_tag", ""),
                "tags": issue.get("tags", []),
                "title_zh": issue["title_zh"],
                "title_en": issue["title_en"],
                "hook_zh": issue.get("hook_zh", ""),
                "mental_model_slug": issue["mental_model"].get("slug", ""),
                "mental_model_name": issue["mental_model"]["name"],
                "mental_model_formula": issue["mental_model"]["formula"],
                "steps": steps_brief,
                "word_count_en": issue.get("word_count_en"),
                "char_count_zh": issue.get("char_count_zh"),
                "cover": f"assets/cards/{date_str}-cover.png",
                "preview_sent": preview_sent,
                "audio": audio_info,
                "archive_md": f"archive/{date_str}.md",
            }
        )

    if not audio_only:
        build_obsidian_vault(all_issues)
        print(f"[Obsidian] Updated 4D Knowledge Graph in obsidian/ ({len(all_issues)} issues)")

        index_path = CONTENT_DIR / "index.json"
        index_path.write_text(
            json.dumps(
                {"updated_at": manifest_items[0]["date"] if manifest_items else "", "issues": manifest_items},
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )
        print(f"[Index]    Updated {index_path.relative_to(ROOT)}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build daily bilingual reading archive, Obsidian vault, and audio.")
    parser.add_argument("--date", help="Only build a specific YYYY-MM-DD issue")
    parser.add_argument("--force-audio", action="store_true", help="Regenerate MP3 audio even if it exists")
    parser.add_argument("--force-cards", action="store_true", help="Regenerate PNG/JPG HUD cards even if they exist")
    parser.add_argument("--audio-only", action="store_true", help="Internal flag: synthesize audio only")
    parser.add_argument("--obsidian-only", action="store_true", help="Rebuild archive/Obsidian/index only without touching audio or cards")
    parser.add_argument("--upgrade-voice", action="store_true", help="Explicitly upgrade target issue audio to local cloned Baritone voice")
    parser.add_argument("--upgrade-all-voices", action="store_true", help="Upgrade all historical issues to cloned voice")
    args = parser.parse_args()
    build_all(
        target_date=args.date,
        force_audio=args.force_audio,
        force_cards=args.force_cards,
        audio_only=args.audio_only,
        upgrade_voice=args.upgrade_voice,
        upgrade_all_voices=args.upgrade_all_voices,
        obsidian_only=args.obsidian_only,
    )
