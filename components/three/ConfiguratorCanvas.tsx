'use client';

import React, { Component, Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useIsClient } from '@/components/ui/useIsClient';
import { JewelryModel } from './JewelryModel';
import { LIGHTING_CONFIG, LightingRig } from './LightingRig';
import type {
  CutShape,
  GemstoneId,
  LightingPreset,
  MetalId,
  SettingStyle,
} from '@/data/products';

export type CameraViewId = 'hero' | 'crown' | 'profile' | 'engraving';

export interface ConfiguratorCanvasProps {
  modelType?: 'ring' | 'necklace' | 'earrings' | 'bracelet';
  metal: MetalId;
  gemstone: GemstoneId;
  shape: CutShape;
  carat: number;
  setting: SettingStyle;
  engraving?: string;
  glbUrl?: string;
  lighting: LightingPreset;
  autoRotate: boolean;
  explode?: boolean;
  cameraView: CameraViewId;
  resetSignal: number;
  fallbackImage?: string;
}

const CAMERA_PRESETS: Record<CameraViewId, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [2.75, 1.8, 5.75], target: [0, -0.02, 0] },
  crown: { pos: [0.05, 4.75, 1.8], target: [0, 0.55, 0] },
  profile: { pos: [5.65, 0.42, 0.3], target: [0, 0.1, 0] },
  engraving: { pos: [0.0, 1.35, 2.35], target: [0, -0.92, 0] },
};

const EXPLODED_HERO_VIEW = {
  pos: [3.6, 2.15, 7.25] as [number, number, number],
  target: [0, 0.35, 0] as [number, number, number],
};

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function CameraController({
  cameraView,
  resetSignal,
  autoRotate,
  explode,
}: {
  cameraView: CameraViewId;
  resetSignal: number;
  autoRotate: boolean;
  explode: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const animating = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.pos));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.target));

  useEffect(() => {
    const preset =
      explode && cameraView === 'hero' ? EXPLODED_HERO_VIEW : CAMERA_PRESETS[cameraView];
    desiredPos.current.set(...preset.pos);
    desiredTarget.current.set(...preset.target);
    animating.current = true;
  }, [cameraView, resetSignal, explode]);

  useFrame(() => {
    if (!controlsRef.current) return;

    // Keep autoRotate toggled via imperative ref so we never read refs during React render
    controlsRef.current.autoRotate = autoRotate && !animating.current;

    if (!animating.current) return;
    camera.position.lerp(desiredPos.current, 0.085);
    controlsRef.current.target.lerp(desiredTarget.current, 0.085);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.025 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.025
    ) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.055}
      minDistance={1.9}
      maxDistance={9.5}
      autoRotate={autoRotate}
      autoRotateSpeed={0.9}
      onStart={() => {
        animating.current = false;
      }}
    />
  );
}

export function ConfiguratorCanvas({
  modelType = 'ring',
  metal,
  gemstone,
  shape,
  carat,
  setting,
  engraving = '',
  glbUrl,
  lighting,
  autoRotate,
  explode = false,
  cameraView,
  resetSignal,
  fallbackImage = '/images/ring.jpg',
}: ConfiguratorCanvasProps) {
  const mounted = useIsClient();
  const lightCfg = LIGHTING_CONFIG[lighting];

  if (!mounted) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center canvas-skeleton">
        <div className="h-7 w-7 rounded-full border border-[#C9A86A]/30 border-t-[#C9A86A] animate-spin mb-3" />
        <span className="editorial-kicker text-[10px]">Initializing 3D Studio</span>
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full transition-colors duration-700"
      style={{ backgroundColor: lightCfg.bg }}
    >
      {/* Subtle radial studio spotlight vignette */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            lighting === 'day'
              ? 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.65) 0%, rgba(224,216,202,0.2) 55%, rgba(190,180,164,0.45) 100%)'
              : lighting === 'evening'
              ? 'radial-gradient(circle at 50% 40%, rgba(215,155,85,0.16) 0%, rgba(9,7,6,0.2) 52%, rgba(5,4,3,0.75) 100%)'
              : 'radial-gradient(circle at 50% 40%, rgba(201,168,106,0.12) 0%, rgba(17,16,14,0.25) 55%, rgba(8,7,6,0.72) 100%)',
        }}
      />

      <WebGLErrorBoundary
        fallback={
          <div className="relative h-full w-full flex items-center justify-center p-8">
            <img
              src={fallbackImage}
              alt="Jewelry preview"
              className="max-h-[82%] max-w-[82%] object-contain opacity-90"
            />
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="h-full w-full flex flex-col items-center justify-center gap-3">
              <div className="h-7 w-7 rounded-full border border-[#C9A86A]/30 border-t-[#C9A86A] animate-spin" />
              <span className="editorial-kicker text-[10px]">Loading Gemstone Optics</span>
            </div>
          }
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: CAMERA_PRESETS.hero.pos, fov: 33, near: 0.1, far: 50 }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: lighting === 'day' ? 1.05 : 1.18,
              powerPreference: 'high-performance',
            }}
          >
            <LightingRig
              preset={lighting}
              showShadow={true}
              shadowY={explode ? -1.85 : modelType === 'ring' ? -1.28 : -1.28}
            />
            <group scale={modelType === 'ring' ? 1.02 : 1.0}>
              <JewelryModel
                modelType={modelType}
                metal={metal}
                gemstone={gemstone}
                shape={shape}
                carat={carat}
                setting={setting}
                engraving={engraving}
                glbUrl={glbUrl}
                explode={explode ? 1 : 0}
              />
            </group>
            <CameraController
              cameraView={cameraView}
              resetSignal={resetSignal}
              autoRotate={autoRotate}
              explode={explode}
            />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
}
