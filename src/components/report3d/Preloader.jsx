'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useProgress } from '@react-three/drei';
import { logPerf } from './logger';

export default function Preloader({ sceneReady }) {
  const { progress, active, total, item } = useProgress();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (entered || !sceneReady) return;
    if (!active && (progress >= 100 || total === 0)) {
      const timer = setTimeout(() => {
        logPerf('Preloader', 'All assets & shaders ready, entering scene', {
          progress,
          total,
        });
        setEntered(true);
      }, 320);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [entered, sceneReady, active, progress, total]);

  const pct = total === 0 && sceneReady ? 100 : Math.min(100, Math.round(progress));
  const stageLabel = !sceneReady
    ? 'COMPILING WEBGL SHADERS'
    : pct < 100
      ? 'DECODING DRACO GEOMETRY'
      : 'READY';

  return (
    <AnimatePresence>
      {!entered && (
        <motion.div
          key="editorial-preloader"
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '-4%' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#020205] p-6 text-white sm:p-12"
        >
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-between border-b border-white/10 pb-4 text-[11px] tracking-[0.2em] text-zinc-400 uppercase"
          >
            <span>Networking Report</span>
            <span className="font-mono">00 — 06 // 2026</span>
          </motion.div>

          <div className="my-auto max-w-2xl space-y-8">
            <motion.h1
              initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="text-4xl font-light tracking-tight text-white sm:text-6xl"
            >
              Spatial Infrastructure{' '}
              <span className="text-zinc-500">Brief.</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="space-y-3"
            >
              <div className="h-[1px] w-full overflow-hidden bg-white/15">
                <motion.div
                  className="h-full origin-left bg-white"
                  initial={{ scaleX: 0.04 }}
                  animate={{ scaleX: Math.max(0.04, pct / 100) }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>

              <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
                <span>{stageLabel}</span>
                <span className="tabular-nums">{String(pct).padStart(2, '0')}%</span>
              </div>
            </motion.div>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px] tracking-widest text-zinc-500 uppercase">
            <span className="max-w-xs truncate font-mono">
              {item ? item.split('/').pop() : 'Studio Environment & Models'}
            </span>
            <span className="font-mono">{sceneReady ? 'GPU READY' : 'INITIALIZING'}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
