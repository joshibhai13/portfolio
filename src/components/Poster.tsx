import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Palette, Project } from '../data/portfolio';
import { useReducedMotionPref } from '../hooks/useMedia';

/**
 * Generated "key art" for thumbnails — layered gradients, light falloff and a motif.
 * No stock imagery: every card is art-directed from its palette.
 */
export function PosterBackdrop({ palette, children, className = '' }: { palette: Palette; children?: ReactNode; className?: string }) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 85% 10%, ${palette.via} 0%, transparent 60%),
          radial-gradient(90% 80% at 0% 100%, ${palette.from} 0%, transparent 70%),
          linear-gradient(160deg, ${palette.from} 0%, ${palette.to} 100%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute -right-1/4 -top-1/3 h-[140%] w-[70%] rotate-[18deg] opacity-40 blur-2xl"
        style={{ background: `linear-gradient(90deg, transparent, ${palette.accent}55, transparent)` }}
      />
      <div aria-hidden className="absolute inset-0 opacity-[0.18] [background-image:repeating-linear-gradient(0deg,rgba(255,255,255,0.06)_0px,rgba(255,255,255,0.06)_1px,transparent_1px,transparent_4px)]" />
      {children}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
    </div>
  );
}

const WAVE_HEIGHTS = [10, 18, 28, 40, 24, 48, 34, 52, 30, 42, 22, 32, 16, 26, 12];

/**
 * Original cinematic F.R.I.D.A.Y. project poster:
 * luminous cyan intelligence core, harmonic sound waves, orbiting telemetry ticks,
 * and floating dark-glass Windows desktop fragments.
 */
