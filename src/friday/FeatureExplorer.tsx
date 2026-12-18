import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { featureCategories, type FeatureCategoryGroup } from '../data/fridayData';
import { VoiceWaveform } from './IntelligenceCore';
import { EASE } from '../components/fx';

export default function FeatureExplorer() {
  const [activeId, setActiveId] = useState(featureCategories[0].id);
  const category = featureCategories.find((c) => c.id === activeId) ?? featureCategories[0];

  return (
    <div className="space-y-8">
      {/* 8-Category Pill Selector */}
      <div
        role="tablist"
        aria-label="F.R.I.D.A.Y. feature categories"
        className="rail -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {featureCategories.map((c) => {
          const active = c.id === activeId;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? 'bg-[#38e8ff] text-[#020912] shadow-[0_0_24px_rgba(56,232,255,0.35)]'
                  : 'border border-white/15 bg-white/[0.03] text-mist hover:border-[#38e8ff]/45 hover:text-bone'
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={category.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="grid gap-6 lg:grid-cols-[1.25fr_1fr]"
        >
          {/* Left: Verified Feature Cards */}
          <div className="space-y-4">
            <div className="mb-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#38e8ff]">{category.name}</p>
              <p className="mt-1 text-base text-bone/90">{category.tagline}</p>
            </div>
            {category.features.map((f) => (
              <article
                key={f.name}
                className="rounded-xl border border-white/10 bg-[#040a13] p-5 transition hover:border-[#38e8ff]/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-semibold text-bone">{f.name}</h4>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                      f.status === 'Implemented'
                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/40'
                        : 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/40'
                    }`}
                  >
                    {f.status}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#7be9ff]/80">{f.module}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-mist">{f.summary}</p>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {f.specs.map((s) => (
                    <span key={s} className="rounded-md bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-bone/85">
                      {s}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* Right: Category-Specific Animated Mini Demonstration */}
          <div className="rounded-2xl border border-[#38e8ff]/25 bg-[#030811] p-5 sm:p-6">
            <CategoryInteractivePreview category={category} />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function CategoryInteractivePreview({ category }: { category: FeatureCategoryGroup }) {
  const [hinglish, setHinglish] = useState(true);
  const [uiaTarget, setUiaTarget] = useState<'btn' | 'search' | 'tab'>('btn');
  const [visionCam, setVisionCam] = useState(0);
  const [memoryItems, setMemoryItems] = useState<{ k: string; v: string }[]>([
    { k: 'nickname', v: 'Pruthvi' },
    { k: 'language', v: 'Hinglish' },
  ]);
  const [spaceFeed, setSpaceFeed] = useState<'apod' | 'iss' | 'neo'>('apod');
  const [engineChoice, setEngineChoice] = useState<'auto' | 'gemini' | 'offline' | 'groq' | 'openai'>('auto');

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#57ffe0]">
            Interactive Capability Preview
          </span>
          <span className="font-mono text-[10px] text-smoke">Simulated</span>
        </div>

        {category.previewType === 'voice' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setHinglish(false)}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold ${!hinglish ? 'bg-[#38e8ff] text-[#020912]' : 'bg-white/5 text-mist'}`}
              >
                English Mode
              </button>
              <button
                type="button"
                onClick={() => setHinglish(true)}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold ${hinglish ? 'bg-[#38e8ff] text-[#020912]' : 'bg-white/5 text-mist'}`}
              >
                Hinglish (Roman)
              </button>
            </div>
            <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#06121f] p-4 text-xs">
              <p className="text-right text-indigo-200">
                <span className="font-mono text-[10px] text-smoke">USER:</span>{' '}
                {hinglish ? '“Kaise ho Friday? Aaj ka weather kaisa hai?”' : '“Hey Friday, summarize what is on my screen.”'}
              </p>
              <p className="text-[#8ef6ff]">
                <span className="font-mono text-[10px] text-[#38e8ff]">F.R.I.D.A.Y.:</span>{' '}
                {hinglish
                  ? '“Main bilkul badhiya hoon sir! Ahmedabad mein aaj clear sky aur 29°C hai.”'
                  : '“Scanning your active window via UIA and summarizing three main topics cleanly.”'}
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#38e8ff]/20 bg-black/30 px-4 py-3">
              <span className="font-mono text-[11px] text-mist">Echo-tail VAD &amp; Barge-in Monitor</span>
              <VoiceWaveform active mode="friday" barsCount={10} />
            </div>
          </div>
        )}

        {category.previewType === 'control' && (
          <div className="space-y-4">
            <p className="text-xs text-mist">Click a control below to preview F.R.I.D.A.Y.&apos;s cyan ScreenHighlightOverlay targeting:</p>
            <div className="relative rounded-xl border border-white/10 bg-[#081322] p-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUiaTarget('tab')}
                  className={`rounded px-3 py-1.5 text-xs ${uiaTarget === 'tab' ? 'ring-2 ring-[#57ffe0] bg-[#57ffe0]/15 text-[#8ef6ff]' : 'bg-white/5 text-mist'}`}
                >
                  TabItem: Docs
                </button>
                <button
                  type="button"
                  onClick={() => setUiaTarget('search')}
                  className={`flex-1 rounded px-3 py-1.5 text-left text-xs ${uiaTarget === 'search' ? 'ring-2 ring-[#57ffe0] bg-[#57ffe0]/15 text-[#8ef6ff]' : 'bg-white/5 text-mist'}`}
                >
                  Edit: Search bar
                </button>
                <button
                  type="button"
                  onClick={() => setUiaTarget('btn')}
                  className={`rounded px-3 py-1.5 text-xs font-semibold ${uiaTarget === 'btn' ? 'ring-2 ring-[#57ffe0] bg-[#57ffe0]/15 text-[#8ef6ff]' : 'bg-[#38e8ff]/20 text-bone'}`}
                >
                  Invoke
                </button>
              </div>
              <p className="mt-4 font-mono text-[11px] text-[#57ffe0]">
                {uiaTarget === 'btn'
                  ? 'UIA Pattern: InvokePattern → Verified ui_changed=True'
                  : uiaTarget === 'search'
                    ? 'UIA Pattern: ValuePattern + UTF-16LE SendInput ready'
                    : 'UIA Control: TabItem @ norm(210, 140) cached in STA worker'}
              </p>
            </div>
          </div>
        )}

        {category.previewType === 'vision' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-mist">Active Camera Source: DirectShow #{visionCam}</span>
              <button
                type="button"
                onClick={() => setVisionCam((c) => (c + 1) % 2)}
                className="rounded-md border border-[#38e8ff]/40 bg-[#051a26] px-3 py-1 text-xs font-semibold text-[#8ef6ff]"
              >
                Switch Camera ({visionCam === 0 ? 'Integrated' : 'USB'})
              </button>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#06101b] p-4 font-mono text-xs">
              <p className="text-emerald-300">[YOLOv8n] unique_people_ids: &#123;1&#125; · persons: 1</p>
              <p className="mt-1.5 text-[#7be9ff]">[InsightFace buffalo_l] Similarity ≥ 0.45 → Alex R. (Synthetic)</p>
              <p className="mt-1.5 text-amber-200">[Gesture Experimental] Open Palm → STOP · Victory → SCREENSHOT</p>
            </div>
          </div>
        )}

        {category.previewType === 'genai' && (
          <div className="space-y-3">
            <p className="text-xs text-mist">Concurrent 2-seed Pollinations FLUX generation + SDXL fallback preview:</p>
            <div className="grid grid-cols-2 gap-3">
              {[1, 2].map((seed) => (
                <div
                  key={seed}
                  className="flex aspect-video flex-col justify-end rounded-xl border border-[#38e8ff]/25 p-3"
                  style={{
                    background:
                      seed === 1
                        ? 'radial-gradient(circle at 30% 30%, #38e8ff55, #07192b 75%)'
                        : 'radial-gradient(circle at 70% 40%, #818cf855, #0b1128 75%)',
                  }}
                >
                  <p className="font-mono text-[10px] text-[#8ef6ff]">FLUX SEED #{seed * 4192}</p>
                  <p className="text-[11px] font-semibold text-bone">Concurrent Thread #{seed}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {category.previewType === 'memory' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setMemoryItems((prev) =>
                    prev.some((x) => x.k === 'editor') ? prev : [...prev, { k: 'editor', v: 'VS Code' }],
                  )
                }
                className="rounded-md bg-[#38e8ff]/20 px-3 py-1.5 font-mono text-[11px] text-[#9cf8ff]"
              >
                + Remember editor is VS Code
              </button>
              <button
                type="button"
                onClick={() => setMemoryItems([{ k: 'nickname', v: 'Pruthvi' }, { k: 'language', v: 'Hinglish' }])}
                className="rounded-md border border-white/15 px-2.5 py-1.5 font-mono text-[11px] text-mist"
              >
                Forget demo
              </button>
            </div>
            <div className="space-y-1.5 rounded-xl border border-white/10 bg-[#050d17] p-3 font-mono text-xs">
              <p className="text-[10px] text-smoke">Data/FridayMemory.sqlite3 (Simulated)</p>
              {memoryItems.map((m) => (
                <p key={m.k} className="text-bone">
                  <span className="text-[#57ffe0]">{m.k}</span> = &quot;{m.v}&quot;
                </p>
              ))}
              <p className="pt-1 text-[10px] text-rose-300/90">
                ✓ Secret Guard: patterns matching gsk_ / AIza / OTP are rejected before SQLite write.
              </p>
            </div>
          </div>
        )}

        {category.previewType === 'mobile' && (
          <div className="mx-auto max-w-[260px] rounded-2xl border border-[#38e8ff]/35 bg-[#050e19] p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2 text-[10px] font-mono">
              <span className="text-[#57ffe0]">https://local-ip:5000</span>
              <span className="text-emerald-300">REMOTE_TOKEN ✓</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg bg-white/5 p-2 text-bone">📸 Scan Camera</div>
              <div className="rounded-lg bg-white/5 p-2 text-bone">🧭 GPS Beacon</div>
              <div className="rounded-lg bg-white/5 p-2 text-bone">🎙 Toggle Mic</div>
              <div className="rounded-lg bg-rose-950/50 p-2 text-rose-200">⏹ Stop Speech</div>
            </div>
            <p className="mt-3 text-[10px] text-mist">
              Note: Returns HTTP 423 automatically whenever local Live Desktop automation is active.
            </p>
          </div>
        )}

        {category.previewType === 'system' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              {(
                [
                  { id: 'apod', label: 'NASA APOD' },
                  { id: 'iss', label: 'ISS Orbit' },
                  { id: 'neo', label: 'Asteroids' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSpaceFeed(s.id)}
                  className={`flex-1 rounded-lg py-1.5 font-mono text-[11px] font-semibold ${
                    spaceFeed === s.id ? 'bg-[#38e8ff] text-[#020912]' : 'bg-white/5 text-mist'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-white/10 bg-[#06111e] p-4 text-xs">
              {spaceFeed === 'apod' && (
                <>
                  <p className="font-mono text-[10px] text-[#7be9ff]">DAILY WALLPAPER SCHEDULER</p>
                  <p className="mt-1 font-semibold text-bone">Astronomy Picture of the Day + JWST Feed</p>
                  <p className="mt-1 text-mist">Downloads daily NASA observation to local static cache and updates Windows desktop wallpaper.</p>
                </>
              )}
              {spaceFeed === 'iss' && (
                <>
                  <p className="font-mono text-[10px] text-[#57ffe0]">OPEN-NOTIFY HAVERSINE MONITOR</p>
                  <p className="mt-1 font-semibold text-bone">Overhead Alert Threshold: &lt; 500 km</p>
                  <p className="mt-1 text-mist">Checks ISS ground track every 3 minutes and syncs Frontend/Files/ISS.data.</p>
                </>
              )}
              {spaceFeed === 'neo' && (
                <>
                  <p className="font-mono text-[10px] text-amber-300">NASA NeoWs + LAUNCH AUTOPILOT</p>
                  <p className="mt-1 font-semibold text-bone">Close-Approach Miss Distance &amp; T-5m Launch Auto-Open</p>
                  <p className="mt-1 text-mist">Tracks orbital launches and opens livestream links automatically at T-minus 5 minutes.</p>
                </>
              )}
            </div>
          </div>
        )}

        {category.previewType === 'engines' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['auto', 'gemini', 'offline', 'groq', 'openai'] as const).map((eng) => (
                <button
                  key={eng}
                  type="button"
                  onClick={() => setEngineChoice(eng)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] uppercase ${
                    engineChoice === eng ? 'bg-[#38e8ff] text-[#020912] font-bold' : 'bg-white/5 text-mist'
                  }`}
                >
                  {eng}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-white/10 bg-[#050e19] p-4 text-xs">
              {engineChoice === 'auto' && 'Auto: Connects Gemini Live native audio/screen when key present, gracefully routing to Groq or local GGUF offline.'}
              {engineChoice === 'gemini' && 'Gemini Live (v1beta): Persistent bidirectional 16/24 kHz audio + compressed JPEG screen stream with context compression.'}
              {engineChoice === 'offline' && 'Offline: Bundled Vulkan llama-server (--fit-target 384) running Qwen3.5-4B or GUI-Owl-1.5-2B + isolated faster-whisper.'}
              {engineChoice === 'groq' && 'Groq: Ultra-fast whisper-large-v3-turbo STT + openai/gpt-oss-20b chat + Llama-4 vision planning.'}
              {engineChoice === 'openai' && 'OpenAI: Optional vision planner & gpt-4o-mini-transcribe / gpt-6-luna main chat adapter.'}
            </div>
          </div>
        )}
      </div>

      <p className="mt-5 border-t border-white/10 pt-3 font-mono text-[10px] text-smoke">
        Deterministic browser preview reflecting actual modules inside F.R.I.D.A.Y.
      </p>
    </div>
  );
}
