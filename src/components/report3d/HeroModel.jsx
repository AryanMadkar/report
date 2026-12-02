'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

function GLBHero({ url, hovered, selected }) {
  const { scene } = useGLTF(url);
  const ref = useRef(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.x += delta * (hovered ? 0.85 : 0.45);
    const targetScale = hovered || selected ? 1.08 : 1.0;
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, targetScale, Math.min(1, delta * 6)));
  });

  return <primitive ref={ref} object={scene} />;
}

function PBRFallbackHero({ hovered, selected }) {
  const groupRef = useRef(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // Rotate smoothly on the X-axis as requested
    groupRef.current.rotation.x += delta * (hovered ? 0.85 : 0.45);
    const targetScale = hovered || selected ? 1.08 : 1.0;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, Math.min(1, delta * 6))
    );
  });

  return (
    <group ref={groupRef}>
      {/* Brushed dark titanium core */}
      <mesh castShadow receiveShadow>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial
          color="#e2e8f0"
          metalness={0.92}
          roughness={0.18}
        />
      </mesh>

      {/* Outer precision machined ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.5, 0.06, 24, 96]} />
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.95}
          roughness={0.12}
          emissive="#38bdf8"
          emissiveIntensity={hovered || selected ? 0.9 : 0.25}
        />
      </mesh>

      {/* Inner glass shell */}
      <mesh>
        <dodecahedronGeometry args={[1.22, 0]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={0.65}
          opacity={1}
          transparent
          roughness={0.08}
          metalness={0.1}
          ior={1.45}
          thickness={0.6}
        />
      </mesh>
    </group>
  );
}

export default function HeroModel({ selected, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const [hasGlb, setHasGlb] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/models/hero.glb', { method: 'HEAD' })
      .then((res) => {
        if (active && res.ok) setHasGlb(true);
      })
      .catch(() => {
        // Keep PBR fallback when /public/models/hero.glb is not present yet
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {/* Floor pedestal ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[2.1, 2.32, 64]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={hovered || selected ? 0.95 : 0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Clickable 3D Hero */}
      <Float speed={1.8} rotationIntensity={0.08} floatIntensity={0.45}>
        <group
          position={[0, 2.1, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
        >
          {hasGlb ? (
            <Suspense fallback={<PBRFallbackHero hovered={hovered} selected={selected} />}>
              <GLBHero url="/models/hero.glb" hovered={hovered} selected={selected} />
            </Suspense>
          ) : (
            <PBRFallbackHero hovered={hovered} selected={selected} />
          )}
        </group>
      </Float>
    </group>
  );
}
