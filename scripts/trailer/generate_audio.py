"""
Generates multi-voice neural voiceovers (Edge TTS), synthesized futuristic sound design,
normalized stereo audio master (75.0s @ 44.1kHz), WebVTT/SRT captions, and timing cues JSON.
"""
from __future__ import annotations

import asyncio
import json
from pathlib import Path
import subprocess
import sys

import av
import edge_tts
import imageio_ffmpeg
import numpy as np

SAMPLE_RATE = 44100
TOTAL_SECONDS = 75.0

USER_VOICE = "en-IN-PrabhatNeural"
FRIDAY_VOICE = "en-US-JennyNeural"
USER_RATE = "+8%"
FRIDAY_RATE = "+8%"

# Script timeline aligned with Prompt Scenes 1-8 (0s - 75s) with zero pitch/speed stretching
CUES = [
    # Scene 1: Awakening (0 - 6s)
    {"id": "s1_user", "speaker": "user", "start": 0.85, "max_end": 2.55, "rate": USER_RATE, "text": "Hey Friday, are you there?", "cap": "USER: Hey Friday, are you there?"},
    {"id": "s1_ai", "speaker": "friday", "start": 2.65, "max_end": 5.85, "rate": FRIDAY_RATE, "text": "Always. What are we building today?", "cap": "F.R.I.D.A.Y.: Always. What are we building today?"},
    # Scene 2: Voice-controlled desktop (6 - 16s)
    {"id": "s2_user", "speaker": "user", "start": 6.15, "max_end": 11.05, "rate": USER_RATE, "text": "Open Chrome and search for the latest developments in artificial intelligence.", "cap": "USER: Open Chrome and search for the latest developments in artificial intelligence."},
    {"id": "s2_ai", "speaker": "friday", "start": 11.20, "max_end": 15.80, "rate": FRIDAY_RATE, "text": "Opening Chrome and searching the latest AI developments.", "cap": "F.R.I.D.A.Y.: Opening Chrome and searching the latest AI developments."},
    # Scene 3: Screen understanding (16 - 26s)
    {"id": "s3_user", "speaker": "user", "start": 16.15, "max_end": 19.10, "rate": USER_RATE, "text": "Read what's on my screen and summarize it.", "cap": "USER: Read what's on my screen and summarize it."},
    {"id": "s3_ai", "speaker": "friday", "start": 19.25, "max_end": 25.80, "rate": FRIDAY_RATE, "text": "Scanning active controls with UI Automation and OCR. Summary ready on screen.", "cap": "F.R.I.D.A.Y.: Scanning controls via UI Automation and OCR. Summary ready on screen."},
    # Scene 4: Multi-step automation & conversational steering (26 - 37s)
    {"id": "s4_user1", "speaker": "user", "start": 26.08, "max_end": 30.75, "rate": USER_RATE, "text": "Open Notepad and write a short introduction about artificial intelligence.", "cap": "USER: Open Notepad and write a short introduction about artificial intelligence."},
    {"id": "s4_ai1", "speaker": "friday", "start": 30.80, "max_end": 31.95, "rate": FRIDAY_RATE, "text": "Opening Notepad now.", "cap": "F.R.I.D.A.Y.: Opening Notepad now."},
    {"id": "s4_user2", "speaker": "user", "start": 32.02, "max_end": 33.75, "rate": USER_RATE, "text": "Actually, make it shorter.", "cap": "USER [INTERRUPT]: Actually, make it shorter."},
    {"id": "s4_ai2", "speaker": "friday", "start": 33.80, "max_end": 36.85, "rate": FRIDAY_RATE, "text": "Understood. Condensing the draft now.", "cap": "F.R.I.D.A.Y.: Understood. Condensing the draft now."},
    # Scene 5: Creative automation (37 - 46s)
    {"id": "s5_user", "speaker": "user", "start": 37.15, "max_end": 39.95, "rate": USER_RATE, "text": "Open Paint and draw a mountain landscape.", "cap": "USER: Open Paint and draw a mountain landscape."},
    {"id": "s5_ai", "speaker": "friday", "start": 40.05, "max_end": 45.70, "rate": FRIDAY_RATE, "text": "Launching Paint and sketching the mountain landscape now.", "cap": "F.R.I.D.A.Y.: Launching Paint and sketching the mountain landscape now."},
    # Scene 6: Beyond the desktop (46 - 57s)
    {"id": "s6_ai", "speaker": "friday", "start": 46.25, "max_end": 56.75, "rate": FRIDAY_RATE, "text": "Beyond automation: object tracking, face recognition, FLUX imagery, mobile dashboard, personal memory, bilingual Hinglish voice, media controls, and space telemetry.", "cap": "Beyond automation: Vision, Face Recognition, FLUX, Mobile HUD, Memory, Hinglish & Space Telemetry."},
    # Scene 7: Engineering intelligence (57 - 67s)
    {"id": "s7_ai", "speaker": "friday", "start": 57.20, "max_end": 66.80, "rate": FRIDAY_RATE, "text": "Powered by Gemini Live, Qwen, GUI-Owl, Whisper, Python, PyQt5, and UI Automation — with Observe, Assist, and Live safety controls.", "cap": "Architecture: Gemini Live, Qwen, GUI-Owl, Whisper, PyQt5 & UIA under Observe / Assist / Live modes."},
    # Scene 8: Closing (67 - 75s)
    {"id": "s8_ai", "speaker": "friday", "start": 67.45, "max_end": 70.00, "rate": FRIDAY_RATE, "text": "Ready when you are.", "cap": "F.R.I.D.A.Y.: Ready when you are."},
]

