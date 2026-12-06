#!/usr/bin/env python3
"""
Automated Daily Issue Authoring Engine powered by Gemini Interactions API (gemini-4-hydrogen).
Generates a 3-Part CET-4-friendly bilingual training issue (~350 EN words / ~640 ZH chars),
complete with sense-group `/` chunking, 3-node Thinking Architecture, 5 intent-tagged Speaking Patterns,
and curated CET-4 glossary, then triggers `build_day.py` to build MP3 audio and Obsidian 4D Vault.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
ENV_PATH = ROOT / ".env"


def load_dotenv() -> None:
    if not ENV_PATH.exists():
        return
    for raw in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k, v = k.strip(), v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v


ISSUE_JSON_SCHEMA = {
    "type": "object",
    "properties": {
        "title_en": {"type": "string"},
        "title_zh": {"type": "string"},
        "hook_zh": {"type": "string"},
        "source_inspiration": {"type": "string"},
        "tags": {"type": "array", "items": {"type": "string"}},
        "mental_model": {
            "type": "object",
            "properties": {
                "slug": {"type": "string"},
                "domain": {"type": "string"},
                "name": {"type": "string"},
                "formula": {"type": "string"},
                "summary_zh": {"type": "string"},
                "nodes": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "step": {"type": "string"},
                            "part_ref": {"type": "string"},
                            "cue_zh": {"type": "string"},
                            "cue_en": {"type": "string"},
                            "connector_zh": {"type": "string"},
                            "connector_en": {"type": "string"},
                        },
                        "required": ["step", "part_ref", "cue_zh", "cue_en", "connector_zh", "connector_en"],
                    },
                },
            },
            "required": ["slug", "domain", "name", "formula", "summary_zh", "nodes"],
        },
        "capsules": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "part_code": {"type": "string"},
                    "label": {"type": "string"},
                    "focus": {"type": "string"},
                    "sentences": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "en": {"type": "string"},
                                "en_chunked": {"type": "string"},
                                "zh": {"type": "string"},
                            },
                            "required": ["en", "en_chunked", "zh"],
                        },
                    },
                },
                "required": ["id", "part_code", "label", "focus", "sentences"],
            },
        },
        "expressions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "intent": {
                        "type": "string",
                        "enum": ["破题与反差", "转折与反驳", "框架与推进", "行动与收尾"],
                    },
                    "en": {"type": "string"},
                    "zh": {"type": "string"},
                    "usage": {"type": "string"},
                    "example_en": {"type": "string"},
                    "example_zh": {"type": "string"},
                },
                "required": ["intent", "en", "zh", "usage", "example_en", "example_zh"],
            },
        },
        "glossary_items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "surface_key": {"type": "string"},
                    "word": {"type": "string"},
                    "ipa": {"type": "string"},
                    "pos": {"type": "string"},
                    "level": {"type": "string"},
                    "zh_context": {"type": "string"},
                    "zh_general": {"type": "string"},
                    "chunk": {"type": "string"},
                },
                "required": ["surface_key", "word", "ipa", "pos", "level", "zh_context", "zh_general", "chunk"],
            },
        },
    },
    "required": ["title_en", "title_zh", "hook_zh", "source_inspiration", "tags", "mental_model", "capsules", "expressions", "glossary_items"],
}


def generate_daily_issue(date_str: str, custom_category: str | None = None, custom_topic: str | None = None, force: bool = False) -> Path:
    load_dotenv()
    out_file = CONTENT_DIR / f"{date_str}.json"
    if out_file.exists() and not force:
        print(f"[Skip] {out_file.relative_to(ROOT)} already exists. Pass --force to overwrite.")
        return out_file

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("❌ 未检测到 GEMINI_API_KEY 环境变量或 .env 配置。", file=sys.stderr)
        sys.exit(1)

    idx_path = CONTENT_DIR / "index.json"
    existing_issues = []
    if idx_path.exists():
        existing_issues = json.loads(idx_path.read_text(encoding="utf-8")).get("issues", [])

    cfg = json.loads((CONTENT_DIR / "topics_config.json").read_text(encoding="utf-8"))
    cats = cfg["categories"]
    issue_num = len(existing_issues) + 1
    chosen_cat_obj = next((c for c in cats if c["name"] == custom_category), cats[issue_num % len(cats)])
    cat_name = custom_category or chosen_cat_obj["name"]

    avoid_models = [f"{it.get('title_zh')} ({it.get('mental_model_name')})" for it in existing_issues[:30]]
    topic_hint = f"指定具体选题：{custom_topic}" if custom_topic else f"领域方向：{chosen_cat_obj['description']}（参考风格：{', '.join(chosen_cat_obj['inspirations'])}）"

    prompt = f"""你是一位顶尖的双语演讲教练、思维模型研究者与《经济学人》/ Morgan Housel 风格的专栏主编。
请为一位「英语水平为大学四级（CET-4），目标是提高阅读速度、解决中英文开口说话卡顿、训练结构化思维模式」的学习者，创作一期晨间双语精读训练稿。

