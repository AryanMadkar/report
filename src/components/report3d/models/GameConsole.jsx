'use client';

import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export function GameConsole(props) {
  const { nodes, materials } = useGLTF('/models/game_console-transformed.glb', '/draco/');

  const bodyMaterial = useMemo(() => {
    const mat = materials.PaletteMaterial001.clone();
    mat.color = new THREE.Color('#f1f5f9');
    mat.roughness = 0.35;
    mat.metalness = 0.15;
    return mat;
  }, [materials.PaletteMaterial001]);

  return (
    <group {...props} dispose={null}>
      <mesh
        frustumCulled={false}
        geometry={nodes.Plane_Material001_0.geometry}
        material={bodyMaterial}
        position={[0, 0.291, 0.135]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      <mesh
        frustumCulled={false}
        geometry={nodes.Circle_Material002_0.geometry}
        material={materials.PaletteMaterial002}
        position={[-0.831, 0.86, -0.449]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      <mesh
        frustumCulled={false}
        geometry={nodes.Text_Material010_0.geometry}
        material={materials.PaletteMaterial003}
        position={[0.67, 0.775, -0.394]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </group>
  );
}

useGLTF.preload('/models/game_console-transformed.glb', '/draco/');
