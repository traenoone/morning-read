#!/usr/bin/env python3
"""
High-Precision Tech HUD & VisionOS Glass Card Renderer for Cadence · 晨读 Studio.

Generates:
  - assets/cards/{date}-cover.png  (1440x960 3:2 Retina Tech-HUD Card for Telegram sendPhoto)
  - assets/cards/{date}-thumb.jpg  (320x320 JPEG <=200KB Neon Acoustic Cover for Telegram sendAudio)
  - assets/bot-avatar.png          (640x640 Cyber-Glass Bot Avatar for @BotFather)

Automatically re-invokes via `uv run --with pillow` if Pillow is not installed in the system Python.
"""

from __future__ import annotations

import argparse
import json
import math
import os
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

from PIL import Image, ImageDraw, ImageFilter, ImageFont  # noqa: E402


THEMES: dict[str, dict[str, tuple[int, int, int]]] = {
    "商业洞察": {
        "bg": (6, 9, 18),
        "beam_primary": (14, 116, 204),      # Deep Electric Cobalt-Cyan
        "beam_secondary": (79, 70, 229),     # Ultraviolet Indigo
        "card_bg": (13, 20, 36),
        "card_border": (42, 63, 98),
        "neon": (56, 189, 248),              # #38BDF8 Sky Neon
        "neon_alt": (129, 140, 248),         # #818CF8 Indigo Neon
        "neon_tri": (52, 211, 153),          # #34D399 Emerald Ring
        "pill_bg": (12, 36, 62),
    },
    "科技人文": {
        "bg": (6, 12, 18),
        "beam_primary": (13, 138, 114),      # Cyber Emerald-Teal
        "beam_secondary": (14, 116, 184),    # Deep Cyan-Blue
        "card_bg": (12, 23, 33),
        "card_border": (38, 72, 86),
        "neon": (52, 211, 153),              # #34D399 Cyber Mint
        "neon_alt": (56, 189, 248),          # #38BDF8 Electric Cyan
        "neon_tri": (167, 139, 250),         # #A78BFA Violet Ring
        "pill_bg": (11, 42, 40),
    },
    "default": {
        "bg": (7, 10, 20),
        "beam_primary": (37, 99, 235),
        "beam_secondary": (124, 58, 237),
        "card_bg": (15, 22, 38),
        "card_border": (46, 64, 102),
        "neon": (96, 165, 250),
        "neon_alt": (167, 139, 250),
        "neon_tri": (52, 211, 153),
        "pill_bg": (16, 34, 68),
    },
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
    cjk_heavy = [
        ("/System/Library/Fonts/Hiragino Sans GB.ttc", 2),     # Hiragino W6 (crisp modern geometric CJK)
        (PINGFANG_PATH, 2),
        ("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 2),
        ("/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc", 2),
    ]
    cjk_reg = [
        ("/System/Library/Fonts/Hiragino Sans GB.ttc", 0),     # Hiragino W3
        (PINGFANG_PATH, 0),
        ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", 2),
        ("/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc", 2),
    ]
    en_sans = [
        ("/System/Library/Fonts/SFNS.ttf", 0),
        ("/System/Library/Fonts/HelveticaNeue.ttc", 0),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 0),
    ]
    en_sans_bold = [
        ("/System/Library/Fonts/SFNS.ttf", 0),
        ("/System/Library/Fonts/HelveticaNeue.ttc", 1),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 0),
    ]
    en_mono = [
        ("/System/Library/Fonts/SFNSMono.ttf", 0),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 0),
    ]

    return {
        "cjk_bold": lambda sz: load_font(cjk_heavy, sz),
        "cjk_reg": lambda sz: load_font(cjk_reg, sz),
        "en_sans": lambda sz: load_font(en_sans, sz),
        "en_bold": lambda sz: load_font(en_sans_bold, sz),
        "mono": lambda sz: load_font(en_mono, sz),
    }


