"""
Deterministic 1080p @ 30 FPS motion-graphics renderer via native Chrome DevTools Protocol + FFmpeg:
1. Launches Chrome headless (--no-sandbox, local ephemeral debugging port, zero Selenium/network needed).
2. Captures high-res static fallback poster (public/assets/posters/friday-poster.png + .webp).
3. Steps frame-by-frame across 75.0s (2250 frames), syncing animation state to audio_cues.json
   and piping raw frames directly into bundled FFmpeg alongside audio_master.wav.
4. Outputs:
   - public/assets/video/friday-demo-1080p.mp4 (downloadable 1920x1080 CRF 18 master)
   - public/assets/video/friday-demo-web.mp4   (web-optimized 1280x720 +faststart)
"""
from __future__ import annotations

import asyncio
import base64
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import urllib.request

import imageio_ffmpeg
from PIL import Image
import websockets

ROOT = Path(__file__).resolve().parents[2]
STAGE_HTML = ROOT / "scripts" / "trailer" / "stage.html"
AUDIO_MASTER = ROOT / "scripts" / "trailer" / "_build" / "audio" / "audio_master.wav"
AUDIO_CUES = ROOT / "scripts" / "trailer" / "_build" / "audio" / "audio_cues.json"
VIDEO_DIR = ROOT / "public" / "assets" / "video"
POSTER_DIR = ROOT / "public" / "assets" / "posters"

CHROME_EXE = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
TOTAL_SECONDS = 75.0
TOTAL_FRAMES = int(TOTAL_SECONDS * FPS)


class CDPClient:
    def __init__(self, ws_url: str):
        self.ws_url = ws_url
        self.ws = None
        self.msg_id = 0

    async def __aenter__(self):
        self.ws = await websockets.connect(self.ws_url, max_size=50 * 1024 * 1024)
        return self

    async def __aexit__(self, exc_type, exc, tb):
        if self.ws is not None:
            await self.ws.close()

    async def call(self, method: str, params: dict | None = None) -> dict:
        self.msg_id += 1
        cid = self.msg_id
        payload = {"id": cid, "method": method, "params": params or {}}
        await self.ws.send(json.dumps(payload))
        while True:
            raw = await self.ws.recv()
            msg = json.loads(raw)
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(f"CDP {method} error: {msg['error']}")
                return msg.get("result", {})


