import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotionPref } from '../hooks/useMedia';

export type CoreStatus = 'IDLE' | 'LISTENING' | 'THINKING' | 'EXECUTING' | 'VERIFYING' | 'PAUSED' | 'OBSERVING';

const STATUS_COLORS: Record<CoreStatus, string> = {
  IDLE: '#38e8ff',
  LISTENING: '#57ffe0',
  OBSERVING: '#7be9ff',
  THINKING: '#a5b4fc',
  EXECUTING: '#38bdf8',
  VERIFYING: '#46e3a8',
  PAUSED: '#fbbf24',
};

/**
 * Original programmatic canvas + SVG Intelligence Core for F.R.I.D.A.Y.
 * Uses GPU-friendly 2D canvas arcs and depth particles with a clean static fallback when motion is reduced.
 */
export function IntelligenceCore({
  status = 'OBSERVING',
  size = 320,
  compact = false,
  className = '',
}: {
  status?: CoreStatus;
  size?: number;
  compact?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotionPref();
  const color = STATUS_COLORS[status];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dim = size;
    canvas.width = dim * dpr;
    canvas.height = dim * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nodes = Array.from({ length: compact ? 16 : 30 }, (_, i) => ({
      angle: (i / (compact ? 16 : 30)) * Math.PI * 2,
      radius: dim * (0.29 + (i % 5) * 0.038),
      speed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.08),
      size: i % 3 === 0 ? 2.2 : 1.3,
      phase: i * 0.7,
    }));

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, dim, dim);
      const cx = dim / 2;
      const cy = dim / 2;
      const speedMult = status === 'EXECUTING' ? 2.2 : status === 'THINKING' ? 1.8 : status === 'LISTENING' ? 1.45 : status === 'PAUSED' ? 0.35 : 1.0;

      // Luminance aura
      const aura = ctx.createRadialGradient(cx, cy, dim * 0.04, cx, cy, dim * 0.48);
      aura.addColorStop(0, `${color}44`);
      aura.addColorStop(0.45, `${color}14`);
      aura.addColorStop(1, 'transparent');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, dim, dim);

      // Outer dashed telemetry perimeter
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.08 * speedMult);
      ctx.strokeStyle = `${color}3a`;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, dim * 0.44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Primary segmented orbital ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.28 * speedMult);
      ctx.strokeStyle = `${color}88`;
      ctx.lineWidth = 1.6;
      const arcs = [
        [0, 1.35],
        [1.8, 2.95],
        [3.5, 4.7],
        [5.1, 5.95],
      ];
      for (const [s, e] of arcs) {
        ctx.beginPath();
        ctx.arc(0, 0, dim * 0.34, s, e);
        ctx.stroke();
      }
      ctx.restore();

      // Inner counter-rotating precision ring + calibration ticks
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.44 * speedMult);
      ctx.strokeStyle = `${color}bb`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, dim * 0.24, 0.2, 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, dim * 0.24, 3.3, 5.7);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r1 = dim * 0.245;
        const r2 = dim * (i % 3 === 0 ? 0.28 : 0.262);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.strokeStyle = i % 3 === 0 ? color : `${color}66`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();

      // Orbital particles & delicate neural chords
      const pts: { x: number; y: number }[] = [];
      for (const n of nodes) {
        const a = n.angle + t * n.speed * speedMult;
        const wobble = Math.sin(t * 1.8 + n.phase) * 3;
        const x = cx + Math.cos(a) * (n.radius + wobble);
        const y = cy + Math.sin(a) * (n.radius + wobble);
        pts.push({ x, y });
        ctx.beginPath();
        ctx.arc(x, y, n.size, 0, Math.PI * 2);
        ctx.fillStyle = `${color}aa`;
        ctx.fill();
      }
      if (!compact) {
        ctx.strokeStyle = `${color}1f`;
        ctx.lineWidth = 0.8;
        for (let i = 0; i < pts.length; i++) {
          const next = pts[(i + 3) % pts.length];
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(next.x, next.y);
          ctx.stroke();
        }
      }

      // Inner pulsing nucleus
      const pulse = 1 + Math.sin(t * 2.8 * speedMult) * 0.06;
      const coreGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, dim * 0.14 * pulse);
      coreGrad.addColorStop(0, '#e6fcff');
      coreGrad.addColorStop(0.35, color);
      coreGrad.addColorStop(0.75, `${color}33`);
      coreGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, dim * 0.14 * pulse, 0, Math.PI * 2);
      ctx.fill();
    };

    if (reduced) {
      drawFrame(0.6);
      return;
    }

    let raf = 0;
    let visible = true;
    const start = performance.now();
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const tick = (now: number) => {
      if (visible) {
        drawFrame((now - start) / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [color, compact, reduced, size, status]);

  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <canvas ref={canvasRef} style={{ width: size, height: size }} aria-hidden />
      <div className="pointer-events-none absolute flex flex-col items-center text-center">
        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.34em]" style={{ color }}>
          {status}
        </span>
      </div>
    </div>
  );
}

/** 12-band audio-reactive bar visualizer matching VoiceWaveformWidget (Frontend/LiveAgent/waveform.py). */
export function VoiceWaveform({
  active = false,
  mode = 'idle',
  barsCount = 12,
  className = '',
}: {
  active?: boolean;
  mode?: 'idle' | 'user' | 'friday' | 'paused';
  barsCount?: number;
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const bars = Array.from({ length: barsCount }, (_, i) => i);

  return (
    <div className={`flex h-7 items-center gap-[3px] ${className}`} aria-hidden>
      {bars.map((i) => {
        const restH = 4;
        const peak = 10 + ((Math.sin(i * 1.4) + 1) * 0.5) * 14;
        const bg =
          mode === 'paused'
            ? '#fbbf24'
            : mode === 'friday'
              ? '#38e8ff'
              : mode === 'user'
                ? '#57ffe0'
                : '#23445f';

        return (
          <motion.span
            key={i}
            className="w-[3px] rounded-full"
            style={{ backgroundColor: active ? bg : '#23445f' }}
            animate={
              active && !reduced
                ? {
                    height: [restH, peak, 6 + ((i * 5) % 10), peak * 0.85, restH],
                  }
                : { height: active ? peak * 0.65 : restH }
            }
            transition={
              active && !reduced
                ? {
                    duration: 0.72 + (i % 4) * 0.14,
                    repeat: Infinity,
                    repeatType: 'mirror',
                    delay: i * 0.05,
                    ease: 'easeInOut',
                  }
                : { duration: 0.2 }
            }
          />
        );
      })}
    </div>
  );
}
