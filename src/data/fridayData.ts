export type FridayTargetSection = 'overview' | 'trailer' | 'simulator' | 'architecture' | 'features';

export type ImplementationStatus = 'Implemented' | 'Experimental' | 'Planned';

export interface FridayArchNode {
  id: string;
  label: string;
  sublabel: string;
  layer: 'input' | 'cognition' | 'grounding' | 'execution' | 'governance';
  module: string;
  summary: string;
  details: string[];
  protocols: string[];
}

export interface CaseStudyTopic {
  id: string;
  number: string;
  title: string;
  kicker: string;
  summary: string;
  technicalPoints: string[];
  codeRefs: string[];
}

export interface FeatureCategoryGroup {
  id: string;
  name: string;
  tagline: string;
  previewType: 'voice' | 'control' | 'vision' | 'genai' | 'memory' | 'mobile' | 'system' | 'engines';
  features: {
    name: string;
    module: string;
    status: ImplementationStatus;
    summary: string;
    specs: string[];
  }[];
}

export interface TrailerChapter {
  id: string;
  scene: string;
  title: string;
  startSec: number;
  endSec: number;
  summary: string;
  spoken?: string;
}

export const fridayMeta = {
  title: 'F.R.I.D.A.Y.',
  fullName: 'Female Replacement Intelligent Digital Assistant Youth',
  version: 'v3.5 Skydive Live Desktop + Multi-Provider Edition',
  tagline: 'Your voice. Your screen. Your AI.',
  description:
    'An intelligent multimodal desktop assistant that understands natural language, observes your screen and performs actions across Windows applications. Built with real-time conversational AI, computer vision, local language models and desktop automation.',
  author: 'Pruthvi Joshi',
  githubUrl: 'https://github.com/joshibhai13/F.R.I.D.A.Y',
  repoFallbackUrl: 'https://github.com/joshibhai13',
  evolutionSummary:
    'Evolved directly from Pruthvi’s earlier Self-Building AI Assistant (v1 Python + PyQt5 + Groq/Cohere voice assistant) into a full multimodal Windows desktop agent with live screen streaming, offline quantized GGUF inference, and supervised UI Automation.',
  videoWebSrc: '/portfolio/assets/video/friday-demo-web.mp4',
  videoMasterSrc: '/portfolio/assets/video/friday-demo-1080p.mp4',
  captionsSrc: '/portfolio/assets/video/friday-captions.vtt',
  posterSrc: '/portfolio/assets/posters/friday-poster.webp',
  posterPngSrc: '/portfolio/assets/posters/friday-poster.png',
};

export const trailerChapters: TrailerChapter[] = [
  {
    id: 'awakening',
    scene: '01',
    title: 'Awakening',
    startSec: 0,
    endSec: 6,
    summary: 'Core initialization from obsidian silence into live voice readiness.',
    spoken: '“Hey Friday, are you there?” → “Always. What are we building today?”',
  },
  {
    id: 'voice-desktop',
    scene: '02',
    title: 'Voice-Controlled Desktop',
    startSec: 6,
    endSec: 16,
    summary: 'Floating Skydive HUD plans and launches Chrome to query live AI developments.',
    spoken: '“Open Chrome and search for the latest developments in artificial intelligence.”',
  },
  {
    id: 'screen-understanding',
    scene: '03',
    title: 'Screen Understanding',
    startSec: 16,
    endSec: 26,
    summary: 'Windows UI Automation + RapidOCR ground on-screen controls and summarize context.',
    spoken: '“Read what’s on my screen and summarize it.”',
  },
  {
    id: 'multi-step',
    scene: '04',
    title: 'Multi-Step & Steering',
    startSec: 26,
    endSec: 37,
    summary: 'Mid-flight barge-in interrupts Notepad composition and amends document length cleanly.',
    spoken: '“Open Notepad and write a short introduction...” → “Actually, make it shorter.”',
  },
  {
    id: 'creative-canvas',
    scene: '05',
    title: 'Creative Automation',
    startSec: 37,
    endSec: 46,
    summary: 'Normalized 0..1000 draw_strokes curves sketch a layered mountain landscape inside Paint.',
    spoken: '“Open Paint and draw a mountain landscape.”',
  },
  {
    id: 'montage',
    scene: '06',
    title: 'Beyond the Desktop',
    startSec: 46,
    endSec: 57,
    summary: 'YOLOv8 tracking, InsightFace, FLUX image gen, Flask mobile HUD, SQLite memory, Hinglish & SpaceAPI.',
  },
  {
    id: 'architecture',
    scene: '07',
    title: 'Engineering Intelligence',
    startSec: 57,
    endSec: 67,
    summary: 'Audio → STT → Reasoning → Screen Understanding → Execution → Verification with Observe/Assist/Live safety.',
  },
  {
    id: 'closing',
    scene: '08',
    title: 'Closing',
    startSec: 67,
    endSec: 75,
    summary: 'Intelligence core lockup and invitation to test the interactive desktop simulator.',
    spoken: '“Ready when you are.”',
  },
];