【本期参数】
- 日期：{date_str}
- 所属分类：{cat_name}
- {topic_hint}
- 已讲过的话题（请绝对避免重复）：{'; '.join(avoid_models) if avoid_models else '无'}

【硬性内容与语言标准】
1. 篇幅严格控制：全文分为 3 个递进章节（PART 01 现象钩子 / PART 02 核心框架 / PART 03 实战迁移），每章 5-7 句，合计 17-20 句，英文总词数必须在 330–375 词之间！
2. CET-4 极佳可读性：90% 采用高频地道短词与主动动词（像 Morgan Housel 和 Paul Graham 一样用简单词讲透深刻洞察），绝不堆砌生僻大词和超过 30 词的冗长从句。
3. 意群断句（en_chunked）：在每句英文的自然换气/意群停顿处插入 ` / `（注意斜杠前后各留一个空格，如 `When a young company grows large, / it almost always falls into / a quiet trap.`）。
4. 零翻译腔母语级中文（zh）：绝不允许生硬直译英文语序！中文必须改写为干脆利落、朗朗上口、适合直接开口演讲的短句节奏。
5. 思维脚手架（mental_model）：提炼 3 个对应 PART 01-03 的逻辑推进节点（step 为 `01 · ...`, `02 · ...`, `03 · ...`），给出中英文衔接路标词（connector_zh / connector_en）。
6. 5 组可迁移表达句式（expressions）：标注 intent（破题与反差 / 转折与反驳 / 框架与推进 / 行动与收尾），可直接套入职场汇报或日常深度讨论。
7. 词汇速查表（glossary_items）：精选文中 22-28 个核心或亮点英文词，surface_key 填文中实际出现的词形（小写，如 `shifts`），word 填原形（如 `shift`），附标准美式音标 ipa（如 `/ʃɪft/`）及本句精准释义 zh_context。
8. 强好奇心导读钩子（hook_zh）：写 45-70 字的反常识提问 + 认知悬念（必须以一个扎心的真实场景反问句开头，以 `？` 分隔后半句痛点揭示，切忌写成死板的教科书摘要，目的是让人看一眼就忍不住点进全文）。
"""

    from google import genai

    client = genai.Client(api_key=api_key)
    interaction = client.interactions.create(
        model="gemini-4-hydrogen",
        input=prompt,
        response_format={
            "type": "text",
            "mime_type": "application/json",
            "schema": ISSUE_JSON_SCHEMA,
        },
    )

    raw_data = json.loads(interaction.output_text)

    # Compute exact word & Chinese char counts
    all_en = " ".join(s["en"] for c in raw_data["capsules"] for s in c["sentences"])
    all_zh = "".join(s["zh"] for c in raw_data["capsules"] for s in c["sentences"])
    word_count_en = len(re.findall(r"[A-Za-z0-9'-]+", all_en))
    char_count_zh = len(all_zh)
    total_sents = sum(len(c["sentences"]) for c in raw_data["capsules"])

    glossary_dict = {}
    for g in raw_data.pop("glossary_items", []):
        k = g.pop("surface_key", g["word"]).lower()
        glossary_dict[k] = g

    final_issue = {
        "date": date_str,
        "issue_number": issue_num,
        "category": cat_name,
        "tags": raw_data["tags"],
        "title_en": raw_data["title_en"],
        "title_zh": raw_data["title_zh"],
        "hook_zh": raw_data["hook_zh"],
        "source_inspiration": raw_data["source_inspiration"],
        "cefr_level": f"CET-4 进阶 · {total_sents} 句精编",
        "word_count_en": word_count_en,
        "char_count_zh": char_count_zh,
        "target_wpm_en": 135,
        "target_cpm_zh": 230,
        "mental_model": raw_data["mental_model"],
        "capsules": raw_data["capsules"],
        "expressions": raw_data["expressions"],
        "glossary": glossary_dict,
    }

    out_file.write_text(json.dumps(final_issue, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"✅ Generated {out_file.relative_to(ROOT)} ({word_count_en} EN words, {char_count_zh} ZH chars)")

    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_day.py"), "--date", date_str, "--force-audio"], check=True)
    return out_file


if __name__ == "__main__":
    bj_now = datetime.now(timezone(timedelta(hours=8)))
    parser = argparse.ArgumentParser(description="Generate a new daily bilingual issue with Gemini.")
    parser.add_argument("--date", default=bj_now.strftime("%Y-%m-%d"), help="Target date YYYY-MM-DD")
    parser.add_argument("--category", help="Optional category override (e.g. 商业洞察 / 科技人文)")
    parser.add_argument("--topic", help="Optional specific topic override")
    parser.add_argument("--force", action="store_true", help="Overwrite if target date already exists")
    args = parser.parse_args()

    try:
        import google.genai  # noqa: F401
    except ImportError:
        uv_bin = Path.home() / ".local" / "bin" / "uv"
        if uv_bin.exists():
            cmd = [str(uv_bin), "run", "--with", "google-genai>=3.5.0", "--with", "edge-tts", "python3", str(__file__), *sys.argv[1:]]
            sys.exit(subprocess.call(cmd))

    generate_daily_issue(args.date, custom_category=args.category, custom_topic=args.topic, force=args.force)
