#!/usr/bin/env python3
"""
Editorial Cover & Audio Artwork Renderer for Cadence · 晨读 Studio.

Generates:
  - assets/cards/{date}-cover.png  (1440x960 3:2 Retina Editorial Card for Telegram sendPhoto)
  - assets/cards/{date}-thumb.jpg  (320x320 JPEG <=200KB Album Cover for Telegram sendAudio)
  - assets/bot-avatar.png          (640x640 Minimalist Bot Avatar for @BotFather)

Automatically re-invokes via `uv run --with pillow` if Pillow is not installed in the system Python.
"""

from __future__ import annotations

import argparse
import json
import os
import random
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
        raise RuntimeError("Pillow is required to render editorial cards. Install via `pip install pillow`.")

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


THEMES: dict[str, dict[str, tuple[int, int, int]]] = {
    "商业洞察": {
        "bg": (18, 19, 23),
        "glow": (58, 43, 26),
        "card_bg": (28, 30, 36),
        "card_border": (49, 52, 62),
        "accent": (218, 168, 106),       # Champagne Brass
        "accent_soft": (48, 39, 28),
    },
    "科技人文": {
        "bg": (17, 20, 23),
        "glow": (26, 48, 46),
        "card_bg": (26, 31, 35),
        "card_border": (45, 55, 60),
        "accent": (132, 185, 168),       # Celadon Sage
        "accent_soft": (27, 43, 40),
    },
    "default": {
        "bg": (19, 19, 23),
        "glow": (52, 34, 30),
        "card_bg": (29, 29, 35),
        "card_border": (50, 50, 60),
        "accent": (214, 142, 112),       # Warm Terracotta
        "accent_soft": (46, 33, 29),
    },
}