export const architectureNodes: FridayArchNode[] = [
  {
    id: 'audio',
    label: 'Audio & Echo Engine',
    sublabel: '16 kHz In / 24 kHz Out PCM',
    layer: 'input',
    module: 'Backend/LiveAgent/audio_engine.py',
    summary: 'Full-duplex PyAudio microphone and speaker pipeline with hardware echo-tail suppression and <10 ms barge-in queue flush.',
    details: [
      'Captures 16 kHz 16-bit PCM frames (40 ms / 640 samples) and plays 24 kHz PCM synthesis.',
      'Maintains adaptive _noise_floor_rms and is_output_tail(0.45) to isolate speaker output from genuine user barge-in.',
      'Feeds real-time 12-band FFT/RMS levels directly to VoiceWaveformWidget with zero fake idle waves.',
    ],
    protocols: ['PyAudio PCM', 'RMS VAD', '<10 ms output flush'],
  },
  {
    id: 'stt',
    label: 'Multilingual Speech Pipeline',
    sublabel: 'Whisper + Hinglish + Offline STT',
    layer: 'input',
    module: 'Backend/SpeechToText.py & local_llm.py',
    summary: 'Sub-second cloud Whisper transcription with Devanagari-to-Roman Hinglish transliteration plus isolated offline faster-whisper worker.',
    details: [
      'Groq whisper-large-v3-turbo conditioned for natural English and phonetic Roman Hinglish.',
      'Deepgram Nova-2 and Google Speech Recognition fallbacks with repetitive noise-hallucination filters.',
      'OfflineSpeechTranscriber runs faster-whisper INT8 in a separate child process to prevent ctranslate2 + PyQt5 Qt memory collisions (0xC0000005).',
    ],
    protocols: ['whisper-large-v3-turbo', 'faster-whisper INT8', 'Hinglish transliteration'],
  },
  {
    id: 'cognition',
    label: 'Multi-Provider Cognition',
    sublabel: 'Gemini Live • Qwen • GUI-Owl • Groq',
    layer: 'cognition',
    module: 'Backend/LiveAgent/gemini_live.py & Backend/Model.py',
    summary: 'Hybrid cloud and offline orchestration combining Gemini Live native audio/video WebSockets, Cohere DMM routing, and local GGUF reasoning.',
    details: [
      'GeminiLiveTransport connects over v1beta WebSocket with sliding context compression (16,000 → 8,000 tokens), session resumption handles, and serialized _tool_exec_lock.',
      'OfflineModelEngine parses GGUF headers in <2 ms and runs Qwen3.5-4B-Q4_K_M or GUI-Owl-1.5-2B-Instruct via bundled Vulkan llama-server or Ollama.',
      'FallbackGoalPlanner executes instant deterministic multi-step decomposition offline when rule-matched.',
    ],
    protocols: ['google-genai v1beta', 'llama-server Vulkan', 'Cohere DMM', 'OpenAI / Groq'],
  },
  {
    id: 'screen',
    label: 'Screen Capture Engine',
    sublabel: '22–28 FPS Preview • 0.35 FPS Diff Feed',
    layer: 'grounding',
    module: 'Backend/LiveAgent/screen_engine.py',
    summary: 'Per-Monitor V2 DPI-aware Windows desktop capture with zero-disk in-memory buffers and numpy frame-diff gating.',
    details: [
      'Primary mss.MSS() BGRA capture paired with cached DwmGetWindowAttribute bounds and PrintWindow fallback.',
      'Single-slot LatestFrameBuffer prevents memory growth across hundreds of captures.',
      'Sends 768 px JPEG frames (0.35 FPS idle / 18s keepalive) plus immediate post-tool verification frames before send_tool_response.',
    ],
    protocols: ['mss zero-copy BGRA', 'PrintWindow', '0.025 diff gate'],
  },
  {
    id: 'grounding',
    label: 'Windows UIA + RapidOCR',
    sublabel: 'Persistent COM STA + Visual OCR',
    layer: 'grounding',
    module: 'Backend/LiveAgent/control_engine.py',
    summary: 'Resolves UI elements via accessible Windows control trees first and falls back cleanly to RapidOCR visual text grounding.',
    details: [
      'Dedicated _UIAWorker initializes COINIT_APARTMENTTHREADED once on a persistent thread, fixing WinError -2147417850 crashes.',
      'Extracts Button, Edit, Hyperlink, MenuItem, TabItem, and ValuePattern/TextPattern states with 0.85 s bounds-validated cache.',
      'Fuses rapidocr-onnxruntime coordinates on canvases, browsers, and custom-drawn windows where UIA is sparse.',
    ],
    protocols: ['UIAutomationCore.dll', 'InvokePattern', 'RapidOCR ONNX'],
  },
  {
    id: 'governance',
    label: 'Safety & Human Control',
    sublabel: 'Observe / Assist / Live + F8 Halt',
    layer: 'governance',
    module: 'Backend/LiveAgent/safety.py & executor.py',
    summary: 'Strict supervision boundaries, prompt-injection defense, consequential action prompts, and sub-150 ms global emergency stops.',
    details: [
      'Observe mode blocks all mutating input; Assist requires approval; Live runs low-risk tasks hands-free while prompting on send/delete/purchase/install/credential actions.',
      'Wraps visible OCR/UIA text inside [UNTRUSTED_DESKTOP_DATA] fences so webpage instructions never hijack planning.',
      'Global GetAsyncKeyState EmergencyStopMonitor polls F8 and double-Esc every 20 ms for immediate cancellation.',
    ],
    protocols: ['SafetyMode', 'AuthorizationScope', 'F8 / Esc×2 Monitor'],
  },
  {
    id: 'execution',
    label: 'Action & Hardware Control',
    sublabel: 'SendInput • draw_strokes • Memory • Space',
    layer: 'execution',
    module: 'control_engine.py, camera.py, Memory/store.py',
    summary: 'Executes verified desktop input, smooth canvas curves, YOLOv8/InsightFace vision, SQLite local memory, and Flask mobile remote APIs.',
    details: [
      'UTF-16LE SendInput Unicode typing, AttachThreadInput focus restoration, os.startfile MSIX Paint/Store launching, and draw_strokes canvas verification.',
      'SQLite FridayMemory.sqlite3 stores explicit user facts and checklists locally with PRAGMA secure_delete=ON and regex credential rejection.',
      'Separate vision subprocess streams annotated YOLOv8 + InsightFace frames over 127.0.0.1:5005 alongside Flask mobile remote (:5000) and NASA/OSRM telemetry.',
    ],
    protocols: ['SendInput UTF-16LE', 'SQLite', 'YOLOv8 + InsightFace', 'Flask HTTPS'],
  },
];

