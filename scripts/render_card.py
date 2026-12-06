#!/usr/bin/env python3
"""
First-Principles Editorial Poster Renderer for Cadence · 晨读.

Design Philosophy (Information Efficiency × Modern Print Aesthetics):
  1. Zero-Zoom Mobile Readability: 1080x1350 (4:5 IG/Xiaohongshu portrait). Every text element
     is >= 28-88px (>= 9-26pt inside a 310pt mobile chat bubble) — readable in 3 seconds
     directly in the feed WITHOUT tapping to open or pinch-zooming.
  2. Vertical 3-Step Insight Stack: Replaces cramped horizontal 3-column mini-boxes with a
     full-width vertical 01 → 02 → 03 editorial flow so the core mental model is grasped at a glance.
  3. Spoken-English Golden Strip: Highlights 1 authentic English takeaway line at the foot to
     spark genuine desire to tap in, listen to the studio voice, and shadow-speak.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
CARDS_DIR = ROOT / "assets" / "cards"


def ensure_pillow() -> None:
    try:
        import PIL  # noqa: F401
        return
    except ImportError:
        pass

    if os.environ.get("_CADENCE_UV_REEXEC") == "1":
        raise RuntimeError("Pillow is required to render cards. Install via `pip install pillow`.")

    f5_py = Path.home() / ".local" / "share" / "cadence" / "f5venv" / "bin" / "python"
    if f5_py.exists():
        env = os.environ.copy()
        env["_CADENCE_UV_REEXEC"] = "1"
        res = subprocess.run([str(f5_py), *sys.argv], env=env)
        sys.exit(res.returncode)

    uv_candidates = [
        shutil.which("uv"),
        str(Path.home() / ".local" / "bin" / "uv"),
        "/opt/homebrew/bin/uv",
    ]
    uv_bin = next((c for c in uv_candidates if c and Path(c).exists()), None)
    if uv_bin:
        env = os.environ.copy()
        env["_CADENCE_UV_REEXEC"] = "1"
        res = subprocess.run([uv_bin, "run", "--with", "pillow", "python3", *sys.argv], env=env)
        sys.exit(res.returncode)

    raise RuntimeError("Pillow not found and `uv` unavailable. Run `pip install pillow`.")


ensure_pillow()

from PIL import Image, ImageDraw, ImageFont  # noqa: E402


PALETTES: dict[str, dict[str, object]] = {
    "forest": {
        "bg": (21, 53, 42),            # #15352A Deep Pine Ink
        "paper_tint": (31, 72, 56),
        "ink": (247, 243, 234),        # #F7F3EA Warm Parchment
        "sub": (208, 221, 213),
        "muted": (146, 170, 157),
        "accent": (224, 88, 60),       # #E0583C Vermilion
        "sec": (236, 200, 136),        # #ECC888 Warm Brass
        "card_well": (247, 243, 234, 18),
        "quote_well": (12, 34, 26, 170),
        "frame": (247, 243, 234, 34),
        "pill_bg": (247, 243, 234, 26),
        "pill_fg": (247, 243, 234, 242),
    },
    "midnight": {
        "bg": (22, 35, 52),            # #162334 Midnight Book Cloth
        "paper_tint": (34, 52, 76),
        "ink": (246, 242, 233),
        "sub": (204, 214, 227),
        "muted": (138, 154, 174),
        "accent": (232, 142, 70),      # #E88E46 Amber
        "sec": (126, 178, 206),
        "card_well": (246, 242, 233, 17),
        "quote_well": (12, 20, 32, 175),
        "frame": (246, 242, 233, 32),
        "pill_bg": (246, 242, 233, 24),
        "pill_fg": (246, 242, 233, 242),
    },
    "ivory": {
        "bg": (244, 238, 225),         # #F4EEE1 Handcrafted Cotton Paper
        "paper_tint": (236, 228, 212),
        "ink": (25, 24, 21),           # #191815 Sumi Ink
        "sub": (68, 64, 57),
        "muted": (128, 121, 109),
        "accent": (198, 64, 43),       # #C6402B Vermilion
        "sec": (25, 88, 68),           # #195844 Pine
        "card_well": (25, 24, 21, 11),
        "quote_well": (25, 24, 21, 18),
        "frame": (25, 24, 21, 30),
        "pill_bg": (25, 24, 21, 16),
        "pill_fg": (25, 24, 21, 232),
    },
    "terracotta": {
        "bg": (140, 49, 35),           # #8C3123 Monocle Terracotta
        "paper_tint": (162, 62, 46),
        "ink": (251, 246, 238),
        "sub": (242, 222, 214),
        "muted": (208, 170, 158),
        "accent": (244, 202, 126),     # #F4CA7E Ochre Gold
        "sec": (251, 238, 218),
        "card_well": (251, 246, 238, 20),
        "quote_well": (92, 28, 18, 165),
        "frame": (251, 246, 238, 36),
        "pill_bg": (251, 246, 238, 26),
        "pill_fg": (251, 246, 238, 244),
    },
    "sage": {
        "bg": (226, 231, 220),         # #E2E7DC Architectural Sage Paper
        "paper_tint": (214, 221, 207),
        "ink": (20, 40, 31),           # #14281F Deep Pine Charcoal
        "sub": (58, 76, 67),
        "muted": (110, 126, 117),
        "accent": (198, 64, 43),       # #C6402B Vermilion
        "sec": (196, 142, 54),
        "card_well": (20, 40, 31, 12),
        "quote_well": (20, 40, 31, 19),
        "frame": (20, 40, 31, 28),
        "pill_bg": (20, 40, 31, 16),
        "pill_fg": (20, 40, 31, 232),
    },
}

CATEGORY_PALETTE_MAP = {
    "商业洞察": "forest",
    "科技人文": "midnight",
    "生活哲思": "ivory",
    "奇妙心理": "terracotta",
    "沟通表达": "sage",
}


def find_pingfang() -> str | None:
    assets_root = Path("/System/Library/AssetsV2")
    if assets_root.exists():
        for m in assets_root.glob("com_apple_MobileAsset_Font*/**/*.ttc"):
            if m.name == "PingFang.ttc":
                return str(m)
    return None


PINGFANG_PATH = find_pingfang()


def load_font(candidates: list[tuple[str | None, int]], size: int) -> ImageFont.FreeTypeFont:
    for path_str, index in candidates:
        if not path_str:
            continue
        p = Path(path_str)
        if p.exists():
            try:
                return ImageFont.truetype(str(p), size=size, index=index)
            except Exception:
                continue
    return ImageFont.load_default()


def get_fonts() -> dict[str, callable]:
    cjk_serif_black = [
        ("/System/Library/Fonts/Supplemental/Songti.ttc", 0),
        ("/System/Library/Fonts/Hiragino Sans GB.ttc", 2),
        (PINGFANG_PATH, 2),
        ("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", 2),
        ("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 2),
    ]
    cjk_sans_bold = [
        ("/System/Library/Fonts/Hiragino Sans GB.ttc", 2),
        (PINGFANG_PATH, 2),
        ("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 2),
    ]
    cjk_sans_reg = [
        ("/System/Library/Fonts/Hiragino Sans GB.ttc", 0),
        (PINGFANG_PATH, 0),
        ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", 2),
    ]
    en_serif_italic = [
        ("/System/Library/Fonts/Supplemental/Georgia Italic.ttf", 0),
        ("/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf", 0),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf", 0),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 0),
    ]
    en_serif_bold = [
        ("/System/Library/Fonts/NewYork.ttf", 0),
        ("/System/Library/Fonts/Supplemental/Georgia Bold.ttf", 0),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 0),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 0),
    ]

    return {
        "display_zh": lambda sz: load_font(cjk_serif_black, sz),
        "sans_bold": lambda sz: load_font(cjk_sans_bold, sz),
        "sans_reg": lambda sz: load_font(cjk_sans_reg, sz),
        "en_italic": lambda sz: load_font(en_serif_italic, sz),
        "en_serif": lambda sz: load_font(en_serif_bold, sz),
    }


def select_palette(issue: dict) -> dict[str, object]:
    cat = issue.get("category", "")
    if cat in CATEGORY_PALETTE_MAP:
        return PALETTES[CATEGORY_PALETTE_MAP[cat]]
    order = ["forest", "ivory", "terracotta", "midnight", "sage"]
    idx = (int(issue.get("issue_number") or 1) - 1) % len(order)
    return PALETTES[order[idx]]


def select_motif(issue: dict) -> str:
    title = f"{issue.get('title_zh', '')} {issue.get('title_en', '')}"
    cat = issue.get("category", "")
    if any(k in title for k in ("门", "door", "Door", "决策")):
        return "doorway"
    if any(k in title for k in ("单车", "脚踏车", "bicycle", "Bicycle", "工具")):
        return "bicycle_arc"
    if any(k in title for k in ("留白", "日程", "Slack", "暂停")):
        return "breathing_space"
    if any(k in title for k in ("聚光灯", "Spotlight", "失误")):
        return "spotlight"
    if any(k in title for k in ("电梯", "结论", "Bottom Line", "汇报")):
        return "apex_signal"
    return {
        "商业洞察": "doorway",
        "科技人文": "bicycle_arc",
        "生活哲思": "breathing_space",
        "奇妙心理": "spotlight",
    }.get(cat, "apex_signal")


def make_paper_canvas(width: int, height: int, pal: dict[str, object]) -> Image.Image:
    bg = pal["bg"]            # type: ignore[assignment]
    tint = pal["paper_tint"]  # type: ignore[assignment]

    sw, sh = max(1, width // 6), max(1, height // 6)
    small = Image.new("RGB", (sw, sh), bg)
    px = small.load()

    cx, cy = sw * 0.72, sh * 0.22
    rad = sw * 0.92
    for y in range(sh):
        for x in range(sw):
            d = math.hypot(x - cx, (y - cy) * 0.85)
            t = max(0.0, 1.0 - d / rad)
            t = t * t * (3.0 - 2.0 * t)
            r = int(bg[0] + (tint[0] - bg[0]) * t)
            g = int(bg[1] + (tint[1] - bg[1]) * t)
            b = int(bg[2] + (tint[2] - bg[2]) * t)
            px[x, y] = (r, g, b)

    canvas = small.resize((width, height), resample=Image.Resampling.BICUBIC).convert("RGBA")

    grain = Image.effect_noise((width // 2, height // 2), 9.0).resize(
        (width, height), resample=Image.Resampling.BILINEAR
    )
    is_light = (bg[0] + bg[1] + bg[2]) > 420
    grain_rgba = Image.merge("RGBA", (grain, grain, grain, Image.new("L", (width, height), 8 if is_light else 6)))
    return Image.alpha_composite(canvas, grain_rgba)


def draw_editorial_emblem(
    canvas: Image.Image,
    box: tuple[int, int, int, int],
    motif: str,
    pal: dict[str, object],
    opacity_scale: float = 1.0,
) -> None:
    """Draw compact, iconic Bauhaus / New Yorker conceptual emblem (2x supersampled)."""
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    SS = 2
    sw, sh = w * SS, h * SS

    art = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    d = ImageDraw.Draw(art)

    ink = pal["ink"]        # type: ignore[assignment]
    accent = pal["accent"]  # type: ignore[assignment]
    sec = pal["sec"]        # type: ignore[assignment]

    def col(rgb: tuple[int, int, int], a: int) -> tuple[int, int, int, int]:
        return (rgb[0], rgb[1], rgb[2], max(0, min(255, int(a * opacity_scale))))

    cx, cy = sw // 2, sh // 2
    scale = min(sw, sh) / (240.0 * SS)

    def S(val: float) -> int:
        return int(round(val * SS * scale))

    if motif == "doorway":
        arch_w, arch_h = S(116), S(168)
        ax0, ay0 = cx - arch_w // 2, cy - arch_h // 2 - S(6)
        ax1, ay1 = ax0 + arch_w, ay0 + arch_h
        d.ellipse((cx - S(98), cy - S(98), cx + S(98), cy + S(98)), outline=col(ink, 34), width=max(2, S(1.5)))
        d.polygon([(ax0 + S(18), ay1), (ax1, ay1), (ax1 + S(66), ay1 + S(38)), (ax0 - S(42), ay1 + S(38))], fill=col(sec, 68))
        d.pieslice((ax0, ay0, ax1, ay0 + arch_w), start=180, end=360, fill=col(ink, 238))
        d.rectangle((ax0, ay0 + arch_w // 2, ax1, ay1), fill=col(ink, 238))
        d.polygon(
            [(ax0, ay0 + arch_w // 3), (ax0 + int(arch_w * 0.56), ay0 + arch_w // 3 + S(13)), (ax0 + int(arch_w * 0.56), ay1 - S(10)), (ax0, ay1)],
            fill=col(accent, 248),
        )
        d.ellipse((ax0 + int(arch_w * 0.43) - S(3), cy + S(6), ax0 + int(arch_w * 0.43) + S(3), cy + S(12)), fill=col(ink, 255))

    elif motif == "bicycle_arc":
        rw = S(44)
        wy = cy + S(22)
        w1x, w2x = cx - S(64), cx + S(64)
        d.line([(cx - S(116), wy + rw), (cx + S(116), wy + rw)], fill=col(ink, 48), width=max(2, S(1.6)))
        d.ellipse((w1x - rw, wy - rw, w1x + rw, wy + rw), outline=col(ink, 225), width=max(3, S(3.5)))
        d.ellipse((w2x - rw, wy - rw, w2x + rw, wy + rw), outline=col(ink, 225), width=max(3, S(3.5)))
        pts = [(w1x, wy), (cx - S(32), wy - S(46)), (cx + S(26), wy - S(50)), (cx - S(8), wy), (w1x, wy)]
        d.line(pts, fill=col(sec, 235), width=max(3, S(2.8)))
        d.line([(cx + S(26), wy - S(50)), (w2x, wy)], fill=col(sec, 235), width=max(3, S(2.8)))
        d.arc((cx - S(124), cy - S(94), cx + S(124), cy + S(124)), start=205, end=332, fill=col(accent, 248), width=max(4, S(4.2)))
        sx = cx + int(S(124) * math.cos(math.radians(332)))
        sy = (cy + S(15)) + int(S(109) * math.sin(math.radians(332)))
        d.ellipse((sx - S(9), sy - S(9), sx + S(9), sy + S(9)), fill=col(accent, 255))

    elif motif == "breathing_space":
        bw, bh, gw = S(72), S(126), S(54)
        by0, by1 = cy - bh // 2, cy + bh // 2
        lx0, rx0 = cx - gw // 2 - bw, cx + gw // 2
        d.rounded_rectangle((lx0, by0, lx0 + bw, by1), radius=S(9), fill=col(ink, 215))
        d.rounded_rectangle((rx0, by0, rx0 + bw, by1), radius=S(9), fill=col(ink, 215))
        bg_rgb = pal["bg"]  # type: ignore[assignment]
        for ri in range(1, 4):
            ry = by0 + ri * (bh // 4)
            d.line([(lx0 + S(12), ry), (lx0 + bw - S(12), ry)], fill=col(bg_rgb, 110), width=max(2, S(2.2)))
            d.line([(rx0 + S(12), ry), (rx0 + bw - S(12), ry)], fill=col(bg_rgb, 110), width=max(2, S(2.2)))
        d.ellipse((cx - S(15), cy - S(15), cx + S(15), cy + S(15)), fill=col(accent, 252))
        d.ellipse((cx - S(96), cy - S(86), cx + S(96), cy + S(86)), outline=col(sec, 78), width=max(2, S(1.6)))

    elif motif == "spotlight":
        ty, by = cy - S(88), cy + S(72)
        ch = S(86)
        d.polygon([(cx - S(9), ty), (cx + S(9), ty), (cx + ch, by), (cx - ch, by)], fill=col(accent, 58))
        d.ellipse((cx - ch, by - S(18), cx + ch, by + S(18)), fill=col(accent, 96))
        d.ellipse((cx - S(9), by - S(9), cx + S(9), by + S(9)), fill=col(ink, 252))

    else:
        ry = cy - S(72)
        rh, rhalf = S(48), S(92)
        d.polygon([(cx, ry), (cx + rhalf, ry + rh), (cx - rhalf, ry + rh)], fill=col(accent, 248))
        ptop, pbot, pw = ry + rh + S(13), cy + S(74), S(22)
        for off in (-S(56), 0, S(56)):
            d.rounded_rectangle((cx + off - pw // 2, ptop, cx + off + pw // 2, pbot), radius=S(5), fill=col(ink, 218))

    art_down = art.resize((w, h), resample=Image.Resampling.LANCZOS)
    canvas.alpha_composite(art_down, dest=(x0, y0))


def wrap_cjk_or_en(
    text: str,
    font: ImageFont.FreeTypeFont,
    max_width: float,
    max_lines: int = 3,
) -> list[str]:
    text = text.strip()
    if not text:
        return []

    is_en = " " in text and sum(1 for c in text if ord(c) < 128) > len(text) * 0.6
    lines: list[str] = []

    if is_en:
        words = text.split()
        cur = ""
        for w in words:
            cand = f"{cur} {w}".strip() if cur else w
            if font.getlength(cand) <= max_width or not cur:
                cur = cand
            else:
                lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
    else:
        cur = ""
        no_lead = set("，。！？；：、）》」』”’.,!?;:)")
        for ch in text:
            cand = cur + ch
            if font.getlength(cand) <= max_width or not cur:
                cur = cand
            else:
                if ch in no_lead and len(cur) > 1:
                    lines.append(cur[:-1])
                    cur = cur[-1] + ch
                else:
                    lines.append(cur)
                    cur = ch
        if cur:
            lines.append(cur)

    if len(lines) > max_lines:
        kept = lines[:max_lines]
        last = kept[-1]
        while last and font.getlength(last + "…") > max_width:
            last = last[:-1]
        kept[-1] = last.rstrip("，、：；,. ") + "…"
        return kept
    return lines


def split_poster_headline(title_zh: str) -> tuple[str, str]:
    for sep in ("：", ":"):
        if sep in title_zh:
            left, right = title_zh.split(sep, 1)
            return left.strip(), right.strip()
    return title_zh.strip(), ""


def clean_model_title(raw_name: str) -> str:
    return re.sub(r"\s*[\(（][^\)）]*[\)）]\s*$", "", raw_name or "").strip()


def pick_golden_english_quote(issue: dict) -> str:
    caps = issue.get("capsules", [])
    if caps:
        sents = caps[-1].get("sentences", [])
        if sents:
            return sents[-1].get("en", "")
    return issue.get("title_en", "")


def render_issue_cards(issue: dict) -> tuple[Path, Path]:
    CARDS_DIR.mkdir(parents=True, exist_ok=True)
    fonts = get_fonts()
    pal = select_palette(issue)
    motif = select_motif(issue)

    date_str = issue["date"]
    cat = issue.get("category", "晨读")
    ink = pal["ink"]              # type: ignore[assignment]
    sub = pal["sub"]              # type: ignore[assignment]
    muted = pal["muted"]          # type: ignore[assignment]
    accent = pal["accent"]        # type: ignore[assignment]
    sec = pal["sec"]              # type: ignore[assignment]
    card_well = pal["card_well"]  # type: ignore[assignment]
    quote_well = pal["quote_well"]  # type: ignore[assignment]
    frame = pal["frame"]          # type: ignore[assignment]
    pill_bg = pal["pill_bg"]      # type: ignore[assignment]
    pill_fg = pal["pill_fg"]      # type: ignore[assignment]

    # ── 1080 x 1350 (4:5 Portrait First-Principles Editorial Poster) ──
    W, H = 1080, 1350
    PAD_FRAME = 34
    MX = 78
    INNER_W = W - MX * 2  # 924px

    canvas = make_paper_canvas(W, H, pal)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(ov)

    # Print-magazine outer hairline frame
    draw.rounded_rectangle(
        (PAD_FRAME, PAD_FRAME, W - PAD_FRAME, H - PAD_FRAME),
        radius=26,
        outline=frame,
        width=2,
    )

    # ── 1. Top Minimal Masthead (y = 70) ──────────────────────────
    f_cat = fonts["sans_bold"](24)
    cat_w = f_cat.getlength(cat)
    py0 = 70
    draw.rounded_rectangle((MX, py0, MX + cat_w + 38, py0 + 44), radius=22, fill=pill_bg)
    draw.text((MX + 19, py0 + 8), cat, font=f_cat, fill=pill_fg)

    _, mm, dd = date_str.split("-")
    date_lbl = f"{mm}.{dd}"
    f_date = fonts["en_serif"](27)
    dw = f_date.getlength(date_lbl)
    draw.text((W - MX - dw, py0 + 8), date_lbl, font=f_date, fill=(*muted, 230))

    canvas = Image.alpha_composite(canvas, ov)

    # ── 2. Asymmetric Top-Right Conceptual Emblem (Zero vertical waste & zero text overlap!) ──
    draw_editorial_emblem(canvas, box=(W - MX - 206, 124, W - MX + 6, 318), motif=motif, pal=pal, opacity_scale=0.96)

    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(ov)

    # ── 3. Bold Hero Title & Highlighted Question (y = 158 .. 435) ──
    main_zh, sub_zh = split_poster_headline(issue["title_zh"])
    HERO_MAX_W = INNER_W - 220  # 704px strictly clear of top-right emblem
    y_cur = 158

    if sub_zh:
        hero_sz = 86 if len(main_zh) <= 7 else 72
        f_hero = fonts["display_zh"](hero_sz)
        h_lines = wrap_cjk_or_en(main_zh, f_hero, HERO_MAX_W, max_lines=2)
        for hl in h_lines:
            draw.text((MX, y_cur), hl, font=f_hero, fill=(*ink, 255))
            y_cur += int(hero_sz * 1.18)

        y_cur = max(y_cur + 24, 326)
        sub_max_w = INNER_W
        f_sub = fonts["sans_bold"](43)
        s_lines = wrap_cjk_or_en(sub_zh, f_sub, sub_max_w, max_lines=2)
        for idx_s, sl in enumerate(s_lines):
            if idx_s == len(s_lines) - 1:
                sl_w = f_sub.getlength(sl)
                draw.rounded_rectangle((MX, y_cur + 35, MX + sl_w, y_cur + 49), radius=4, fill=(*accent, 92))
            draw.text((MX, y_cur), sl, font=f_sub, fill=(*ink, 246))
            y_cur += 58
    else:
        f_hero = fonts["display_zh"](70)
        h_lines = wrap_cjk_or_en(main_zh, f_hero, HERO_MAX_W, max_lines=3)
        for hl in h_lines:
            draw.text((MX, y_cur), hl, font=f_hero, fill=(*ink, 255))
            y_cur += 86

    # ── 4. Full-Width Vertical 3-Step Insight Flow (Zero-Zoom Scannable!) ──
    # Every line here is 35px bold/crisp across 924px width -> 10.5pt in a 310pt chat bubble!
    sec_top = max(y_cur + 34, 466)
    draw.line([(MX, sec_top), (W - MX, sec_top)], fill=frame, width=2)
    draw.rounded_rectangle((MX, sec_top - 2, MX + 72, sec_top + 3), radius=2, fill=(*accent, 255))

    model_name = clean_model_title(issue.get("mental_model", {}).get("name", "核心脉络"))
    f_mhead = fonts["sans_bold"](25)
    head_col = sec if (pal["bg"][0] < 120) else accent  # type: ignore[index]
    draw.text((MX, sec_top + 20), f"三步读懂 · {model_name}", font=f_mhead, fill=(*head_col, 245))

    nodes = (issue.get("mental_model", {}).get("nodes") or [])[:3]
    row_y = sec_top + 70
    f_num = fonts["en_serif"](34)
    f_step_lbl = fonts["sans_bold"](28)
    f_cue = fonts["sans_reg"](35)

    for idx, node in enumerate(nodes):
        raw_step = node.get("step", f"0{idx + 1}")
        s_label = raw_step.split("·", 1)[1].strip() if "·" in raw_step else raw_step.strip()
        cue_zh = (node.get("cue_zh") or "").strip()
        cue_lines = wrap_cjk_or_en(cue_zh, f_cue, INNER_W - 104, max_lines=2)
        box_h = 64 + len(cue_lines) * 48

        # Soft full-width editorial strip (no cramped narrow columns!)
        draw.rounded_rectangle(
            (MX, row_y, W - MX, row_y + box_h),
            radius=20,
            fill=card_well,
            outline=frame,
            width=1,
        )

        # Left bold numeral badge "01"
        num_txt = f"0{idx + 1}"
        draw.text((MX + 26, row_y + 18), num_txt, font=f_num, fill=(*accent, 255))

        # Step title + Big 35px scannable takeaway
        tx = MX + 92
        draw.text((tx, row_y + 16), s_label, font=f_step_lbl, fill=(*muted, 245))

        cy_line = row_y + 54
        for cl in cue_lines:
            draw.text((tx, cy_line), cl, font=f_cue, fill=(*ink, 252))
            cy_line += 46

        row_y += box_h + 16

    # ── 5. Bottom Spoken-English Golden Strip (Sparks Click-to-Listen!) ──
    quote_en = pick_golden_english_quote(issue)
    q_y0 = max(row_y + 10, 1086)
    q_y1 = 1222
    if q_y0 < q_y1 - 80 and quote_en:
        draw.rounded_rectangle(
            (MX, q_y0, W - MX, q_y1),
            radius=20,
            fill=quote_well,
            outline=frame,
            width=1,
        )
        # Left vertical vermilion quote bar
        draw.rounded_rectangle((MX + 22, q_y0 + 22, MX + 28, q_y1 - 22), radius=3, fill=(*accent, 255))

        f_q = fonts["en_italic"](29)
        q_lines = wrap_cjk_or_en(f"“{quote_en}”", f_q, INNER_W - 76, max_lines=2)
        qy_txt = q_y0 + (q_y1 - q_y0 - len(q_lines) * 38) // 2 - 2
        for ql in q_lines:
            draw.text((MX + 46, qy_txt), ql, font=f_q, fill=(*ink, 245))
            qy_txt += 38

    # ── 6. Clean Magazine Colophon Footer (y = 1252 .. 1296) ─────
    foot_y = H - 86
    read_min = max(3, round((issue.get("word_count_en") or 280) / 95))
    f_foot = fonts["sans_reg"](24)
    foot_txt = f"Cadence · 晨读   ·   {read_min} 分钟双语原声伴读"
    draw.text((MX, foot_y), foot_txt, font=f_foot, fill=(*muted, 238))

    btn_r = 22
    bx_c = W - MX - btn_r
    by_c = foot_y + 15
    draw.ellipse((bx_c - btn_r, by_c - btn_r, bx_c + btn_r, by_c + btn_r), fill=(*accent, 248))
    bg_rgb = pal["bg"]  # type: ignore[assignment]
    arr_col = (255, 255, 255, 255) if (accent[0] + accent[1] + accent[2]) < 520 else (*bg_rgb, 255)
    # Crisp play triangle inside circle
    draw.polygon([(bx_c - 5, by_c - 8), (bx_c - 5, by_c + 8), (bx_c + 8, by_c)], fill=arr_col)

    final_cover = Image.alpha_composite(canvas, ov).convert("RGB")
    cover_path = CARDS_DIR / f"{date_str}-cover.png"
    final_cover.save(cover_path, format="PNG", optimize=True)

    # ── 7. Warm Editorial Vinyl Audio Thumbnail (320x320 JPEG) ──
    SS = 2
    TW = 320 * SS
    thumb_canvas = make_paper_canvas(TW, TW, pal)
    draw_editorial_emblem(thumb_canvas, box=(44 * SS, 32 * SS, TW - 44 * SS, TW - 74 * SS), motif=motif, pal=pal)
    t_ov = Image.new("RGBA", (TW, TW), (0, 0, 0, 0))
    td = ImageDraw.Draw(t_ov)
    td.rounded_rectangle((14 * SS, 14 * SS, TW - 14 * SS, TW - 14 * SS), radius=24 * SS, outline=frame, width=2 * SS)
    f_tbrand = fonts["sans_bold"](17 * SS)
    tb_txt = f"晨读 · {mm}.{dd}"
    tb_w = f_tbrand.getlength(tb_txt)
    td.text(((TW - tb_w) / 2, TW - 48 * SS), tb_txt, font=f_tbrand, fill=(*ink, 230))

    thumb_path = CARDS_DIR / f"{date_str}-thumb.jpg"
    thumb_final = (
        Image.alpha_composite(thumb_canvas, t_ov)
        .convert("RGB")
        .resize((320, 320), resample=Image.Resampling.LANCZOS)
    )
    thumb_final.save(thumb_path, format="JPEG", quality=92, optimize=True)

    return cover_path, thumb_path


def main() -> None:
    parser = argparse.ArgumentParser(description="Render first-principles editorial posters for Cadence.")
    parser.add_argument("--date", help="Specific YYYY-MM-DD issue to render (default: all issues)")
    args = parser.parse_args()

    if args.date:
        targets = [CONTENT_DIR / f"{args.date}.json"]
    else:
        targets = sorted(
            p for p in CONTENT_DIR.glob("*.json")
            if p.name not in ("index.json", "topics_config.json")
        )

    for jf in targets:
        issue = json.loads(jf.read_text(encoding="utf-8"))
        cover, thumb = render_issue_cards(issue)
        print(f"[Poster] Rendered {cover.relative_to(ROOT)} & {thumb.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