ROOT = Path(__file__).resolve().parents[2]
SCRATCH_AUDIO = ROOT / "scripts" / "trailer" / "_build" / "audio"
VIDEO_OUT_DIR = ROOT / "public" / "assets" / "video"
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()


def decode_audio_to_mono_44k(path: Path) -> np.ndarray:
    """Decode any mp3/wav to float32 mono numpy array at 44100 Hz via PyAV."""
    container = av.open(str(path))
    resampler = av.AudioResampler(format="flt", layout="mono", rate=SAMPLE_RATE)
    chunks: list[np.ndarray] = []
    for frame in container.decode(audio=0):
        for resampled in resampler.resample(frame):
            arr = resampled.to_ndarray().reshape(-1)
            chunks.append(arr.astype(np.float32))
    # Flush resampler
    for resampled in resampler.resample(None):
        arr = resampled.to_ndarray().reshape(-1)
        chunks.append(arr.astype(np.float32))
    container.close()
    if not chunks:
        return np.zeros(0, dtype=np.float32)
    return np.concatenate(chunks)


async def synth_all_cues():
    SCRATCH_AUDIO.mkdir(parents=True, exist_ok=True)
    for cue in CUES:
        mp3_path = SCRATCH_AUDIO / f"{cue['id']}.mp3"
        voice = FRIDAY_VOICE if cue["speaker"] == "friday" else USER_VOICE
        communicate = edge_tts.Communicate(text=cue["text"], voice=voice, rate=cue["rate"])
        await communicate.save(str(mp3_path))
        print(f"Synthesized {cue['id']} ({voice}) -> {mp3_path.name}")