def find_pingfang() -> str | None:
    assets_root = Path("/System/Library/AssetsV2")
    if assets_root.exists():
        matches = list(assets_root.glob("com_apple_MobileAsset_Font*/**/*.ttc"))
        for m in matches:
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
    cjk_serif_bold = [
        ("/System/Library/Fonts/Supplemental/Songti.ttc", 1),  # Songti SC Bold
        ("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", 2),
        ("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 2),
        ("/System/Library/Fonts/Hiragino Sans GB.ttc", 2),
    ]
    cjk_sans_bold = [
        ("/System/Library/Fonts/Hiragino Sans GB.ttc", 2),     # Hiragino Sans GB W6
        (PINGFANG_PATH, 2),
        ("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 2),
        ("/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc", 2),
    ]
    cjk_sans_reg = [
        ("/System/Library/Fonts/Hiragino Sans GB.ttc", 0),     # Hiragino Sans GB W3
        (PINGFANG_PATH, 0),
        ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", 2),
        ("/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc", 2),
    ]
    en_serif_italic = [
        ("/System/Library/Fonts/Supplemental/Georgia Italic.ttf", 0),
        ("/System/Library/Fonts/Baskerville.ttc", 2),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf", 0),
        ("/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc", 2),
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
        "cjk_display": lambda sz: load_font(cjk_serif_bold, sz),
        "cjk_bold": lambda sz: load_font(cjk_sans_bold, sz),
        "cjk_reg": lambda sz: load_font(cjk_sans_reg, sz),
        "en_italic": lambda sz: load_font(en_serif_italic, sz),
        "en_sans": lambda sz: load_font(en_sans_bold, sz),
        "mono": lambda sz: load_font(en_mono, sz),
    }


def make_editorial_canvas(
    width: int,
    height: int,
    bg_rgb: tuple[int, int, int],
    glow_rgb: tuple[int, int, int],
) -> Image.Image:
    """Create a deep matte editorial canvas with smooth atmospheric top-right illumination and subtle grain."""
    # Render gradient at 1/4 resolution and bilinearly upscale for silky zero-banding smoothness
    sw, sh = max(1, width // 4), max(1, height // 4)
    small = Image.new("RGB", (sw, sh), bg_rgb)
    px = small.load()
    cx, cy = sw * 0.84, sh * 0.14
    max_r = sw * 0.72

    rng = random.Random(42)
    for y in range(sh):
        for x in range(sw):
            dx = x - cx
            dy = (y - cy) * 1.18
            dist = (dx * dx + dy * dy) ** 0.5
            t = max(0.0, 1.0 - dist / max_r)
            t = t * t * (3.0 - 2.0 * t)  # smoothstep
            r = int(bg_rgb[0] + (glow_rgb[0] - bg_rgb[0]) * t)
            g = int(bg_rgb[1] + (glow_rgb[1] - bg_rgb[1]) * t)
            b = int(bg_rgb[2] + (glow_rgb[2] - bg_rgb[2]) * t)
            px[x, y] = (r, g, b)

    canvas = small.resize((width, height), resample=Image.Resampling.BICUBIC)

    # Add subtle micro-grain so dark tones feel like matte editorial paper, not flat plastic
    grain = Image.effect_noise((width // 2, height // 2), 6.0).resize(
        (width, height), resample=Image.Resampling.BILINEAR
    )
    grain_rgb = Image.merge("RGB", (grain, grain, grain))
    canvas = Image.blend(canvas, grain_rgb, alpha=0.022)
    return canvas


def draw_tracked_text(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int],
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
    """Pixel-accurate line wrapper supporting both CJK character streams and English words."""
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
    # e.g. "可逆性二分决策模型 (Reversibility Matrix & 70% Rule)" -> "可逆性二分决策模型"
    if "(" in raw_name:
        return raw_name.split("(", 1)[0].strip()
    if "（" in raw_name:
        return raw_name.split("（", 1)[0].strip()
    return raw_name.strip()


def render_issue_cards(issue: dict) -> tuple[Path, Path]:
    CARDS_DIR.mkdir(parents=True, exist_ok=True)
    fonts = get_fonts()

    date_str = issue["date"]
    cat = issue.get("category", "每日精读")
    theme = THEMES.get(cat, THEMES["default"])
    accent = theme["accent"]

    W, H = 1440, 960
    MX = 88  # Horizontal Swiss grid margin
    INNER_W = W - MX * 2  # 1264px

    canvas = make_editorial_canvas(W, H, theme["bg"], theme["glow"]).convert("RGBA")
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # ── 1. TOP MASTHEAD (y = 66 .. 130) ──────────────────────────
    # Dual cadence rhythm bars icon
    bar_x, bar_y = MX, 72
    draw.rounded_rectangle((bar_x, bar_y + 4, bar_x + 5, bar_y + 26), radius=2, fill=(*accent, 255))
    draw.rounded_rectangle((bar_x + 10, bar_y, bar_x + 15, bar_y + 30), radius=2, fill=(246, 242, 234, 255))
    draw.rounded_rectangle((bar_x + 20, bar_y + 7, bar_x + 25, bar_y + 23), radius=2, fill=(*accent, 195))

    f_brand = fonts["en_sans"](22)
    cur_x = draw_tracked_text(
        draw,
        (bar_x + 40, 74),
        "CADENCE STUDIO",
        f_brand,
        (244, 240, 232),
        tracking=3.8,
    )

    # Category pill
    f_cat = fonts["cjk_bold"](20)
    cat_w = f_cat.getlength(cat)
    pill_x = cur_x + 24
    pill_y = 68
    pill_w = cat_w + 34
    pill_h = 38
    draw.rounded_rectangle(
        (pill_x, pill_y, pill_x + pill_w, pill_y + pill_h),
        radius=19,
        fill=(*theme["accent_soft"], 220),
        outline=(*accent, 105),
        width=1,
    )
    draw.text((pill_x + 17, pill_y + 7), cat, font=f_cat, fill=(*accent, 255))

    # Right issue number & date
    issue_no = issue.get("issue_number", 1)
    right_meta = f"ISSUE {issue_no:02d}  ·  {date_str.replace('-', '.')}"
    f_meta = fonts["mono"](20)
    meta_w = measure_tracked_text(right_meta, f_meta, tracking=1.2)
    draw_tracked_text(
        draw,
        (W - MX - meta_w, 75),
        right_meta,
        f_meta,
        (152, 147, 138),
        tracking=1.2,
    )

    # Top hairline divider
    draw.line([(MX, 134), (W - MX, 134)], fill=(255, 255, 255, 24), width=1)

    # ── 2. HERO HEADLINE & ENGLISH DECK (y = 182 .. 520) ─────────
    main_zh, sub_zh = split_chinese_headline(issue["title_zh"])
    y_cursor = 182

    if sub_zh:
        # Crisp two-deck Chinese headline
        hero_size = 76 if len(main_zh) <= 10 else 64
        f_hero = fonts["cjk_display"](hero_size)
        hero_lines = wrap_by_pixel_width(main_zh, f_hero, INNER_W, max_lines=2)
        for line in hero_lines:
            draw.text((MX, y_cursor), line, font=f_hero, fill=(250, 247, 240, 255))
            y_cursor += int(hero_size * 1.24)

        y_cursor += 8
        f_sub_zh = fonts["cjk_reg"](42)
        sub_lines = wrap_by_pixel_width(sub_zh, f_sub_zh, INNER_W, max_lines=2)
        for line in sub_lines:
            draw.text((MX, y_cursor), line, font=f_sub_zh, fill=(214, 208, 198, 255))
            y_cursor += 56
    else:
        f_hero = fonts["cjk_display"](62)
        hero_lines = wrap_by_pixel_width(main_zh, f_hero, INNER_W, max_lines=2)
        for line in hero_lines:
            draw.text((MX, y_cursor), line, font=f_hero, fill=(250, 247, 240, 255))
            y_cursor += 80

    # English Serif Italic Subtitle
    y_cursor += 20
    f_en_deck = fonts["en_italic"](33)
    en_lines = wrap_by_pixel_width(issue["title_en"], f_en_deck, INNER_W - 40, max_lines=2)
    for line in en_lines:
        draw.text((MX, y_cursor), line, font=f_en_deck, fill=(162, 156, 146, 255))
        y_cursor += 44

    # Source inspiration subtle line
    src = issue.get("source_inspiration", "").strip()
    if src and y_cursor <= 500:
        y_cursor += 14
        f_src = fonts["mono"](18)
        draw.text((MX, y_cursor), f"SOURCE  ·  {src}", font=f_src, fill=(112, 108, 100, 255))

    # ── 3. MENTAL MODEL 3-COLUMN BENTO (y = 576 .. 830) ──────────
    model_short = clean_model_short_name(issue["mental_model"]["name"])
    eyebrow_y = 574
    f_eyebrow_en = fonts["mono"](18)
    ex = draw_tracked_text(
        draw,
        (MX, eyebrow_y + 3),
        "THINKING MODEL",
        f_eyebrow_en,
        accent,
        tracking=2.4,
    )
    f_eyebrow_zh = fonts["cjk_bold"](22)
    draw.text((ex + 18, eyebrow_y - 1), f"·   {model_short}", font=f_eyebrow_zh, fill=(196, 190, 180, 255))

    nodes = issue["mental_model"].get("nodes", [])[:3]
    gap = 28
    card_w = (INNER_W - gap * 2) // 3  # 402px
    card_h = 208
    card_y = 620

    f_num = fonts["mono"](22)
    f_step_title = fonts["cjk_bold"](25)
    f_cue = fonts["cjk_reg"](22)

    for idx, node in enumerate(nodes):
        cx = MX + idx * (card_w + gap)
        # Subtle glass card
        draw.rounded_rectangle(
            (cx, card_y, cx + card_w, card_y + card_h),
            radius=22,
            fill=(*theme["card_bg"], 225),
            outline=(*theme["card_border"], 230),
            width=1,
        )
        # Top subtle accent bar on left corner
        draw.rounded_rectangle(
            (cx + 28, card_y, cx + 84, card_y + 3),
            radius=1,
            fill=(*accent, 210),
        )

        # Parse "01 · 破题现象" -> ("01", "破题现象")
        raw_step = node.get("step", f"0{idx + 1}")
        if "·" in raw_step:
            s_num, s_label = [p.strip() for p in raw_step.split("·", 1)]
        else:
            s_num, s_label = f"0{idx + 1}", raw_step.strip()

        draw.text((cx + 28, card_y + 26), s_num, font=f_num, fill=(*accent, 255))
        draw.text((cx + 72, card_y + 23), s_label, font=f_step_title, fill=(244, 240, 232, 255))

        # Cue text cleanly wrapped
        cue_lines = wrap_by_pixel_width(node.get("cue_zh", ""), f_cue, card_w - 56, max_lines=3)
        cy_text = card_y + 78
        for cl in cue_lines:
            draw.text((cx + 28, cy_text), cl, font=f_cue, fill=(176, 170, 160, 255))
            cy_text += 36

        # Subtle connector chevron in gap
        if idx < len(nodes) - 1:
            mid_gx = cx + card_w + gap // 2 - 6
            mid_gy = card_y + card_h // 2 - 12
            draw.text((mid_gx, mid_gy), "›", font=fonts["en_sans"](26), fill=(*accent, 140))

    # ── 4. BOTTOM MICRO-SPEC FOOTER (y = 876) ────────────────────
    draw.line([(MX, 864), (W - MX, 864)], fill=(255, 255, 255, 20), width=1)

    wc_en = issue.get("word_count_en", 350)
    cc_zh = issue.get("char_count_zh", 650)
    left_spec = f"1:1 BILINGUAL   ·   {wc_en} EN WORDS   ·   {cc_zh} ZH CHARS"
    draw_tracked_text(draw, (MX, 886), left_spec, fonts["mono"](19), (132, 127, 118), tracking=1.0)

    right_spec = "3' 扫读   ·   5' 测速   ·   4' 复述"
    f_rspec = fonts["cjk_reg"](20)
    rw = f_rspec.getlength(right_spec)
    draw.text((W - MX - rw, 884), right_spec, font=f_rspec, fill=(*accent, 225))

    final_cover = Image.alpha_composite(canvas, overlay).convert("RGB")
    cover_path = CARDS_DIR / f"{date_str}-cover.png"
    final_cover.save(cover_path, format="PNG", optimize=True)

    # ── 5. AUDIO THUMBNAIL (2x supersampled -> 320x320 JPEG <= 200KB) ──
    SS = 2
    TW = 320 * SS
    thumb_bg = make_editorial_canvas(TW, TW, theme["bg"], theme["glow"]).convert("RGBA")
    thumb_ov = Image.new("RGBA", (TW, TW), (0, 0, 0, 0))
    td = ImageDraw.Draw(thumb_ov)

    # Subtle concentric vinyl/acoustic ring safe inside circular crop
    td.ellipse((28 * SS, 28 * SS, TW - 28 * SS, TW - 28 * SS), outline=(255, 255, 255, 26), width=SS)

    # Top centered issue tag
    top_tag = f"NO.{issue_no:02d}"
    f_ttag = fonts["mono"](16 * SS)
    tt_w = measure_tracked_text(top_tag, f_ttag, tracking=2.2 * SS)
    draw_tracked_text(td, ((TW - tt_w) / 2, 66 * SS), top_tag, f_ttag, accent, tracking=2.2 * SS)

    # Center 5-bar Cadence acoustic emblem (silky anti-aliased capsule bars)
    bars = [
        (-48, 38, (*accent, 195)),
        (-24, 74, (248, 244, 236, 255)),
        (0, 108, (*accent, 255)),
        (24, 68, (248, 244, 236, 255)),
        (48, 34, (*accent, 195)),
    ]
    cx_t, cy_t = TW // 2, 158 * SS
    for dx, bh, col in bars:
        bx = cx_t + dx * SS
        bh_px = bh * SS
        bw_half = 6 * SS
        td.rounded_rectangle(
            (bx - bw_half, cy_t - bh_px // 2, bx + bw_half, cy_t + bh_px // 2),
            radius=bw_half,
            fill=col,
        )

    # Bottom centered CADENCE wordmark
    btm_lbl = "CADENCE"
    f_blbl = fonts["en_sans"](17 * SS)
    bl_w = measure_tracked_text(btm_lbl, f_blbl, tracking=4.0 * SS)
    draw_tracked_text(td, ((TW - bl_w) / 2, 236 * SS), btm_lbl, f_blbl, (226, 220, 210), tracking=4.0 * SS)

    thumb_path = CARDS_DIR / f"{date_str}-thumb.jpg"
    thumb_final = (
        Image.alpha_composite(thumb_bg, thumb_ov)
        .convert("RGB")
        .resize((320, 320), resample=Image.Resampling.LANCZOS)
    )
    thumb_final.save(thumb_path, format="JPEG", quality=92, optimize=True)

    return cover_path, thumb_path


def render_bot_avatar() -> Path:
    """Render a clean 640x640 minimalist avatar for @BotFather (/setuserpic)."""
    CARDS_DIR.parent.mkdir(parents=True, exist_ok=True)
    fonts = get_fonts()
    S = 640
    theme = THEMES["商业洞察"]
    accent = theme["accent"]

    av = make_editorial_canvas(S, S, (16, 17, 20), theme["glow"]).convert("RGBA")
    d = ImageDraw.Draw(av)

    # Minimalist acoustic cadence emblem in center
    bars = [
        (-84, 76, (*accent, 185)),
        (-42, 144, (248, 244, 236, 255)),
        (0, 208, (*accent, 255)),
        (42, 132, (248, 244, 236, 255)),
        (84, 68, (*accent, 185)),
    ]
    cy = 276
    cx = S // 2
    for dx, bh, col in bars:
        d.rounded_rectangle(
            (cx + dx - 10, cy - bh // 2, cx + dx + 10, cy + bh // 2),
            radius=10,
            fill=col,
        )

    label = "CADENCE"
    f_lbl = fonts["en_sans"](32)
    lw = measure_tracked_text(label, f_lbl, tracking=8.0)
    draw_tracked_text(d, ((S - lw) / 2, 444), label, f_lbl, (244, 240, 232), tracking=8.0)

    out = ROOT / "assets" / "bot-avatar.png"
    av.convert("RGB").save(out, format="PNG", optimize=True)
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Render editorial cover cards for Cadence Studio.")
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
        print(f"[Card] Rendered {cover.relative_to(ROOT)} & {thumb.relative_to(ROOT)}")

    av = render_bot_avatar()
    print(f"[Avatar] Rendered {av.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