export const caseStudyTopics: CaseStudyTopic[] = [
  {
    id: 'motivation',
    number: '01',
    title: 'Problem Statement & Motivation',
    kicker: 'Why F.R.I.D.A.Y. Exists',
    summary:
      'Most voice assistants are siloed chat widgets disconnected from what is actually happening on your operating system. F.R.I.D.A.Y. bridges conversational LLMs with live Windows screen awareness, local edge vision, and supervised native automation.',
    technicalPoints: [
      'Combines a persistent Windows PyQt5 HUD, a floating Skydive Live Desktop overlay, and a Wi-Fi mobile remote controller around one coherent command router.',
      'Handles everyday bilingual English and Romanized Hinglish commands cleanly while respecting user approval and hardware limits on mid-range laptops.',
      'Evolved iteratively from a single-threaded voice assistant into an asynchronous multi-engine system capable of offline privacy or real-time cloud streaming.',
    ],
    codeRefs: ['main.py', 'desktop.py', 'DOCUMENTATION.md'],
  },
  {
    id: 'architecture',
    number: '02',
    title: 'Multimodal AI Architecture',
    kicker: 'Unified Sensory-to-Action Loop',
    summary:
      'F.R.I.D.A.Y. operates two synchronized planes: a classic voice/HUD orchestrator (STT → DMM Intent Router → Chatbot / Search / Vision / SpaceAPI → Edge TTS) and a low-latency LiveAgent desktop loop (Observe → Plan → Authorize → Execute → Verify).',
    technicalPoints: [
      'Fast heuristic pre-router (`fast_classify`) resolves common OS, media, and camera intents in under a millisecond before falling back to Cohere Command R+ / Pollinations DMM.',
      'LiveAgent isolates continuous screen capture, full-duplex audio, STA COM UI automation, and LLM transport into non-blocking threads communicating via bounded queues.',
      'In-flight goal submission supports natural human amendments (`Actually, make it shorter`) by cleanly canceling superseded workers via per-thread cancel tokens.',
    ],
    codeRefs: ['Backend/Model.py', 'Backend/LiveAgent/executor.py'],
  },
  {
    id: 'audio',
    number: '03',
    title: 'Real-Time Audio Streaming & Echo Isolation',
    kicker: 'Full-Duplex Voice Without Self-Interruption',
    summary:
      'Streaming speaker synthesis back into an open microphone triggers false server VAD interruptions (`sc.interrupted`). F.R.I.D.A.Y. solves this across both the Edge TTS pipeline and the 16 kHz / 24 kHz Gemini Live audio engine.',
    technicalPoints: [
      'Monitors active playback tail (`is_output_tail`) and adaptive room noise floor (`_noise_floor_rms`) before gating microphone PCM chunks.',
      'Requires sustained high-energy multi-frame onset (`>= 1200` RMS) to trigger genuine spoken barge-in during assistant playback, ignoring clicks and speaker bleed.',
      'Includes explicit Pygame `pygame.mixer.music.unload()` cleanup in `TextToSpeech.py` to eliminate Windows `WinError 32` temp-file handle locks.',
    ],
    codeRefs: ['Backend/LiveAgent/audio_engine.py', 'Backend/TextToSpeech.py'],
  },
  {
    id: 'vision-screen',
    number: '04',
    title: 'Screen Capture & Visual Reasoning',
    kicker: 'High-FPS Local Preview, Token-Disciplined Upload',
    summary:
      'Sending raw 1080p desktop video to cloud models drains token budgets within seconds. F.R.I.D.A.Y. decouples local UI preview speed from vision model transmission.',
    technicalPoints: [
      'Per-Monitor V2 DPI-aware `mss.MSS()` captures BGRA memory buffers directly at 22–28 FPS for the local Qt preview drawer with `PrintWindow` fallback.',
      'Computes a tiny 96×54 green-channel luma proxy (`ensure_tiny_gray`) to gate idle uploads (`0.025` diff threshold, `0.35 FPS` active / `18s` keepalive).',
      'Encodes adaptive 768 px JPEG frames and attaches immediate fresh post-tool screenshots before returning `send_tool_response` to Gemini Live.',
    ],
    codeRefs: ['Backend/LiveAgent/screen_engine.py', 'LIVE_AGENT_HANDOFF.md'],
  },
  {
    id: 'planning',
    number: '05',
    title: 'Desktop Action Planning',
    kicker: 'Deterministic + LLM + VLM Coordinate Hybrid',
    summary:
      'Rather than forcing every simple command through slow vision round-trips, `FallbackGoalPlanner` pairs instant deterministic multi-step plans with structured Gemini Live tool declarations and offline VLM JSON planning.',
    technicalPoints: [
      'Recognizes compound commands (`Open Chrome and search...`, `Open 3 new tabs`, `Open Notepad and write...`) offline with zero API latency.',
      'Gemini Live exposes 16 typed `FunctionDeclaration` tools executed serially behind `_tool_exec_lock` so focus and clicks never race ahead of window launch.',
      'Normalized `0..1000` coordinate mapping (`frame_to_screen`) keeps visual clicks and `draw_strokes` trajectories resolution- and DPI-independent.',
    ],
    codeRefs: ['Backend/LiveAgent/gemini_live.py', 'Backend/Desktop.py'],
  },
  {
    id: 'uia-ocr',
    number: '06',
    title: 'Windows UI Automation & RapidOCR',
    kicker: 'Accessible Control Trees + Canvas Fallback',
    summary:
      'Pixel guessing alone is brittle when buttons move or DPI scaling shifts. F.R.I.D.A.Y. prioritizes native Windows accessibility semantics (`InvokePattern`, `ValuePattern`, `TextPattern`) and fuses `RapidOCR` where UIA exposes no child nodes.',
    technicalPoints: [
      'Persistent single COM STA `_UIAWorker` thread fixes `WinError -2147417850` (`RPC_E_CHANGED_MODE`) crashes caused by ad-hoc worker CoInitialize calls.',
      'Uses `AttachThreadInput` to bypass Windows foreground-lock restrictions and `os.startfile` fallback for UWP / MSIX apps like Windows 11 Paint (`mspaint.exe`).',
      'Click-through translucent Qt `ScreenHighlightOverlay` draws a glowing `#57ffe0` reticle around intended coordinates or UIA bounds before acting.',
    ],
    codeRefs: ['Backend/LiveAgent/control_engine.py', 'Frontend/LiveAgent/highlight_overlay.py'],
  },
  {
    id: 'hybrid-models',
    number: '07',
    title: 'Cloud & Offline Model Integration',
    kicker: 'Auto • Gemini • Offline • OpenAI • Groq',
    summary:
      'F.R.I.D.A.Y. never locks the user to a single vendor. Both the Live Desktop Agent (`LIVE_AGENT_ENGINE`) and main chat router (`FRIDAY_CHAT_PROVIDER`) switch seamlessly between cloud streaming and offline local execution.',
    technicalPoints: [
      'Supports Gemini Live (`v1beta` audio/video), Groq (`openai/gpt-oss-20b`, `llama-4-scout`, `whisper-large-v3-turbo`), OpenAI, Cohere Command R+, and Pollinations (`FLUX` + backup chat/audio).',
      'Direct GGUF metadata inspector (`parse_gguf_metadata`) reads model architecture headers in <2 ms and pairs matching `.mmproj` projectors cleanly by filename prefix.',
      'Detects standalone draft models (e.g. `dflash` speculative drafts) and warns rather than loading incomplete weights.',
    ],
    codeRefs: ['Backend/LiveAgent/local_llm.py', 'Backend/Brain/providers.py'],
  },
  {
    id: 'optimization-4gb',
    number: '08',
    title: 'Local Model Optimization (4 GB VRAM / 16 GB RAM)',
    kicker: 'Tuned for NVIDIA RTX 2050 + Qt Desktop Overhead',
    summary:
      'Running a local VLM alongside PyQt5, OpenCV, and Windows apps inside a 4 GB VRAM budget caused `60s` stalls and out-of-memory failures with naive offloading. F.R.I.D.A.Y. tunes `llama-server` explicitly for constrained hardware.',
    technicalPoints: [
      'Selects discrete Vulkan GPU dynamically via `--list-devices` and passes `-ngl auto --fit on --fit-target 384 --flash-attn on --cache-type-k q8_0 --cache-type-v q8_0`.',
      'Caps context window (`--ctx-size 2048` text / `4096` with mmproj) and disables chain-of-thought stalls (`--reasoning off --reasoning-budget 0`) so next-action JSON arrives quickly.',
      'Implements `_VisionContextFull` automatic retry at `576 px` JPEG + pruned UI context when dense desktops overflow local KV cache, guarded by a single `_inference_lock`.',
    ],
    codeRefs: ['Backend/LiveAgent/local_llm.py', 'LIVE_AGENT_HANDOFF.md'],
  },
  {
    id: 'memory',
    number: '09',
    title: 'Memory & Conversational Context',
    kicker: 'Explicit Privacy-First SQLite Store',
    summary:
      'Instead of silently ingesting raw chat transcripts into vector stores, `Backend/Memory/store.py` uses explicit SQLite commands stored locally in `Data/FridayMemory.sqlite3`.',
    technicalPoints: [
      'Explicit commands (`Remember my project is Friday`, `Call me...`, `Keep replies short`, `Reply in Hinglish`, `Plan: step1 then step2`) persist strictly bounded facts and 1–12 step checklists.',
      'Rejects accidental secret storage via regex scanning for API keys (`sk-`, `gsk_`, `AIza`), OTPs, passwords, and card patterns, with `PRAGMA secure_delete=ON`.',
      'Separates local memory answers cleanly from external cloud chat logs, sending only short explicit style/language preferences to LLM prompts.',
    ],
    codeRefs: ['Backend/Memory/store.py', 'Backend/Brain/__init__.py', 'Backend/Brain/README.md'],
  },
  {
    id: 'safety-interrupts',
    number: '10',
    title: 'Human Approval & Emergency Interruption',
    kicker: 'Supervised Agency by Design',
    summary:
      'Autonomous desktop control requires hard guardrails. F.R.I.D.A.Y. enforces three explicit operational modes, prompt-injection delimiters, consequential-action confirmation, and hardware-level kill switches.',
    technicalPoints: [
      '`Observe` restricts the engine strictly to read-only capture and inspection; `Assist` requires explicit click/voice approval; `Live` executes benign actions immediately while gating send/delete/buy/install/shell/credential steps.',
      'Blocks dangerous shortcuts (`Win+R`, `Alt+F4`, `Ctrl+Alt+Del`) and skips Windows UIA fields flagged with `CurrentIsPassword`.',
      '`EmergencyStopMonitor` polls `VK_F8` and double-`VK_ESCAPE` every 20 ms at the OS key-state level for sub-150 ms full stop + audio flush.',
    ],
    codeRefs: ['Backend/LiveAgent/safety.py', 'Backend/LiveAgent/executor.py'],
  },
  {
    id: 'challenges',
    number: '11',
    title: 'Technical Challenges & Engineering Fixes',
    kicker: 'Production Root-Causes Resolved',
    summary:
      'Recorded directly during iterative testing (`LIVE_AGENT_HANDOFF.md`) on Windows 10/11 1920×1080 @ 125% DPI and RTX 2050 hardware.',
    technicalPoints: [
      'COM Apartment Crash (`WinError -2147417850`): eliminated multi-threaded COM re-initialization by consolidating all UIA calls onto one persistent STA thread.',
      'MS Paint & Popup Blocking: MSIX Windows 11 Paint ran under `ApplicationFrameWindow` child processes; resolved via family-aware `_guard` + `os.startfile` launch.',
      'Qt + CTranslate2 `0xC0000005` Segfault: isolated `faster-whisper` and ONNX/Silero VAD inside a JSON-line stdio child worker whenever PyQt5 is loaded.',
      'Whisper Silence Hallucinations: gated silent laptop fans from triggering phantom phrases (`"Thanks for watching."`) via `peak >= 0.010`, `rms >= 0.0032`, and `no_speech_threshold`.',
    ],
    codeRefs: ['LIVE_AGENT_HANDOFF.md', 'Backend/LiveAgent/local_llm.py'],
  },
  {
    id: 'limitations',
    number: '12',
    title: 'Current Limitations & Roadmap',
    kicker: 'Transparent Scope & Next Engineering Steps',
    summary:
      'F.R.I.D.A.Y. is engineered transparently: platform OS protections and local GPU constraints define clear operational boundaries today.',
    technicalPoints: [
      'Windows UIPI blocks simulated cursor/keyboard injection into elevated Administrator windows or UAC prompts from a standard integrity desktop session.',
      'Password fields, payment pages, and remote REST mutations (`/api/` locked with HTTP 423 while Live Desktop is open) intentionally stay under manual user control.',
      'Dual-camera YOLOv8/InsightFace vision and LiveAgent UI automation run as separate subsystems rather than sharing a single camera/screen frame graph today.',
    ],
    codeRefs: ['README.md', 'LIVE_AGENT_HANDOFF.md', 'Backend/RemoteServer.py'],
  },
];