def make_tech_canvas(width: int, height: int, theme: dict[str, tuple[int, int, int]]) -> Image.Image:
    """Create a deep-space HUD canvas with dual volumetric aurora beams, radial tech grid, and fiducials."""
    bg = theme["bg"]
    b1 = theme["beam_primary"]
    b2 = theme["beam_secondary"]
    neon = theme["neon"]

    sw, sh = max(1, width // 4), max(1, height // 4)
    small = Image.new("RGB", (sw, sh), bg)
    px = small.load()

    # Beam 1: Top-right HUD illumination; Beam 2: Bottom-left ambient depth
    c1x, c1y, r1 = sw * 0.82, sh * 0.16, sw * 0.62
    c2x, c2y, r2 = sw * 0.14, sh * 0.88, sw * 0.56

    for y in range(sh):
        for x in range(sw):
            d1 = math.hypot(x - c1x, (y - c1y) * 1.2)
            t1 = max(0.0, 1.0 - d1 / r1)
            t1 = (t1 * t1 * (3.0 - 2.0 * t1)) * 0.52

            d2 = math.hypot(x - c2x, (y - c2y) * 1.2)
            t2 = max(0.0, 1.0 - d2 / r2)
            t2 = (t2 * t2 * (3.0 - 2.0 * t2)) * 0.30

            r = min(255, int(bg[0] + (b1[0] - bg[0]) * t1 + (b2[0] - bg[0]) * t2))
            g = min(255, int(bg[1] + (b1[1] - bg[1]) * t1 + (b2[1] - bg[1]) * t2))
            b = min(255, int(bg[2] + (b1[2] - bg[2]) * t1 + (b2[2] - bg[2]) * t2))
            px[x, y] = (r, g, b)

    canvas = small.resize((width, height), resample=Image.Resampling.BICUBIC).convert("RGBA")

    # Precision architectural 48px coordinate grid (masked so text zones stay ultra-clean)
    grid_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid_layer)
    step = 48
    for gx in range(40, width, step):
        # Brighter on right HUD side, subtler on left headline side
        alpha = 18 if gx > width * 0.58 else 9
        gd.line([(gx, 0), (gx, height)], fill=(*neon, alpha), width=1)
    for gy in range(40, height, step):
        alpha = 15 if gy < height * 0.55 else 8
        gd.line([(0, gy), (width, gy)], fill=(*neon, alpha), width=1)

    # Corner & HUD fiducial crosshairs (+) on full landscape canvas only
    if width >= 1000:
        fiducials = [(84, 132), (width - 84, 132), (84, 536), (width - 84, 536)]
        for fx, fy in fiducials:
            gd.line([(fx - 7, fy), (fx + 7, fy)], fill=(*neon, 110), width=1)
            gd.line([(fx, fy - 7), (fx, fy + 7)], fill=(*neon, 110), width=1)

    canvas = Image.alpha_composite(canvas, grid_layer)

    # Subtle micro-grain for tactile depth
    grain = Image.effect_noise((width // 2, height // 2), 5.0).resize(
        (width, height), resample=Image.Resampling.BILINEAR
    )
    grain_rgba = Image.merge("RGBA", (grain, grain, grain, Image.new("L", (width, height), 5)))
    return Image.alpha_composite(canvas, grain_rgba)


def draw_tracked_text(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, ...],
    tracking: float = 0.0,
) -> float:
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += font.getlength(ch) + tracking
    return x


def measure_tracked_text(text: str, font: ImageFont.FreeTypeFont, tracking: float = 0.0) -> float:
    if not text:
        return 0.0
    return sum(font.getlength(ch) for ch in text) + tracking * max(0, len(text) - 1)


def wrap_by_pixel_width(
    text: str,
    font: ImageFont.FreeTypeFont,
    max_width: float,
    max_lines: int = 3,
) -> list[str]:
    text = text.strip()
    if not text:
        return []

    has_spaces = " " in text and sum(1 for c in text if ord(c) < 128) > len(text) * 0.6
    lines: list[str] = []

    if has_spaces:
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
        no_start_punct = set("，。！？；：、）》」』”’.,!?;:)")
        for ch in text:
            cand = cur + ch
            if font.getlength(cand) <= max_width or not cur:
                cur = cand
            else:
                if ch in no_start_punct and len(cur) > 1:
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


def split_chinese_headline(title_zh: str) -> tuple[str, str]:
    for sep in ("：", ":"):
        if sep in title_zh:
            left, right = title_zh.split(sep, 1)
            return left.strip(), right.strip()
    return title_zh.strip(), ""


