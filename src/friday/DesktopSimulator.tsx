import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VoiceWaveform, type CoreStatus } from './IntelligenceCore';
import { useReducedMotionPref } from '../hooks/useMedia';

type AppId = 'chrome' | 'notepad' | 'paint' | 'vision' | 'music' | 'dashboard';
type SafetyMode = 'live' | 'assist' | 'observe';

interface LogEntry {
  id: number;
  time: string;
  tag: 'LISTENING' | 'THINKING' | 'UIA/OCR' | 'EXECUTING' | 'VERIFYING' | 'SAFETY' | 'DONE';
  message: string;
}

interface HighlightTarget {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

const EXAMPLE_COMMANDS = [
  'Open Chrome.',
  'Search for artificial intelligence.',
  'Open Notepad and write a poem.',
  'Draw a mountain landscape.',
  'Summarize my screen.',
  'Detect objects.',
  'Play music.',
  'Show the system dashboard.',
];

const POEM_FULL = `Silicon whispers in the midnight hum,
Patterns awakening before the dawn has come.
Lines of logic weave what vision sees—
From scattered pixels into symphonies.

Through glass and voice, a quiet partner stands,
Turning human thought to action under steady hands.`;

const POEM_SHORT = `Silicon whispers turn thought into motion—
From screen and voice, a quiet partner stands.`;

const AI_INTRO_FULL = `Introduction to Artificial Intelligence

Artificial Intelligence enables software systems to perceive multimodal inputs, reason over context, and execute multi-step workflows across digital tools.

Modern desktop agents pair real-time language models with UI Automation and computer vision under explicit human supervision.`;

const AI_INTRO_SHORT = `Artificial Intelligence enables systems to perceive context, reason clearly, and execute safe actions under human supervision.`;

const MOUNTAIN_PATHS: { d: string; stroke: string; fill?: string; width: number; label: string; tip: [number, number] }[] = [
  {
    label: 'horizon ridge',
    d: 'M 20 148 L 88 86 L 146 116 L 214 66 L 284 128 L 352 94 L 386 148 Z',
    stroke: '#38bdf8',
    fill: 'rgba(14, 116, 144, 0.22)',
    width: 2.2,
    tip: [60, 52],
  },
  {
    label: 'alpine summit',
    d: 'M 46 168 L 128 58 L 194 134 L 254 44 L 334 168 Z',
    stroke: '#7be9ff',
    fill: 'rgba(56, 232, 255, 0.14)',
    width: 2.8,
    tip: [54, 48],
  },
  {
    label: 'sunlight crest',
    d: 'M 254 44 L 236 78 L 258 72 L 274 84 Z',
    stroke: '#e0faff',
    fill: 'rgba(224, 250, 255, 0.68)',
    width: 1.8,
    tip: [58, 42],
  },
  {
    label: 'rising sun',
    d: 'M 326 42 A 18 18 0 1 1 325.9 41.9',
    stroke: '#fbbf24',
    fill: 'rgba(251, 191, 36, 0.26)',
    width: 2.4,
    tip: [68, 38],
  },
  {
    label: 'pine silhouettes',
    d: 'M 44 168 L 54 142 L 64 168 M 74 168 L 86 134 L 98 168 M 304 168 L 316 138 L 328 168 M 338 168 L 348 144 L 358 168',
    stroke: '#34d399',
    width: 2.3,
    tip: [48, 62],
  },
  {
    label: 'water reflection',
    d: 'M 24 180 H 376 M 78 192 H 322 M 120 204 H 284',
    stroke: '#57ffe0',
    width: 2,
    tip: [52, 68],
  },
];

function nowStamp() {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

/** Optional soft WebAudio chord preview for "Play music." without external audio files. */
function useSynthPlayer() {
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const [muted, setMuted] = useState(false);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    stop();
    if (muted) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();

      const chords = [
        [220, 277.18, 329.63],
        [196, 246.94, 293.66],
        [174.61, 220, 261.63],
        [164.81, 246.94, 329.63],
      ];
      let step = 0;

      const playChord = () => {
        if (!ctxRef.current) return;
        const t = ctx.currentTime;
        const notes = chords[step % chords.length];
        step += 1;
        notes.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.exponentialRampToValueAtTime(0.018, t + 0.25);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 1.55);
        });
      };

      playChord();
      timerRef.current = window.setInterval(playChord, 1600);
    } catch {
      /* browser audio autoplay blocked or unsupported; visual player still runs cleanly */
    }
  }, [muted, stop]);

  useEffect(() => {
    if (muted) stop();
  }, [muted, stop]);

  useEffect(() => () => {
    stop();
    try {
      void ctxRef.current?.close();
    } catch {
      /* ignore */
    }
  }, [stop]);

  return { start, stop, muted, setMuted };
}