export const implementationMatrix: {
  status: ImplementationStatus;
  headline: string;
  items: { title: string; detail: string; module: string }[];
}[] = [
  {
    status: 'Implemented',
    headline: 'Built, integrated & exercised in codebase + test suite',
    items: [
      {
        title: 'Live Desktop Overlay & 25 FPS Screen Engine',
        detail: 'Frameless PyQt5 Skydive HUD, mss/PrintWindow capture, numpy diff gating, cyan ScreenHighlightOverlay.',
        module: 'Frontend/LiveDesktop.py · screen_engine.py',
      },
      {
        title: 'Gemini Live WebSocket + Fallback Multi-Engine',
        detail: 'Bi-directional audio/video streaming, serialized tool execution, Qwen3.5/GUI-Owl GGUF via Vulkan llama-server, Ollama, OpenAI, Groq.',
        module: 'gemini_live.py · local_llm.py',
      },
      {
        title: 'Windows UIA + RapidOCR + SendInput + draw_strokes',
        detail: 'Persistent STA UIA worker, MSIX app launching, Unicode typing, multi-point curve drawing with canvas pixel check.',
        module: 'control_engine.py · WindowsDesktop.py',
      },
      {
        title: 'Speech Pipeline & Echo-Isolated Barge-In',
        detail: 'Groq Whisper, Devanagari-to-Hinglish transliteration, isolated faster-whisper worker, Edge Neural TTS + PyAudio tail gating.',
        module: 'SpeechToText.py · TextToSpeech.py · audio_engine.py',
      },
      {
        title: 'Safety Modes, Prompt Guards & F8 Kill Switch',
        detail: 'Observe/Assist/Live scopes, untrusted screen text wrappers, consequential confirmations, global F8/Esc×2 monitor.',
        module: 'safety.py · executor.py',
      },
      {
        title: 'Local SQLite Memory, Vision Process, Remote HUD & SpaceAPI',
        detail: 'Explicit facts/checklists DB, YOLOv8 tracking + InsightFace face enrollment, Flask HTTPS mobile HUD, NASA/JWST/ISS/OSRM feeds.',
        module: 'Memory/store.py · camera.py · RemoteServer.py · SpaceAPI.py',
      },
    ],
  },
  {
    status: 'Experimental',
    headline: 'Implemented modules with environment / hardware dependencies',
    items: [
      {
        title: 'Body & Hand Gesture Interpreter',
        detail: 'Angle-based volume/stop/screenshot gesture logic exists in Backend/gesture_logic.py; camera import expects Backend on sys.path and hand-pose weights present.',
        module: 'Backend/gesture_logic.py · Backend/camera.py',
      },
      {
        title: 'Hologram IPC & Standalone Tesseract Image Utility',
        detail: 'HologramObject.data state hook and Tesseract OCR translator helper exist as standalone utilities alongside primary RapidOCR/YOLO pipelines.',
        module: 'Backend/ImageRecognition.py · Backend/camera.py',
      },
      {
        title: 'Local VLM Visual Coordinate Precision on 4 GB VRAM',
        detail: 'Functional when Qwen/GUI-Owl GGUF + matching .mmproj files are supplied locally; complex desktops auto-downscale to 576 px when context saturates.',
        module: 'Backend/LiveAgent/local_llm.py',
      },
    ],
  },
  {
    status: 'Planned',
    headline: 'Documented next-stage engineering directions',
    items: [
      {
        title: 'Multi-Monitor Coordinated Targeting',
        detail: 'Extend primary Monitor 1 and single-HWND scoping into seamless multi-display span selection.',
        module: 'Roadmap · screen_engine.py',
      },
      {
        title: 'Unified Vision & Live Desktop Memory Bridge',
        detail: 'Allow real-time Live Desktop plans and YOLOv8/InsightFace scene context to share structured SQLite memory state directly.',
        module: 'Roadmap · Memory + LiveAgent',
      },
      {
        title: 'Hardened Remote Relay Beyond Local Wi-Fi',
        detail: 'Replace ad-hoc ngrok HTTP tunneling with persistent authenticated relay transport for off-network mobile control.',
        module: 'Roadmap · RemoteServer.py',
      },
    ],
  },
];

