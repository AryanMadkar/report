'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Maximize2, Minimize2, X } from 'lucide-react';
import DecryptedText from '@/components/DecryptedText';
import SpotlightCard from '@/components/SpotlightCard';
import MermaidBlock from './MermaidBlock';
import TopologyFlow from './TopologyFlow';
import TelemetryChart from './TelemetryChart';
import { CHECKPOINTS } from './checkpoints';

export default function ReportHUD({
  activeIndex,
  isOverview,
  bannerOpen,
  inspectMode,
  onSelectNode,
  onOpenBanner,
  onCloseBanner,
  onPrev,
  onNext,
  onToggleOverview,
  onToggleInspect,
  onOpenCommandMenu,
}) {
  const [expanded, setExpanded] = useState(false);
  const checkpoint = CHECKPOINTS[activeIndex];

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Editorial Top Hairline Header */}
      <header className="pointer-events-auto flex items-center justify-between border-b border-white/10 bg-[#020205]/70 px-6 py-4 text-white sm:px-10">
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-medium tracking-[0.22em] text-zinc-200 uppercase">
            Networking Report
          </span>
          <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
            {'// 2026'}
          </span>
        </div>

        <div className="font-mono text-[11px] tracking-widest text-zinc-400">
          {isOverview
            ? 'OVERVIEW'
            : `FIG. ${checkpoint.index} — 0${CHECKPOINTS.length - 1}`}
        </div>

        <div className="flex items-center gap-5 text-[11px] tracking-[0.18em] uppercase">
          <button
            type="button"
            onClick={onOpenCommandMenu}
            className="hidden font-mono text-zinc-400 transition-colors hover:text-white sm:inline"
          >
            ⌘K
          </button>
          <button
            type="button"
            onClick={onToggleOverview}
            className={`transition-colors ${
              isOverview ? 'text-white underline underline-offset-4' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={onToggleInspect}
            className={`transition-colors ${
              inspectMode ? 'text-white underline underline-offset-4' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {inspectMode ? 'Inspect: On' : 'Inspect'}
          </button>
        </div>
      </header>

      {/* Wide Right-Side Editorial Reader Drawer */}
      <AnimatePresence mode="wait">
        {bannerOpen && !isOverview && (
          <motion.aside
            key={checkpoint.id}
            data-editorial-panel="true"
            onWheel={(e) => e.stopPropagation()}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto fixed top-[53px] right-0 bottom-[53px] z-20 flex flex-col justify-between overflow-y-auto border-l border-white/12 bg-zinc-950/94 p-6 text-white transition-[width,max-width] duration-300 sm:p-10 ${
              expanded
                ? 'w-full md:w-[74vw] lg:w-[68vw] max-w-[1040px]'
                : 'w-full md:w-[54vw] lg:w-[50vw] max-w-[780px]'
            }`}
          >
            <div className="space-y-7">
              {/* Section Index, Expand & Close */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-widest text-zinc-400 uppercase">
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: checkpoint.accent }}
                  />
                  <DecryptedText
                    text={`${checkpoint.index} · ${checkpoint.badge}`}
                    animateOn="view"
                    speed={35}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    aria-label={expanded ? 'Collapse panel' : 'Expand panel'}
                    className="hidden text-zinc-400 transition-colors hover:text-white md:inline-flex"
                  >
                    {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={onCloseBanner}
                    aria-label="Close panel"
                    className="text-zinc-400 transition-colors hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              {/* Editorial Title & Subtitle */}
              <div className="space-y-2.5">
                <motion.h2
                  initial={{ opacity: 0, filter: 'blur(6px)', y: 12 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="text-3xl font-light tracking-tight text-white sm:text-4xl"
                >
                  {checkpoint.title}
                </motion.h2>
                <p className="font-mono text-xs text-zinc-400">
                  {checkpoint.subtitle}
                </p>
              </div>

              <p className="text-sm leading-relaxed font-light text-zinc-300 sm:text-base">
                {checkpoint.description}
              </p>

              {/* Tabular Stats with SpotlightCard */}
              {checkpoint.stats && (
                <div className="grid grid-cols-3 gap-2 border-y border-white/10 py-4">
                  {checkpoint.stats.map((stat) => (
                    <SpotlightCard
                      key={stat.label}
                      theme="dark"
                      intensity={0.22}
                      borderGlow={0.35}
                      className="rounded-none border border-white/10 bg-zinc-950/80 p-3"
                    >
                      <div className="font-mono text-sm font-medium text-white">
                        {stat.value}
                      </div>
                      <div className="mt-1 text-[10px] tracking-wider text-zinc-500 uppercase">
                        {stat.label}
                      </div>
                    </SpotlightCard>
                  ))}
                </div>
              )}

              {/* Optional Long-Form Sections */}
              {checkpoint.sections && (
                <div className="space-y-5">
                  {checkpoint.sections.map((section) => (
                    <div key={section.heading} className="space-y-1.5 border-l border-white/15 pl-4">
                      <h3 className="text-xs font-medium tracking-wider text-zinc-200 uppercase">
                        {section.heading}
                      </h3>
                      <p className="text-sm leading-relaxed font-light text-zinc-300">
                        {section.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Upcoming Nodes (Profile 00) */}
              {checkpoint.upcomingNodes && (
                <div className="space-y-2.5">
                  <div className="text-[10px] font-medium tracking-[0.2em] text-zinc-500 uppercase">
                    Upcoming Modules
                  </div>
                  <div className="divide-y divide-white/10 border-y border-white/10">
                    {checkpoint.upcomingNodes.map((node) => (
                      <div
                        key={node.index}
                        className="flex items-baseline gap-3 py-2.5 text-xs sm:text-sm"
                      >
                        <span className="font-mono text-[11px] text-zinc-500">
                          {node.index}
                        </span>
                        <span className="font-light text-zinc-300">
                          {node.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Interactive Topology Flow (XYFlow) or Mermaid fallback */}
              {checkpoint.topology ? (
                <div className="space-y-2">
                  <div className="text-[10px] font-medium tracking-[0.2em] text-zinc-500 uppercase">
                    Interactive Packet Flow (Drag / Zoom)
                  </div>
                  <TopologyFlow diagram={checkpoint.topology} />
                </div>
              ) : (
                checkpoint.mermaidChart && (
                  <div className="space-y-2">
                    <div className="text-[10px] font-medium tracking-[0.2em] text-zinc-500 uppercase">
                      Packet Flow
                    </div>
                    <MermaidBlock chart={checkpoint.mermaidChart} />
                  </div>
                )
              )}

              {/* Telemetry Chart (Recharts) */}
              {checkpoint.telemetry && (
                <div className="space-y-2">
                  <div className="text-[10px] font-medium tracking-[0.2em] text-zinc-500 uppercase">
                    {checkpoint.telemetry.title}
                  </div>
                  <TelemetryChart
                    data={checkpoint.telemetry.data}
                    color={checkpoint.accent}
                    unit={checkpoint.telemetry.unit}
                  />
                </div>
              )}

              {/* Key Takeaways */}
              {checkpoint.takeaways && (
                <div className="space-y-2">
                  <div className="text-[10px] font-medium tracking-[0.2em] text-zinc-500 uppercase">
                    Key Takeaways
                  </div>
                  <ul className="divide-y divide-white/10 border-y border-white/10 text-xs font-light text-zinc-300 sm:text-sm">
                    {checkpoint.takeaways.map((item) => (
                      <li key={item} className="py-3 leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Minimal Prev / Next Footer */}
            <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs tracking-wider uppercase">
              <button
                type="button"
                onClick={onPrev}
                disabled={activeIndex === 0}
                className="flex items-center gap-2 text-zinc-300 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-30"
              >
                <ArrowLeft className="size-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={activeIndex === CHECKPOINTS.length - 1}
                className="flex items-center gap-2 text-white transition-colors hover:text-zinc-300 disabled:pointer-events-none disabled:opacity-30"
              >
                <span>Next</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Editorial Bottom Index */}
      <footer className="pointer-events-auto flex items-center justify-between border-t border-white/10 bg-[#020205]/75 px-6 py-3.5 text-white sm:px-10">
        <nav className="flex flex-wrap items-center gap-5 sm:gap-8">
          {CHECKPOINTS.map((cp, idx) => {
            const active = !isOverview && idx === activeIndex;
            return (
              <button
                key={cp.id}
                type="button"
                onClick={() => onSelectNode(idx)}
                className={`group flex items-baseline gap-2 border-b pb-0.5 text-xs transition-all ${
                  active
                    ? 'border-white text-white'
                    : 'border-transparent text-zinc-500 hover:text-zinc-200'
                }`}
              >
                <span className="font-mono text-[10px]">{cp.index}</span>
                <span className="tracking-wide">{cp.label}</span>
              </button>
            );
          })}
        </nav>

        {!bannerOpen && !isOverview ? (
          <button
            type="button"
            onClick={onOpenBanner}
            className="hidden text-[11px] tracking-[0.16em] text-zinc-400 uppercase transition-colors hover:text-white sm:block"
          >
            Open Brief →
          </button>
        ) : (
          <span className="hidden font-mono text-[10px] tracking-widest text-zinc-500 uppercase sm:block">
            ← / → Navigate · Esc Close
          </span>
        )}
      </footer>
    </div>
  );
}
