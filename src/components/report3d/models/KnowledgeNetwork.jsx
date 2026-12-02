'use client';

import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export function KnowledgeNetwork(props) {
  const { nodes } = useGLTF('/models/knowledge_network-transformed.glb', '/draco/');

  const networkMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0369a1',
        emissiveIntensity: 0.25,
        roughness: 0.3,
        metalness: 0.55,
      }),
    []
  );

  return (
    <group {...props} dispose={null}>
      <mesh
        frustumCulled={false}
        geometry={nodes.Default.geometry}
        material={networkMaterial}
        position={[1979.766, -1375.569, -1809.223]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={2.3}
      />
    </group>
  );
}

useGLTF.preload('/models/knowledge_network-transformed.glb', '/draco/');