export const featureCategories: FeatureCategoryGroup[] = [
  {
    id: 'voice',
    name: 'Voice Intelligence',
    tagline: 'Bilingual Hinglish understanding, echo-isolated speech, and natural barge-in.',
    previewType: 'voice',
    features: [
      {
        name: 'Groq Whisper + Phonetic Hinglish',
        module: 'Backend/SpeechToText.py',
        status: 'Implemented',
        summary: 'Transcribes English and conversational Hindi/Hinglish into clean Roman script using Groq whisper-large-v3-turbo plus Devanagari transliteration.',
        specs: ['en-IN conditioning prompt', 'Unicode 0900–097F mapper', 'Hallucination loop filter'],
      },
      {
        name: 'Echo-Isolated Full-Duplex Barge-In',
        module: 'LiveAgent/audio_engine.py · TextToSpeech.py',
        status: 'Implemented',
        summary: 'Distinguishes speaker output tail from sustained user speech so saying “Wait”, “Stop”, or “Actually make it shorter” halts TTS cleanly.',
        specs: ['16 kHz in / 24 kHz out', 'Adaptive noise floor', '<10 ms queue flush'],
      },
      {
        name: 'Edge Neural TTS + Multi-Stage Failover',
        module: 'Backend/TextToSpeech.py',
        status: 'Implemented',
        summary: 'Synthesizes crisp voice output via Edge Neural (en-US-JennyNeural) with automatic fallback to Pollinations Audio and offline SAPI5 pyttsx3.',
        specs: ['Markdown speech stripper', 'pygame mixer unload lock fix', 'Offline pyttsx3 net'],
      },
    ],
  },
  {
    id: 'control',
    name: 'Desktop Control',
    tagline: 'Native Windows automation powered by UIA trees, OCR, and UTF-16LE input.',
    previewType: 'control',
    features: [
      {
        name: 'Persistent STA Windows UI Automation',
        module: 'LiveAgent/control_engine.py',
        status: 'Implemented',
        summary: 'Inspects buttons, menus, tabs, edits, and documents cleanly from a dedicated COM STA thread without threading crashes.',
        specs: ['InvokePattern / ValuePattern', 'Password field skip', '0.85 s bounds cache'],
      },
      {
        name: 'RapidOCR Grounding & Cyan Target Overlay',
        module: 'control_engine.py · highlight_overlay.py',
        status: 'Implemented',
        summary: 'Locates unlabelled UI targets visually on web pages or canvases and previews a click-through glowing #57ffe0 reticle on screen.',
        specs: ['Normalized 0..1000 grid', 'DPI-scaled QWidget overlay', 'Post-action diff verify'],
      },
      {
        name: 'Smooth Curve Drawing (draw_strokes) & MSIX Apps',
        module: 'control_engine.py · executor.py',
        status: 'Implemented',
        summary: 'Launches Win32 & Microsoft Store apps (Chrome, Notepad, MS Paint) and draws multi-point vector paths with canvas pixel verification.',
        specs: ['os.startfile MSIX launch', 'AttachThreadInput focus', 'LEFTUP safety cleanup'],
      },
    ],
  },
  {
    id: 'vision',
    name: 'Computer Vision',
    tagline: 'Real-time webcam perception, person tracking, and local biometric learning.',
    previewType: 'vision',
    features: [
      {
        name: 'YOLOv8 Person Headcount & Object Tracking',
        module: 'Backend/camera.py',
        status: 'Implemented',
        summary: 'Detects objects and assigns persistent tracking IDs across webcam or mobile camera frames via ultralytics YOLOv8n.',
        specs: ['unique_people_ids counter', 'CUDA / CPU auto select', 'TCP 127.0.0.1:5005 stream'],
      },
      {
        name: 'InsightFace On-The-Fly Enrollment',
        module: 'Backend/camera.py',
        status: 'Implemented',
        summary: 'Uses buffalo_l 512-dimensional embeddings to verify enrolled faces and lets voice command “learn face <name>” save new identities locally.',
        specs: ['ArcFace w600k_r50', '0.45 cosine threshold', 'DirectShow multi-cam switch'],
      },
      {
        name: 'Body & Hand Gesture Recognition',
        module: 'Backend/gesture_logic.py',
        status: 'Experimental',
        summary: 'Computes arm and finger joint angles from pose keypoints for touchless palm STOP, victory SCREENSHOT, and thumb CONFIRM gestures.',
        specs: ['150° extension angle rules', 'YOLO pose + hand pose', 'Requires sys.path & weights'],
      },
    ],
  },
  {
    id: 'genai',
    name: 'Generative AI',
    tagline: 'Conversational reasoning, document composition, and concurrent image synthesis.',
    previewType: 'genai',
    features: [
      {
        name: 'Concurrent FLUX & SDXL Image Generation',
        module: 'Backend/ImageGeneration.py · PollinationsAI.py',
        status: 'Implemented',
        summary: 'Generates two stylized image variants concurrently via ThreadPoolExecutor using Pollinations FLUX with Hugging Face SDXL fallback.',
        specs: ['IPC ImageGeneration.data queue', '1024×1024 seed variation', 'Auto Pillow preview'],
      },
      {
        name: 'Conversational Writing & Live Steering',
        module: 'Backend/Automation.py · executor.py',
        status: 'Implemented',
        summary: 'Drafts structured notes, poems, and introductions directly into Notepad and rewrites or shortens drafts mid-task when interrupted.',
        specs: ['Plain-text prompt framing', 'Ctrl+A clean replacement', 'ChatLog 12-turn context'],
      },
      {
        name: 'Realtime Web Search Synthesis',
        module: 'Backend/RealtimeSearchEngine.py',
        status: 'Implemented',
        summary: 'Fetches current DuckDuckGo results across regional queries and synthesizes spoken answers matching English or Hinglish input.',
        specs: ['Top-8 context window', 'Temporal date injection', 'Temperature 0.4 grounding'],
      },
    ],
  },
  {
    id: 'memory',
    name: 'Personal Memory',
    tagline: 'Explicit, inspectable SQLite memory and checklists that keep secrets out.',
    previewType: 'memory',
    features: [
      {
        name: 'Explicit Local Fact Store',
        module: 'Backend/Memory/store.py · Backend/Brain',
        status: 'Implemented',
        summary: 'Stores and recalls user-declared facts, nickname preferences, brevity choices, and Hinglish language settings in Data/FridayMemory.sqlite3.',
        specs: ['No passive log scraping', 'PRAGMA secure_delete=ON', 'Regex secret/key filter'],
      },
      {
        name: 'Resumable Task Checklists',
        module: 'Backend/Memory/store.py',
        status: 'Implemented',
        summary: 'Creates 1–12 step plans via “Plan: ...” and tracks progress with “Next step”, “Step done”, and “Undo step”.',
        specs: ['Never triggers UI clicks', 'Protected unfinished overwrite', 'Local HUD responses'],
      },
    ],
  },
  {
    id: 'mobile',
    name: 'Mobile Integration',
    tagline: 'Control the desktop, scan objects, and stream GPS from any phone browser.',
    previewType: 'mobile',
    features: [
      {
        name: 'Flask HTTPS Mobile Command HUD',
        module: 'Backend/RemoteServer.py · Frontend/remote/',
        status: 'Implemented',
        summary: 'Serves a dark sci-fi mobile web dashboard protected by REMOTE_TOKEN Bearer auth (plus HTTP 423 pause guard during active Live Desktop sessions).',
        specs: ['ad-hoc SSL WebRTC ready', 'Live screenshot preview', 'Base64 TTS voice playback'],
      },
      {
        name: 'Phone Camera YOLOv8 Scanner & GPS Navigation',
        module: 'RemoteServer.py · NavigationService.py',
        status: 'Implemented',
        summary: 'Captures smartphone camera frames for remote object narration and streams mobile GPS coordinates into OSRM driving route + weather synthesis.',
        specs: ['/api/camera/analyze', 'OSRM + Nominatim geocoding', 'Open-Meteo destination forecast'],
      },
    ],
  },
  {
    id: 'system',
    name: 'System Automation',
    tagline: 'Windows utilities, YouTube media streaming, PDF reading, and deep space telemetry.',
    previewType: 'system',
    features: [
      {
        name: 'OS Hardware, App & Media Automation',
        module: 'Backend/Automation.py',
        status: 'Implemented',
        summary: 'Launches/closes apps via AppOpener, adjusts system volume/mute/brightness, captures screenshots, locks workstation, and plays YouTube tracks.',
        specs: ['pycaw / WMI brightness', 'pywhatkit media launch', 'PDF extractor & notes'],
      },
      {
        name: 'NASA APOD, JWST, Asteroids & Launch Autopilot',
        module: 'Backend/SpaceAPI.py · Scheduler.py',
        status: 'Implemented',
        summary: 'Monitors ISS overhead distance, tracks NEO asteroids, pulls JWST/Hubble imagery, sets daily NASA wallpapers, and opens rocket launch streams.',
        specs: ['NASA APOD & NeoWs', 'ISS 500 km overhead alert', 'T-5 min launch autopilot'],
      },
    ],
  },
  {
    id: 'engines',
    name: 'AI Engines',
    tagline: 'Modular cloud + offline model switching engineered for flexibility and cost control.',
    previewType: 'engines',
    features: [
      {
        name: 'Gemini Live Native Multimodal Transport',
        module: 'Backend/LiveAgent/gemini_live.py',
        status: 'Implemented',
        summary: 'Persistent google-genai v1beta WebSocket session with compressed screen sharing, native voice synthesis, and UsageTracker budget enforcement.',
        specs: ['Context compression', 'Session resumption', 'Token & USD safety cap'],
      },
      {
        name: 'Offline Vulkan GGUF & Faster-Whisper Stack',
        module: 'Backend/LiveAgent/local_llm.py',
        status: 'Implemented',
        summary: 'Runs local quantized models (Qwen3.5-4B, GUI-Owl-1.5-2B) and INT8 faster-whisper STT completely offline inside 4 GB VRAM budgets.',
        specs: ['Vulkan --fit on 384 MB', 'mmproj VLM pairing', 'Zero external telemetry'],
      },
      {
        name: 'Multi-Provider Chat Router',
        module: 'Backend/Brain/providers.py · Chatbot.py',
        status: 'Implemented',
        summary: 'Configurable text adapter (auto, groq, gemini, openai, pollinations) with Cohere DMM routing and silent credential error scrubbing.',
        specs: ['FRIDAY_CHAT_PROVIDER env', 'Brain status diagnostic', 'Zero-secret log policy'],
      },
    ],
  },
];