def clean_model_short_name(raw_name: str) -> str:
    if "(" in raw_name:
        return raw_name.split("(", 1)[0].strip()
    if "（" in raw_name:
        return raw_name.split("（", 1)[0].strip()
    return raw_name.strip()


def draw_activity_rings_widget(
    base_rgba: Image.Image,
    box: tuple[int, int, int, int],
    theme: dict[str, tuple[int, int, int]],
    fonts: dict[str, callable],
    target_wpm: int,
) -> None:
    """Render a glowing VisionOS / Apple Fitness+ 3-Ring Sprint HUD module with 2x supersampling."""
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    SS = 2
    sw, sh = w * SS, h * SS

    neon1 = theme["neon"]
    neon2 = theme["neon_alt"]
    neon3 = theme["neon_tri"]

    panel = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    pd = ImageDraw.Draw(panel)

    # Frosted dark-glass container
    pd.rounded_rectangle(
        (0, 0, sw - 1, sh - 1),
        radius=28 * SS,
        fill=(*theme["card_bg"], 215),
        outline=(*theme["card_border"], 220),
        width=SS,
    )
    # Top glowing specular light rim
    pd.rounded_rectangle(
        (28 * SS, 0, sw - 28 * SS, 2 * SS),
        radius=SS,
        fill=(*neon1, 210),
    )

    # Top HUD micro-header inside widget
    f_hdr = fonts["mono"](15 * SS)
    draw_tracked_text(pd, (24 * SS, 20 * SS), "SPRINT HUD", f_hdr, (148, 163, 184, 255), tracking=1.6 * SS)
    wpm_txt = f"{target_wpm} WPM"
    ww = f_hdr.getlength(wpm_txt)
    pd.rounded_rectangle(
        (sw - ww - 42 * SS, 16 * SS, sw - 20 * SS, 42 * SS),
        radius=12 * SS,
        fill=(*theme["pill_bg"], 240),
        outline=(*neon1, 110),
        width=1,
    )
    pd.text((sw - ww - 31 * SS, 20 * SS), wpm_txt, font=f_hdr, fill=(*neon1, 255))

    # 3 Concentric Neon Rings
    cx, cy = sw // 2, 174 * SS
    rings = [
        (92 * SS, 11 * SS, neon1, 305),   # Outer: Scan
        (73 * SS, 11 * SS, neon2, 265),   # Mid: Read Aloud
        (54 * SS, 11 * SS, neon3, 225),   # Inner: Retell
    ]

    glow_layer = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)

    for rad, stroke, col, sweep_deg in rings:
        bbox = (cx - rad, cy - rad, cx + rad, cy + rad)
        # Dim track ring
        pd.arc(bbox, start=0, end=360, fill=(col[0], col[1], col[2], 38), width=stroke)
        # Active luminous arc (starting at -90 deg top)
        start_a = -90
        end_a = start_a + sweep_deg
        gd.arc(bbox, start=start_a, end=end_a, fill=(*col, 165), width=stroke + 4 * SS)
        pd.arc(bbox, start=start_a, end=end_a, fill=(*col, 255), width=stroke)

        # Rounded endcaps for crisp Apple Fitness+ ring finish
        for ang in (start_a, end_a):
            rad_a = math.radians(ang)
            ex = cx + rad * math.cos(rad_a)
            ey = cy + rad * math.sin(rad_a)
            r_cap = (stroke - 1) / 2.0
            pd.ellipse((ex - r_cap, ey - r_cap, ex + r_cap, ey + r_cap), fill=(*col, 255))

    glow_blurred = glow_layer.filter(ImageFilter.GaussianBlur(radius=8 * SS))
    panel = Image.alpha_composite(glow_blurred, panel)
    pd = ImageDraw.Draw(panel)

    # Center Metric inside rings: "12" / "MIN"
    f_big = fonts["en_bold"](38 * SS)
    num_str = "12"
    nw = f_big.getlength(num_str)
    pd.text((cx - nw / 2, cy - 28 * SS), num_str, font=f_big, fill=(255, 255, 255, 255))

    f_unit = fonts["mono"](13 * SS)
    uw = measure_tracked_text("MIN", f_unit, tracking=2.0 * SS)
    draw_tracked_text(pd, (cx - uw / 2, cy + 16 * SS), "MIN", f_unit, (*neon1, 240), tracking=2.0 * SS)

    # Bottom 3 legend pills inside widget
    legends = [
        (neon1, "扫读 3'"),
        (neon2, "跟读 5'"),
        (neon3, "复述 4'"),
    ]
    f_leg = fonts["cjk_reg"](16 * SS)
    leg_y = 296 * SS
    slot_w = (sw - 32 * SS) // 3
    for i, (col, lbl) in enumerate(legends):
        lx = 16 * SS + i * slot_w
        pd.ellipse((lx + 8 * SS, leg_y + 6 * SS, lx + 18 * SS, leg_y + 16 * SS), fill=(*col, 255))
        pd.text((lx + 24 * SS, leg_y - 2 * SS), lbl, font=f_leg, fill=(203, 213, 225, 255))

    panel_small = panel.resize((w, h), resample=Image.Resampling.LANCZOS)
    base_rgba.alpha_composite(panel_small, dest=(x0, y0))


