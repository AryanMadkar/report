'use client';

import { useEffect } from 'react';
import { Command } from 'cmdk';
import { Compass, Orbit, Search } from 'lucide-react';
import { CHECKPOINTS } from './checkpoints';

export default function CommandMenu({
  open,
  onOpenChange,
  onSelectNode,
  onToggleOverview,
  onToggleInspect,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 pt-24 p-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-lg border border-white/15 bg-zinc-950 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Report Navigation">
          <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
            <Search className="size-4 text-zinc-400" />
            <Command.Input
              autoFocus
              placeholder="Jump to module, tool, or view..."
              className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <span className="font-mono text-[10px] text-zinc-500">ESC</span>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-xs text-zinc-500">
              No matching modules found.
            </Command.Empty>

            <Command.Group
              heading="Modules (00 — 06)"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-zinc-500 [&_[cmdk-group-heading]]:uppercase"
            >
              {CHECKPOINTS.map((cp, idx) => (
                <Command.Item
                  key={cp.id}
                  value={`${cp.index} ${cp.label} ${cp.title} ${cp.subtitle}`}
                  onSelect={() => {
                    onSelectNode(idx);
                    onOpenChange(false);
                  }}
                  className="flex cursor-pointer items-center justify-between px-3 py-2.5 text-xs text-zinc-300 aria-selected:bg-white/10 aria-selected:text-white"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-zinc-500">{cp.index}</span>
                    <span>{cp.title}</span>
                  </div>
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: cp.accent }}
                  />
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Controls"
              className="mt-2 border-t border-white/10 pt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-zinc-500 [&_[cmdk-group-heading]]:uppercase"
            >
              <Command.Item
                value="overview all stations birds eye"
                onSelect={() => {
                  onToggleOverview();
                  onOpenChange(false);
                }}
                className="flex cursor-pointer items-center gap-3 px-3 py-2 text-xs text-zinc-300 aria-selected:bg-white/10 aria-selected:text-white"
              >
                <Compass className="size-3.5 text-zinc-400" />
                <span>Toggle Bird&apos;s-Eye Overview</span>
              </Command.Item>
              <Command.Item
                value="free inspect orbit drag"
                onSelect={() => {
                  onToggleInspect();
                  onOpenChange(false);
                }}
                className="flex cursor-pointer items-center gap-3 px-3 py-2 text-xs text-zinc-300 aria-selected:bg-white/10 aria-selected:text-white"
              >
                <Orbit className="size-3.5 text-zinc-400" />
                <span>Toggle Free Inspect Mode</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
