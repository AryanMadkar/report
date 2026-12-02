'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { logInfo } from './logger';

const MAX_RIPPLES = 4;

const VERTEX_SHADER = `
varying vec3 vWorldPos;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec3 vWorldPos;

uniform float uCell;
uniform float uGlow;
uniform float uTime;
uniform vec4 uRipples[${MAX_RIPPLES}];
uniform int uRippleCount;
uniform vec3 uPointer;
uniform vec3 uAccent;
uniform vec2 uActivePos;

void main() {
  vec2 plane = vWorldPos.xz;
  vec2 push = vec2(0.0);
  float lift = 0.0;

  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    if (i >= uRippleCount) break;
    vec4 r = uRipples[i];
    vec2 delta = plane - r.xy;
    float dist = length(delta);
    float age = uTime - r.z;
    float waveLength = uCell * 2.2;
    float waveSpeed = 12.0;
    float x = (dist - age * waveSpeed) / waveLength;
    float packet = exp(-x * x * 1.6);
    float spread = 1.0 / (1.0 + dist / (waveLength * 4.5));
    float calm = smoothstep(0.0, waveLength * 0.7, dist);
    float decay = exp(-age * 0.55);
    float wave = sin(x * 6.28318) * packet * spread * calm * r.w * decay;
    push += (dist > 0.001 ? delta / dist : vec2(0.0)) * wave;
    lift += wave;
  }

  vec2 bent = plane + push * uCell * 0.28;
  vec2 grid = bent / uCell;
  vec2 fw = max(fwidth(grid), vec2(0.0005));
  vec2 offset = abs(fract(grid - 0.5) - 0.5);
  vec2 dist = offset / fw;

  float edge = min(dist.x, dist.y);
  float line = 1.0 - smoothstep(0.35, 1.15, edge);
  float halo = exp(-edge / 2.4) * uGlow;

  vec2 toPointer = (plane - uPointer.xy) / (uCell * 2.6);
  float pointerGlow = uPointer.z * exp(-dot(toPointer, toPointer));

  // Steady, non-pulsing subtle highlight around the active station
  float stationDist = length(plane - uActivePos);
  float stationSheen = exp(-(stationDist * stationDist) / 95.0) * 0.35;

  float radialFade = 1.0 - smoothstep(42.0, 92.0, length(plane - vec2(0.0, -28.0)));
  float farAntiAlias = 1.0 - smoothstep(0.22, 0.55, max(fw.x, fw.y));

  float baseIntensity = line * 0.38 + halo * 0.16;
  float intensity = baseIntensity * max(1.0 + lift * 2.4, 0.35) * (1.0 + pointerGlow * 1.4 + stationSheen);
  float alpha = clamp(intensity * radialFade * farAntiAlias, 0.0, 1.0);

  vec3 baseColor = mix(vec3(1.0), uAccent, clamp(abs(lift) * 1.2 + pointerGlow * 0.35 + stationSheen * 0.3, 0.0, 0.65));
  gl_FragColor = vec4(baseColor * alpha, alpha);
}
`;

export default function RippleFloor({
  pulseTarget,
  activePos = [0, 0, 0],
  accentColor = '#ffffff',
  onFloorClick,
}) {
  const materialRef = useRef(null);
  const ripplesRef = useRef([]);
  const clockRef = useRef(0);
  const pointerRef = useRef({ x: 0, z: 0, active: 0 });
  const lastPulseKeyRef = useRef('');

  const uniforms = useMemo(
    () => ({
      uCell: { value: 2.0 },
      uGlow: { value: 0.65 },
      uTime: { value: 0 },
      uRipples: { value: Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4()) },
      uRippleCount: { value: 0 },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uAccent: { value: new THREE.Color('#ffffff') },
      uActivePos: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  const spawnRipple = useCallback((x, z, strength = 1.0) => {
    ripplesRef.current.push({ x, z, born: clockRef.current, strength });
    if (ripplesRef.current.length > MAX_RIPPLES) {
      ripplesRef.current.shift();
    }
    logInfo('RippleFloor', 'Ripple spawned', {
      x: Number(x.toFixed(2)),
      z: Number(z.toFixed(2)),
      strength,
    });
  }, []);

  useEffect(() => {
    if (!pulseTarget) return;
    const key = `${pulseTarget.key}`;
    if (key === lastPulseKeyRef.current) return;
    lastPulseKeyRef.current = key;
    spawnRipple(pulseTarget.x, pulseTarget.z, 1.35);
  }, [pulseTarget, spawnRipple]);

  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    const dt = Math.min(delta, 0.05);
    clockRef.current += dt;
    mat.uniforms.uTime.value = clockRef.current;

    const targetColor = new THREE.Color(accentColor);
    mat.uniforms.uAccent.value.lerp(targetColor, Math.min(1, dt * 4));

    const targetPos = new THREE.Vector2(activePos[0], activePos[2]);
    mat.uniforms.uActivePos.value.lerp(targetPos, Math.min(1, dt * 4));

    const ripples = ripplesRef.current;
    while (ripples.length > 0 && clockRef.current - ripples[0].born > 6.5) {
      ripples.shift();
    }

    mat.uniforms.uRippleCount.value = ripples.length;
    for (let i = 0; i < ripples.length; i++) {
      const r = ripples[i];
      mat.uniforms.uRipples.value[i].set(r.x, r.z, r.born, r.strength);
    }

    mat.uniforms.uPointer.value.set(
      pointerRef.current.x,
      pointerRef.current.z,
      THREE.MathUtils.lerp(mat.uniforms.uPointer.value.z, pointerRef.current.active, Math.min(1, dt * 6))
    );
  });

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, -28]}
      onPointerMove={(e) => {
        pointerRef.current.x = e.point.x;
        pointerRef.current.z = e.point.z;
        pointerRef.current.active = 1;
      }}
      onPointerOut={() => {
        pointerRef.current.active = 0;
      }}
      onClick={(e) => {
        spawnRipple(e.point.x, e.point.z, 1.2);
        if (e.delta <= 5 && onFloorClick) {
          onFloorClick();
        }
      }}
    >
      <planeGeometry args={[210, 210]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
