import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  architectureNodes,
  caseStudyTopics,
  implementationMatrix,
  type ImplementationStatus,
} from '../data/fridayData';
import { EASE } from '../components/fx';

const LAYER_STYLES: Record<string, { border: string; badge: string; text: string }> = {
  input: { border: 'border-[#57ffe0]/40', badge: 'bg-[#57ffe0]/15 text-[#57ffe0]', text: 'Input Layer' },
  cognition: { border: 'border-[#38e8ff]/45', badge: 'bg-[#38e8ff]/15 text-[#8ef6ff]', text: 'Reasoning Plane' },
  grounding: { border: 'border-sky-400/40', badge: 'bg-sky-400/15 text-sky-200', text: 'Visual Grounding' },
  governance: { border: 'border-amber-400/45', badge: 'bg-amber-400/15 text-amber-200', text: 'Human Safety' },
  execution: { border: 'border-indigo-400/40', badge: 'bg-indigo-400/15 text-indigo-200', text: 'OS & Subsystems' },
};

const STATUS_BADGE: Record<ImplementationStatus, string> = {
  Implemented: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/40',
  Experimental: 'bg-amber-500/15 text-amber-200 ring-amber-400/40',
  Planned: 'bg-sky-500/15 text-sky-200 ring-sky-400/40',
};

