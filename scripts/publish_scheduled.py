#!/usr/bin/env python3
"""
Scheduled release queue manager for Cadence · Morning Read Studio.

Allows authoring and mastering future issues locally in advance and storing them
under scheduled/ so GitHub Actions automatically unlocks & publishes one issue
per weekday morning at 08:15 HKT without requiring a cloud GEMINI_API_KEY.

Directory layout inside scheduled/:
  scheduled/content/YYYY-MM-DD.json
  scheduled/audio/YYYY-MM-DD-{en,zh,bilingual}.mp3
  scheduled/assets/cards/YYYY-MM-DD-{cover.png,thumb.jpg}

Commands:
  python3 scripts/publish_scheduled.py --check [--date YYYY-MM-DD]
  python3 scripts/publish_scheduled.py --check-due [--date YYYY-MM-DD]
  python3 scripts/publish_scheduled.py [--date YYYY-MM-DD] [--dry-run]
  python3 scripts/publish_scheduled.py --publish-due [--date YYYY-MM-DD] [--dry-run]
  python3 scripts/publish_scheduled.py --stage-dates 2026-12-14 2026-12-15 ...
  python3 scripts/publish_scheduled.py --list
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
AUDIO_DIR = ROOT / "audio"
CARDS_DIR = ROOT / "assets" / "cards"
ARCHIVE_DIR = ROOT / "archive"
OBSIDIAN_DAILY_DIR = ROOT / "obsidian" / "01-每日精读"

SCHEDULED_DIR = ROOT / "scheduled"
SCHED_CONTENT_DIR = SCHEDULED_DIR / "content"
SCHED_AUDIO_DIR = SCHEDULED_DIR / "audio"
SCHED_CARDS_DIR = SCHEDULED_DIR / "assets" / "cards"

HKT = timezone(timedelta(hours=8))


DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def today_hkt() -> str:
    return datetime.now(HKT).strftime("%Y-%m-%d")


def list_scheduled() -> list[Path]:
    if not SCHED_CONTENT_DIR.exists():
        return []
    return sorted(p for p in SCHED_CONTENT_DIR.glob("*.json") if DATE_RE.match(p.stem))


def list_due_scheduled(cutoff_date: str) -> list[Path]:
    """Return scheduled issue JSON files with date <= cutoff_date in chronological order."""
    return [p for p in list_scheduled() if p.stem <= cutoff_date]


def cmd_list() -> int:
    files = list_scheduled()
    if not files:
        print("📭 Scheduled queue is empty.")
        return 0
    print(f"📅 Scheduled queue ({len(files)} issues):")
    for jf in files:
        data = json.loads(jf.read_text(encoding="utf-8"))
        d = data.get("date", jf.stem)
        audio_ok = all((SCHED_AUDIO_DIR / f"{d}-{t}.mp3").exists() for t in ("en", "zh", "bilingual"))
        card_ok = (SCHED_CARDS_DIR / f"{d}-cover.png").exists() and (SCHED_CARDS_DIR / f"{d}-thumb.jpg").exists()
        status = "✅ audio+card" if (audio_ok and card_ok) else "⚠️ partial assets"
        print(f"  • #{data.get('issue_number', '?')} {d} [{data.get('category', '')}] {data.get('title_zh', '')} ({status})")
    return 0


def cmd_stage(dates: list[str]) -> int:
    SCHED_CONTENT_DIR.mkdir(parents=True, exist_ok=True)
    SCHED_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    SCHED_CARDS_DIR.mkdir(parents=True, exist_ok=True)

    for d in dates:
        src_json = CONTENT_DIR / f"{d}.json"
        if not src_json.exists():
            print(f"❌ Missing {src_json.relative_to(ROOT)}", file=sys.stderr)
            return 1

        shutil.move(str(src_json), str(SCHED_CONTENT_DIR / src_json.name))
        moved_audio = 0
        for track in ("en", "zh", "bilingual"):
            src_mp3 = AUDIO_DIR / f"{d}-{track}.mp3"
            if src_mp3.exists():
                shutil.move(str(src_mp3), str(SCHED_AUDIO_DIR / src_mp3.name))
                moved_audio += 1

        moved_cards = 0
        for suffix in ("cover.png", "thumb.jpg"):
            src_card = CARDS_DIR / f"{d}-{suffix}"
            if src_card.exists():
                shutil.move(str(src_card), str(SCHED_CARDS_DIR / src_card.name))
                moved_cards += 1

        # Remove temporary archive & Obsidian daily files for staged future dates
        arch_md = ARCHIVE_DIR / f"{d}.md"
        if arch_md.exists():
            arch_md.unlink()
        if OBSIDIAN_DAILY_DIR.exists():
            for obs_md in OBSIDIAN_DAILY_DIR.glob(f"{d}-*.md"):
                obs_md.unlink()

        print(f"📦 Staged {d} into scheduled/ (audio={moved_audio}/3, cards={moved_cards}/2)")

    # Rebuild index.json & Obsidian vault cleanly for currently published issues only
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_day.py"), "--obsidian-only"], check=True)
    return 0


def _move_single_scheduled(date_str: str) -> tuple[bool, bool]:
    """Move one scheduled issue's JSON, audio, and card assets into live directories.

    Returns (moved, missing_assets). If the live JSON already exists, leaves live content
    untouched and cleans up nothing so nothing is clobbered silently.
    """
    sched_json = SCHED_CONTENT_DIR / f"{date_str}.json"
    live_json = CONTENT_DIR / f"{date_str}.json"
    if not sched_json.exists():
        return False, False
    if live_json.exists():
        print(f"⚠️ Live content/{date_str}.json already exists; skipping scheduled/{date_str}.json.", file=sys.stderr)
        return False, False

    audio_files = [SCHED_AUDIO_DIR / f"{date_str}-{t}.mp3" for t in ("en", "zh", "bilingual")]
    card_files = [SCHED_CARDS_DIR / f"{date_str}-{s}" for s in ("cover.png", "thumb.jpg")]

    CONTENT_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    CARDS_DIR.mkdir(parents=True, exist_ok=True)

    shutil.move(str(sched_json), str(live_json))
    missing_assets = False
    for f in audio_files:
        if f.exists():
            shutil.move(str(f), str(AUDIO_DIR / f.name))
        else:
            missing_assets = True
    for f in card_files:
        if f.exists():
            shutil.move(str(f), str(CARDS_DIR / f.name))
        else:
            missing_assets = True

    return True, missing_assets


def _finalize_published(published_dates: list[str], missing_assets_dates: list[str]) -> None:
    for d in missing_assets_dates:
        print(f"⚠️ Some pre-built audio/card assets were missing for {d}; running full build_day.py --date {d}")
        subprocess.run([sys.executable, str(ROOT / "scripts" / "build_day.py"), "--date", d], check=True)
    if not missing_assets_dates or len(published_dates) > len(missing_assets_dates):
        subprocess.run([sys.executable, str(ROOT / "scripts" / "build_day.py"), "--obsidian-only"], check=True)

    subprocess.run([sys.executable, str(ROOT / "scripts" / "generate_issue.py"), "--validate-only"], check=True)
    print(f"PUBLISHED_DATES={','.join(published_dates)}")
    print(f"LATEST_PUBLISHED_DATE={published_dates[-1]}")
    print(f"✅ Published scheduled issue(s) {', '.join(published_dates)} cleanly.")


def cmd_publish(date_str: str, dry_run: bool = False) -> int:
    sched_json = SCHED_CONTENT_DIR / f"{date_str}.json"
    if not sched_json.exists():
        print(f"No scheduled issue found for {date_str} ({sched_json.relative_to(ROOT)})", file=sys.stderr)
        return 2

    audio_files = [SCHED_AUDIO_DIR / f"{date_str}-{t}.mp3" for t in ("en", "zh", "bilingual")]
    card_files = [SCHED_CARDS_DIR / f"{date_str}-{s}" for s in ("cover.png", "thumb.jpg")]

    if dry_run:
        data = json.loads(sched_json.read_text(encoding="utf-8"))
        print(f"[DRY-RUN] Would publish #{data.get('issue_number')} {date_str}: {data.get('title_zh')}")
        print(f"[DRY-RUN] JSON:  {sched_json.relative_to(ROOT)} -> content/{date_str}.json")
        for f in audio_files:
            print(f"[DRY-RUN] Audio: {f.relative_to(ROOT)} ({'OK' if f.exists() else 'MISSING'})")
        for f in card_files:
            print(f"[DRY-RUN] Card:  {f.relative_to(ROOT)} ({'OK' if f.exists() else 'MISSING'})")
        return 0

    moved, missing_assets = _move_single_scheduled(date_str)
    if not moved:
        return 0
    _finalize_published([date_str], [date_str] if missing_assets else [])
    return 0


def cmd_publish_due(cutoff_date: str, dry_run: bool = False) -> int:
    due_files = list_due_scheduled(cutoff_date)
    if not due_files:
        print(f"No due scheduled issues found on or before {cutoff_date}.", file=sys.stderr)
        return 2

    if dry_run:
        print(f"[DRY-RUN] Would publish {len(due_files)} due issue(s) on or before {cutoff_date}:")
        for jf in due_files:
            d = jf.stem
            data = json.loads(jf.read_text(encoding="utf-8"))
            already_live = (CONTENT_DIR / f"{d}.json").exists()
            note = " (SKIP: already live)" if already_live else ""
            print(f"  • #{data.get('issue_number', '?')} {d}: {data.get('title_zh', '')}{note}")
        return 0

    published_dates: list[str] = []
    missing_assets_dates: list[str] = []
    for jf in due_files:
        d = jf.stem
        moved, missing_assets = _move_single_scheduled(d)
        if moved:
            published_dates.append(d)
            if missing_assets:
                missing_assets_dates.append(d)

    if not published_dates:
        print(f"ℹ️ All due scheduled files on or before {cutoff_date} were already live.")
        return 0

    _finalize_published(published_dates, missing_assets_dates)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Manage & publish scheduled Morning Read issues.")
    parser.add_argument("--date", default=today_hkt(), help="Target YYYY-MM-DD date (default: today HKT)")
    parser.add_argument("--check", action="store_true", help="Exit 0 if a scheduled issue exists for --date, else 1")
    parser.add_argument("--check-due", action="store_true", help="Exit 0 if any scheduled issue has date <= --date, else 1")
    parser.add_argument("--publish-due", action="store_true", help="Publish all scheduled issues with date <= --date (prevents missed issues)")
    parser.add_argument("--dry-run", action="store_true", help="Preview scheduled publish without modifying files")
    parser.add_argument("--list", action="store_true", help="List all issues currently waiting in scheduled/")
    parser.add_argument("--stage-dates", nargs="+", help="Move built YYYY-MM-DD issues into scheduled/ queue")
    args = parser.parse_args()

    if args.list:
        return cmd_list()
    if args.stage_dates:
        return cmd_stage(args.stage_dates)
    if args.check:
        exists = (SCHED_CONTENT_DIR / f"{args.date}.json").exists()
        print(f"scheduled/{args.date}: {'FOUND' if exists else 'NOT_FOUND'}")
        return 0 if exists else 1
    if args.check_due:
        due = [p.stem for p in list_due_scheduled(args.date)]
        print(f"due_scheduled<={args.date}: {','.join(due) if due else 'NONE'}")
        return 0 if due else 1
    if args.publish_due:
        return cmd_publish_due(args.date, dry_run=args.dry_run)
    return cmd_publish(args.date, dry_run=args.dry_run)


if __name__ == "__main__":
    raise SystemExit(main())
