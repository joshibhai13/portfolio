# F.R.I.D.A.Y. Showcase & Demo Reel Maintenance Guide

This document explains how to maintain, extend, and re-render the F.R.I.D.A.Y. showcase experience (`#/friday`), the deterministic desktop simulator, the engineering architecture case study, and the 75-second AI-generated demo reel.

## 1. Updating Architecture, Case Study & Explorer Features

All structured metadata, architecture topology nodes, 12-part engineering case study sections, implementation status matrix, and 8-category feature explorer live in one file:

- [`src/data/fridayData.ts`](../src/data/fridayData.ts)

| Item to update | Export in `fridayData.ts` |
| --- | --- |
| Title, tagline, description, media paths | `fridayMeta` |
| Video scene chapters & timeline markers | `trailerChapters` |
| Clickable architecture diagram nodes | `architectureNodes` |
| 12-topic "Behind the Intelligence" deep-dives | `caseStudyTopics` |
| Implemented / Experimental / Planned matrix | `implementationMatrix` |
| 8-category Feature Explorer items | `featureCategories` |

Flagship card integration inside **Pruthvi — The Series** is defined in [`src/data/portfolio.ts`](../src/data/portfolio.ts) under the `friday` entry of `projects`.

## 2. Adding or Modifying Desktop Simulator Commands

The client-side deterministic simulator lives in [`src/friday/DesktopSimulator.tsx`](../src/friday/DesktopSimulator.tsx).
It never requires API keys or accesses the visitor's real computer, webcam, files, or microphone.

To add a command:
1. Add the preset prompt string to `EXAMPLE_COMMANDS`.
2. Add a branch inside `runCommand` handling the matched command text.
3. Call `requireApproval(...)` before mutating desktop steps so `Assist` (approval prompt) and `Observe` (read-only block) safety modes work consistently.
4. Log each stage with `addLog('THINKING' | 'UIA/OCR' | 'EXECUTING' | 'VERIFYING' | 'DONE', ...)`.

## 3. Editing Scenes & Re-Rendering the 75s MP4 Demo Reel

The programmatic motion-graphics video pipeline lives under `scripts/trailer/`:

| File | Purpose |
| --- | --- |
| `scripts/trailer/fetch_tts.py` | Downloads studio neural voice clips via `edge-tts` (`en-US-JennyNeural` + `en-IN-PrabhatNeural`) with SAPI5 fallback |
| `scripts/trailer/generate_audio.py` | Mixes voice cues with synthesized SFX & ambient pad into `audio_master.wav`, plus `.vtt`/`.srt` captions & `audio_cues.json` |
| `scripts/trailer/stage.html` | `1920x1080` HTML5 Canvas + SVG + CSS motion-graphics stage driven deterministically by `window.__setTime(t)` |
| `scripts/trailer/render_video.py` | Captures `2250` frames at `30 FPS` via headless Chrome DevTools Protocol (`--no-sandbox`) and encodes 1080p master + 720p web MP4s + static posters via FFmpeg |

### Rebuild steps

```powershell
# 1. Re-fetch spoken lines if text changed in fetch_tts.py
python scripts/trailer/fetch_tts.py

# 2. Mix audio master & export WebVTT / SRT captions + cue timestamps
python scripts/trailer/generate_audio.py

# 3. Render 1080p master MP4, optimized web MP4, and fallback posters
python scripts/trailer/render_video.py
```

Outputs are written automatically to:
- `public/assets/video/friday-demo-1080p.mp4`
- `public/assets/video/friday-demo-web.mp4`
- `public/assets/video/friday-captions.vtt`
- `public/assets/video/friday-captions.srt`
- `public/assets/posters/friday-poster.webp` & `.png`

## 4. Shareable URL & GitHub Pages Compatibility

The showcase resolves under GitHub Pages' `/portfolio/` base path using multiple entry points:
- Primary shareable hash route: `/portfolio/#/friday` (plus section anchors `#/friday#trailer`, `#/friday#simulator`, `#/friday#architecture`, `#/friday#features`)
- Query route: `/portfolio/?project=friday&section=simulator`
- Static fallback redirect: `public/friday/index.html` cleanly redirects `/portfolio/friday/` -> `/portfolio/#/friday`

Before committing a production update, verify locally:

```powershell
npm run build
npm run preview -- --port 4173
```
