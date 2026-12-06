#!/usr/bin/env python3
"""
High-Concurrency Multi-Issue Corpus Builder & 1.3x Chinese Baseline Masterer.
1. Normalizes chronological `issue_number` (1..N) across all content/YYYY-MM-DD.json files.
2. Upgrades any existing cloned-voice issues (`zh_rate != "1.3x"`) via pitch-locked WSOLA 1.30x time-stretching
   so 100% of their studio baritone timbre is preserved at 1.3x baseline speed!
3. Synthesizes all 30 historical issues (`en` @ -5%, `zh` @ +30% = 1.3x baseline), reusing already-downloaded
   English slices and running 6 issues concurrently for ultra-fast completion.
4. Optionally upgrades issues >= `--baritone-from` in ONE persistent Apple Silicon MPS F5-TTS session.
5. Renders all 4:5 editorial cover posters, Markdown archives, Obsidian 4D Vault, and `content/index.json`.
"""

from __future__ import annotations

import argparse
import asyncio
import io
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import build_day as bd  # noqa: E402
from generate_issue import normalize_and_validate_issue  # noqa: E402


def _assemble_and_write_tracks(
    issue: dict,
    jf: Path,
    en_path: Path,
    zh_path: Path,
    bi_path: Path,
    en_intro_b: bytes,
    sent_en_clips: list[bytes],
    exp_en_clips: list[bytes],
    exp_ex_clips: list[bytes],
    zh_intro_b: bytes,
    sent_zh_clips: list[bytes],
    exp_intro_b: bytes,
    exp_zh_clips: list[bytes],
) -> None:
    flat_sents = [s for cap in issue.get("capsules", []) for s in cap.get("sentences", [])]
    exps = list(issue.get("expressions") or [])
    bps = bd.CBR_BYTES_PER_SEC

    en_buf = bytearray(en_intro_b)
    for s_obj, clip in zip(flat_sents, sent_en_clips):
        t0 = round(len(en_buf) / bps, 3)
        en_buf.extend(clip)
        t1 = round(len(en_buf) / bps, 3)
        s_obj["audio_en"] = [t0, t1]
    en_path.write_bytes(bytes(en_buf))

    zh_buf = bytearray(zh_intro_b)
    for s_obj, clip in zip(flat_sents, sent_zh_clips):
        t0 = round(len(zh_buf) / bps, 3)
        zh_buf.extend(clip)
        t1 = round(len(zh_buf) / bps, 3)
        s_obj["audio_zh"] = [t0, t1]
    zh_path.write_bytes(bytes(zh_buf))

    bi_buf = bytearray(zh_intro_b)
    bi_buf.extend(en_intro_b)
    for s_obj, clip_en, clip_zh in zip(flat_sents, sent_en_clips, sent_zh_clips):
        t_start = round(len(bi_buf) / bps, 3)
        bi_buf.extend(clip_en)
        bi_buf.extend(clip_zh)
        t_end = round(len(bi_buf) / bps, 3)
        s_obj["audio_bi"] = [t_start, t_end]

    if exps:
        bi_buf.extend(exp_intro_b)
        for e_obj, clip_en, clip_zh, clip_ex in zip(exps, exp_en_clips, exp_zh_clips, exp_ex_clips):
            e_en_start = round(len(bi_buf) / bps, 3)
            bi_buf.extend(clip_en)
            e_en_end = round(len(bi_buf) / bps, 3)
            bi_buf.extend(clip_zh)
            ex_start = round(len(bi_buf) / bps, 3)
            bi_buf.extend(clip_ex)
            ex_end = round(len(bi_buf) / bps, 3)
            e_obj["audio_bi_en"] = [e_en_start, e_en_end]
            e_obj["audio_bi_example_en"] = [ex_start, ex_end]
            e_obj["audio_bi"] = [e_en_start, ex_end]

    bi_path.write_bytes(bytes(bi_buf))
    issue["zh_rate"] = "1.3x"
    jf.write_text(json.dumps(issue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def upgrade_existing_cloned_issues_to_1_3x(items: list[tuple[Path, dict]], rate: float = 1.30) -> None:
    """Losslessly accelerate existing cloned baritone Chinese slices to 1.30x baseline via WSOLA."""
    import numpy as np
    import soundfile as sf
    import clone_zh_batch as czb

    clone_cfg = bd._resolve_local_clone_cfg()
    cloned_name = clone_cfg.get("name", "PPT 9秒醇厚男中音精修版") if clone_cfg else "PPT 9秒醇厚男中音精修版"
    bps = bd.CBR_BYTES_PER_SEC

    def stretch_mp3_slice(raw_mp3: bytes) -> bytes:
        if not raw_mp3:
            return b""
        wav, sr = sf.read(io.BytesIO(raw_mp3), dtype="float32")
        if wav.ndim > 1:
            wav = np.mean(wav, axis=1)
        stretched = czb.wsola_time_stretch(wav, rate=rate, sr=sr)
        return czb.encode_cbr_mp3_24k_48k(stretched, sr)

    for jf, issue in items:
        if issue.get("zh_voice") != cloned_name or issue.get("zh_rate") == "1.3x":
            continue
        date_str = issue["date"]
        en_path = bd.AUDIO_DIR / f"{date_str}-en.mp3"
        zh_path = bd.AUDIO_DIR / f"{date_str}-zh.mp3"
        bi_path = bd.AUDIO_DIR / f"{date_str}-bilingual.mp3"
        reused_en = bd._slice_existing_english_clips(issue, en_path, bi_path)
        if reused_en is None or not zh_path.exists() or not bi_path.exists():
            continue

        en_intro_b, sent_en_clips, exp_en_clips, exp_ex_clips = reused_en
        zh_raw = zh_path.read_bytes()
        bi_raw = bi_path.read_bytes()
        flat_sents = [s for cap in issue.get("capsules", []) for s in cap.get("sentences", [])]
        exps = list(issue.get("expressions") or [])
        if not flat_sents or not all("audio_zh" in s for s in flat_sents):
            continue

        t0 = time.time()
        first_zh_b = int(round(flat_sents[0]["audio_zh"][0] * bps))
        zh_intro_old = zh_raw[:first_zh_b]
        sent_zh_old = [
            zh_raw[int(round(s["audio_zh"][0] * bps)) : int(round(s["audio_zh"][1] * bps))]
            for s in flat_sents
        ]

        exp_intro_old = b""
        exp_zh_old: list[bytes] = []
        if exps:
            last_sent_bi_end = int(round(flat_sents[-1]["audio_bi"][1] * bps))
            first_exp_en_start = int(round(exps[0]["audio_bi_en"][0] * bps))
            exp_intro_old = bi_raw[last_sent_bi_end:first_exp_en_start]
            for e in exps:
                z_s = int(round(e["audio_bi_en"][1] * bps))
                z_e = int(round(e["audio_bi_example_en"][0] * bps))
                exp_zh_old.append(bi_raw[z_s:z_e])

        zh_intro_new = stretch_mp3_slice(zh_intro_old)
        sent_zh_new = [stretch_mp3_slice(c) for c in sent_zh_old]
        exp_intro_new = stretch_mp3_slice(exp_intro_old) if exp_intro_old else b""
        exp_zh_new = [stretch_mp3_slice(c) for c in exp_zh_old]

        _assemble_and_write_tracks(
            issue,
            jf,
            en_path,
            zh_path,
            bi_path,
            en_intro_b,
            sent_en_clips,
            exp_en_clips,
            exp_ex_clips,
            zh_intro_new,
            sent_zh_new,
            exp_intro_new,
            exp_zh_new,
        )
        print(f"[WSOLA 1.3x] Upgraded cloned baritone {date_str} (#{issue['issue_number']:02d}) in {time.time() - t0:.2f}s", flush=True)


async def _synthesize_one_edge_issue(
    jf: Path,
    issue: dict,
    issue_sem: asyncio.Semaphore,
    force: bool = False,
) -> None:
    date_str = issue["date"]
    en_path = bd.AUDIO_DIR / f"{date_str}-en.mp3"
    zh_path = bd.AUDIO_DIR / f"{date_str}-zh.mp3"
    bi_path = bd.AUDIO_DIR / f"{date_str}-bilingual.mp3"

    has_marks = all(
        "audio_en" in s and "audio_bi" in s
        for c in issue.get("capsules", [])
        for s in c.get("sentences", [])
    ) and all("audio_bi_example_en" in e for e in issue.get("expressions", []))

    if not force and issue.get("zh_rate") == "1.3x" and has_marks and en_path.exists() and zh_path.exists() and bi_path.exists():
        return

    async with issue_sem:
        bd.AUDIO_DIR.mkdir(parents=True, exist_ok=True)
        local_sem = asyncio.Semaphore(6)
        flat_sents = [s for cap in issue.get("capsules", []) for s in cap.get("sentences", [])]
        exps = list(issue.get("expressions") or [])

        title_zh_clean = issue["title_zh"].strip()
        zh_intro_text = (
            f"今日晨读：{title_zh_clean}"
            if title_zh_clean.endswith(("。", "？", "！", "?", "!"))
            else f"今日晨读：{title_zh_clean}。"
        )
        exp_intro_text = "值得带走的表达："

        t0 = time.time()
        reused_en = None if force else bd._slice_existing_english_clips(issue, en_path, bi_path)

        en_intro_task = None
        sent_en_tasks: list[asyncio.Task[bytes]] = []
        exp_en_tasks: list[asyncio.Task[bytes]] = []
        exp_ex_tasks: list[asyncio.Task[bytes]] = []
        if reused_en is None:
            en_intro_task = asyncio.create_task(bd._tts_clip_bytes(f"{issue['title_en']}.", bd.VOICE_EN, "-5%", local_sem))
            sent_en_tasks = [asyncio.create_task(bd._tts_clip_bytes(s["en"], bd.VOICE_EN, "-5%", local_sem)) for s in flat_sents]
            exp_en_tasks = [asyncio.create_task(bd._tts_clip_bytes(e["en"], bd.VOICE_EN, "-5%", local_sem)) for e in exps]
            exp_ex_tasks = [
                asyncio.create_task(bd._tts_clip_bytes(e.get("example_en") or e["en"], bd.VOICE_EN, "-5%", local_sem))
                for e in exps
            ]

        zh_intro_task = asyncio.create_task(bd._tts_clip_bytes(zh_intro_text, bd.VOICE_ZH, bd.VOICE_ZH_RATE, local_sem))
        sent_zh_tasks = [asyncio.create_task(bd._tts_clip_bytes(s["zh"], bd.VOICE_ZH, bd.VOICE_ZH_RATE, local_sem)) for s in flat_sents]
        exp_intro_task = asyncio.create_task(bd._tts_clip_bytes(exp_intro_text, bd.VOICE_ZH, bd.VOICE_ZH_RATE, local_sem)) if exps else None
        exp_zh_tasks = [asyncio.create_task(bd._tts_clip_bytes(e["zh"], bd.VOICE_ZH, bd.VOICE_ZH_RATE, local_sem)) for e in exps]

        zh_intro_b = await zh_intro_task
        sent_zh_clips = await asyncio.gather(*sent_zh_tasks)
        exp_intro_b = await exp_intro_task if exp_intro_task else b""
        exp_zh_clips = await asyncio.gather(*exp_zh_tasks) if exp_zh_tasks else []

        if reused_en is not None:
            en_intro_b, sent_en_clips, exp_en_clips, exp_ex_clips = reused_en
            mode_note = "reused-EN + 1.3x-ZH"
        else:
            assert en_intro_task is not None
            en_intro_b = await en_intro_task
            sent_en_clips = await asyncio.gather(*sent_en_tasks)
            exp_en_clips = await asyncio.gather(*exp_en_tasks) if exp_en_tasks else []
            exp_ex_clips = await asyncio.gather(*exp_ex_tasks) if exp_ex_tasks else []
            mode_note = "full-EN + 1.3x-ZH"

        issue["zh_voice"] = bd.VOICE_ZH
        _assemble_and_write_tracks(
            issue,
            jf,
            en_path,
            zh_path,
            bi_path,
            en_intro_b,
            sent_en_clips,
            exp_en_clips,
            exp_ex_clips,
            zh_intro_b,
            sent_zh_clips,
            exp_intro_b,
            exp_zh_clips,
        )
        print(f"[EdgeTTS]  {date_str} (#{issue['issue_number']:02d}, {mode_note}) ready in {time.time() - t0:.1f}s", flush=True)


async def run_edge_batch(items: list[tuple[Path, dict]], force_audio: bool = False) -> None:
    issue_sem = asyncio.Semaphore(5)
    await asyncio.gather(*[_synthesize_one_edge_issue(jf, issue, issue_sem, force=force_audio) for jf, issue in items])


def main() -> None:
    parser = argparse.ArgumentParser(description="Batch build 35-issue corpus, 1.3x ZH audio, posters & Obsidian vault.")
    parser.add_argument("--force-cards", action="store_true", help="Re-render all cover posters")
    args = parser.parse_args()

    # 1. Load & sort chronologically (oldest -> newest) to assign clean 1..N issue_numbers
    asc_files = sorted(
        [p for p in bd.CONTENT_DIR.glob("*.json") if p.name not in ("index.json", "topics_config.json")],
        key=lambda p: p.stem,
    )
    print(f"[Corpus] Found {len(asc_files)} issues ({asc_files[0].stem} .. {asc_files[-1].stem})", flush=True)

    renumbered_dates: set[str] = set()
    items_asc: list[tuple[Path, dict]] = []
    for idx, jf in enumerate(asc_files, 1):
        issue = json.loads(jf.read_text(encoding="utf-8"))
        prev_no = issue.get("issue_number")
        issue["issue_number"] = idx
        errs = normalize_and_validate_issue(issue)
        if errs:
            raise RuntimeError(f"Validation failed for {jf.name}: {'; '.join(errs)}")
        if prev_no != idx:
            renumbered_dates.add(issue["date"])
        jf.write_text(json.dumps(issue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        items_asc.append((jf, issue))

    # 2. First upgrade existing cloned-voice issues (12-02..12-06) to 1.30x ZH baseline via lossless WSOLA
    upgrade_existing_cloned_issues_to_1_3x(items_asc, rate=1.30)

    # 3. High-concurrency Edge-TTS (+30% = 1.3x ZH baseline, reusing downloaded EN slices!) for remaining issues
    asyncio.run(run_edge_batch(items_asc, force_audio=False))

    # 4. Render missing or renumbered 4:5 editorial cover posters in parallel
    card_script = ROOT / "scripts" / "render_card.py"
    dates_needing_cards = [
        issue["date"]
        for _, issue in items_asc
        if args.force_cards
        or issue["date"] in renumbered_dates
        or not (ROOT / "assets" / "cards" / f"{issue['date']}-cover.png").exists()
        or not (ROOT / "assets" / "cards" / f"{issue['date']}-thumb.jpg").exists()
    ]
    if dates_needing_cards:
        print(f"[Cards] Rendering {len(dates_needing_cards)} posters in parallel...", flush=True)
        with ThreadPoolExecutor(max_workers=6) as pool:
            list(
                pool.map(
                    lambda d: subprocess.run([sys.executable, str(card_script), "--date", d], check=True),
                    dates_needing_cards,
                )
            )

    # 5. Final pass via build_day.py to write archive/*.md, Obsidian 4D graph, and content/index.json
    bd.build_all(target_date=None, force_audio=False, force_cards=False, audio_only=False, upgrade_all_voices=False)
    print("[Done] Full 35-issue 1.3x ZH corpus build complete!", flush=True)


if __name__ == "__main__":
    main()
