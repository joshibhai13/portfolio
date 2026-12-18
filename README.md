# PRUTHVI — THE SERIES

A cinematic, streaming-inspired portfolio for **Pruthvi Joshi** — AI Platform Engineer, Full-Stack Developer, and UI/UX Designer — featuring **F.R.I.D.A.Y.**, a flagship multimodal Windows desktop AI assistant.

> A personal portfolio with a fictional streaming-platform aesthetic alongside a dedicated futuristic showcase at `/portfolio/#/friday`. Not affiliated with Netflix or any external streaming service.

## Run locally

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Production build & preview:

```bash
npm run build
npm run preview
```

The static bundle is generated into `dist/` under base path `/portfolio/`.

## Flagship Showcase: F.R.I.D.A.Y.

Accessible from the **Originals** showcase, hero/navbar shortcut, or directly via `/portfolio/#/friday`:
- **AI-Generated Demo Reel** (`public/assets/video/friday-demo-web.mp4` & downloadable 1080p master MP4 + WebVTT captions)
- **Interactive Windows Desktop Simulator** (client-side deterministic command engine, Chrome, Notepad, Paint canvas drawing, YOLOv8 synthetic vision, Taskbar, Observe/Assist/Live safety modes & `F8` emergency halt)
- **Behind the Intelligence** (interactive architecture diagram, 12 technical engineering sections, Implemented/Experimental/Planned status audit)
- **Feature Explorer** (8 verified capability domains with interactive mini-demos)

For full instructions on updating demo scenes, re-rendering video frames, or extending simulator commands, see [docs/FRIDAY_MAINTENANCE.md](docs/FRIDAY_MAINTENANCE.md).

## Updating portfolio & assets

- Main portfolio content lives in [`src/data/portfolio.ts`](src/data/portfolio.ts).
- F.R.I.D.A.Y. showcase data lives in [`src/data/fridayData.ts`](src/data/fridayData.ts).
- **Resume**: replace `public/assets/Pruthvi_Joshi_Resume.pdf`.
- **Portraits**: replace `pic.png` and run `npm run images`.
