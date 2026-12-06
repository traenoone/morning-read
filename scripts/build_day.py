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
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
ARCHIVE_DIR = ROOT / "archive"
OBSIDIAN_DIR = ROOT / "obsidian"
AUDIO_DIR = ROOT / "audio"

VOICE_EN = "en-US-AndrewNeural"
VOICE_ZH = "zh-CN-YunxiNeural"

NOTES_START = "<!-- USER_NOTES_START -->"
NOTES_END = "<!-- USER_NOTES_END -->"


def safe_filename(text: str) -> str:
    cleaned = re.sub(r'[\\/:*?"<>|()（）]', "", text)
    return cleaned.split("：")[0].split(" ")[0].strip()[:24]


def ensure_obsidian_audio_symlink() -> None:
    OBSIDIAN_DIR.mkdir(parents=True, exist_ok=True)
    link_path = OBSIDIAN_DIR / "_audio"
    if not link_path.exists() and not link_path.is_symlink():
        try:
            os.symlink("../audio", link_path)
        except OSError:
            pass


def extract_preserved_notes(md_path: Path) -> str:
    default_block = (
        f"{NOTES_START}\n"
        "- **今日 60 秒脱稿复述自评**：\n"
        "- **可以迁移到近期工作/生活的一句话**：\n"
        f"{NOTES_END}"
    )
    if not md_path.exists():
        return default_block
    existing = md_path.read_text(encoding="utf-8")
    m = re.search(rf"{re.escape(NOTES_START)}.*?{re.escape(NOTES_END)}", existing, flags=re.DOTALL)
    return m.group(0) if m else default_block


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

        preserved_notes = extract_preserved_notes(note_path)
        tags_yaml = "\n".join(f"  - {t}" for t in ["晨读精读", issue.get("category", "精选"), *issue.get("tags", [])])
        intent_links = sorted({exp.get("intent", "通用高分句式") for exp in issue.get("expressions", [])})
        intent_wikilinks = " · ".join(f"[[03-高分表达语块库/{it}|{it}]]" for it in intent_links)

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
            f"- **所属领域**：#{issue.get('category', '精选')} ｜ **思维模型**：{model_link}",
            f"- **句式分类**：{intent_wikilinks}",
            f"- **篇幅统计**：英文 `{issue.get('word_count_en', 0)}` 词 · 中文 `{issue.get('char_count_zh', 0)}` 字",
            "",
            "## 🎧 伴听与跟读音频",
            f"- **双语导读**：![[_audio/{date_str}-bilingual.mp3]]",
            f"- **纯英慢读**：![[_audio/{date_str}-en.mp3]]",
            "",
            "## 🧠 思维脚手架（合上正文做 60 秒复述）",
            f"> [!tip] {issue['mental_model']['name']}：`{issue['mental_model']['formula']}`",
            f"> {issue['mental_model']['summary_zh']}",
            "",
        ]

        for n in issue["mental_model"]["nodes"]:
            lines.append(f"- **{n['step']}**：{n['cue_zh']}")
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
    moc_path = OBSIDIAN_DIR / "00-晨读总览看板.md"
    moc_lines = [
        "---",
        "tags: [MOC, 晨读总览]",
        "---",
        "",
        "# ☀️ 晨读 Studio · 四维知识资产总览",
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


async def synthesize_with_edge_tts(segments: list[tuple[str, str, str]], out_path: Path) -> None:
    import edge_tts

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    audio_bytes = bytearray()
    for text, voice, rate in segments:
        communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_bytes.extend(chunk["data"])
    out_path.write_bytes(bytes(audio_bytes))


def generate_audio_for_issue(issue: dict, force: bool = False) -> dict:
    date_str = issue["date"]
    en_path = AUDIO_DIR / f"{date_str}-en.mp3"
    zh_path = AUDIO_DIR / f"{date_str}-zh.mp3"
    bi_path = AUDIO_DIR / f"{date_str}-bilingual.mp3"

    if not force and en_path.exists() and zh_path.exists() and bi_path.exists():
        return {
            "bilingual": f"audio/{bi_path.name}",
            "en": f"audio/{en_path.name}",
            "zh": f"audio/{zh_path.name}",
        }

    en_paragraphs = []
    zh_paragraphs = []
    bi_segments: list[tuple[str, str, str]] = [
        (f"今日早读：{issue['title_zh']}。", VOICE_ZH, "+0%"),
        (f"{issue['title_en']}.", VOICE_EN, "-5%"),
    ]

    for cap in issue["capsules"]:
        cap_en = " ".join(s["en"] for s in cap["sentences"])
        cap_zh = " ".join(s["zh"] for s in cap["sentences"])
        en_paragraphs.append(cap_en)
        zh_paragraphs.append(cap_zh)
        bi_segments.append((cap_en, VOICE_EN, "-5%"))
        bi_segments.append((cap_zh, VOICE_ZH, "+0%"))

    bi_segments.append(("今日核心可迁移表达句式：", VOICE_ZH, "+0%"))
    for exp in issue.get("expressions", []):
        bi_segments.append((exp["en"], VOICE_EN, "-5%"))
        bi_segments.append((exp["zh"], VOICE_ZH, "+0%"))

    en_segments = [(f"{issue['title_en']}. " + " ".join(en_paragraphs), VOICE_EN, "-5%")]
    zh_segments = [(f"{issue['title_zh']}。" + " ".join(zh_paragraphs), VOICE_ZH, "+0%")]

    try:
        import edge_tts  # noqa: F401

        async def _run_all():
            tasks = []
            if force or not en_path.exists():
                tasks.append(synthesize_with_edge_tts(en_segments, en_path))
            if force or not zh_path.exists():
                tasks.append(synthesize_with_edge_tts(zh_segments, zh_path))
            if force or not bi_path.exists():
                tasks.append(synthesize_with_edge_tts(bi_segments, bi_path))
            if tasks:
                await asyncio.gather(*tasks)

        asyncio.run(_run_all())
    except ImportError:
        uv_bin = Path.home() / ".local" / "bin" / "uv"
        if uv_bin.exists():
            cmd = [str(uv_bin), "run", "--with", "edge-tts", "python3", str(__file__), "--date", date_str]
            if force:
                cmd.append("--force-audio")
            cmd.append("--audio-only")
            subprocess.run(cmd, check=True)
        else:
            print("Warning: edge-tts and uv not found; skipping neural MP3 synthesis.", file=sys.stderr)

    return {
        "bilingual": f"audio/{bi_path.name}" if bi_path.exists() else None,
        "en": f"audio/{en_path.name}" if en_path.exists() else None,
        "zh": f"audio/{zh_path.name}" if zh_path.exists() else None,
    }


def build_all(target_date: str | None = None, force_audio: bool = False, audio_only: bool = False) -> None:
    json_files = sorted(
        [p for p in CONTENT_DIR.glob("*.json") if p.name not in ("index.json", "topics_config.json")],
        key=lambda p: p.stem,
        reverse=True,
    )
    manifest_items = []
    all_issues = []

    for jf in json_files:
        issue = json.loads(jf.read_text(encoding="utf-8"))
        all_issues.append(issue)
        date_str = issue["date"]
        should_process = (target_date is None) or (target_date == date_str)

        if should_process:
            if not audio_only:
                md_file = export_markdown(issue)
                print(f"[Archive]  Wrote {md_file.relative_to(ROOT)}")
                card_script = ROOT / "scripts" / "render_card.py"
                if card_script.exists():
                    subprocess.run([sys.executable, str(card_script), "--date", date_str], check=False)
            audio_info = generate_audio_for_issue(issue, force=force_audio)
            if audio_only:
                return
            print(f"[Audio]    Ready for {date_str}")
        else:
            audio_info = {
                "bilingual": f"audio/{date_str}-bilingual.mp3" if (AUDIO_DIR / f"{date_str}-bilingual.mp3").exists() else None,
                "en": f"audio/{date_str}-en.mp3" if (AUDIO_DIR / f"{date_str}-en.mp3").exists() else None,
                "zh": f"audio/{date_str}-zh.mp3" if (AUDIO_DIR / f"{date_str}-zh.mp3").exists() else None,
            }

        manifest_items.append(
            {
                "date": date_str,
                "issue_number": issue.get("issue_number"),
                "category": issue.get("category"),
                "tags": issue.get("tags", []),
                "title_zh": issue["title_zh"],
                "title_en": issue["title_en"],
                "mental_model_slug": issue["mental_model"].get("slug", ""),
                "mental_model_name": issue["mental_model"]["name"],
                "mental_model_formula": issue["mental_model"]["formula"],
                "word_count_en": issue.get("word_count_en"),
                "char_count_zh": issue.get("char_count_zh"),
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
    parser.add_argument("--audio-only", action="store_true", help="Internal flag: synthesize audio only")
    args = parser.parse_args()
    build_all(target_date=args.date, force_audio=args.force_audio, audio_only=args.audio_only)
