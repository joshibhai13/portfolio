import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  fridayMeta,
  trailerChapters,
  type FridayTargetSection,
} from '../data/fridayData';
import { profile } from '../data/portfolio';
import { IntelligenceCore, VoiceWaveform, type CoreStatus } from './IntelligenceCore';
import DesktopSimulator from './DesktopSimulator';
import BehindIntelligence from './BehindIntelligence';
import FeatureExplorer from './FeatureExplorer';
import { FridayPosterArt } from '../components/Poster';
import { EASE, Particles } from '../components/fx';

const NAV_ITEMS: { id: FridayTargetSection; label: string; num: string }[] = [
  { id: 'overview', label: 'Overview', num: '01' },
  { id: 'trailer', label: 'AI Demo Reel', num: '02' },
  { id: 'simulator', label: 'Simulator', num: '03' },
  { id: 'architecture', label: 'Architecture', num: '04' },
  { id: 'features', label: 'Capabilities', num: '05' },
];

export default function FridayShowcase({
  initialSection = 'overview',
  onBack,
  onViewResume,
}: {
  initialSection?: FridayTargetSection;
  onBack: () => void;
  onViewResume: () => void;
}) {
  const [activeNav, setActiveNav] = useState<FridayTargetSection>(initialSection);
  const [coreStatus, setCoreStatus] = useState<CoreStatus>('OBSERVING');
  const [playingTrailer, setPlayingTrailer] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(75);
  const [videoMuted, setVideoMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const jumpTo = (sec: FridayTargetSection) => {
    setActiveNav(sec);
    const el = document.getElementById(`friday-${sec}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const targetHash = sec === 'overview' ? '#/friday' : `#/friday#${sec}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (initialSection !== 'overview') {
      const t = window.setTimeout(() => {
        document.getElementById(`friday-${initialSection}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 160);
      return () => clearTimeout(t);
    }
  }, [initialSection]);

  useEffect(() => {
    const ids: FridayTargetSection[] = ['overview', 'trailer', 'simulator', 'architecture', 'features'];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const cleanId = e.target.id.replace('friday-', '') as FridayTargetSection;
            setActiveNav(cleanId);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(`friday-${id}`);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const track = videoRef.current?.textTracks?.[0];
    if (track) {
      track.mode = captionsOn ? 'showing' : 'hidden';
    }
  }, [captionsOn, videoTime]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPlayingTrailer(true);
    } else {
      v.pause();
      setPlayingTrailer(false);
    }
  };

  const seekChapter = (sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = sec;
    setVideoTime(sec);
    void v.play();
    setPlayingTrailer(true);
  };

  const currentChapter =
    trailerChapters.find((c) => videoTime >= c.startSec && videoTime < c.endSec) ?? trailerChapters[0];

  const coreModes: { status: CoreStatus; caption: string }[] = [
    { status: 'OBSERVING', caption: '0.35 FPS diff-gated capture' },
    { status: 'LISTENING', caption: '16 kHz echo-isolated VAD' },
    { status: 'THINKING', caption: 'Gemini Live / Local Qwen GGUF' },
    { status: 'EXECUTING', caption: 'UIA + RapidOCR + SendInput' },
    { status: 'VERIFYING', caption: 'Post-action diff verification' },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#020508] text-bone">
      {/* Subtle Ambient Particle & Cyan Depth Atmosphere */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-40 right-[-10%] h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(closest-side,rgba(56,232,255,0.11),transparent_70%)] blur-3xl" />
        <div className="absolute bottom-[-25%] left-[-10%] h-[60vh] w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgba(14,116,164,0.12),transparent_70%)] blur-3xl" />
      </div>
      <Particles count={28} color="56,232,255" className="z-0 opacity-60" />

      {/* Top Floating Navigation Pill */}
      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#38e8ff]/20 bg-[#040a12]/80 px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:rounded-full sm:px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-bone transition hover:border-white/40 hover:bg-white/10"
            >
              <span>←</span>
              <span className="hidden sm:inline">Pruthvi — The Series</span>
              <span className="sm:hidden">Back</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#38e8ff] shadow-[0_0_12px_#38e8ff]" />
              <span className="font-display text-xl tracking-wider text-bone">F.R.I.D.A.Y.</span>
            </div>
          </div>

          {/* Scrollable Compact Section Pills (Works Cleanly on Mobile + Desktop) */}
          <nav aria-label="F.R.I.D.A.Y. sections" className="rail flex max-w-full items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active ? 'bg-[#38e8ff] font-bold text-[#020912]' : 'text-mist hover:bg-white/10 hover:text-bone'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <a
            href={fridayMeta.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-full border border-[#38e8ff]/35 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#8ef6ff] transition hover:border-[#38e8ff] lg:inline-flex"
          >
            GitHub ↗
          </a>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-24 sm:px-8">
        {/* 01 / 06 — OVERVIEW HERO */}
        <section id="friday-overview" className="scroll-mt-24 py-12 sm:py-20 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs font-bold tracking-[0.28em] text-[#38e8ff]">01 / 06 · OVERVIEW</span>
                <span className="rounded-full border border-[#38e8ff]/35 bg-[#051a26] px-3 py-0.5 font-mono text-[10px] font-semibold text-[#8ef6ff]">
                  {fridayMeta.version}
                </span>
              </div>

              <h1 className="font-display text-[clamp(4rem,10vw,8.5rem)] leading-[0.84] tracking-wide text-bone">
                {fridayMeta.title}
              </h1>
              <p className="mt-3 font-sans text-lg font-medium tracking-wide text-[#7be9ff] sm:text-2xl">
                {fridayMeta.tagline}
              </p>
              <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-bone/80 sm:text-base">
                {fridayMeta.description}
              </p>
              <p className="mt-3 max-w-2xl text-xs leading-relaxed text-mist">
                {fridayMeta.evolutionSummary}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => jumpTo('trailer')}
                  className="flex min-h-12 items-center gap-2 rounded-lg bg-[#38e8ff] px-6 text-sm font-bold text-[#020912] shadow-[0_0_32px_rgba(56,232,255,0.3)] transition hover:bg-[#8ef6ff]"
                >
                  ▶ Watch AI Demo Reel
                </button>
                <button
                  type="button"
                  onClick={() => jumpTo('simulator')}
                  className="flex min-h-12 items-center gap-2 rounded-lg border border-[#38e8ff]/45 bg-[#051a26]/80 px-5 text-sm font-semibold text-bone transition hover:border-[#38e8ff]"
                >
                  Try Interactive Demo
                </button>
                <button
                  type="button"
                  onClick={() => jumpTo('architecture')}
                  className="flex min-h-12 items-center gap-2 rounded-lg border border-white/20 bg-white/[0.04] px-5 text-sm font-semibold text-bone transition hover:border-white/50"
                >
                  Explore Architecture
                </button>
              </div>
            </motion.div>

            {/* Interactive Intelligence Core & State Switcher */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: EASE }}
              className="flex flex-col items-center rounded-3xl border border-[#38e8ff]/25 bg-[#040b14]/85 p-6 shadow-[0_0_80px_rgba(56,232,255,0.08)] backdrop-blur-xl"
            >
              <IntelligenceCore status={coreStatus} size={270} />

              <div className="mt-3 flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#02060c] px-4 py-2.5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-smoke">Voice &amp; Audio Engine</p>
                  <p className="text-xs font-medium text-[#8ef6ff]">
                    {coreModes.find((m) => m.status === coreStatus)?.caption}
                  </p>
                </div>
                <VoiceWaveform
                  active={coreStatus === 'LISTENING' || coreStatus === 'EXECUTING'}
                  mode={coreStatus === 'LISTENING' ? 'user' : 'friday'}
                />
              </div>

              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {coreModes.map((m) => (
                  <button
                    key={m.status}
                    type="button"
                    onClick={() => setCoreStatus(m.status)}
                    className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                      coreStatus === m.status
                        ? 'bg-[#38e8ff]/25 text-[#9cf8ff] ring-1 ring-[#38e8ff]'
                        : 'bg-white/[0.04] text-mist hover:text-bone'
                    }`}
                  >
                    {m.status}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* 02 / 06 — AI-GENERATED CINEMATIC DEMO REEL */}
        <section id="friday-trailer" className="scroll-mt-24 border-t border-white/10 py-14 sm:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#38e8ff]">02 / 06 · PRODUCT REEL</p>
              <h2 className="mt-1.5 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.9] text-bone">
                Cinematic Demo Reel
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#38e8ff]/35 bg-[#051a26] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8ef6ff]">
                AI-Generated Demonstration · 1080p 30 FPS
              </span>
              <a
                href={fridayMeta.videoMasterSrc}
                download="FRIDAY_Product_Demo_1080p.mp4"
                className="rounded-full border border-white/25 bg-white/5 px-3.5 py-1 text-xs font-semibold text-bone transition hover:border-[#38e8ff] hover:text-[#8ef6ff]"
              >
                ⤓ Download Master MP4
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#38e8ff]/25 bg-[#03070e] shadow-2xl">
            <div className="relative aspect-video w-full bg-black">
              {!videoError ? (
                <video
                  ref={videoRef}
                  src={fridayMeta.videoWebSrc}
                  poster={fridayMeta.posterSrc}
                  preload="metadata"
                  playsInline
                  muted={videoMuted}
                  onTimeUpdate={(e) => setVideoTime(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => {
                    if (e.currentTarget.duration) setVideoDuration(e.currentTarget.duration);
                  }}
                  onPlay={() => setPlayingTrailer(true)}
                  onPause={() => setPlayingTrailer(false)}
                  onError={() => setVideoError(true)}
                  className="h-full w-full object-contain"
                >
                  <track
                    kind="captions"
                    src={fridayMeta.captionsSrc}
                    srcLang="en"
                    label="English Captions"
                    default
                  />
                </video>
              ) : (
                <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <FridayPosterArt />
                  <div className="relative z-10 max-w-md rounded-xl border border-[#38e8ff]/35 bg-[#040c16]/90 p-5 backdrop-blur-xl">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#7be9ff]">Trailer Asset Pending Render</p>
                    <p className="mt-2 text-xs text-mist">
                      Run the local trailer build script to render the 1080p MP4 demonstration video and captions.
                    </p>
                  </div>
                </div>
              )}

              {!playingTrailer && !videoError && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play AI-generated product demonstration"
                  className="group absolute inset-0 flex items-center justify-center bg-black/30 transition hover:bg-black/15"
                >
                  <span className="flex h-20 w-20 items-center justify-center rounded-full border border-[#38e8ff]/70 bg-[#051a26]/85 text-2xl text-[#8ef6ff] shadow-[0_0_50px_rgba(56,232,255,0.45)] backdrop-blur-md transition group-hover:scale-110">
                    ▶
                  </span>
                </button>
              )}
            </div>

            {/* Custom Accessible Transport & Chapter Bar */}
            <div className="border-t border-white/10 bg-[#050b14] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="min-h-9 rounded-md bg-[#38e8ff] px-4 text-xs font-bold text-[#020912]"
                  >
                    {playingTrailer ? '❚❚ Pause' : '▶ Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoMuted((m) => !m)}
                    className="min-h-9 rounded-md border border-white/15 px-3 text-xs text-bone hover:bg-white/10"
                  >
                    {videoMuted ? '🔇 Unmute' : '🔊 Audio On'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaptionsOn((c) => !c)}
                    className={`min-h-9 rounded-md border px-3 font-mono text-xs ${
                      captionsOn ? 'border-[#38e8ff]/50 bg-[#051a26] text-[#8ef6ff]' : 'border-white/15 text-mist'
                    }`}
                  >
                    CC {captionsOn ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs text-mist">
                  <span>
                    Scene {currentChapter.scene}: {currentChapter.title}
                  </span>
                  <span className="text-[#7be9ff]">
                    {Math.floor(videoTime)}s / {Math.round(videoDuration)}s
                  </span>
                </div>
              </div>

              <input
                type="range"
                aria-label="Seek video timeline"
                min={0}
                max={videoDuration || 75}
                step={0.2}
                value={videoTime}
                onChange={(e) => {
                  const t = Number(e.target.value);
                  if (videoRef.current) videoRef.current.currentTime = t;
                  setVideoTime(t);
                }}
                className="mt-3 w-full accent-[#38e8ff]"
              />

              {/* 8 Scene Chapters */}
              <div className="rail mt-3 flex gap-2 overflow-x-auto pb-1">
                {trailerChapters.map((c) => {
                  const active = currentChapter.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => seekChapter(c.startSec)}
                      className={`min-w-[155px] shrink-0 rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-[#38e8ff]/60 bg-[#072032]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-[#38e8ff]">SCENE {c.scene}</span>
                        <span className="text-smoke">
                          0:{String(c.startSec).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-bone">{c.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-mist">{c.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 03 / 06 — INTERACTIVE DESKTOP SIMULATOR */}
        <section id="friday-simulator" className="scroll-mt-24 border-t border-white/10 py-14 sm:py-20">
          <div className="mb-8">
            <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#38e8ff]">03 / 06 · INTERACTIVE SIMULATION</p>
            <h2 className="mt-1.5 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.9] text-bone">
              Interactive Desktop Simulator
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist">
              Experience how F.R.I.D.A.Y. perceives windows, drives multi-step automation, accepts mid-flight interruptions, and sketches on canvas — deterministically in your browser.
            </p>
          </div>
          <DesktopSimulator />
        </section>

        {/* 04 / 06 — BEHIND THE INTELLIGENCE (ENGINEERING CASE STUDY) */}
        <section id="friday-architecture" className="scroll-mt-24 border-t border-white/10 py-14 sm:py-20">
          <div className="mb-8">
            <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#38e8ff]">04 / 06 · ENGINEERING CASE STUDY</p>
            <h2 className="mt-1.5 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.9] text-bone">
              Behind the Intelligence
            </h2>
          </div>
          <BehindIntelligence />
        </section>

        {/* 05 / 06 — COMPLETE FEATURE EXPLORER */}
        <section id="friday-features" className="scroll-mt-24 border-t border-white/10 py-14 sm:py-20">
          <div className="mb-8">
            <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#38e8ff]">05 / 06 · COMPLETE CAPABILITIES</p>
            <h2 className="mt-1.5 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.9] text-bone">
              Feature Explorer
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist">
              Every verified F.R.I.D.A.Y. subsystem across voice, Windows UI automation, vision, generative models, local SQLite memory, mobile HUD, space telemetry, and engines.
            </p>
          </div>
          <FeatureExplorer />
        </section>

        {/* 06 / 06 — CLOSING */}
        <section className="border-t border-white/10 pt-16 text-center">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#38e8ff]">06 / 06 · BUILT BY {profile.displayName.toUpperCase()}</p>
          <div className="my-6 flex justify-center">
            <IntelligenceCore status="OBSERVING" size={140} compact />
          </div>
          <h2 className="font-display text-5xl tracking-wide text-bone sm:text-6xl">F.R.I.D.A.Y.</h2>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.34em] text-[#7be9ff]">
            Artificial Intelligence • Computer Vision • Desktop Automation
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => jumpTo('simulator')}
              className="min-h-11 rounded-full bg-[#38e8ff] px-6 text-xs font-bold uppercase tracking-wider text-[#020912] hover:bg-[#8ef6ff]"
            >
              Try Simulator Again
            </button>
            <button
              type="button"
              onClick={onViewResume}
              className="min-h-11 rounded-full border border-white/25 px-6 text-xs font-semibold uppercase tracking-wider text-bone hover:border-bone"
            >
              View Resume
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-11 rounded-full border border-white/15 px-6 text-xs font-semibold uppercase tracking-wider text-mist hover:text-bone"
            >
              ← Back to Pruthvi — The Series
            </button>
          </div>
          <p className="mt-10 text-[11px] text-smoke">
            Shareable URL: <code className="text-mist">/portfolio/#/friday</code> · Client-side interactive simulation &amp; AI-generated demo video.
          </p>
        </section>
      </main>
    </div>
  );
}
