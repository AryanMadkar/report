'use client';

import { useMemo } from 'react';
import {
  Background,
  Controls,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

const NODE_STYLE = {
  background: '#09090b',
  color: '#f4f4f5',
  border: '1px solid rgba(255,255,255,0.18)',
  borderRadius: '2px',
  fontSize: '11px',
  fontFamily: 'var(--font-mono), monospace',
  padding: '8px 12px',
  width: 135,
  textAlign: 'center',
};

export default function TopologyFlow({ diagram }) {
  const initialNodes = useMemo(
    () =>
      diagram.nodes.map((n) => ({
        ...n,
        style: {
          ...NODE_STYLE,
          borderColor: n.accent ? n.accent : 'rgba(255,255,255,0.18)',
        },
      })),
    [diagram.nodes]
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(diagram.edges);

  return (
    <div className="h-56 w-full overflow-hidden border border-white/12 bg-black/70">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        colorMode="dark"
        proOptions={{ hideAttribution: true }}
      >
        <Background color="rgba(255,255,255,0.08)" gap={18} size={1} />
        <Controls
          showInteractive={false}
          className="!border-white/15 !bg-zinc-950 !text-white [&>button]:!border-white/10 [&>button]:!bg-zinc-950 [&>button]:!fill-white"
        />
      </ReactFlow>
    </div>
  );
}
