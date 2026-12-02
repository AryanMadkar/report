'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

export default function FiberPath({ stations }) {
  const lineRef = useRef(null);

  const points = useMemo(() => {
    const vectors = stations.map((pos) => new THREE.Vector3(pos[0], 0.04, pos[2]));
    const curve = new THREE.CatmullRomCurve3(vectors, false, 'centripetal', 0.5);
    return curve.getPoints(96);
  }, [stations]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (lineRef.current?.material) {
      lineRef.current.material.dashOffset -= dt * 0.65;
    }
  });

  return (
    <Line
      ref={lineRef}
      points={points}
      color="#94a3b8"
      lineWidth={1.5}
      dashed
      dashScale={1.4}
      dashSize={0.8}
      gapSize={0.6}
      transparent
      opacity={0.55}
    />
  );
}
