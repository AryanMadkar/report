'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  AdaptiveDpr,
  AdaptiveEvents,
  CameraControls,
  Center,
  ContactShadows,
  Environment,
  Float,
  Html,
  Lightformer,
  PerformanceMonitor,
  Preload,
  Resize,
} from '@react-three/drei';
import { ErrorBoundary } from 'react-error-boundary';
import * as THREE from 'three';
import RippleFloor from './RippleFloor';
import FiberPath from './FiberPath';
import { MinionHero } from './models/MinionHero';
import { KnowledgeNetwork } from './models/KnowledgeNetwork';
import { GameConsole } from './models/GameConsole';
import { VintageMonitor } from './models/VintageMonitor';
import { CHECKPOINTS, OVERVIEW_CAMERA } from './checkpoints';
import { logError, logInfo, logPerf, logWarn } from './logger';

function Turntable({ children, scale = 2.4, hovered, active }) {
  const ref = useRef(null);

  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    const speed = hovered ? 0.85 : active ? 0.5 : 0.25;
    group.rotation.y += dt * speed;
    const targetScale = hovered || active ? 1.07 : 1.0;
    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, Math.min(1, dt * 6)));
  });

  return (
    <group ref={ref} frustumCulled={false}>
      <Resize scale={scale}>
        <Center>{children}</Center>
      </Resize>
    </group>
  );
}

function ModelFallback({ accent }) {
  return (
    <mesh>
      <octahedronGeometry args={[0.9, 0]} />
      <meshStandardMaterial color={accent} metalness={0.85} roughness={0.2} wireframe />
    </mesh>
  );
}

function StationNode({ checkpoint, index, active, isOverview, onSelect }) {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={checkpoint.stationPos} frustumCulled={false}>
      {isOverview && (
        <Html position={[0, 4.1, 0]} center>
          <button
            type="button"
            onClick={() => onSelect(index)}
            className="flex items-center gap-2 border border-white/20 bg-zinc-950/90 px-2.5 py-1 font-mono text-[10px] tracking-widest whitespace-nowrap text-zinc-200 uppercase transition hover:border-white hover:text-white"
          >
            <span className="text-zinc-500">{checkpoint.index}</span>
            <span>{checkpoint.label}</span>
          </button>
        </Html>
      )}
      {/* 3D Architectural Cylinder Pedestal */}
      <mesh
        position={[0, 0.07, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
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
        <cylinderGeometry args={[1.95, 2.1, 0.14, 64]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.32} />
      </mesh>

      {/* 3D Torus Rim Ring */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.14, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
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
        <torusGeometry args={[2.02, 0.03, 16, 80]} />
        <meshStandardMaterial
          color={checkpoint.accent}
          emissive={checkpoint.accent}
          emissiveIntensity={active || hovered ? 0.9 : 0.3}
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>

      {/* Clickable 3D Model */}
      <Float speed={1.5} rotationIntensity={0.04} floatIntensity={0.3}>
        <group
          position={[0, 2.0, 0]}
          frustumCulled={false}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(index);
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
          <ErrorBoundary
            fallback={<ModelFallback accent={checkpoint.accent} />}
            onError={(err) => logError('ModelLoader', `Failed to load "${checkpoint.id}"`, err)}
          >
            <Suspense fallback={<ModelFallback accent={checkpoint.accent} />}>
              {checkpoint.modelType === 'minion' && (
                <Turntable scale={2.4} hovered={hovered} active={active}>
                  <MinionHero />
                </Turntable>
              )}
              {checkpoint.modelType === 'knowledge_network' && (
                <Turntable scale={2.8} hovered={hovered} active={active}>
                  <KnowledgeNetwork />
                </Turntable>
              )}
              {checkpoint.modelType === 'game_console' && (
                <Turntable scale={2.6} hovered={hovered} active={active}>
                  <GameConsole />
                </Turntable>
              )}
              {checkpoint.modelType === 'vintage_monitor' && (
                <Turntable scale={2.6} hovered={hovered} active={active}>
                  <VintageMonitor />
                </Turntable>
              )}
            </Suspense>
          </ErrorBoundary>
        </group>
      </Float>
    </group>
  );
}

function CameraRig({ activeIndex, isOverview, bannerOpen, inspectMode, focusNonce }) {
  const controlsRef = useRef(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const t0 = performance.now();

    if (isOverview) {
      logInfo('CameraRig', 'Flying to Overview', OVERVIEW_CAMERA);
      controls.setFocalOffset(0, 0, 0, true);
      controls.setLookAt(
        OVERVIEW_CAMERA.pos[0],
        OVERVIEW_CAMERA.pos[1],
        OVERVIEW_CAMERA.pos[2],
        OVERVIEW_CAMERA.target[0],
        OVERVIEW_CAMERA.target[1],
        OVERVIEW_CAMERA.target[2],
        true
      );
      logPerf('CameraRig', 'Overview transition queued', {
        ms: Number((performance.now() - t0).toFixed(2)),
      });
      return;
    }

    const cp = CHECKPOINTS[activeIndex];
    logInfo('CameraRig', `Flying to node ${cp.index} (${cp.id})`, {
      cameraPos: cp.cameraPos,
      target: cp.target,
      bannerOpen,
    });
    controls.setLookAt(
      cp.cameraPos[0],
      cp.cameraPos[1],
      cp.cameraPos[2],
      cp.target[0],
      cp.target[1],
      cp.target[2],
      true
    );
    // Pre-built screen-space offset keeps exact viewing angle & height while shifting model left of the drawer
    controls.setFocalOffset(bannerOpen ? 2.2 : 0, 0, 0, true);
    logPerf('CameraRig', 'Node transition queued', {
      node: cp.index,
      ms: Number((performance.now() - t0).toFixed(2)),
    });
  }, [activeIndex, isOverview, bannerOpen, focusNonce]);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.45}
      minDistance={3.5}
      maxDistance={55}
      maxPolarAngle={Math.PI / 2 - 0.05}
      mouseButtons={
        inspectMode
          ? { left: 1, middle: 8, right: 2, wheel: 8 }
          : { left: 0, middle: 0, right: 0, wheel: 0 }
      }
      touches={
        inspectMode
          ? { one: 32, two: 512, three: 0 }
          : { one: 0, two: 0, three: 0 }
      }
    />
  );
}

