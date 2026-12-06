#!/usr/bin/env python3
"""
Batch Chinese Baritone Voice Cloning & Broadcast Mastering Worker.
Uses local F5-TTS (Apple Silicon MPS + FP32 Vocos) + Studio Condenser Baritone DSP + lameenc.
Emits 24kHz 48kbps mono CBR MP3 frames (exact 6000.0 bytes/sec, matching edge-tts).
"""

from __future__ import annotations

import argparse
import base64
import json
import math
import os
import re
import sys
import warnings
from pathlib import Path

warnings.filterwarnings("ignore", message=".*Couldn't find ffmpeg or avconv.*", category=RuntimeWarning)
warnings.filterwarnings("ignore", message=".*torch.jit.script.*", category=FutureWarning)

os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")
os.environ.setdefault("HF_HUB_OFFLINE", "1")

import lameenc  # type: ignore
import librosa  # type: ignore
import numpy as np  # type: ignore
import soundfile as sf  # type: ignore
import torch  # type: ignore
import torchaudio  # type: ignore
from scipy import signal  # type: ignore
from scipy.ndimage import uniform_filter  # type: ignore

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


def biquad_peaking_sos(f0: float, gain_db: float, q: float, sr: int = 24000) -> np.ndarray:
    a_lin = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * f0 / sr
    alpha = math.sin(w0) / (2.0 * q)
    b0 = 1.0 + alpha * a_lin
    b1 = -2.0 * math.cos(w0)
    b2 = 1.0 - alpha * a_lin
    a0 = 1.0 + alpha / a_lin
    a1 = -2.0 * math.cos(w0)
    a2 = 1.0 - alpha / a_lin
    return np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]], dtype=np.float64)


def biquad_highshelf_sos(f0: float, gain_db: float, q: float = 0.707, sr: int = 24000) -> np.ndarray:
    a_lin = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * f0 / sr
    alpha = math.sin(w0) / (2.0 * q)
    cosw = math.cos(w0)
    sq = 2.0 * math.sqrt(a_lin) * alpha
    b0 = a_lin * ((a_lin + 1.0) + (a_lin - 1.0) * cosw + sq)
    b1 = -2.0 * a_lin * ((a_lin - 1.0) + (a_lin + 1.0) * cosw)
    b2 = a_lin * ((a_lin + 1.0) + (a_lin - 1.0) * cosw - sq)
    a0 = (a_lin + 1.0) - (a_lin - 1.0) * cosw + sq
    a1 = 2.0 * ((a_lin - 1.0) - (a_lin + 1.0) * cosw)
    a2 = (a_lin + 1.0) - (a_lin - 1.0) * cosw - sq
    return np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]], dtype=np.float64)


def spectral_denoise(y: np.ndarray, sr: int = 24000, floor: float = 0.14) -> np.ndarray:
    if len(y) < 2048:
        return y
    stft = librosa.stft(y, n_fft=1024, hop_length=256)
    mag, phase = np.abs(stft), np.angle(stft)
    frame_energy = np.mean(mag**2, axis=0)
    noise_frames = mag[:, frame_energy <= np.percentile(frame_energy, 12)]
    if noise_frames.shape[1] < 3:
        return y
    noise_prof = np.median(noise_frames, axis=1, keepdims=True) * 1.4
    snr_post = (mag / (noise_prof + 1e-8)) ** 2
    gain = uniform_filter(np.clip((snr_post - 1.0) / (snr_post + 1.0), floor, 1.0), size=(3, 3))
    cleaned = librosa.istft(mag * gain * np.exp(1j * phase), hop_length=256, length=len(y))
    return cleaned.astype(np.float32)


