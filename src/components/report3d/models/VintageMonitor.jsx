'use client';

import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

function brightenMaterial(source) {
  const mat = source.clone();
  const ivory = new THREE.Color('#e2e8f0');
  if (mat.color) {
    mat.color.lerp(ivory, 0.65);
  }
  if (typeof mat.roughness === 'number') {
    mat.roughness = Math.min(mat.roughness, 0.48);
  }
  return mat;
}

export function VintageMonitor(props) {
  const { nodes, materials } = useGLTF('/models/vintage_monitor-transformed.glb', '/draco/');

  const lightMats = useMemo(
    () => ({
      m009: brightenMaterial(materials.Material_009),
      m007: brightenMaterial(materials.Material_007),
      z006: brightenMaterial(materials.ZenUV_Generic_Material_006),
      z005: brightenMaterial(materials.ZenUV_Generic_Material_005),
      m003: brightenMaterial(materials.Material_003),
      z004: brightenMaterial(materials.ZenUV_Generic_Material_004),
      m001: brightenMaterial(materials.Material_001),
      m005: brightenMaterial(materials.Material_005),
      m006: brightenMaterial(materials.Material_006),
      m008: brightenMaterial(materials.Material_008),
      z003: brightenMaterial(materials.ZenUV_Generic_Material_003),
      z002: brightenMaterial(materials.ZenUV_Generic_Material_002),
      z001: brightenMaterial(materials.ZenUV_Generic_Material_001),
    }),
    [materials]
  );

  return (
    <group {...props} dispose={null}>
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial.geometry} material={lightMats.m009} position={[-3.436, 9.774, 12.944]} rotation={[-Math.PI / 2, 0, 0]} scale={100} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_1.geometry} material={lightMats.m007} position={[37.79, 127.168, 82.108]} rotation={[-1.538, 0.206, -0.15]} scale={[3.436, 11.502, 5.752]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_2.geometry} material={lightMats.z006} position={[37.985, 129.123, 82.127]} rotation={[-1.538, 0.206, -0.15]} scale={[3.436, 11.502, 8.007]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_3.geometry} material={lightMats.z005} position={[39.857, 148.449, 81.039]} rotation={[-Math.PI / 2, 0, -0.146]} scale={[2.375, 5.463, 3.54]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_4.geometry} material={lightMats.m003} position={[43.63, 162.06, 82.513]} rotation={[-Math.PI / 2, 0, -0.146]} scale={[20.843, 15.072, 23.985]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_5.geometry} material={lightMats.z004} position={[40.932, 162.295, 81.932]} rotation={[-Math.PI / 2, 0, -0.146]} scale={[2.375, 10.033, 9.891]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_6.geometry} material={lightMats.m001} position={[9.58, 143.766, 75.661]} rotation={[Math.PI / 2, 0, 0.146]} scale={[-26.041, 15.044, 31.782]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_7.geometry} material={lightMats.m005} position={[50.61, 96.302, -21.729]} rotation={[Math.PI / 2, 0, 0]} scale={[-0.933, 2.834, 3.632]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_8.geometry} material={lightMats.m006} position={[50.61, 96.302, -21.729]} rotation={[Math.PI / 2, 0, 0]} scale={[-0.933, 2.834, 3.632]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_9.geometry} material={lightMats.m008} position={[50.61, 96.302, -21.729]} rotation={[Math.PI / 2, 0, 0]} scale={[-0.933, 2.834, 3.632]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_10.geometry} material={lightMats.z003} position={[50.196, 96.384, -30.697]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.202, 14.342, 5.109]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_11.geometry} material={lightMats.z002} position={[47.932, 94.757, 40.352]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.451, 14.578, 5.752]} />
      <mesh frustumCulled={false} geometry={nodes.defaultMaterial_12.geometry} material={lightMats.z001} position={[47.717, 96.711, 40.352]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.451, 14.578, 8.007]} />
    </group>
  );
}

useGLTF.preload('/models/vintage_monitor-transformed.glb', '/draco/');