def synth_sfx_and_bed(n_samples: int) -> np.ndarray:
    """Build subtle atmospheric cyan synth bed + tactile UI/chime SFX in stereo float32."""
    t = np.arange(n_samples, dtype=np.float32) / SAMPLE_RATE
    left = np.zeros(n_samples, dtype=np.float32)
    right = np.zeros(n_samples, dtype=np.float32)

    # Warm minimal electronic drone pad (D minor 9 atmospheric low bed)
    bed = (
        0.045 * np.sin(2 * np.pi * 73.42 * t)
        + 0.025 * np.sin(2 * np.pi * 110.0 * t + 0.3)
        + 0.018 * np.sin(2 * np.pi * 220.0 * t + np.sin(t * 0.6))
        + 0.014 * np.sin(2 * np.pi * 261.63 * t)
    )
    # Soft breathing modulation & fade-in / fade-out
    env = np.clip(t / 1.5, 0.0, 1.0) * np.clip((TOTAL_SECONDS - t) / 2.0, 0.0, 1.0)
    env *= 0.72 + 0.28 * np.sin(2 * np.pi * 0.22 * t)
    left += bed * env
    right += bed * env * 0.96

    def add_tone(start_s: float, dur_s: float, f0: float, f1: float, amp: float, pan: float = 0.0):
        i0 = max(0, int(start_s * SAMPLE_RATE))
        cnt = int(dur_s * SAMPLE_RATE)
        i1 = min(n_samples, i0 + cnt)
        if i1 <= i0:
            return
        lt = np.arange(i1 - i0, dtype=np.float32) / SAMPLE_RATE
        prog = lt / dur_s
        phase = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * prog) / SAMPLE_RATE
        win = np.sin(np.pi * prog) ** 1.3 * np.exp(-lt * 3.0 / dur_s)
        sig = amp * np.sin(phase) * win
        left[i0:i1] += sig * (1.0 - max(0.0, pan))
        right[i0:i1] += sig * (1.0 + min(0.0, pan))

    # Awakening resonance (0.0s - 1.2s)
    add_tone(0.15, 1.3, 196.0, 523.25, 0.085, 0.0)
    add_tone(2.65, 0.45, 587.33, 880.0, 0.055, 0.15)  # FRIDAY awake ping

    # Scene transitions subtle crystalline ticks
    for ts in [6.0, 16.0, 26.0, 37.0, 46.0, 57.0, 67.0]:
        add_tone(ts, 0.28, 660.0, 990.0, 0.04, -0.1)

    # OCR laser shimmer (19.0s - 21.5s)
    for k in range(6):
        add_tone(19.1 + k * 0.22, 0.25, 740 + k * 90, 920 + k * 90, 0.028, (k % 2 - 0.5) * 0.5)

    # Interruption alert chime at 31.96s ("Actually, make it shorter")
    add_tone(31.96, 0.22, 880.0, 520.0, 0.065, 0.0)

    # Canvas Paint brush harmonic notes (40.1s - 45.0s)
    for idx, freq in enumerate([523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]):
        add_tone(40.1 + idx * 0.72, 0.48, freq, freq * 1.01, 0.032, -0.25 + idx * 0.1)

    # Subtle keystroke ticks during Chrome & Notepad typing bursts
    for kt in list(np.arange(11.4, 13.6, 0.11)) + list(np.arange(30.4, 31.8, 0.09)) + list(np.arange(34.0, 36.2, 0.09)):
        add_tone(float(kt), 0.035, 1350.0, 900.0, 0.018, 0.15)

    # Montage beat accents (46s - 57s)
    for m in np.arange(46.0, 56.5, 1.35):
        add_tone(float(m), 0.16, 440.0, 523.25, 0.03, 0.2)

    # Final closing warm chord (69.5s - 74.5s)
    for freq in [220.0, 329.63, 440.0, 659.25]:
        add_tone(69.5, 4.5, freq, freq, 0.032, 0.0)

    return np.stack([left, right], axis=0)


def fmt_vtt(sec: float) -> str:
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"


def fmt_srt(sec: float) -> str:
    return fmt_vtt(sec).replace(".", ",")


