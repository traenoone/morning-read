#!/usr/bin/env python3
"""
Batch Chinese Voice Cloning Worker using local F5-TTS (Apple Silicon MPS FP16) + lameenc.
Reads JSON {"ref_audio": ..., "ref_text": ..., "speed": ..., "texts": [...]} from stdin or --input,
and writes JSON {"clips_b64": [...]} where each item is 24kHz 48kbps mono CBR MP3 bytes (matching edge-tts).
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import sys
from pathlib import Path

os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")
os.environ.setdefault("HF_HUB_OFFLINE", "1")

import lameenc  # type: ignore
import numpy as np  # type: ignore
import soundfile as sf  # type: ignore
import torch  # type: ignore
import torchaudio  # type: ignore

# Safe fallback for torchaudio.load on macOS without ffmpeg/torchcodec
_orig_load = torchaudio.load


def _safe_load(filepath, *args, **kwargs):
    try:
        return _orig_load(filepath, *args, **kwargs)
    except Exception:
        data, sr = sf.read(filepath, dtype="float32", always_2d=True)
        return torch.from_numpy(data.T), sr


torchaudio.load = _safe_load

from f5_tts.api import F5TTS  # type: ignore  # noqa: E402


def trim_edges(wav: np.ndarray, sr: int, thresh: float = 0.012, pad_head: float = 0.04, pad_tail: float = 0.22) -> np.ndarray:
    idx = np.where(np.abs(wav) > thresh)[0]
    if len(idx) == 0:
        return wav
    s = max(0, idx[0] - int(pad_head * sr))
    e = min(len(wav), idx[-1] + int(pad_tail * sr))
    trimmed = wav[s:e]
    # Add gentle trailing room so consecutive sentences breathe naturally like edge-tts
    tail_silence = np.zeros(int(0.18 * sr), dtype=np.float32)
    return np.concatenate([trimmed, tail_silence])


def encode_cbr_mp3_24k_48k(wav: np.ndarray, sr: int = 24000) -> bytes:
    peak = float(np.max(np.abs(wav)))
    if peak > 0:
        wav = wav * (0.86 / peak)
    pcm16 = np.clip(wav * 32767.0, -32768, 32767).astype(np.int16).tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(48)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    return bytes(enc.encode(pcm16) + enc.flush())


def normalize_zh_for_tts(text: str) -> str:
    # Help F5-TTS pronounce common English percentages/acronyms smoothly inside Chinese lines
    t = text.replace("%", "百分之")
    # Convert "70百分之" -> "百分之七十" for natural Chinese prosody
    import re

    num_map = {
        "70": "七十",
        "80": "八十",
        "90": "九十",
        "99": "九十九",
        "100": "一百",
        "50": "五十",
        "30": "三十",
        "20": "二十",
        "10": "十",
    }

    def _repl_pct(m: re.Match) -> str:
        n = m.group(1)
        return "百分之" + num_map.get(n, n)

    t = re.sub(r"(\d+)\s*百分之", _repl_pct, t)
    # Space out uppercase acronyms (e.g. AI -> A I, PPT -> P P T)
    t = re.sub(r"\b([A-Z]{2,5})\b", lambda m: " ".join(list(m.group(1))), t)
    return t.strip()


def main() -> None:
    parser = argparse.ArgumentParser(description="Batch synthesize Chinese sentences with F5-TTS voice clone.")
    parser.add_argument("--input", required=True, help="Input JSON path")
    parser.add_argument("--output", required=True, help="Output JSON path")
    args = parser.parse_args()

    req = json.loads(Path(args.input).read_text(encoding="utf-8"))
    ref_audio = req["ref_audio"]
    ref_text = req["ref_text"]
    speed = float(req.get("speed", 1.16))
    nfe_step = int(req.get("nfe_step", 20))
    cfg_strength = float(req.get("cfg_strength", 2.0))
    texts: list[str] = req["texts"]

    device = "mps" if torch.backends.mps.is_available() else "cpu"
    print(f"[VoiceClone] Loading F5TTS_v1_Base on {device} (ref={Path(ref_audio).name}, speed={speed})...", file=sys.stderr, flush=True)
    try:
        tts = F5TTS(model="F5TTS_v1_Base", device=device)
    except Exception:
        os.environ["HF_HUB_OFFLINE"] = "0"
        tts = F5TTS(model="F5TTS_v1_Base", device=device)

    if device == "mps":
        tts.ema_model = tts.ema_model.half()

    clips_b64: list[str] = []
    for idx, raw_txt in enumerate(texts, 1):
        gen_txt = normalize_zh_for_tts(raw_txt)
        wav, sr, _ = tts.infer(
            ref_file=ref_audio,
            ref_text=ref_text,
            gen_text=gen_txt,
            speed=speed,
            nfe_step=nfe_step,
            cfg_strength=cfg_strength,
            cross_fade_duration=0.12,
            seed=200 + idx,
        )
        wav_np = trim_edges(np.asarray(wav, dtype=np.float32), sr)
        mp3_bytes = encode_cbr_mp3_24k_48k(wav_np, sr)
        clips_b64.append(base64.b64encode(mp3_bytes).decode("ascii"))
        print(f"[VoiceClone] [{idx}/{len(texts)}] {len(mp3_bytes)/6000.0:.2f}s | {gen_txt[:26]}...", file=sys.stderr, flush=True)

    Path(args.output).write_text(json.dumps({"clips_b64": clips_b64}), encoding="utf-8")


if __name__ == "__main__":
    main()