def ensure_conditioned_baritone_ref(raw_ref_path: str, pitch_semitones: float = -0.25) -> str:
    """Denoise room floor & gently condition the 9s reference WAV for clean baritone synthesis."""
    src = Path(raw_ref_path)
    conditioned = src.with_name(f"{src.stem}_baritone_v2.wav")
    if conditioned.exists() and conditioned.stat().st_mtime >= src.stat().st_mtime:
        return str(conditioned)

    y_raw, sr = sf.read(str(src), dtype="float32")
    if y_raw.ndim > 1:
        y_raw = np.mean(y_raw, axis=1)
    y_clean = spectral_denoise(y_raw, sr, floor=0.07)
    if abs(pitch_semitones) > 0.01:
        y_clean = librosa.effects.pitch_shift(y_clean, sr=sr, n_steps=pitch_semitones, res_type="soxr_vhq")

    hp_sos = signal.butter(2, 72.0 / (sr / 2.0), btype="highpass", output="sos")
    y_clean = signal.sosfiltfilt(hp_sos, y_clean.astype(np.float64)).astype(np.float32)

    active = y_clean[np.abs(y_clean) > 0.012]
    if len(active) > 0:
        rms = float(np.sqrt(np.mean(active**2)))
        y_clean = y_clean * (0.10 / (rms + 1e-6))
    y_clean = np.clip(y_clean, -0.92, 0.92)
    sf.write(str(conditioned), y_clean, sr)
    return str(conditioned)


def master_baritone_studio(wav: np.ndarray, sr: int = 24000) -> np.ndarray:
    """
    Studio Podcast Baritone & Crisp Mandarin Articulation Chain:
    - 75Hz HPF (clean plosives)
    - +2.0dB @ 125Hz (warm male baritone chest resonance)
    - -2.9dB @ 315Hz (remove boxy low-mid mud)
    - +3.5dB @ 3500Hz (crisp Mandarin initial/consonant diction)
    - +2.3dB @ 6500Hz (condenser air matching English studio voice)
    - Broadcast RMS leveler + soft-knee tanh ceiling
    """
    if len(wav) < 2048:
        return wav
    y = spectral_denoise(wav, sr=sr, floor=0.16)
    sos = np.vstack(
        [
            signal.butter(2, 75.0 / (sr / 2.0), btype="highpass", output="sos"),
            biquad_peaking_sos(125.0, 2.0, 1.12, sr),
            biquad_peaking_sos(315.0, -2.9, 1.35, sr),
            biquad_peaking_sos(3500.0, 3.5, 0.95, sr),
            biquad_highshelf_sos(6500.0, 2.3, 0.707, sr),
        ]
    )
    y = signal.sosfiltfilt(sos, y.astype(np.float64)).astype(np.float32)

    # Gentle dynamic envelope leveling so quieter clause endings stay articulate
    active = y[np.abs(y) > 0.015]
    if len(active) > 0:
        curr_rms = float(np.sqrt(np.mean(active**2)))
        y = y * (0.128 / (curr_rms + 1e-6))

    # Broadcast soft-saturation limiter (-1.1 dBFS ceiling, zero digital clipping)
    drive = 1.12
    y = (np.tanh(y * drive) / math.tanh(drive)) * 0.88
    return y.astype(np.float32)