def render_issue_cards(issue: dict) -> tuple[Path, Path]:
    CARDS_DIR.mkdir(parents=True, exist_ok=True)
    fonts = get_fonts()

    date_str = issue["date"]
    cat = issue.get("category", "每日精读")
    theme = THEMES.get(cat, THEMES["default"])
    neon = theme["neon"]
    neon_alt = theme["neon_alt"]

    W, H = 1440, 960
    MX = 84
    INNER_W = W - MX * 2  # 1272px

    canvas = make_tech_canvas(W, H, theme)
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # ── 1. TOP PRECISION HUD MASTHEAD (y = 54 .. 124) ────────────
    # Glowing live pulse dot + CADENCE // FLUENCY OS
    glow_dot = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gdd = ImageDraw.Draw(glow_dot)
    gdd.ellipse((MX - 4, 68, MX + 20, 92), fill=(*neon, 150))
    canvas = Image.alpha_composite(canvas, glow_dot.filter(ImageFilter.GaussianBlur(radius=8)))

    draw.ellipse((MX + 2, 74, MX + 14, 86), fill=(*neon, 255))
    f_brand = fonts["mono"](20)
    bx = draw_tracked_text(
        draw,
        (MX + 26, 68),
        "CADENCE // BILINGUAL OS",
        f_brand,
        (241, 245, 249, 255),
        tracking=2.2,
    )

    # Neon Category Chip
    f_cat = fonts["cjk_bold"](19)
    cat_w = f_cat.getlength(cat)
    px0 = bx + 22
    py0 = 61
    pw = cat_w + 34
    ph = 38
    draw.rounded_rectangle(
        (px0, py0, px0 + pw, py0 + ph),
        radius=19,
        fill=(*theme["pill_bg"], 235),
        outline=(*neon, 150),
        width=1,
    )
    draw.text((px0 + 17, py0 + 7), cat, font=f_cat, fill=(*neon, 255))

    # Right telemetry coordinates
    issue_no = issue.get("issue_number", 1)
    wc_en = issue.get("word_count_en", 350)
    cc_zh = issue.get("char_count_zh", 650)
    right_hud = f"ISSUE #{issue_no:02d}   //   {wc_en} EN · {cc_zh} ZH   //   {date_str}"
    f_rhud = fonts["mono"](18)
    rw_hud = measure_tracked_text(right_hud, f_rhud, tracking=0.8)
    draw_tracked_text(draw, (W - MX - rw_hud, 70), right_hud, f_rhud, (148, 163, 184, 255), tracking=0.8)

    # Top laser hairline
    draw.line([(MX, 132), (W - MX, 132)], fill=(148, 163, 184, 38), width=1)
    draw.line([(MX, 132), (MX + 220, 132)], fill=(*neon, 185), width=2)

    # ── 2. ASYMMETRIC HERO SPLIT: LEFT HEADLINE + RIGHT 3-RING HUD ──
    LEFT_W = 900
    main_zh, sub_zh = split_chinese_headline(issue["title_zh"])

    # Kicker tag
    f_kick = fonts["mono"](17)
    draw_tracked_text(
        draw,
        (MX, 168),
        "DAILY COGNITIVE & FLUENCY UPGRADE",
        f_kick,
        (*neon, 235),
        tracking=2.4,
    )

    y_cur = 210
    if sub_zh:
        hero_sz = 72 if len(main_zh) <= 9 else 60
        f_hero = fonts["cjk_bold"](hero_sz)
        h_lines = wrap_by_pixel_width(main_zh, f_hero, LEFT_W, max_lines=2)
        for hl in h_lines:
            draw.text((MX, y_cur), hl, font=f_hero, fill=(255, 255, 255, 255))
            y_cur += int(hero_sz * 1.22)

        y_cur += 6
        f_sub = fonts["cjk_reg"](40)
        s_lines = wrap_by_pixel_width(sub_zh, f_sub, LEFT_W, max_lines=2)
        for sl in s_lines:
            draw.text((MX, y_cur), sl, font=f_sub, fill=(226, 232, 240, 255))
            y_cur += 54
    else:
        f_hero = fonts["cjk_bold"](58)
        h_lines = wrap_by_pixel_width(main_zh, f_hero, LEFT_W, max_lines=2)
        for hl in h_lines:
            draw.text((MX, y_cur), hl, font=f_hero, fill=(255, 255, 255, 255))
            y_cur += 74

    # Clean geometric English subtitle
    y_cur += 16
    f_en = fonts["en_sans"](27)
    en_lines = wrap_by_pixel_width(issue["title_en"], f_en, LEFT_W, max_lines=2)
    for el in en_lines:
        draw.text((MX, y_cur), el, font=f_en, fill=(148, 163, 184, 255))
        y_cur += 36

    # Tags row as sleek dark-tech chips
    tags = issue.get("tags", [])[:4]
    if tags and y_cur <= 468:
        tx = MX
        ty = max(y_cur + 16, 444)
        f_tag = fonts["cjk_reg"](18)
        for tg in tags:
            lbl = f"# {tg}"
            tw = f_tag.getlength(lbl) + 26
            draw.rounded_rectangle(
                (tx, ty, tx + tw, ty + 34),
                radius=10,
                fill=(15, 23, 42, 200),
                outline=(71, 85, 105, 130),
                width=1,
            )
            draw.text((tx + 13, ty + 6), lbl, font=f_tag, fill=(186, 230, 253, 235))
            tx += tw + 12

    # Composite headline overlay before drawing supersampled right-side HUD widget
    canvas = Image.alpha_composite(canvas, overlay)
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Right 3-Ring VisionOS Telemetry Module (x = 1028 .. 1356, y = 164 .. 504)
    draw_activity_rings_widget(
        canvas,
        box=(1028, 164, 1356, 504),
        theme=theme,
        fonts=fonts,
        target_wpm=issue.get("target_wpm_en", 135),
    )

    # ── 3. 3-STAGE LUMINOUS PIPELINE CARDS (y = 548 .. 796) ──────
    model_short = clean_model_short_name(issue["mental_model"]["name"])
    eyebrow_y = 546
    f_pipe = fonts["mono"](17)
    px_end = draw_tracked_text(
        draw,
        (MX, eyebrow_y + 4),
        "THINKING ARCHITECTURE",
        f_pipe,
        (*neon, 255),
        tracking=2.2,
    )
    f_mname = fonts["cjk_bold"](22)
    draw.text((px_end + 18, eyebrow_y), f"//   {model_short}", font=f_mname, fill=(226, 232, 240, 255))

    nodes = issue["mental_model"].get("nodes", [])[:3]
    gap = 24
    card_w = (INNER_W - gap * 2) // 3  # 408px
    card_h = 196
    card_y = 592

    # Subtle glowing horizontal laser beam behind the 3 pipeline cards
    beam_y = card_y + card_h // 2
    draw.line([(MX + 40, beam_y), (W - MX - 40, beam_y)], fill=(*neon, 75), width=2)

    f_step_chip = fonts["mono"](16)
    f_step_title = fonts["cjk_bold"](24)
    f_cue = fonts["cjk_reg"](21)

    for idx, node in enumerate(nodes):
        cx = MX + idx * (card_w + gap)
        # Card glass panel
        draw.rounded_rectangle(
            (cx, card_y, cx + card_w, card_y + card_h),
            radius=20,
            fill=(*theme["card_bg"], 232),
            outline=(*theme["card_border"], 235),
            width=1,
        )
        # Specular neon top edge
        bar_col = neon if idx != 1 else neon_alt
        draw.rounded_rectangle(
            (cx + 22, card_y, cx + 112, card_y + 3),
            radius=1,
            fill=(*bar_col, 235),
        )

        raw_step = node.get("step", f"0{idx + 1}")
        if "·" in raw_step:
            s_num, s_label = [p.strip() for p in raw_step.split("·", 1)]
        else:
            s_num, s_label = f"0{idx + 1}", raw_step.strip()

        # Neon STEP pill
        chip_txt = f"0{idx + 1}"
        draw.rounded_rectangle(
            (cx + 24, card_y + 24, cx + 70, card_y + 54),
            radius=8,
            fill=(*theme["pill_bg"], 250),
            outline=(*bar_col, 140),
            width=1,
        )
        draw.text((cx + 35, card_y + 29), chip_txt, font=f_step_chip, fill=(*bar_col, 255))
        draw.text((cx + 82, card_y + 24), s_label, font=f_step_title, fill=(248, 250, 252, 255))

        cue_lines = wrap_by_pixel_width(node.get("cue_zh", ""), f_cue, card_w - 48, max_lines=3)
        cy_txt = card_y + 72
        for cl in cue_lines:
            draw.text((cx + 24, cy_txt), cl, font=f_cue, fill=(186, 198, 216, 255))
            cy_txt += 34

    # ── 4. BOTTOM INTERACTIVE LAUNCH DOCK (y = 824 .. 898) ───────
    dock_y0, dock_y1 = 824, 900
    draw.rounded_rectangle(
        (MX, dock_y0, W - MX, dock_y1),
        radius=20,
        fill=(*theme["pill_bg"], 185),
        outline=(*neon, 115),
        width=1,
    )

    # Interactive studio feature highlights on left
    features = ["点任意英文词即刻发音", "意群切分导读", "实时 WPM 语速仪", "按住偷看脱稿复述"]
    fx_cur = MX + 28
    f_feat = fonts["cjk_reg"](20)
    for i, feat in enumerate(features):
        # Crisp glowing neon diamond bullet
        dy_mid = (dock_y0 + dock_y1) // 2
        draw.polygon(
            [(fx_cur, dy_mid - 5), (fx_cur + 5, dy_mid), (fx_cur, dy_mid + 5), (fx_cur - 5, dy_mid)],
            fill=(*neon, 245),
        )
        draw.text((fx_cur + 13, dock_y0 + 25), feat, font=f_feat, fill=(226, 232, 240, 255))
        fx_cur += int(f_feat.getlength(feat)) + 42

    # Right high-contrast glowing CTA pill pointing straight to Telegram's inline button
    cta_w = 278
    cta_x0 = W - MX - cta_w - 14
    cta_y0 = dock_y0 + 13
    cta_y1 = dock_y1 - 13
    draw.rounded_rectangle(
        (cta_x0, cta_y0, cta_x0 + cta_w, cta_y1),
        radius=14,
        fill=(*neon, 255),
    )
    f_cta = fonts["cjk_bold"](20)
    cta_lbl = "点下方按钮开启训练 ↓"
    clw = f_cta.getlength(cta_lbl)
    draw.text((cta_x0 + (cta_w - clw) / 2, cta_y0 + 12), cta_lbl, font=f_cta, fill=(4, 12, 24, 255))

    final_cover = Image.alpha_composite(canvas, overlay).convert("RGB")
    cover_path = CARDS_DIR / f"{date_str}-cover.png"
    final_cover.save(cover_path, format="PNG", optimize=True)

    # ── 5. AUDIO THUMBNAIL (2x supersampled -> 320x320 Cyber-Neon Cover) ──
    SS = 2
    TW = 320 * SS
    thumb_bg = make_tech_canvas(TW, TW, theme)
    thumb_ov = Image.new("RGBA", (TW, TW), (0, 0, 0, 0))
    td = ImageDraw.Draw(thumb_ov)

    # Dual concentric HUD rings
    td.ellipse((24 * SS, 24 * SS, TW - 24 * SS, TW - 24 * SS), outline=(*neon, 75), width=SS)
    td.arc((24 * SS, 24 * SS, TW - 24 * SS, TW - 24 * SS), start=-60, end=140, fill=(*neon, 220), width=2 * SS)

    top_tag = f"ISSUE #{issue_no:02d}"
    f_ttag = fonts["mono"](15 * SS)
    tt_w = measure_tracked_text(top_tag, f_ttag, tracking=2.0 * SS)
    draw_tracked_text(td, ((TW - tt_w) / 2, 64 * SS), top_tag, f_ttag, (*neon, 255), tracking=2.0 * SS)

    bars = [
        (-48, 38, (*neon_alt, 210)),
        (-24, 76, (248, 250, 252, 255)),
        (0, 112, (*neon, 255)),
        (24, 70, (248, 250, 252, 255)),
        (48, 34, (*neon_alt, 210)),
    ]
    cx_t, cy_t = TW // 2, 158 * SS
    for dx, bh, col in bars:
        bx_bar = cx_t + dx * SS
        bh_px = bh * SS
        bw_half = 6 * SS
        td.rounded_rectangle(
            (bx_bar - bw_half, cy_t - bh_px // 2, bx_bar + bw_half, cy_t + bh_px // 2),
            radius=bw_half,
            fill=col,
        )

    btm_lbl = "CADENCE"
    f_blbl = fonts["en_bold"](17 * SS)
    bl_w = measure_tracked_text(btm_lbl, f_blbl, tracking=4.2 * SS)
    draw_tracked_text(td, ((TW - bl_w) / 2, 236 * SS), btm_lbl, f_blbl, (241, 245, 249, 255), tracking=4.2 * SS)

    thumb_path = CARDS_DIR / f"{date_str}-thumb.jpg"
    thumb_final = (
        Image.alpha_composite(thumb_bg, thumb_ov)
        .convert("RGB")
        .resize((320, 320), resample=Image.Resampling.LANCZOS)
    )
    thumb_final.save(thumb_path, format="JPEG", quality=92, optimize=True)

    return cover_path, thumb_path


def render_bot_avatar() -> Path:
    CARDS_DIR.parent.mkdir(parents=True, exist_ok=True)
    fonts = get_fonts()
    S = 640
    theme = THEMES["商业洞察"]
    neon = theme["neon"]
    neon_alt = theme["neon_alt"]

    av = make_tech_canvas(S, S, theme)
    ov = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)

    d.ellipse((44, 44, S - 44, S - 44), outline=(*neon, 70), width=2)
    d.arc((44, 44, S - 44, S - 44), start=-70, end=135, fill=(*neon, 235), width=4)

    bars = [
        (-88, 76, (*neon_alt, 220)),
        (-44, 148, (248, 250, 252, 255)),
        (0, 214, (*neon, 255)),
        (44, 136, (248, 250, 252, 255)),
        (88, 68, (*neon_alt, 220)),
    ]
    cy = 276
    cx = S // 2
    for dx, bh, col in bars:
        d.rounded_rectangle(
            (cx + dx - 11, cy - bh // 2, cx + dx + 11, cy + bh // 2),
            radius=11,
            fill=col,
        )

    label = "CADENCE"
    f_lbl = fonts["en_bold"](32)
    lw = measure_tracked_text(label, f_lbl, tracking=8.0)
    draw_tracked_text(d, ((S - lw) / 2, 444), label, f_lbl, (241, 245, 249, 255), tracking=8.0)

    out = ROOT / "assets" / "bot-avatar.png"
    Image.alpha_composite(av, ov).convert("RGB").save(out, format="PNG", optimize=True)
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Render tech-HUD cover cards for Cadence Studio.")
    parser.add_argument("--date", help="Specific YYYY-MM-DD issue to render (default: all issues)")
    parser.add_argument("--avatar", action="store_true", help="Force regenerate programmatic fallback bot-avatar.png")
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
        print(f"[Card] Rendered {cover.relative_to(ROOT)} & {thumb.relative_to(ROOT)}")

    avatar_path = ROOT / "assets" / "bot-avatar.png"
    if args.avatar or not avatar_path.exists():
        av = render_bot_avatar()
        print(f"[Avatar] Rendered {av.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