async def render_all():
    if not AUDIO_MASTER.exists():
        raise FileNotFoundError(f"Missing audio master: {AUDIO_MASTER}. Run generate_audio.py first.")

    VIDEO_DIR.mkdir(parents=True, exist_ok=True)
    POSTER_DIR.mkdir(parents=True, exist_ok=True)

    master_mp4 = VIDEO_DIR / "friday-demo-1080p.mp4"
    web_mp4 = VIDEO_DIR / "friday-demo-web.mp4"
    poster_png = POSTER_DIR / "friday-poster.png"
    poster_webp = POSTER_DIR / "friday-poster.webp"
    cues_data = json.loads(AUDIO_CUES.read_text(encoding="utf-8"))

    user_data_dir = tempfile.mkdtemp(prefix="friday_chrome_")
    chrome_proc = subprocess.Popen(
        [
            CHROME_EXE,
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            "--hide-scrollbars",
            "--no-first-run",
            "--disable-background-timer-throttling",
            "--remote-debugging-port=9345",
            f"--user-data-dir={user_data_dir}",
            "--window-size=1920,1080",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        text=True,
    )

    try:
        # Wait briefly for Chrome DevTools endpoint
        ws_page_url = None
        for _ in range(40):
            await asyncio.sleep(0.25)
            try:
                pages = json.loads(urllib.request.urlopen("http://127.0.0.1:9345/json", timeout=2).read())
                for pg in pages:
                    if pg.get("type") == "page" and "webSocketDebuggerUrl" in pg:
                        ws_page_url = pg["webSocketDebuggerUrl"]
                        break
                if ws_page_url:
                    break
            except Exception:
                continue

        if not ws_page_url:
            err_out = chrome_proc.stderr.read() if chrome_proc.stderr else ""
            raise RuntimeError(f"Could not connect to Chrome DevTools: {err_out}")

        async with CDPClient(ws_page_url) as cdp:
            await cdp.call("Page.enable")
            await cdp.call(
                "Emulation.setDeviceMetricsOverride",
                {"width": 1920, "height": 1080, "deviceScaleFactor": 1, "mobile": False},
            )

            # 1. Capture crisp static poster without caption overlay
            poster_uri = STAGE_HTML.as_uri() + "?poster=1"
            await cdp.call("Page.navigate", {"url": poster_uri})
            await asyncio.sleep(0.6)
            p_res = await cdp.call("Page.captureScreenshot", {"format": "png", "fromSurface": True})
            poster_png.write_bytes(base64.b64decode(p_res["data"]))
            with Image.open(poster_png) as im:
                im.save(poster_webp, format="WEBP", quality=88)
            print(f"Saved static posters: {poster_png.name}, {poster_webp.name}", flush=True)

            # 2. Load trailer stage & inject timed audio cues
            await cdp.call("Page.navigate", {"url": STAGE_HTML.as_uri()})
            await asyncio.sleep(0.5)
            await cdp.call(
                "Runtime.evaluate",
                {"expression": f"window.__setCues({json.dumps(cues_data)});"},
            )

            ffmpeg_cmd = [
                FFMPEG,
                "-y",
                "-f", "image2pipe",
                "-vcodec", "mjpeg",
                "-r", str(FPS),
                "-i", "pipe:0",
                "-i", str(AUDIO_MASTER),
                "-c:v", "libx264",
                "-preset", "medium",
                "-crf", "18",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac",
                "-b:a", "192k",
                "-movflags", "+faststart",
                "-shortest",
                str(master_mp4),
            ]
            proc = subprocess.Popen(
                ffmpeg_cmd,
                stdin=subprocess.PIPE,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.PIPE,
            )
            assert proc.stdin is not None

            for frame_idx in range(TOTAL_FRAMES):
                t_sec = frame_idx / float(FPS)
                await cdp.call(
                    "Runtime.evaluate",
                    {"expression": f"window.__setTime({t_sec:.4f});"},
                )
                shot = await cdp.call(
                    "Page.captureScreenshot",
                    {"format": "jpeg", "quality": 93, "fromSurface": True},
                )
                proc.stdin.write(base64.b64decode(shot["data"]))
                if frame_idx % 150 == 0 or frame_idx == TOTAL_FRAMES - 1:
                    pct = ((frame_idx + 1) / TOTAL_FRAMES) * 100
                    print(f"Rendered frame {frame_idx + 1}/{TOTAL_FRAMES} ({pct:.1f}%)", flush=True)

            proc.stdin.close()
            stderr = proc.stderr.read().decode("utf-8", errors="replace") if proc.stderr else ""
            ret = proc.wait()
            if ret != 0:
                raise RuntimeError(f"FFmpeg encode failed ({ret}): {stderr[-1200:]}")
            print(f"Master 1080p MP4 ready: {master_mp4} ({master_mp4.stat().st_size // 1024} KB)", flush=True)
    finally:
        chrome_proc.terminate()
        try:
            chrome_proc.wait(timeout=3)
        except Exception:
            chrome_proc.kill()
        shutil.rmtree(user_data_dir, ignore_errors=True)

    # 3. Transcode optimized lightweight web version for fast streaming on GitHub Pages
    web_cmd = [
        FFMPEG,
        "-y",
        "-i", str(master_mp4),
        "-vf", "scale=1280:720",
        "-c:v", "libx264",
        "-preset", "slow",
        "-crf", "23",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        str(web_mp4),
    ]
    subprocess.run(web_cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Web-optimized MP4 ready: {web_mp4} ({web_mp4.stat().st_size // 1024} KB)", flush=True)


if __name__ == "__main__":
    asyncio.run(render_all())