export function FridayPosterArt({ className = '', animated = true }: { className?: string; animated?: boolean }) {
  const reduced = useReducedMotionPref();
  const live = animated && !reduced;

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-[#020509] ${className}`}
      style={{
        background:
          'radial-gradient(90% 75% at 68% 36%, rgba(14,116,164,0.34) 0%, rgba(7,44,68,0.18) 42%, transparent 72%), radial-gradient(70% 60% at 15% 85%, rgba(56,232,255,0.10), transparent 65%), #02050a',
      }}
    >
      {/* Subtle architectural perspective grid */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(56,232,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(56,232,255,0.22) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(circle at 66% 38%, black 18%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(circle at 66% 38%, black 18%, transparent 78%)',
        }}
      />

      <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id="friday-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8ef6ff" stopOpacity="0.92" />
            <stop offset="28%" stopColor="#38e8ff" stopOpacity="0.52" />
            <stop offset="65%" stopColor="#0284c7" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#02050a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="friday-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#12283c" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#060f1a" stopOpacity="0.86" />
          </linearGradient>
          <linearGradient id="friday-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38e8ff" stopOpacity="0" />
            <stop offset="50%" stopColor="#38e8ff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#38e8ff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Luminance field behind intelligence core */}
        <circle cx="430" cy="185" r="210" fill="url(#friday-core-glow)" />

        {/* Orbital intelligence core rings */}
        <g transform="translate(430 185)">
          <circle r="138" fill="none" stroke="#38e8ff" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 8" />
          <motion.g
            animate={live ? { rotate: 360 } : undefined}
            transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          >
            <circle r="112" fill="none" stroke="#38e8ff" strokeOpacity="0.34" strokeWidth="1.4" strokeDasharray="56 18 14 24" />
            <circle cx="112" cy="0" r="3.5" fill="#8ef6ff" />
            <circle cx="-112" cy="0" r="2.5" fill="#38e8ff" />
          </motion.g>
          <motion.g
            animate={live ? { rotate: -360 } : undefined}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          >
            <circle r="82" fill="none" stroke="#7be9ff" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="28 12 8 12" />
            <path d="M-82 0 L-90 0 M82 0 L90 0 M0 -82 L0 -90 M0 82 L0 90" stroke="#8ef6ff" strokeWidth="1.5" strokeOpacity="0.7" />
          </motion.g>
          <motion.circle
            r="46"
            fill="none"
            stroke="#38e8ff"
            strokeWidth="2"
            strokeOpacity="0.78"
            animate={live ? { scale: [1, 1.07, 1], opacity: [0.68, 0.95, 0.68] } : undefined}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle r="22" fill="#041524" stroke="#9cf8ff" strokeWidth="2.2" />
          <circle r="9" fill="#b8fbff" />
        </g>

        {/* Harmonic waveform arc beneath the core */}
        <g transform="translate(332 325)">
          <line x1="-10" y1="26" x2="210" y2="26" stroke="url(#friday-beam)" strokeWidth="1.2" />
          {WAVE_HEIGHTS.map((h, i) => (
            <motion.rect
              key={i}
              x={i * 13}
              y={26 - h / 2}
              width="5"
              height={h}
              rx="2.5"
              fill={i % 3 === 0 ? '#8ef6ff' : '#38e8ff'}
              fillOpacity={0.38 + (i % 4) * 0.14}
              animate={
                live
                  ? {
                      scaleY: [0.75, 1.28, 0.82],
                      opacity: [0.45, 0.95, 0.45],
                    }
                  : undefined
              }
              style={{ transformOrigin: `${i * 13 + 2.5}px 26px` }}
              transition={{ duration: 1.4 + (i % 5) * 0.25, delay: i * 0.06, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </g>

        {/* Floating desktop interface fragments — positioned in right quadrant clear of bottom-left typography */}
        {/* Fragment 1: Browser + OCR bounding focus */}
        <g transform="translate(328 28)">
          <rect width="176" height="86" rx="10" fill="url(#friday-glass)" stroke="#38e8ff" strokeOpacity="0.34" strokeWidth="1.2" />
          <circle cx="16" cy="14" r="3" fill="#ff5f57" fillOpacity="0.8" />
          <circle cx="26" cy="14" r="3" fill="#febc2e" fillOpacity="0.8" />
          <circle cx="36" cy="14" r="3" fill="#28c840" fillOpacity="0.8" />
          <rect x="48" y="9" width="112" height="10" rx="5" fill="#0d2236" stroke="#38e8ff" strokeOpacity="0.25" strokeWidth="0.8" />
          <rect x="14" y="30" width="96" height="7" rx="3" fill="#e2f6ff" fillOpacity="0.45" />
          <rect x="14" y="43" width="136" height="5.5" rx="3" fill="#94b8d8" fillOpacity="0.28" />
          {/* Cyan UIA target reticle */}
          <rect x="108" y="56" width="56" height="20" rx="4" fill="#38e8ff" fillOpacity="0.16" stroke="#57ffe0" strokeWidth="1.4" />
          <text x="115" y="69" fill="#8ef6ff" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="600">
            UIA:CLICK
          </text>
        </g>

        {/* Fragment 2: Live Canvas stroke & Vision card */}
        <g transform="translate(454 274)">
          <rect width="166" height="96" rx="10" fill="url(#friday-glass)" stroke="#38e8ff" strokeOpacity="0.3" strokeWidth="1.2" />
          <text x="12" y="18" fill="#67e8f9" fontFamily="JetBrains Mono, monospace" fontSize="8" letterSpacing="1.2">
            DRAW_STROKES · YOLOv8
          </text>
          <path d="M16 70 L48 38 L74 58 L106 30 L148 70" fill="none" stroke="#57ffe0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="122" cy="34" r="7" fill="none" stroke="#8ef6ff" strokeWidth="1.6" />
          <path d="M16 80 H150" stroke="#38e8ff" strokeOpacity="0.32" strokeWidth="1.2" />
        </g>

        {/* Fragment 3: Safety Mode & Voice status pill */}
        <g transform="translate(486 128)">
          <rect width="134" height="44" rx="9" fill="url(#friday-glass)" stroke="#57ffe0" strokeOpacity="0.4" strokeWidth="1" />
          <circle cx="18" cy="22" r="4.5" fill="#57ffe0" />
          <text x="30" y="19" fill="#e6fbff" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="700">
            OBSERVE · ASSIST
          </text>
          <text x="30" y="32" fill="#7be9ff" fontFamily="JetBrains Mono, monospace" fontSize="8">
            LIVE AGENT READY
          </text>
        </g>
      </svg>

      {/* Vignette gradients preserving crisp left-side typography contrast */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#02050a]/95 via-[#02050a]/45 to-transparent" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/25 to-black/25" />
    </div>
  );
}

/** Motif illustrations for each Original, built from the project's own architecture. */
export function ProjectArt({ project, className = '' }: { project: Project; className?: string }) {
  if (project.motif === 'friday') {
    return <FridayPosterArt className={className} />;
  }

  const a = project.palette.accent;
  return (
    <PosterBackdrop palette={project.palette} className={className}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id={`g-${project.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={a} stopOpacity="0.55" />
            <stop offset="100%" stopColor={a} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="290" cy="120" r="130" fill={`url(#g-${project.id})`} />
        {project.motif === 'shield' && (
          <g transform="translate(232 40)" fill="none" stroke={a} strokeOpacity="0.85">
            <path d="M58 0 L116 22 V78 C116 120 90 146 58 160 C26 146 0 120 0 78 V22 Z" strokeWidth="2" />
            <path d="M58 16 L102 33 V78 C102 111 82 132 58 144 C34 132 14 111 14 78 V33 Z" strokeWidth="1" strokeOpacity="0.4" />
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1="30" x2={i % 2 ? 72 : 86} y1={56 + i * 14} y2={56 + i * 14} strokeWidth="3" strokeLinecap="round" strokeOpacity={0.35 + i * 0.1} />
            ))}
            <path d="M40 124 l12 12 l26 -28" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {project.motif === 'flow' && (
          <g fill="none" stroke={a}>
            <rect x="200" y="56" width="150" height="94" rx="12" strokeWidth="2" strokeOpacity="0.85" />
            <rect x="214" y="72" width="28" height="20" rx="4" strokeOpacity="0.7" />
            <line x1="214" x2="330" y1="124" y2="124" strokeWidth="3" strokeOpacity="0.4" strokeDasharray="18 8" />
            <g transform="translate(176 196)" fontFamily="Inter" fontSize="10" fill={a} stroke="none" letterSpacing="2">
              <circle cx="16" cy="16" r="16" fill="none" stroke={a} strokeWidth="2" />
              <path d="M34 16 h46" stroke={a} strokeWidth="2" />
              <circle cx="96" cy="16" r="16" fill="none" stroke={a} strokeWidth="2" strokeOpacity="0.8" />
              <path d="M112 8 l38 -22 M112 24 l38 22" stroke={a} strokeWidth="2" strokeOpacity="0.6" />
              <circle cx="166" cy="-18" r="10" fill={a} fillOpacity="0.8" />
              <circle cx="166" cy="50" r="10" fill="none" stroke={a} strokeWidth="2" strokeOpacity="0.5" />
            </g>
          </g>
        )}
        {project.motif === 'tenants' && (
          <g fill="none" stroke={a}>
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={196 + c * 44}
                  y={50 + r * 44}
                  width="34"
                  height="34"
                  rx="7"
                  strokeWidth="1.6"
                  strokeOpacity={0.25 + ((r + c) % 3) * 0.25}
                  fill={(r + c) % 4 === 0 ? a : 'none'}
                  fillOpacity="0.25"
                />
              )),
            )}
            <path d="M188 200 h190" strokeWidth="2" strokeOpacity="0.7" />
            <path d="M188 214 h190" strokeWidth="1" strokeOpacity="0.35" />
            <path d="M188 228 h190" strokeWidth="1" strokeOpacity="0.2" />
          </g>
        )}
      </svg>
    </PosterBackdrop>
  );
}

/** Small platform mark used in the nav and on cards. */
export function SeriesMark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <svg viewBox="0 0 24 32" className="h-[1.1em] w-auto" aria-hidden>
        <path d="M18 6c-1.8-1.8-4-2.6-6.5-2.6C7.6 3.4 5 5.6 5 9c0 7.6 14 4.6 14 11.6 0 3-2.8 5-6.4 5-3 0-5.4-1.2-7.2-3" fill="none" stroke="#e5132b" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span className="font-sans text-[0.62em] font-bold tracking-[0.36em] text-mist">SERIES</span>
    </span>
  );
}
