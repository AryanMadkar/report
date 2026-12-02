'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import ReportScene from './ReportScene';
import ReportHUD from './ReportHUD';
import Preloader from './Preloader';
import CommandMenu from './CommandMenu';
import { CHECKPOINTS } from './checkpoints';
import { logError, logInfo } from './logger';

function SceneFallback({ error, resetErrorBoundary }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#020205] p-6 text-white">
      <div className="max-w-md border border-red-500/30 bg-zinc-950 p-6 text-center">
        <h2 className="text-lg font-light">3D Scene Unavailable</h2>
        <p className="mt-2 text-xs text-zinc-400">
          {error?.message || 'WebGL scene error'}
        </p>
        <button
          type="button"
          onClick={resetErrorBoundary}
          className="mt-4 bg-white px-4 py-2 text-xs font-medium text-black hover:bg-white/90"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

export default function Report3DExperience() {
  const [sceneReady, setSceneReady] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOverview, setIsOverview] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);
  const wheelLockRef = useRef(0);

  const selectNode = useCallback((idx) => {
    const clamped = Math.max(0, Math.min(CHECKPOINTS.length - 1, idx));
    logInfo('Experience', `Selected node ${CHECKPOINTS[clamped].index} (${CHECKPOINTS[clamped].id})`);
    setIsOverview(false);
    setActiveIndex(clamped);
    setBannerOpen(true);
    setPulseCount((c) => c + 1);
  }, []);

  const handlePrev = useCallback(() => {
    setIsOverview(false);
    setActiveIndex((prev) => {
      const nextIdx = Math.max(0, prev - 1);
      logInfo('Experience', `Prev -> node ${CHECKPOINTS[nextIdx].index}`);
      return nextIdx;
    });
    setBannerOpen(true);
    setPulseCount((c) => c + 1);
  }, []);

  const handleNext = useCallback(() => {
    setIsOverview(false);
    setActiveIndex((prev) => {
      const nextIdx = Math.min(CHECKPOINTS.length - 1, prev + 1);
      logInfo('Experience', `Next -> node ${CHECKPOINTS[nextIdx].index}`);
      return nextIdx;
    });
    setBannerOpen(true);
    setPulseCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (commandOpen) {
          setCommandOpen(false);
        } else {
          logInfo('Experience', 'Banner dismissed via Escape');
          setBannerOpen(false);
        }
      } else if (!commandOpen && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) {
        handleNext();
      } else if (!commandOpen && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) {
        handlePrev();
      }
    };
    const onGlobalError = (e) => {
      logError('WindowError', e.message || 'Unhandled window error', e.error);
    };
    const onUnhandledRejection = (e) => {
      logError('UnhandledRejection', 'Unhandled promise rejection', e.reason);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('error', onGlobalError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('error', onGlobalError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, [commandOpen, handleNext, handlePrev]);

  const handleWheel = (e) => {
    if (inspectMode || commandOpen) return;
    const now = Date.now();
    if (now - wheelLockRef.current < 550) return;
    if (Math.abs(e.deltaY) < 25) return;
    wheelLockRef.current = now;
    if (e.deltaY > 0) handleNext();
    else handlePrev();
  };

  return (
    <main
      onWheel={handleWheel}
      className="relative h-screen w-screen overflow-hidden bg-[#020205] select-none"
    >
      <Preloader sceneReady={sceneReady} />

      <CommandMenu
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onSelectNode={selectNode}
        onToggleOverview={() =>
          setIsOverview((prev) => {
            logInfo('Experience', `Overview toggled -> ${!prev}`);
            return !prev;
          })
        }
        onToggleInspect={() =>
          setInspectMode((prev) => {
            logInfo('Experience', `Free Inspect toggled -> ${!prev}`);
            return !prev;
          })
        }
      />

      <ErrorBoundary
        FallbackComponent={SceneFallback}
        onError={(error, info) =>
          logError('SceneErrorBoundary', '3D scene crashed', {
            error,
            componentStack: info?.componentStack,
          })
        }
      >
        <ReportScene
          activeIndex={activeIndex}
          isOverview={isOverview}
          bannerOpen={bannerOpen}
          inspectMode={inspectMode}
          pulseCount={pulseCount}
          onSelectNode={selectNode}
          onDismiss={() => {
            logInfo('Experience', 'Banner dismissed via background click');
            setBannerOpen(false);
          }}
          onReady={() => setSceneReady(true)}
        />
      </ErrorBoundary>

      <ReportHUD
        activeIndex={activeIndex}
        isOverview={isOverview}
        bannerOpen={bannerOpen}
        inspectMode={inspectMode}
        onSelectNode={selectNode}
        onOpenBanner={() => {
          logInfo('Experience', 'Banner opened via prompt');
          setBannerOpen(true);
          setPulseCount((c) => c + 1);
        }}
        onCloseBanner={() => {
          logInfo('Experience', 'Banner closed via button');
          setBannerOpen(false);
        }}
        onPrev={handlePrev}
        onNext={handleNext}
        onToggleOverview={() =>
          setIsOverview((prev) => {
            logInfo('Experience', `Overview toggled -> ${!prev}`);
            return !prev;
          })
        }
        onToggleInspect={() =>
          setInspectMode((prev) => {
            logInfo('Experience', `Free Inspect toggled -> ${!prev}`);
            return !prev;
          })
        }
        onOpenCommandMenu={() => setCommandOpen(true)}
      />
    </main>
  );
}
