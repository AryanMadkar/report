'use client';

import { useEffect, useId, useState } from 'react';
import { logError } from './logger';

export default function MermaidBlock({ chart }) {
  const rawId = useId();
  const safeId = `mermaid-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function renderChart() {
      try {
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'dark',
          themeVariables: {
            primaryColor: '#1e1b4b',
            primaryTextColor: '#f8fafc',
            primaryBorderColor: '#a78bfa',
            lineColor: '#a78bfa',
            secondaryColor: '#0f172a',
            tertiaryColor: '#09090b',
            fontFamily: 'inherit',
          },
        });
        const { svg: rendered } = await mermaid.render(safeId, chart);
        if (!cancelled) {
          setSvg(rendered);
          setFailed(false);
        }
      } catch (err) {
        logError('MermaidBlock', 'Failed to render Mermaid diagram', err);
        if (!cancelled) {
          setSvg('');
          setFailed(true);
        }
      }
    }
    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, safeId]);

  if (failed) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
        Unable to render architecture diagram. Check console logs for details.
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-zinc-400">
        Loading architecture diagram...
      </div>
    );
  }

  return (
    <div
      className="overflow-x-auto rounded-lg border border-white/10 bg-black/50 p-2 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
