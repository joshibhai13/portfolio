"""Fetches neural TTS speech clips via edge-tts 7.4.2 (with SAPI5 COM David/Zira fallback) into scripts/trailer/_build/audio/."""
from __future__ import annotations

import asyncio
from pathlib import Path
import subprocess
import sys

SCRATCH_DEPS = r"C:\Users\pruth\.gemini\antigravity\brain\cf2930ae-fd02-491d-8631-952b7535d00d\scratch\tts_deps"
if SCRATCH_DEPS not in sys.path:
    sys.path.insert(0, SCRATCH_DEPS)

import edge_tts

USER_VOICE = "en-IN-PrabhatNeural"
FRIDAY_VOICE = "en-US-JennyNeural"
USER_RATE = "+8%"
FRIDAY_RATE = "+8%"

CUES = [
    ("s1_user", "user", USER_RATE, "Hey Friday, are you there?"),
    ("s1_ai", "friday", FRIDAY_RATE, "Always. What are we building today?"),
    ("s2_user", "user", USER_RATE, "Open Chrome and search for the latest developments in artificial intelligence."),
    ("s2_ai", "friday", FRIDAY_RATE, "Opening Chrome and searching the latest AI developments."),
    ("s3_user", "user", USER_RATE, "Read what's on my screen and summarize it."),
    ("s3_ai", "friday", FRIDAY_RATE, "Scanning active controls with UI Automation and OCR. Summary ready on screen."),
    ("s4_user1", "user", USER_RATE, "Open Notepad and write a short introduction about artificial intelligence."),
    ("s4_ai1", "friday", FRIDAY_RATE, "Opening Notepad now."),
    ("s4_user2", "user", USER_RATE, "Actually, make it shorter."),
    ("s4_ai2", "friday", FRIDAY_RATE, "Understood. Condensing the draft now."),
    ("s5_user", "user", USER_RATE, "Open Paint and draw a mountain landscape."),
    ("s5_ai", "friday", FRIDAY_RATE, "Launching Paint and sketching the mountain landscape now."),
    ("s6_ai", "friday", FRIDAY_RATE, "Beyond automation: object tracking, face recognition, FLUX imagery, mobile dashboard, personal memory, bilingual Hinglish voice, media controls, and space telemetry."),
    ("s7_ai", "friday", FRIDAY_RATE, "Powered by Gemini Live, Qwen, GUI-Owl, Whisper, Python, PyQt5, and UI Automation — with Observe, Assist, and Live safety controls."),
    ("s8_ai", "friday", FRIDAY_RATE, "Ready when you are."),
]

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "scripts" / "trailer" / "_build" / "audio"


def synth_com_sapi(cid: str, speaker: str, text: str, dest_wav: Path):
    target_voice = "Zira" if speaker == "friday" else "David"
    rate = "1" if speaker == "friday" else "0"
    ps = f'''
$v = New-Object -ComObject SAPI.SpVoice
$voices = $v.GetVoices()
foreach ($item in $voices) {{
  if ($item.GetDescription() -like "*{target_voice}*") {{ $v.Voice = $item; break }}
}}
$v.Rate = {rate}
$s = New-Object -ComObject SAPI.SpFileStream
$s.Open("{str(dest_wav)}", 3)
$v.AudioOutputStream = $s
$v.Speak("{text.replace('"', ' ')}")
$s.Close()
'''
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True)


async def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    only_ids = set(sys.argv[1:])

    edge_ok = True
    try:
        test_cid, test_spk, test_rate, test_text = next(
            (c for c in CUES if not only_ids or c[0] in only_ids),
            CUES[0],
        )
        test_voice = FRIDAY_VOICE if test_spk == "friday" else USER_VOICE
        comm = edge_tts.Communicate(text=test_text, voice=test_voice, rate=test_rate)
        await comm.save(str(OUT_DIR / f"{test_cid}.mp3"))
        print(f"Verified edge-tts {edge_tts.__version__} works cleanly ({test_cid})!")
    except Exception as exc:
        if only_ids:
            raise RuntimeError(f"edge-tts connection failed: {exc}") from exc
        print(f"edge-tts failed ({exc}); using distinct COM SAPI5 Zira/David voices.")
        edge_ok = False

    if edge_ok:
        for cid, speaker, rate, text in CUES:
            if only_ids and cid not in only_ids:
                continue
            dest = OUT_DIR / f"{cid}.mp3"
            voice = FRIDAY_VOICE if speaker == "friday" else USER_VOICE
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
            await comm.save(str(dest))
            print(f"Downloaded {cid} ({voice})")
    else:
        for cid, speaker, _rate, text in CUES:
            dest_wav = OUT_DIR / f"{cid}.wav"
            synth_com_sapi(cid, speaker, text, dest_wav)
            print(f"Synthesized {cid} via COM SAPI5 ({'Zira' if speaker == 'friday' else 'David'})")


if __name__ == "__main__":
    asyncio.run(main())