def trim_edges(wav: np.ndarray, sr: int, thresh: float = 0.011, pad_head: float = 0.045, pad_tail: float = 0.24) -> np.ndarray:
    idx = np.where(np.abs(wav) > thresh)[0]
    if len(idx) == 0:
        return wav
    s = max(0, idx[0] - int(pad_head * sr))
    e = min(len(wav), idx[-1] + int(pad_tail * sr))
    trimmed = wav[s:e].copy()

    # Smooth 12ms micro-fade at edges to prevent clicks
    fade_len = min(int(0.012 * sr), len(trimmed) // 4)
    if fade_len > 4:
        trimmed[:fade_len] *= np.linspace(0.0, 1.0, fade_len, dtype=np.float32)
        trimmed[-fade_len:] *= np.linspace(1.0, 0.0, fade_len, dtype=np.float32)

    # Natural inter-sentence breath room
    tail_silence = np.zeros(int(0.20 * sr), dtype=np.float32)
    return np.concatenate([trimmed, tail_silence])


def encode_cbr_mp3_24k_48k(wav: np.ndarray, sr: int = 24000) -> bytes:
    pcm16 = np.clip(wav * 32767.0, -32768, 32767).astype(np.int16).tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(48)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    return bytes(enc.encode(pcm16) + enc.flush())


def normalize_zh_for_tts(text: str) -> str:
    """Clean punctuation & symbols so F5-TTS pronounces every Mandarin syllable clearly."""
    t = text.strip()
    # Replace slashes, ellipses, and long dashes with crisp breath commas
    t = re.sub(r"\s*/\s*", "，", t)
    t = re.sub(r"…+|\.{2,}", "，", t)
    t = re.sub(r"—+", "，", t)
    # Remove decorative quotation marks that occasionally cause micro-hesitations
    t = re.sub(r"[“”「」『』]", "", t)

    # Percentages
    num_map = {
        "100": "一百",
        "99": "九十九",
        "95": "九十五",
        "90": "九十",
        "85": "八十五",
        "80": "八十",
        "75": "七十五",
        "70": "七十",
        "60": "六十",
        "50": "五十",
        "40": "四十",
        "30": "三十",
        "20": "二十",
        "10": "十",
    }
    t = re.sub(r"(\d+)\s*%", lambda m: "百分之" + num_map.get(m.group(1), m.group(1)), t)

    # Space out uppercase acronyms & standalone letters (A, B, AI, PPT)
    t = re.sub(r"\b([A-Z]{2,5})\b", lambda m: " ".join(list(m.group(1))), t)
    t = re.sub(r"(?<=[\u4e00-\u9fff])([A-Za-z])(?=[\u4e00-\u9fff，。！？、]|$)", r" \1 ", t)
    t = re.sub(r"，{2,}", "，", t).strip("， ")
    t = re.sub(r"([？！？!?.])[。]+$", r"\1", t)

    # Guarantee terminal punctuation for clean downward baritone cadence closure
    if t and t[-1] not in "。！？：；.!?:":
        t += "。"
    return t


def main() -> None:
    parser = argparse.ArgumentParser(description="Batch synthesize baritone Chinese clips with F5-TTS + studio DSP.")
    parser.add_argument("--input", required=True, help="Input JSON path")
    parser.add_argument("--output", required=True, help="Output JSON path")
    args = parser.parse_args()

    req = json.loads(Path(args.input).read_text(encoding="utf-8"))
    raw_ref_audio = req["ref_audio"]
    ref_text = req["ref_text"]
    speed = float(req.get("speed", 1.02))
    nfe_step = int(req.get("nfe_step", 28))
    cfg_strength = float(req.get("cfg_strength", 2.15))
    pitch_semitones = float(req.get("pitch_semitones", -0.25))
    texts: list[str] = req["texts"]

    ref_audio = ensure_conditioned_baritone_ref(raw_ref_audio, pitch_semitones=pitch_semitones)

    device = "mps" if torch.backends.mps.is_available() else "cpu"
    print(
        f"[BaritoneClone] Loading F5TTS_v1_Base on {device} (ref={Path(ref_audio).name}, speed={speed}, nfe={nfe_step})...",
        file=sys.stderr,
        flush=True,
    )
    try:
        tts = F5TTS(model="F5TTS_v1_Base", device=device)
    except Exception:
        os.environ["HF_HUB_OFFLINE"] = "0"
        tts = F5TTS(model="F5TTS_v1_Base", device=device)

    if device == "mps":
        # Keep Vocos vocoder in full FP32 for crisp consonant transients while accelerating DiT on MPS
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
            sway_sampling_coef=-1.0,
            cross_fade_duration=0.15,
            seed=300 + idx,
        )
        mastered = master_baritone_studio(np.asarray(wav, dtype=np.float32), sr)
        wav_np = trim_edges(mastered, sr)
        mp3_bytes = encode_cbr_mp3_24k_48k(wav_np, sr)
        clips_b64.append(base64.b64encode(mp3_bytes).decode("ascii"))
        print(f"[BaritoneClone] [{idx}/{len(texts)}] {len(mp3_bytes)/6000.0:.2f}s | {gen_txt[:28]}...", file=sys.stderr, flush=True)

    Path(args.output).write_text(json.dumps({"clips_b64": clips_b64}), encoding="utf-8")


if __name__ == "__main__":
    main()