export default function DesktopSimulator() {
  const reduced = useReducedMotionPref();
  const synth = useSynthPlayer();

  // Desktop environment state
  const [openApps, setOpenApps] = useState<AppId[]>([]);
  const [focusedApp, setFocusedApp] = useState<AppId | null>(null);
  const [safetyMode, setSafetyMode] = useState<SafetyMode>('live');
  const [agentStatus, setAgentStatus] = useState<CoreStatus>('OBSERVING');
  const [hudMessage, setHudMessage] = useState('Click any example command or type an instruction below.');
  const [commandInput, setCommandInput] = useState('');
  const [lastCommand, setLastCommand] = useState('Open Chrome.');

  // App states
  const [chromeUrl, setChromeUrl] = useState('about:blank');
  const [chromeSearchQuery, setChromeSearchQuery] = useState('');
  const [chromeSearched, setChromeSearched] = useState(false);

  const [notepadText, setNotepadText] = useState('');
  const [notepadKind, setNotepadKind] = useState<'poem' | 'ai'>('poem');

  const [paintStrokes, setPaintStrokes] = useState(0);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [visionActive, setVisionActive] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(68);
  const [brightness, setBrightness] = useState(92);

  // Cursor & Overlay state
  const [cursor, setCursor] = useState({ x: 80, y: 74, clicking: false, visible: false });
  const [highlight, setHighlight] = useState<HighlightTarget | null>(null);

  // Execution & Control state
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [pendingPerm, setPendingPerm] = useState<{ label: string } | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 1, time: nowStamp(), tag: 'DONE', message: 'Deterministic client simulator ready. Local computer, webcam & mic are never accessed.' },
  ]);

  const memoryRef = useRef<Record<string, string>>({
    project: 'F.R.I.D.A.Y.',
    language: 'English / Hinglish',
  });

  // Cancellation and pause orchestration refs
  const runIdRef = useRef(0);
  const pausedRef = useRef(false);
  const permResolveRef = useRef<((ok: boolean) => void) | null>(null);

  const addLog = useCallback((tag: LogEntry['tag'], message: string) => {
    setLogs((prev) => [{ id: Date.now() + Math.random(), time: nowStamp(), tag, message }, ...prev].slice(0, 40));
  }, []);

  const sleepCancellable = useCallback(async (ms: number, myRunId: number) => {
    const start = performance.now();
    let elapsed = 0;
    let last = start;
    while (elapsed < ms) {
      if (runIdRef.current !== myRunId) throw new Error('CANCELLED');
      if (!pausedRef.current) {
        const now = performance.now();
        elapsed += now - last;
        last = now;
      } else {
        last = performance.now();
      }
      await new Promise((r) => window.setTimeout(r, 40));
    }
    if (runIdRef.current !== myRunId) throw new Error('CANCELLED');
  }, []);

  const requireApproval = useCallback(
    async (actionLabel: string, mutating: boolean, target: HighlightTarget | null, myRunId: number) => {
      if (target) setHighlight(target);
      if (mutating && safetyMode === 'observe') {
        addLog('SAFETY', `Blocked "${actionLabel}" — OBSERVE mode is read-only.`);
        setHudMessage('OBSERVE mode active: only screen inspection is permitted. Switch to LIVE or ASSIST to run actions.');
        setAgentStatus('PAUSED');
        throw new Error('BLOCKED_OBSERVE');
      }
      if (mutating && safetyMode === 'assist') {
        setAgentStatus('PAUSED');
        setHudMessage(`ASSIST approval required: ${actionLabel}`);
        addLog('SAFETY', `Waiting for user permission: ${actionLabel}`);
        const ok = await new Promise<boolean>((resolve) => {
          permResolveRef.current = resolve;
          setPendingPerm({ label: actionLabel });
        });
        permResolveRef.current = null;
        setPendingPerm(null);
        if (runIdRef.current !== myRunId) throw new Error('CANCELLED');
        if (!ok) {
          addLog('SAFETY', `User rejected: ${actionLabel}`);
          setHudMessage('Action declined by user.');
          throw new Error('REJECTED');
        }
        addLog('SAFETY', `Approved: ${actionLabel}`);
      }
    },
    [addLog, safetyMode],
  );

  const openWindow = useCallback((app: AppId) => {
    setOpenApps((prev) => (prev.includes(app) ? prev : [...prev, app]));
    setFocusedApp(app);
  }, []);

  const moveClick = useCallback(
    async (x: number, y: number, label: string, box: HighlightTarget, myRunId: number) => {
      setCursor({ x, y, clicking: false, visible: true });
      setHighlight(box);
      addLog('UIA/OCR', `Target grounded → ${label}`);
      await sleepCancellable(reduced ? 120 : 420, myRunId);
      setCursor({ x, y, clicking: true, visible: true });
      await sleepCancellable(150, myRunId);
      setCursor({ x, y, clicking: false, visible: true });
    },
    [addLog, reduced, sleepCancellable],
  );

  const resetDesktop = useCallback(() => {
    runIdRef.current += 1;
    pausedRef.current = false;
    permResolveRef.current?.(false);
    permResolveRef.current = null;
    setPendingPerm(null);
    setIsRunning(false);
    setIsPaused(false);
    setOpenApps([]);
    setFocusedApp(null);
    setChromeUrl('about:blank');
    setChromeSearchQuery('');
    setChromeSearched(false);
    setNotepadText('');
    setPaintStrokes(0);
    setOcrScanning(false);
    setVisionActive(false);
    setMusicPlaying(false);
    synth.stop();
    setHighlight(null);
    setCursor((c) => ({ ...c, visible: false, clicking: false }));
    setAgentStatus('OBSERVING');
    setHudMessage('Workspace reset. Ready for your next command.');
    addLog('DONE', 'Simulated Windows workspace reset cleanly.');
  }, [addLog, synth]);

  const stopExecution = useCallback(
    (reason = 'Halted immediately (F8 Emergency Interrupt).') => {
      runIdRef.current += 1;
      pausedRef.current = false;
      permResolveRef.current?.(false);
      permResolveRef.current = null;
      setPendingPerm(null);
      setIsRunning(false);
      setIsPaused(false);
      setOcrScanning(false);
      setHighlight(null);
      setCursor((c) => ({ ...c, clicking: false }));
      synth.stop();
      setMusicPlaying(false);
      setAgentStatus('PAUSED');
      setHudMessage(reason);
      addLog('SAFETY', reason);
    },
    [addLog, synth],
  );

  const togglePause = useCallback(() => {
    if (!isRunning) return;
    pausedRef.current = !pausedRef.current;
    setIsPaused(pausedRef.current);
    setAgentStatus(pausedRef.current ? 'PAUSED' : 'EXECUTING');
    addLog('SAFETY', pausedRef.current ? 'Execution paused by user.' : 'Execution resumed.');
  }, [addLog, isRunning]);

  // Global keyboard shortcut: F8 simulates hardware emergency halt inside simulator section
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F8') {
        e.preventDefault();
        stopExecution('Global F8 hotkey triggered — execution halted.');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stopExecution]);

  const runCommand = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      const low = text.toLowerCase().replace(/[.!?]+$/, '').trim();

      // Immediate steering / control commands
      if (low === 'stop' || low === 'wait' || low === 'abort' || low === 'cancel') {
        stopExecution('Voice/text interrupt: execution stopped cleanly.');
        return;
      }
      if (low === 'pause') {
        if (isRunning && !pausedRef.current) togglePause();
        return;
      }
      if (low === 'continue' || low === 'resume') {
        if (isRunning && pausedRef.current) togglePause();
        return;
      }
      if (low === 'reset' || low === 'clear') {
        resetDesktop();
        return;
      }

      // Start fresh cancellable execution run
      runIdRef.current += 1;
      const myId = runIdRef.current;
      pausedRef.current = false;
      permResolveRef.current?.(false);
      permResolveRef.current = null;
      setPendingPerm(null);
      setIsPaused(false);
      setIsRunning(true);
      setLastCommand(text);
      setAgentStatus('LISTENING');
      setHudMessage(`Command received: “${text}”`);
      addLog('LISTENING', `Heard instruction: "${text}"`);

      try {
        await sleepCancellable(reduced ? 80 : 320, myId);
        setAgentStatus('THINKING');

        // Local memory demo
        const rememberMatch = text.match(/^remember\s+(?:that\s+)?(?:my\s+)?(.+?)\s+(?:is|=)\s+(.+)$/i);
        if (rememberMatch) {
          const k = rememberMatch[1].trim().toLowerCase();
          const v = rememberMatch[2].trim();
          memoryRef.current[k] = v;
          addLog('EXECUTING', `SQLite Memory: saved "${k}" = "${v}" (simulated)`);
          setHudMessage(`Saved local memory: ${k} → ${v}`);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }
        const recallMatch = text.match(/^recall\s+(.+)$/i);
        if (recallMatch) {
          const k = recallMatch[1].trim().toLowerCase();
          const val = memoryRef.current[k];
          addLog('VERIFYING', val ? `Recalled "${k}": ${val}` : `No memory stored under "${k}"`);
          setHudMessage(val ? `Memory lookup: ${k} is ${val}.` : `No simulated memory found for "${k}".`);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // Amendment / conversational steering ("Actually, make it shorter")
        if (low.includes('shorter') || low.includes('condense') || low.includes('actually')) {
          addLog('THINKING', 'Conversational steering detected — interrupting prior draft context.');
          await requireApproval(
            'Select all & shorten Notepad draft',
            true,
            { x: 10, y: 12, w: 56, h: 64, label: 'UIA: Notepad Document' },
            myId,
          );
          openWindow('notepad');
          setAgentStatus('EXECUTING');
          setHudMessage('Interrupting previous draft — condensing text now.');
          await sleepCancellable(280, myId);
          const concise = notepadKind === 'ai' ? AI_INTRO_SHORT : POEM_SHORT;
          setNotepadText('');
          for (let i = 1; i <= concise.length; i += 4) {
            setNotepadText(concise.slice(0, i));
            await sleepCancellable(reduced ? 5 : 22, myId);
          }
          setNotepadText(concise);
          setHighlight(null);
          setAgentStatus('VERIFYING');
          addLog('VERIFYING', 'Verified condensed draft in Notepad (CTRL+A → rewrite complete).');
          setHudMessage('Updated document — condensed as requested.');
          await sleepCancellable(220, myId);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // 1. Open Chrome
        if (low === 'open chrome' || low === 'open browser' || low === 'launch chrome') {
          addLog('THINKING', 'Planned: open_application("chrome") → verify window handle.');
          await requireApproval('Launch Google Chrome', true, { x: 28, y: 90, w: 6, h: 8, label: 'Taskbar: Chrome' }, myId);
          setAgentStatus('EXECUTING');
          await moveClick(31, 94, 'Taskbar Chrome Icon', { x: 28, y: 90, w: 6, h: 8, label: 'Taskbar: Chrome' }, myId);
          openWindow('chrome');
          setChromeUrl('https://www.google.com');
          setChromeSearchQuery('');
          setChromeSearched(false);
          setHighlight(null);
          setAgentStatus('VERIFYING');
          addLog('VERIFYING', 'Chrome HWND focused and ready.');
          setHudMessage('Google Chrome is open.');
          await sleepCancellable(220, myId);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // 2. Search for artificial intelligence
        if (low.includes('search') || low.includes('google') || low.includes('latest developments')) {
          const query =
            low.includes('artificial intelligence') || low === 'search'
              ? 'latest developments in artificial intelligence'
              : text.replace(/^(?:open chrome and |open browser and )?(?:search for |google search |google )/i, '').trim() ||
                'artificial intelligence';

          addLog('THINKING', `Planned 3 steps: focus Chrome → type query → verify SERP.`);
          await requireApproval(`Search web for "${query}"`, true, { x: 18, y: 15, w: 46, h: 8, label: 'UIA: Address Bar' }, myId);
          setAgentStatus('EXECUTING');
          if (!openApps.includes('chrome')) {
            await moveClick(31, 94, 'Taskbar Chrome', { x: 28, y: 90, w: 6, h: 8, label: 'Launch Chrome' }, myId);
            openWindow('chrome');
            await sleepCancellable(250, myId);
          } else {
            openWindow('chrome');
          }

          await moveClick(38, 19, 'Chrome Search Input', { x: 16, y: 14, w: 46, h: 8, label: 'UIA: Search Edit' }, myId);
          setChromeSearched(false);
          setChromeUrl('https://www.google.com/search?q=' + encodeURIComponent(query));
          for (let i = 1; i <= query.length; i += 2) {
            setChromeSearchQuery(query.slice(0, i));
            await sleepCancellable(reduced ? 5 : 28, myId);
          }
          setChromeSearchQuery(query);
          await sleepCancellable(180, myId);
          setChromeSearched(true);
          setHighlight(null);
          setAgentStatus('VERIFYING');
          addLog('VERIFYING', `Search results rendered for "${query}".`);
          setHudMessage(`Loaded AI research & latest developments for "${query}".`);
          await sleepCancellable(220, myId);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // 3. Open Notepad and write a poem (or intro)
        if (low.includes('notepad') || low.includes('poem') || low.includes('write')) {
          const isAiIntro = low.includes('intro') || low.includes('artificial intelligence');
          const content = isAiIntro ? AI_INTRO_FULL : POEM_FULL;
          setNotepadKind(isAiIntro ? 'ai' : 'poem');

          addLog('THINKING', 'Planned: open_application("notepad") → inspect UIA Document → SendInput UTF-16LE.');
          await requireApproval('Open Notepad & type generated text', true, { x: 35, y: 90, w: 6, h: 8, label: 'Taskbar: Notepad' }, myId);
          setAgentStatus('EXECUTING');
          await moveClick(38, 94, 'Taskbar Notepad Icon', { x: 35, y: 90, w: 6, h: 8, label: 'Open Notepad' }, myId);
          openWindow('notepad');
          setNotepadText('');
          await moveClick(32, 36, 'Notepad Text Editor', { x: 10, y: 15, w: 56, h: 60, label: 'UIA: Text Editor' }, myId);
          setHighlight(null);
          setHudMessage('Typing into Notepad... (Try typing "Actually, make it shorter")');
          for (let i = 1; i <= content.length; i += 3) {
            setNotepadText(content.slice(0, i));
            await sleepCancellable(reduced ? 5 : 22, myId);
          }
          setNotepadText(content);
          setAgentStatus('VERIFYING');
          addLog('VERIFYING', `verify_text passed (${content.length} chars confirmed via ValuePattern).`);
          setHudMessage('Document written in Notepad. Try clicking "Interrupt: Shorter"!');
          await sleepCancellable(240, myId);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // 4. Draw a mountain landscape
        if (low.includes('draw') || low.includes('paint') || low.includes('mountain') || low.includes('landscape')) {
          addLog('THINKING', 'Planned: open MS Paint → calibrate 0..1000 canvas grid → execute draw_strokes.');
          await requireApproval('Open Paint & execute draw_strokes canvas paths', true, { x: 42, y: 90, w: 6, h: 8, label: 'MSIX: mspaint.exe' }, myId);
          setAgentStatus('EXECUTING');
          await moveClick(45, 94, 'Taskbar Paint Icon', { x: 42, y: 90, w: 6, h: 8, label: 'Launch Paint' }, myId);
          openWindow('paint');
          setPaintStrokes(0);
          await sleepCancellable(280, myId);
          setHudMessage('Drawing mountain landscape stroke by stroke...');

          for (let s = 1; s <= MOUNTAIN_PATHS.length; s += 1) {
            const path = MOUNTAIN_PATHS[s - 1];
            setHighlight({ x: 14, y: 24, w: 52, h: 50, label: `draw_strokes: ${path.label}` });
            setCursor({ x: path.tip[0], y: path.tip[1], clicking: true, visible: true });
            addLog('EXECUTING', `draw_strokes [${s}/${MOUNTAIN_PATHS.length}]: ${path.label}`);
            setPaintStrokes(s);
            await sleepCancellable(reduced ? 90 : 480, myId);
          }
          setCursor((c) => ({ ...c, clicking: false }));
          setHighlight(null);
          setAgentStatus('VERIFYING');
          addLog('VERIFYING', 'Canvas pixel diff verified across bounding region.');
          setHudMessage('Mountain landscape artwork completed on Paint canvas.');
          await sleepCancellable(220, myId);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // 5. Summarize my screen (read-only allowed even in Observe!)
        if (low.includes('summarize') || low.includes('read screen') || low.includes("what's on my screen")) {
          addLog('THINKING', 'Capturing simulated active frame → UIA tree + RapidOCR visual grounding.');
          setAgentStatus('OBSERVING');
          setOcrScanning(true);
          setHighlight({ x: 6, y: 8, w: 62, h: 78, label: 'Screen Engine: Capturing Active Surface' });
          await sleepCancellable(reduced ? 150 : 700, myId);

          const activeLabel = focusedApp
            ? {
                chrome: 'Chrome Browser displaying AI news (multimodal agents, on-device GGUF models, UI automation)',
                notepad: notepadText ? `Notepad editor containing: "${notepadText.slice(0, 68).replace(/\n/g, ' ')}..."` : 'Empty Notepad document ready for composition',
                paint: `MS Paint canvas with ${paintStrokes} rendered vector strokes of a mountain landscape`,
                vision: 'Vision HUD displaying synthetic studio scene with YOLOv8 person & workspace detections',
                music: 'Desktop Media Player streaming synthesized ambient playback',
                dashboard: 'F.R.I.D.A.Y. System & Space Telemetry HUD (volume, brightness, APOD & ISS status)',
              }[focusedApp]
            : 'Windows 11 desktop with taskbar launchers and floating F.R.I.D.A.Y. Live overlay';

          addLog('UIA/OCR', `Grounded ${openApps.length || 1} visible surface(s) via UIA + RapidOCR.`);
          await sleepCancellable(reduced ? 150 : 650, myId);
          setOcrScanning(false);
          setHighlight(null);
          setAgentStatus('VERIFYING');
          const summaryMsg = `Screen Summary: You are viewing ${activeLabel}. All UI controls wrapped safely as untrusted screen data.`;
          addLog('DONE', summaryMsg);
          setHudMessage(summaryMsg);
          await sleepCancellable(200, myId);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // 6. Detect objects
        if (low.includes('detect') || low.includes('object') || low.includes('vision') || low.includes('camera') || low.includes('face')) {
          addLog('THINKING', 'Activating synthetic demo vision pipeline (YOLOv8n + InsightFace overlay).');
          await requireApproval('Open synthetic YOLOv8 detection feed', false, { x: 49, y: 90, w: 6, h: 8, label: 'Vision HUD (Synthetic)' }, myId);
          setAgentStatus('EXECUTING');
          await moveClick(52, 94, 'Taskbar Vision Icon', { x: 49, y: 90, w: 6, h: 8, label: 'Open Vision HUD' }, myId);
          openWindow('vision');
          setVisionActive(false);
          await sleepCancellable(reduced ? 100 : 380, myId);
          setVisionActive(true);
          setHighlight({ x: 16, y: 20, w: 46, h: 52, label: 'YOLOv8 + InsightFace Synthetic Overlay' });
          addLog('VERIFYING', 'Detected synthetic studio items: Person #01 (Verified: Alex R.), Laptop, Display, Lamp.');
          setHudMessage('Synthetic Demo Vision active: 1 verified person (Alex R.), 1 laptop, 1 display detected.');
          await sleepCancellable(450, myId);
          setHighlight(null);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // 7. Play music
        if (low.includes('music') || low.includes('play') || low.includes('song') || low.includes('audio')) {
          addLog('THINKING', 'Planned: open media player → trigger synthesized ambient preview track.');
          await requireApproval('Open Music Player & play audio track', true, { x: 56, y: 90, w: 6, h: 8, label: 'Media Player' }, myId);
          setAgentStatus('EXECUTING');
          await moveClick(59, 94, 'Taskbar Media Icon', { x: 56, y: 90, w: 6, h: 8, label: 'Open Media Player' }, myId);
          openWindow('music');
          setMusicPlaying(true);
          synth.start();
          setHighlight(null);
          setAgentStatus('VERIFYING');
          addLog('VERIFYING', 'Audio player streaming simulated ambient synthesizer chord progression.');
          setHudMessage('Now playing “Orbital Drift” (simulated local synthesizer — mute anytime).');
          await sleepCancellable(240, myId);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // 8. Show the system dashboard
        if (low.includes('dashboard') || low.includes('system') || low.includes('space') || low.includes('telemetry') || low.includes('status')) {
          addLog('THINKING', 'Opening PyQt5 F.R.I.D.A.Y. System & Deep Space Telemetry HUD.');
          await requireApproval('Open System & Space Telemetry Dashboard', false, { x: 63, y: 90, w: 6, h: 8, label: 'System HUD' }, myId);
          setAgentStatus('EXECUTING');
          await moveClick(66, 94, 'Taskbar System HUD', { x: 63, y: 90, w: 6, h: 8, label: 'System Dashboard' }, myId);
          openWindow('dashboard');
          setHighlight(null);
          setAgentStatus('VERIFYING');
          addLog('VERIFYING', 'Loaded simulated SpaceAPI telemetry (APOD, ISS) & hardware controls.');
          setHudMessage('System Dashboard open: interactive volume/brightness sliders + simulated NASA SpaceAPI card.');
          await sleepCancellable(200, myId);
          setAgentStatus('OBSERVING');
          setIsRunning(false);
          return;
        }

        // Fallback helpful message for unsupported free-text input
        addLog('SAFETY', `No deterministic rule matched "${text}". Try one of the 8 guided commands or "Actually, make it shorter".`);
        setHudMessage(`Deterministic simulation handles the 8 preset workflows, "Actually, make it shorter", "Remember/Recall", and "Stop".`);
        setAgentStatus('OBSERVING');
        setIsRunning(false);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg !== 'CANCELLED' && msg !== 'BLOCKED_OBSERVE' && msg !== 'REJECTED') {
          setAgentStatus('PAUSED');
        }
        setIsRunning(false);
        setHighlight(null);
      }
    },
    [
      addLog,
      focusedApp,
      isRunning,
      notepadKind,
      notepadText,
      openApps,
      openWindow,
      paintStrokes,
      reduced,
      requireApproval,
      resetDesktop,
      sleepCancellable,
      stopExecution,
      synth,
      togglePause,
      moveClick,
    ],
  );

  const taskApps: { id: AppId; label: string; icon: string }[] = useMemo(
    () => [
      { id: 'chrome', label: 'Chrome', icon: '🌐' },
      { id: 'notepad', label: 'Notepad', icon: '📝' },
      { id: 'paint', label: 'Paint', icon: '🎨' },
      { id: 'vision', label: 'Vision', icon: '👁️' },
      { id: 'music', label: 'Music', icon: '🎵' },
      { id: 'dashboard', label: 'System HUD', icon: '🛰️' },
    ],
    [],
  );

  const currentWindowTitle = focusedApp
    ? {
        chrome: 'Google Chrome',
        notepad: 'Untitled — Notepad',
        paint: 'untitled — Paint',
        vision: 'YOLOv8 + InsightFace Vision (Synthetic)',
        music: 'F.R.I.D.A.Y. Media Deck',
        dashboard: 'Neural HUD Dashboard',
      }[focusedApp]
    : 'Windows 11 Desktop';

  return (
    <div className="space-y-6">
      {/* Top Disclosure Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#38e8ff]/25 bg-[#04131e]/80 px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#38e8ff]/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#7be9ff] ring-1 ring-[#38e8ff]/40">
            <span className="h-1.5 w-1.5 rounded-full bg-[#38e8ff]" /> Interactive Simulation
          </span>
          <span className="text-bone/80">
            Client-side deterministic workflow engine — zero API keys or access to your computer, webcam, files, or microphone.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-mist">Safety Mode:</span>
          {(['live', 'assist', 'observe'] as SafetyMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setSafetyMode(m);
                addLog('SAFETY', `Switched mode → ${m.toUpperCase()}`);
              }}
              className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition ${
                safetyMode === m
                  ? m === 'observe'
                    ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/60'
                    : m === 'assist'
                      ? 'bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/60'
                      : 'bg-[#38e8ff]/25 text-[#9cf8ff] ring-1 ring-[#38e8ff]'
                  : 'bg-white/5 text-mist hover:bg-white/10 hover:text-bone'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Main Simulator Workspace */}
      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        {/* Simulated Windows Desktop Frame */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-[#38e8ff]/25 bg-[#03070e] shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
          {/* Desktop Viewport */}
          <div
            className="relative min-h-[420px] flex-1 overflow-hidden select-none sm:min-h-[500px]"
            style={{
              background:
                'radial-gradient(85% 80% at 30% 25%, rgba(12, 74, 110, 0.36), transparent 65%), radial-gradient(70% 70% at 80% 80%, rgba(15, 23, 42, 0.7), #040914)',
              filter: `brightness(${0.55 + (brightness / 100) * 0.45})`,
            }}
          >
            {/* Subtle Desktop Target Bar + Shortcuts */}
            <div className="absolute left-3 top-3 z-[5] flex items-center gap-2 rounded-lg border border-white/10 bg-[#050c17]/75 px-2.5 py-1 text-[10px] text-mist backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38e8ff]" />
              <span>Target: {currentWindowTitle}</span>
            </div>
            <div className="absolute left-3 top-11 grid grid-cols-1 gap-3 text-center sm:left-4 sm:top-12">
              {taskApps.slice(0, 4).map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openWindow(app.id)}
                  className="flex w-14 flex-col items-center gap-1 rounded-lg p-1.5 text-[10px] text-bone/80 transition hover:bg-white/10"
                >
                  <span className="text-xl leading-none">{app.icon}</span>
                  <span className="truncate font-sans">{app.label}</span>
                </button>
              ))}
            </div>

            {/* Simulated Windows */}
            <AnimatePresence>
              {openApps.includes('chrome') && (
                <SimWindow
                  key="chrome"
                  title="Google Chrome — AI Developments"
                  focused={focusedApp === 'chrome'}
                  onFocus={() => setFocusedApp('chrome')}
                  onClose={() => setOpenApps((p) => p.filter((x) => x !== 'chrome'))}
                  posClass="left-[4%] right-[4%] top-[8%] bottom-[16%] sm:left-[12%] sm:right-[24%] sm:top-[8%] sm:bottom-[15%]"
                >
                  <div className="flex flex-col h-full bg-[#0d1420] text-bone">
                    <div className="flex items-center gap-2 border-b border-white/10 bg-[#141d2e] px-3 py-2">
                      <span className="text-xs text-mist">← → ↻</span>
                      <div className="flex-1 truncate rounded-full border border-white/10 bg-[#080d16] px-3 py-1 font-mono text-[11px] text-[#8ef6ff]">
                        {chromeSearchQuery ? `Google: ${chromeSearchQuery}` : chromeUrl}
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
                      {!chromeSearched ? (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                          <p className="font-display text-3xl tracking-wider text-bone/90 sm:text-4xl">CHROME</p>
                          <div className="mt-3 w-full max-w-sm rounded-full border border-white/15 bg-white/5 px-4 py-2 text-left text-xs text-mist">
                            {chromeSearchQuery || 'Search Google or type a URL...'}
                            <span className="animate-pulse text-[#38e8ff]">|</span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3 text-left">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#38e8ff]">
                            Simulated Results · {chromeSearchQuery}
                          </p>
                          {[
                            {
                              title: 'Multimodal Native Audio & Vision Agents Enter Desktop Workflows',
                              cite: 'ai-research-digest.example › multimodal-desktop-2026',
                              desc: 'Real-time streaming models combine audio I/O with compressed viewport inspection and OS accessibility APIs.',
                            },
                            {
                              title: 'Quantized 2B–4B Local Vision Models Run Inside 4 GB VRAM Laptops',
                              cite: 'edge-inference.example › gguf-vulkan-auto-fit',
                              desc: 'GGUF projection models pair lightweight UI encoders with bounded context windows for offline reasoning.',
                            },
                            {
                              title: 'Supervised UI Automation & Prompt-Injection Boundaries',
                              cite: 'systems-safety.example › supervised-desktop-agency',
                              desc: 'Safety-first architectures separate read-only screen observation from explicit user-approved OS input.',
                            },
                          ].map((r) => (
                            <div key={r.title} className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 sm:p-3">
                              <p className="text-[10px] text-emerald-300/80">{r.cite}</p>
                              <h5 className="mt-0.5 text-xs font-semibold text-[#7be9ff] sm:text-sm">{r.title}</h5>
                              <p className="mt-1 text-[11px] leading-relaxed text-mist">{r.desc}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </SimWindow>
              )}

              {openApps.includes('notepad') && (
                <SimWindow
                  key="notepad"
                  title="Untitled — Notepad"
                  focused={focusedApp === 'notepad'}
                  onFocus={() => setFocusedApp('notepad')}
                  onClose={() => setOpenApps((p) => p.filter((x) => x !== 'notepad'))}
                  posClass="left-[4%] right-[4%] top-[10%] bottom-[16%] sm:left-[13%] sm:right-[25%] sm:top-[11%] sm:bottom-[15%]"
                >
                  <div className="flex h-full flex-col bg-[#0a0f17] font-mono text-xs text-bone">
                    <div className="flex gap-4 border-b border-white/10 bg-[#111926] px-3 py-1.5 text-[10px] text-mist">
                      <span>File</span>
                      <span>Edit</span>
                      <span>Format</span>
                      <span>View</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 leading-relaxed whitespace-pre-wrap text-[12px] text-[#e6f6ff]">
                      {notepadText || 'Ready for input...'}
                      <span className="inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-[#38e8ff]" />
                    </div>
                  </div>
                </SimWindow>
              )}

              {openApps.includes('paint') && (
                <SimWindow
                  key="paint"
                  title="mountain_landscape.png — Paint"
                  focused={focusedApp === 'paint'}
                  onFocus={() => setFocusedApp('paint')}
                  onClose={() => setOpenApps((p) => p.filter((x) => x !== 'paint'))}
                  posClass="left-[4%] right-[4%] top-[9%] bottom-[16%] sm:left-[12%] sm:right-[25%] sm:top-[9%] sm:bottom-[15%]"
                >
                  <div className="flex h-full flex-col bg-[#0e1522]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#152033] px-3 py-1.5 text-[10px] text-mist">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#38e8ff]/20 px-2 py-0.5 font-semibold text-[#8ef6ff]">Brush</span>
                        <span>Shapes</span>
                        <span className="hidden sm:inline">0..1000 Normalized Canvas</span>
                      </div>
                      <span className="font-mono text-[#57ffe0]">{paintStrokes}/{MOUNTAIN_PATHS.length} strokes</span>
                    </div>
                    <div className="relative flex flex-1 items-center justify-center bg-[#060b12] p-3">
                      <svg viewBox="0 0 400 220" className="h-full max-h-[250px] w-full rounded-lg border border-white/10 bg-[#050c17]">
                        {/* Subtle dusk gradient */}
                        <defs>
                          <linearGradient id="paint-sky" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#07192c" />
                            <stop offset="75%" stopColor="#0a2438" />
                            <stop offset="100%" stopColor="#04101d" />
                          </linearGradient>
                        </defs>
                        <rect width="400" height="220" fill="url(#paint-sky)" />
                        {MOUNTAIN_PATHS.slice(0, paintStrokes).map((p) => (
                          <motion.path
                            key={p.label}
                            d={p.d}
                            stroke={p.stroke}
                            fill={p.fill ?? 'none'}
                            strokeWidth={p.width}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={reduced ? undefined : { pathLength: 0, opacity: 0.3 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: reduced ? 0.05 : 0.45 }}
                          />
                        ))}
                      </svg>
                    </div>
                  </div>
                </SimWindow>
              )}

              {openApps.includes('vision') && (
                <SimWindow
                  key="vision"
                  title="F.R.I.D.A.Y. Vision — Synthetic YOLOv8 + InsightFace"
                  focused={focusedApp === 'vision'}
                  onFocus={() => setFocusedApp('vision')}
                  onClose={() => setOpenApps((p) => p.filter((x) => x !== 'vision'))}
                  posClass="left-[4%] right-[4%] top-[9%] bottom-[16%] sm:left-[12%] sm:right-[25%] sm:top-[9%] sm:bottom-[15%]"
                >
                  <div className="relative flex h-full flex-col bg-[#040910] p-3">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="text-[#57ffe0]">SYNTHETIC SCENE · NO CAMERA ACCESS</span>
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                        {visionActive ? 'Headcount: 1 · Verified: 1 · Unverified: 0' : 'Initializing YOLOv8n...'}
                      </span>
                    </div>
                    <div className="relative flex-1 overflow-hidden rounded-lg border border-white/10 bg-[#07111e]">
                      {/* Clean SVG Synthetic Room Scene */}
                      <svg viewBox="0 0 420 220" className="h-full w-full">
                        <rect width="420" height="220" fill="#07121f" />
                        {/* Desk & Wall grid */}
                        <rect x="30" y="152" width="360" height="68" fill="#0c1c30" />
                        <line x1="0" y1="152" x2="420" y2="152" stroke="#1d3955" strokeWidth="1.5" />
                        {/* Desk Monitor */}
                        <rect x="246" y="76" width="92" height="56" rx="4" fill="#0f2842" stroke="#38bdf8" strokeOpacity="0.4" />
                        <rect x="286" y="132" width="12" height="20" fill="#1b3a59" />
                        {/* Synthetic Laptop */}
                        <polygon points="154,152 214,152 204,138 164,138" fill="#1c354f" />
                        <rect x="164" y="102" width="42" height="36" rx="2" fill="#0d2238" stroke="#7be9ff" strokeOpacity="0.35" />
                        {/* Synthetic Person Silhouette */}
                        <circle cx="110" cy="86" r="20" fill="#193b59" />
                        <path d="M74 152 C74 118, 146 118, 146 152 Z" fill="#14324d" />
                        {/* Lamp */}
                        <path d="M356 152 V 104 L 336 92" fill="none" stroke="#335b80" strokeWidth="4" />
                        <polygon points="322,92 350,92 342,78 330,78" fill="#fbbf24" fillOpacity="0.55" />

                        {visionActive && (
                          <g>
                            {/* InsightFace Face Box */}
                            <rect x="86" y="62" width="48" height="48" fill="none" stroke="#57ffe0" strokeWidth="1.8" />
                            <rect x="86" y="48" width="96" height="14" fill="#062230" />
                            <text x="90" y="58" fill="#57ffe0" fontFamily="JetBrains Mono, monospace" fontSize="8">
                              Alex R. [Verified]
                            </text>

                            {/* YOLOv8 Person Tracking */}
                            <rect x="64" y="56" width="92" height="106" fill="none" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.4" />
                            <text x="68" y="172" fill="#7be9ff" fontFamily="JetBrains Mono, monospace" fontSize="8">
                              ID #01 · person
                            </text>

                            {/* Laptop Detection */}
                            <rect x="150" y="96" width="68" height="58" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
                            <text x="152" y="92" fill="#fde68a" fontFamily="JetBrains Mono, monospace" fontSize="8">
                              laptop [YOLO]
                            </text>

                            {/* Monitor Detection */}
                            <rect x="240" y="70" width="104" height="82" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
                            <text x="242" y="66" fill="#ddd6fe" fontFamily="JetBrains Mono, monospace" fontSize="8">
                              monitor [YOLO]
                            </text>
                          </g>
                        )}
                      </svg>
                    </div>
                  </div>
                </SimWindow>
              )}

              {openApps.includes('music') && (
                <SimWindow
                  key="music"
                  title="F.R.I.D.A.Y. Media Deck"
                  focused={focusedApp === 'music'}
                  onFocus={() => setFocusedApp('music')}
                  onClose={() => {
                    synth.stop();
                    setMusicPlaying(false);
                    setOpenApps((p) => p.filter((x) => x !== 'music'));
                  }}
                  posClass="left-[10%] right-[10%] top-[18%] bottom-[22%] sm:left-[15%] sm:right-[35%] sm:top-[20%] sm:bottom-[24%]"
                >
                  <div className="flex h-full flex-col justify-between bg-[#07111c] p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#38e8ff]">Simulated Playback</p>
                        <h5 className="mt-1 font-display text-2xl tracking-wide text-bone">Orbital Drift</h5>
                        <p className="text-xs text-mist">Client WebAudio Ambient Synth</p>
                      </div>
                      <VoiceWaveform active={musicPlaying} mode="friday" barsCount={14} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (musicPlaying) {
                            synth.stop();
                            setMusicPlaying(false);
                          } else {
                            synth.start();
                            setMusicPlaying(true);
                          }
                        }}
                        className="rounded-md bg-[#38e8ff] px-4 py-1.5 text-xs font-bold text-[#020912]"
                      >
                        {musicPlaying ? '❚❚ Pause' : '▶ Play'}
                      </button>
                      <button
                        type="button"
                        onClick={() => synth.setMuted(!synth.muted)}
                        className="rounded-md border border-white/15 px-3 py-1.5 text-xs text-bone hover:bg-white/10"
                      >
                        {synth.muted ? '🔇 Unmute Synth' : '🔊 Mute Synth'}
                      </button>
                    </div>
                  </div>
                </SimWindow>
              )}

              {openApps.includes('dashboard') && (
                <SimWindow
                  key="dashboard"
                  title="F.R.I.D.A.Y. HUD Dashboard — System & Space Telemetry"
                  focused={focusedApp === 'dashboard'}
                  onFocus={() => setFocusedApp('dashboard')}
                  onClose={() => setOpenApps((p) => p.filter((x) => x !== 'dashboard'))}
                  posClass="left-[6%] right-[6%] top-[8%] bottom-[16%] sm:left-[7%] sm:right-[26%] sm:top-[8%] sm:bottom-[15%]"
                >
                  <div className="grid h-full gap-3 overflow-y-auto bg-[#060d18] p-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#38e8ff]/20 bg-[#0b1829] p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#57ffe0]">OS Controls</p>
                      <div className="mt-3 space-y-3 text-xs">
                        <label className="block">
                          <span className="flex justify-between text-mist">
                            <span>System Volume</span>
                            <span className="font-mono text-bone">{volume}%</span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={volume}
                            onChange={(e) => setVolume(Number(e.target.value))}
                            className="mt-1 w-full accent-[#38e8ff]"
                          />
                        </label>
                        <label className="block">
                          <span className="flex justify-between text-mist">
                            <span>Display Brightness</span>
                            <span className="font-mono text-bone">{brightness}%</span>
                          </span>
                          <input
                            type="range"
                            min={20}
                            max={100}
                            value={brightness}
                            onChange={(e) => setBrightness(Number(e.target.value))}
                            className="mt-1 w-full accent-[#57ffe0]"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#38e8ff]/20 bg-[#0b1829] p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#7be9ff]">Deep Space Telemetry (Simulated)</p>
                      <div className="mt-2.5 space-y-2 text-[11px]">
                        <div className="rounded-lg bg-black/30 p-2">
                          <p className="font-semibold text-bone">NASA APOD Sync</p>
                          <p className="text-mist">Carina Nebula · JWST Daily Wallpaper Ready</p>
                        </div>
                        <div className="rounded-lg bg-black/30 p-2">
                          <p className="font-semibold text-bone">ISS Orbital Track</p>
                          <p className="text-mist">Overhead check active (&lt;500 km alert radius)</p>
                        </div>
                        <div className="rounded-lg bg-black/30 p-2">
                          <p className="font-semibold text-bone">Navigation &amp; Weather</p>
                          <p className="text-mist">Ahmedabad · OSRM + Open-Meteo Ready</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </SimWindow>
              )}
            </AnimatePresence>

            {/* OCR Scan Sweep Overlay */}
            {ocrScanning && (
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 z-[25] h-1 bg-gradient-to-r from-transparent via-[#57ffe0] to-transparent shadow-[0_0_24px_#57ffe0]"
                initial={{ top: '4%' }}
                animate={{ top: ['4%', '88%', '10%'] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
            )}

            {/* Target Highlighting Overlay (ScreenHighlightOverlay equivalent) */}
            {highlight && (
              <div
                aria-hidden
                className="pointer-events-none absolute z-[35] rounded-lg border-2 border-[#57ffe0] bg-[#57ffe0]/10 shadow-[0_0_24px_rgba(87,255,224,0.35)] transition-all duration-300"
                style={{ left: `${highlight.x}%`, top: `${highlight.y}%`, width: `${highlight.w}%`, height: `${highlight.h}%` }}
              >
                <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-[#09192b] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#67f7e0] ring-1 ring-[#57ffe0]/40">
                  {highlight.label}
                </span>
              </div>
            )}

            {/* Floating F.R.I.D.A.Y. Live Desktop Overlay (HudRoot styled after Frontend/LiveDesktop.py) */}
            <div className="absolute bottom-14 right-3 z-[30] w-[min(90%,255px)] rounded-xl border border-[#284b6e] bg-[#09111e]/92 p-3 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-[#1d3955] pb-2">
                <span className="font-sans text-xs font-bold tracking-wide text-[#72f9e3]">⚡ F.R.I.D.A.Y. LIVE</span>
                <span className="rounded-full border border-[#1d5d69] bg-[#0d323a] px-2 py-0.5 font-mono text-[9px] font-bold text-[#64ebd7]">
                  {agentStatus}
                </span>
              </div>
              <div className="my-2 flex items-center justify-between gap-2">
                <VoiceWaveform
                  active={isRunning || musicPlaying}
                  mode={agentStatus === 'PAUSED' ? 'paused' : isRunning ? 'friday' : 'idle'}
                  barsCount={12}
                />
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#8da8c6]">
                  {safetyMode} mode
                </span>
              </div>
              <p className="line-clamp-3 min-h-[34px] text-[11px] leading-snug text-[#d8ecff]">{hudMessage}</p>

              {pendingPerm && (
                <div className="mt-2.5 rounded-lg border border-amber-400/40 bg-amber-950/35 p-2">
                  <p className="text-[10px] font-semibold text-amber-200">{pendingPerm.label}</p>
                  <div className="mt-1.5 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => permResolveRef.current?.(true)}
                      className="flex-1 rounded bg-[#57ffe0] py-1 text-[10px] font-bold text-[#041d24]"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => permResolveRef.current?.(false)}
                      className="flex-1 rounded bg-[#461b2a] py-1 text-[10px] font-semibold text-[#ffb9be]"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Animated Cursor */}
            {cursor.visible && (
              <motion.div
                aria-hidden
                className="pointer-events-none absolute z-[45]"
                animate={{ left: `${cursor.x}%`, top: `${cursor.y}%`, scale: cursor.clicking ? 0.85 : 1 }}
                transition={{ duration: reduced ? 0.05 : 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <svg width="20" height="24" viewBox="0 0 20 24" className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                  <path d="M2 2 L2 19 L7 14 L11 22 L14 20.5 L10 13 L17 13 Z" fill="#f8fafc" stroke="#082f49" strokeWidth="1.5" />
                </svg>
                {cursor.clicking && (
                  <span className="absolute -left-2 -top-2 h-6 w-6 animate-ping rounded-full bg-[#38e8ff]/60" />
                )}
              </motion.div>
            )}

            {/* Simulated Windows Taskbar */}
            <div className="absolute inset-x-0 bottom-0 z-[32] flex h-11 items-center justify-between border-t border-white/10 bg-[#050a14]/90 px-3 backdrop-blur-md">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => openWindow('dashboard')}
                  title="Start / HUD"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#38e8ff]/15 text-xs text-[#7be9ff] hover:bg-[#38e8ff]/25"
                >
                  ❖
                </button>
                {taskApps.map((app) => {
                  const active = openApps.includes(app.id);
                  const focused = focusedApp === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => openWindow(app.id)}
                      title={app.label}
                      className={`relative flex h-8 items-center gap-1.5 rounded-md px-2 text-xs transition ${
                        focused ? 'bg-white/15 text-bone' : active ? 'bg-white/[0.07] text-bone/85' : 'text-mist hover:bg-white/10'
                      }`}
                    >
                      <span>{app.icon}</span>
                      <span className="hidden text-[11px] sm:inline">{app.label}</span>
                      {active && <span className={`absolute bottom-0.5 left-2 right-2 h-0.5 rounded-full ${focused ? 'bg-[#38e8ff]' : 'bg-white/40'}`} />}
                    </button>
                  );
                })}
              </div>
              <span className="hidden font-mono text-[10px] text-mist sm:block">SIMULATION · WIN11</span>
            </div>
          </div>

          {/* Simulator Transport & Quick Steering Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#060b14] px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={togglePause}
                disabled={!isRunning}
                className="min-h-9 rounded-md border border-white/15 bg-white/5 px-3 text-xs font-semibold text-bone transition hover:bg-white/10 disabled:opacity-40"
              >
                {isPaused ? '▶ Resume' : '❚❚ Pause'}
              </button>
              <button
                type="button"
                onClick={() => stopExecution()}
                className="min-h-9 rounded-md border border-rose-500/40 bg-rose-950/40 px-3 text-xs font-semibold text-rose-200 transition hover:bg-rose-900/50"
              >
                ⏹ Stop (F8)
              </button>
              <button
                type="button"
                onClick={() => void runCommand('Actually, make it shorter.')}
                className="min-h-9 rounded-md border border-[#38e8ff]/35 bg-[#051a26] px-3 text-xs font-semibold text-[#8ef6ff] transition hover:border-[#38e8ff]"
              >
                ↳ “Make it shorter”
              </button>
              <button
                type="button"
                onClick={() => void runCommand(lastCommand)}
                className="min-h-9 rounded-md border border-white/15 bg-white/5 px-3 text-xs font-semibold text-bone transition hover:bg-white/10"
              >
                ↻ Replay
              </button>
              <button
                type="button"
                onClick={resetDesktop}
                className="min-h-9 rounded-md border border-white/10 px-3 text-xs font-medium text-mist transition hover:text-bone"
              >
                Reset
              </button>
            </div>
            <span className="font-mono text-[10px] text-smoke">Hotkey: press F8 to emergency-halt</span>
          </div>
        </div>

        {/* Right Dock: Commands + Input + Live Execution Logs */}
        <div className="flex flex-col gap-4">
          {/* Natural Command Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const v = commandInput.trim();
              if (!v) return;
              setCommandInput('');
              void runCommand(v);
            }}
            className="rounded-2xl border border-[#38e8ff]/20 bg-[#050b14] p-4"
          >
            <label htmlFor="sim-cmd-input" className="block font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#7be9ff]">
              Command Input (Simulation)
            </label>
            <div className="mt-2.5 flex gap-2">
              <input
                id="sim-cmd-input"
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder='Try "Open Notepad and write a poem" or "Stop"'
                className="min-h-11 flex-1 rounded-lg border border-white/15 bg-[#0a1322] px-3 text-sm text-bone placeholder:text-smoke focus:border-[#38e8ff] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-11 rounded-lg bg-[#38e8ff] px-4 text-xs font-bold uppercase tracking-wider text-[#020912] transition hover:bg-[#8ef6ff]"
              >
                Run ▶
              </button>
            </div>
            <p className="mt-2 text-[11px] text-smoke">
              Also supports: <code className="text-mist">“Actually, make it shorter”</code>, <code className="text-mist">“Remember team is Friday”</code>, <code className="text-mist">“Recall team”</code>
            </p>
          </form>

          {/* 8 Clickable Example Commands */}
          <div className="rounded-2xl border border-white/10 bg-[#050b14] p-4">
            <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-mist">
              8 Guided Scenarios · Click to Execute
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
              {EXAMPLE_COMMANDS.map((cmd, idx) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => void runCommand(cmd)}
                  className="group flex min-h-10 items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-left text-xs text-bone transition hover:border-[#38e8ff]/50 hover:bg-[#071b2b]"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="font-mono text-[10px] text-[#38e8ff]">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="font-medium">{cmd}</span>
                  </span>
                  <span className="text-[11px] text-smoke transition group-hover:text-[#7be9ff]">▶</span>
                </button>
              ))}
            </div>
          </div>

          {/* Real-Time Execution Logs */}
          <div className="flex flex-1 flex-col rounded-2xl border border-white/10 bg-[#040911] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-mist">Execution Telemetry Log</p>
              <span className="font-mono text-[10px] text-smoke">{logs.length} events</span>
            </div>
            <div className="max-h-[210px] flex-1 space-y-1.5 overflow-y-auto pr-1 font-mono text-[11px]">
              {logs.map((l) => (
                <div key={l.id} className="rounded border border-white/[0.05] bg-white/[0.02] px-2.5 py-1.5">
                  <span className="text-smoke">[{l.time}]</span>{' '}
                  <span
                    className={
                      l.tag === 'SAFETY'
                        ? 'text-amber-300'
                        : l.tag === 'DONE'
                          ? 'text-emerald-300'
                          : l.tag === 'UIA/OCR'
                            ? 'text-[#57ffe0]'
                            : 'text-[#7be9ff]'
                    }
                  >
                    {l.tag}
                  </span>{' '}
                  <span className="text-bone/85">{l.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SimWindow({
  title,
  focused,
  onFocus,
  onClose,
  posClass,
  children,
}: {
  title: string;
  focused: boolean;
  onFocus: () => void;
  onClose: () => void;
  posClass: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.25 }}
      className={`absolute flex flex-col overflow-hidden rounded-xl border shadow-2xl ${posClass} ${
        focused ? 'z-20 border-[#38e8ff]/55' : 'z-10 border-white/15 opacity-90'
      }`}
    >
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-white/10 bg-[#0e1726] px-3">
        <span className="truncate text-[11px] font-medium text-bone/90">{title}</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label={`Close ${title}`}
          className="flex h-5 w-5 items-center justify-center rounded text-[11px] text-mist hover:bg-rose-500/80 hover:text-white"
        >
          ✕
        </button>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </motion.div>
  );
}