export default function ReportScene({
  activeIndex,
  isOverview,
  bannerOpen,
  inspectMode,
  pulseCount,
  onSelectNode,
  onDismiss,
  onReady,
}) {
  const activeCheckpoint = CHECKPOINTS[activeIndex];
  const [dpr, setDpr] = useState(1.5);

  const stationPositions = useMemo(() => CHECKPOINTS.map((cp) => cp.stationPos), []);

  const pulseTarget = useMemo(() => {
    const [x, , z] = isOverview ? [0, 0, -28] : activeCheckpoint.stationPos;
    return { x, z, key: `${activeCheckpoint.id}-${pulseCount}` };
  }, [activeCheckpoint, isOverview, pulseCount]);

  return (
    <Canvas
      dpr={dpr}
      camera={{ position: CHECKPOINTS[0].cameraPos, fov: 46, near: 0.1, far: 180 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene, camera }) => {
        const t0 = performance.now();
        gl.compile(scene, camera);
        logPerf('WebGL', 'Canvas initialized & shaders pre-compiled', {
          ms: Number((performance.now() - t0).toFixed(2)),
          pixelRatio: gl.getPixelRatio(),
        });
        const canvasEl = gl.domElement;
        canvasEl.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          logWarn('WebGL', 'Context lost');
        });
        canvasEl.addEventListener('webglcontextrestored', () => {
          logInfo('WebGL', 'Context restored');
        });
        onReady?.();
      }}
      onPointerMissed={(e) => {
        if (e.type === 'click' && bannerOpen) {
          onDismiss();
        }
      }}
    >
      <color attach="background" args={['#020205']} />
      <fog attach="fog" args={['#020205', 36, 115]} />

      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#f8fafc', '#1e293b', 1.15]} />
      <directionalLight position={[4, 10, 14]} intensity={1.55} color="#ffffff" />
      <directionalLight position={[-8, 8, -10]} intensity={0.95} color="#e2e8f0" />
      <pointLight
        position={[activeCheckpoint.stationPos[0], 6, activeCheckpoint.stationPos[2] + 3]}
        intensity={1.1}
        color={activeCheckpoint.accent}
      />

      {/* Full studio softbox dome for even PBR reflections */}
      <Environment resolution={128}>
        <group>
          <Lightformer form="rect" intensity={2.1} position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[20, 20, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={1.8} position={[0, 4, 12]} scale={[16, 8, 1]} color="#f8fafc" />
          <Lightformer form="rect" intensity={1.5} position={[-10, 4, 0]} rotation={[0, Math.PI / 2, 0]} scale={[16, 8, 1]} color="#e2e8f0" />
          <Lightformer form="rect" intensity={1.5} position={[10, 4, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[16, 8, 1]} color="#f1f5f9" />
          <Lightformer form="rect" intensity={1.4} position={[0, 4, -12]} rotation={[0, Math.PI, 0]} scale={[16, 8, 1]} color="#ffffff" />
          <Lightformer form="ring" intensity={1.2} position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[18, 18, 1]} color="#334155" />
        </group>
      </Environment>

      <CameraRig
        activeIndex={activeIndex}
        isOverview={isOverview}
        bannerOpen={bannerOpen}
        inspectMode={inspectMode}
        focusNonce={pulseCount}
      />

      <RippleFloor
        pulseTarget={pulseTarget}
        activePos={isOverview ? [0, 0, -28] : activeCheckpoint.stationPos}
        accentColor={activeCheckpoint.accent}
        onFloorClick={() => {
          if (bannerOpen) onDismiss();
        }}
      />

      <ContactShadows
        position={[0, 0.01, -28]}
        opacity={0.45}
        scale={90}
        blur={2}
        far={6}
        resolution={256}
        frames={1}
      />

      <FiberPath stations={stationPositions} />

      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
      <PerformanceMonitor
        onIncline={() => {
          setDpr(1.5);
          logPerf('PerformanceMonitor', 'Incline -> DPR 1.5');
        }}
        onDecline={() => {
          setDpr(1);
          logPerf('PerformanceMonitor', 'Decline -> DPR 1.0');
        }}
      >
        {CHECKPOINTS.map((cp, idx) => (
          <StationNode
            key={cp.id}
            index={idx}
            checkpoint={cp}
            active={!isOverview && idx === activeIndex}
            isOverview={isOverview}
            onSelect={onSelectNode}
          />
        ))}

        <Preload all />
      </PerformanceMonitor>
    </Canvas>
  );
}