def trim_and_normalize_speech(wave: np.ndarray, sample_rate: int = SAMPLE_RATE) -> np.ndarray:
    """Trim dead TTS padding without resampling pitch/speed, then unify RMS loudness."""
    nz = np.where(np.abs(wave) > 0.004)[0]
    if len(nz) > 0:
        pad = int(0.025 * sample_rate)
        s0 = max(0, int(nz[0]) - pad)
        s1 = min(len(wave), int(nz[-1]) + pad + 1)
        wave = wave[s0:s1].copy()

    # Smooth 12ms cosine edges to eliminate boundary clicks
    fade_len = min(int(0.012 * sample_rate), len(wave) // 4)
    if fade_len > 0:
        ramp = 0.5 * (1.0 - np.cos(np.pi * np.arange(fade_len, dtype=np.float32) / fade_len))
        wave[:fade_len] *= ramp
        wave[-fade_len:] *= ramp[::-1]

    # Uniform active-speech RMS normalization keeps User & F.R.I.D.A.Y. voices consistent across all scenes
    active = wave[np.abs(wave) > 0.008]
    rms = float(np.sqrt(np.mean(active ** 2))) if len(active) > 0 else float(np.sqrt(np.mean(wave ** 2)))
    if rms > 1e-6:
        wave = wave * (0.165 / rms)

    peak = float(np.max(np.abs(wave)))
    if peak > 0.88:
        wave = wave * (0.88 / peak)
    return wave.astype(np.float32)


def main():
    if not SCRATCH_AUDIO.exists() or not any(SCRATCH_AUDIO.glob("*.mp3")):
        asyncio.run(synth_all_cues())

    n_samples = int(TOTAL_SECONDS * SAMPLE_RATE)
    stereo = synth_sfx_and_bed(n_samples)

    # Create ducking envelope & lay down exact speech cues at 1.0x native pitch & cadence
    voice_env = np.zeros(n_samples, dtype=np.float32)
    cue_metadata = []

    for idx, cue in enumerate(CUES):
        mp3_path = SCRATCH_AUDIO / f"{cue['id']}.mp3"
        wav_path = SCRATCH_AUDIO / f"{cue['id']}.wav"
        audio_path = mp3_path if mp3_path.exists() and mp3_path.stat().st_size > 1000 else wav_path
        wave = trim_and_normalize_speech(decode_audio_to_mono_44k(audio_path))
        start_s = float(cue["start"])
        dur_s = len(wave) / SAMPLE_RATE
        natural_end = start_s + dur_s
        if natural_end > float(cue["max_end"]) + 0.08:
            raise RuntimeError(
                f"Cue {cue['id']} natural duration ({natural_end:.2f}s) exceeds max_end ({cue['max_end']:.2f}s); "
                "adjust timing or text rather than pitch-warping."
            )
        if idx + 1 < len(CUES) and natural_end > float(CUES[idx + 1]["start"]):
            raise RuntimeError(f"Cue {cue['id']} overlaps next cue {CUES[idx + 1]['id']}")

        i0 = int(start_s * SAMPLE_RATE)
        i1 = min(n_samples, i0 + len(wave))
        cnt = i1 - i0
        if cnt > 0:
            pad0 = max(0, i0 - int(0.08 * SAMPLE_RATE))
            pad1 = min(n_samples, i1 + int(0.12 * SAMPLE_RATE))
            voice_env[pad0:pad1] = np.maximum(voice_env[pad0:pad1], 1.0)

            stereo[0, i0:i1] += wave[:cnt]
            stereo[1, i0:i1] += wave[:cnt]

        actual_end = start_s + (cnt / SAMPLE_RATE)
        print(f"Placed {cue['id']:8s} [{cue['speaker']:6s}] {start_s:5.2f}s -> {actual_end:5.2f}s (natural 1.00x)")
        cue_metadata.append({
            "id": cue["id"],
            "speaker": cue["speaker"],
            "start": round(start_s, 3),
            "end": round(actual_end, 3),
            "text": cue["cap"],
        })

    # Apply subtle ducking (reduce bed during narration by 45%)
    bed_mask = 1.0 - 0.45 * voice_env
    bed_only = synth_sfx_and_bed(n_samples)
    voice_only = stereo - bed_only
    mixed = voice_only + bed_only * bed_mask[None, :]

    # Master soft limit
    max_amp = float(np.max(np.abs(mixed)))
    if max_amp > 0.95:
        mixed = mixed * (0.95 / max_amp)

    # Export 16-bit PCM WAV via ffmpeg or wave module cleanly
    wav_path = SCRATCH_AUDIO / "audio_master.wav"
    import wave as pywave
    pcm16 = np.clip(mixed.T * 32767.0, -32768, 32767).astype("<i2")
    with pywave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm16.tobytes())

    VIDEO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    vtt_lines = ["WEBVTT", ""]
    srt_lines = []
    for idx, c in enumerate(cue_metadata, 1):
        vtt_lines.append(f"{fmt_vtt(c['start'])} --> {fmt_vtt(c['end'])}")
        vtt_lines.append(c["text"])
        vtt_lines.append("")

        srt_lines.append(str(idx))
        srt_lines.append(f"{fmt_srt(c['start'])} --> {fmt_srt(c['end'])}")
        srt_lines.append(c["text"])
        srt_lines.append("")

    (VIDEO_OUT_DIR / "friday-captions.vtt").write_text("\n".join(vtt_lines), encoding="utf-8")
    (VIDEO_OUT_DIR / "friday-captions.srt").write_text("\n".join(srt_lines), encoding="utf-8")
    (SCRATCH_AUDIO / "audio_cues.json").write_text(json.dumps(cue_metadata, indent=2), encoding="utf-8")
    print(f"Audio master written: {wav_path} ({TOTAL_SECONDS}s), captions & cues exported.")


if __name__ == "__main__":
    main()