export default function BehindIntelligence() {
  const [selectedNodeId, setSelectedNodeId] = useState(architectureNodes[2].id);
  const [openTopicId, setOpenTopicId] = useState<string>(caseStudyTopics[0].id);
  const [statusFilter, setStatusFilter] = useState<ImplementationStatus | 'All'>('All');

  const activeNode = architectureNodes.find((n) => n.id === selectedNodeId) ?? architectureNodes[0];

  const visibleMatrix =
    statusFilter === 'All'
      ? implementationMatrix
      : implementationMatrix.filter((m) => m.status === statusFilter);

  return (
    <div className="space-y-14">
      {/* Interactive Architecture Topology Diagram */}
      <div className="rounded-2xl border border-[#38e8ff]/20 bg-[#040912] p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#38e8ff]">
              Interactive Architecture Topology
            </p>
            <h3 className="mt-1.5 font-sans text-xl font-semibold text-bone sm:text-2xl">
              Click any component to inspect its exact pipeline responsibility
            </h3>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-mist">
            Verified against Backend/LiveAgent &amp; main.py
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* Clickable Component Graph */}
          <div className="relative flex flex-col justify-center gap-3 rounded-xl border border-white/10 bg-[#02060c] p-4 sm:p-6">
            {/* Pipeline Flow Indicator */}
            <div className="mb-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-smoke">
              <span className="text-[#57ffe0]">Voice / Screen</span>
              <span>→</span>
              <span className="text-[#38e8ff]">STT &amp; Cognition</span>
              <span>→</span>
              <span className="text-sky-300">UIA + RapidOCR</span>
              <span>→</span>
              <span className="text-amber-300">Observe / Assist / Live</span>
              <span>→</span>
              <span className="text-indigo-300">OS &amp; Verify</span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {architectureNodes.map((node, index) => {
                const selected = node.id === selectedNodeId;
                const style = LAYER_STYLES[node.layer];
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    aria-pressed={selected}
                    className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? `${style.border} bg-[#081a2a] shadow-[0_0_28px_rgba(56,232,255,0.16)]`
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]'
                    } ${index === architectureNodes.length - 1 ? 'sm:col-span-2' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${style.badge}`}>
                        {style.text}
                      </span>
                      <span className="font-mono text-[10px] text-smoke">{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <p className="mt-2.5 text-sm font-semibold text-bone group-hover:text-[#9cf8ff]">{node.label}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-mist">{node.sublabel}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Node Inspector Panel */}
          <div className="flex flex-col justify-between rounded-xl border border-[#38e8ff]/25 bg-[#06111e] p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-[#38e8ff]/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#7be9ff]">
                  Component Inspector
                </span>
                <span className="font-mono text-[11px] text-mist">{activeNode.module}</span>
              </div>
              <h4 className="mt-4 font-display text-3xl tracking-wide text-bone">{activeNode.label}</h4>
              <p className="mt-2 text-sm leading-relaxed text-bone/85">{activeNode.summary}</p>

              <ul className="mt-4 space-y-2.5">
                {activeNode.details.map((d) => (
                  <li key={d} className="flex gap-2.5 text-xs leading-relaxed text-mist">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38e8ff]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-smoke">Protocols &amp; Primitives</p>
              <div className="flex flex-wrap gap-1.5">
                {activeNode.protocols.map((p) => (
                  <span key={p} className="rounded-full border border-[#38e8ff]/25 bg-[#031420] px-2.5 py-1 font-mono text-[11px] text-[#9cf8ff]">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable 12-Topic Deep-Dive Case Study */}
      <div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#38e8ff]">
              12 Engineering Deep-Dives
            </p>
            <h3 className="mt-1 font-sans text-xl font-semibold text-bone sm:text-2xl">
              System Decisions, Hardware Optimization &amp; Root-Cause Fixes
            </h3>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-mist">
            Grounded strictly in the source implementation and test reports. Zero invented accuracy metrics or fabricated benchmarks.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {caseStudyTopics.map((topic) => {
            const expanded = openTopicId === topic.id;
            return (
              <div
                key={topic.id}
                className={`overflow-hidden rounded-xl border transition ${
                  expanded
                    ? 'border-[#38e8ff]/45 bg-[#06121f] md:col-span-2'
                    : 'border-white/10 bg-[#040912] hover:border-white/25'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenTopicId(expanded ? '' : topic.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#38e8ff]">{topic.number}</span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">{topic.kicker}</span>
                    </div>
                    <h4 className="mt-1 text-base font-semibold text-bone sm:text-lg">{topic.title}</h4>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 font-mono text-sm text-[#7be9ff]">
                    {expanded ? '−' : '+'}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="overflow-hidden border-t border-white/10"
                    >
                      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.2fr_1.5fr]">
                        <div>
                          <p className="text-sm leading-relaxed text-bone/90">{topic.summary}</p>
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {topic.codeRefs.map((ref) => (
                              <span key={ref} className="rounded bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-[#8ef6ff]">
                                {ref}
                              </span>
                            ))}
                          </div>
                        </div>
                        <ul className="space-y-2.5">
                          {topic.technicalPoints.map((pt) => (
                            <li key={pt} className="flex gap-2.5 text-xs leading-relaxed text-mist sm:text-[13px]">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38e8ff]" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest Implementation Status Matrix */}
      <div className="rounded-2xl border border-white/10 bg-[#040912] p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#57ffe0]">
              Implementation Audit
            </p>
            <h3 className="mt-1 font-sans text-xl font-semibold text-bone sm:text-2xl">
              Implemented vs. Experimental vs. Planned
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Implemented', 'Experimental', 'Planned'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                  statusFilter === tab
                    ? 'bg-[#38e8ff] text-[#020912]'
                    : 'border border-white/15 bg-white/[0.03] text-mist hover:text-bone'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid gap-6 ${visibleMatrix.length > 1 ? 'lg:grid-cols-3' : 'grid-cols-1'}`}>
          {visibleMatrix.map((group) => (
            <div key={group.status} className="rounded-xl border border-white/10 bg-[#02060c] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ring-1 ${STATUS_BADGE[group.status]}`}>
                  {group.status}
                </span>
                <span className="font-mono text-[10px] text-smoke">{group.items.length} groups</span>
              </div>
              <p className="mb-4 text-xs text-mist">{group.headline}</p>
              <div className="space-y-3">
                {group.items.map((item) => (
                  <div key={item.title} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
                    <p className="text-xs font-semibold text-bone">{item.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-mist">{item.detail}</p>
                    <p className="mt-1.5 font-mono text-[10px] text-[#7be9ff]/80">{item.module}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
