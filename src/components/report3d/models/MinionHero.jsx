'use client';

import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

export function MinionHero(props) {
  const { scene } = useGLTF('/models/minions-transformed.glb', '/draco/');

  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(scene);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.frustumCulled = false;
        if (child.material) {
          const mat = child.material.clone();
          if (typeof mat.roughness === 'number') {
            mat.roughness = Math.max(mat.roughness, 0.58);
          }
          if (typeof mat.metalness === 'number') {
            mat.metalness = Math.min(mat.metalness, 0.12);
          }
          if ('envMapIntensity' in mat) {
            mat.envMapIntensity = 0.45;
          }
          child.material = mat;
        }
      }
    });
    return clone;
  }, [scene]);

  return <primitive object={clonedScene} {...props} dispose={null} />;
}

useGLTF.preload('/models/minions-transformed.glb', '/draco/');
