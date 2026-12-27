'use client';

import React, { Component, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useIsClient } from '@/components/ui/useIsClient';
import { JewelryModel } from './JewelryModel';
import { LightingRig } from './LightingRig';

interface ExplodedCanvasProps {
  progressRef: React.MutableRefObject<number>;
}

class ExplodedErrorBoundary extends Component<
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

function ExplodedRig({ progressRef }: ExplodedCanvasProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const p = progressRef.current;
    // Gentle turntable blended with scroll-driven rotation & vertical recentering
    groupRef.current.rotation.y = p * Math.PI * 0.85 + state.clock.elapsedTime * 0.14;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      0.22 + p * 0.12,
      Math.min(1, delta * 5)
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      -0.1 - p * 0.25,
      Math.min(1, delta * 6)
    );
  });

  return (
    <group ref={groupRef} scale={0.96}>
      <JewelryModel
        modelType="ring"
        metal="yellow-gold"
        gemstone="diamond"
        shape="round"
        carat={2.0}
        setting="pave-halo"
        explodeRef={progressRef}
      />
    </group>
  );
}

export function ExplodedCanvas({ progressRef }: ExplodedCanvasProps) {
  const mounted = useIsClient();

  if (!mounted) {
    return <div className="h-full w-full canvas-skeleton" aria-label="Loading exploded ring view" />;
  }

  return (
    <div className="relative h-full w-full select-none pointer-events-none">
      <ExplodedErrorBoundary
        fallback={
          <div className="h-full w-full flex items-center justify-center">
            <img
              src="/images/ring.jpg"
              alt="Aurelia Ring Anatomy"
              className="max-h-[80%] max-w-[80%] object-contain opacity-85"
            />
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="h-full w-full flex items-center justify-center">
              <div className="h-7 w-7 rounded-full border border-[#C9A86A]/30 border-t-[#C9A86A] animate-spin" />
            </div>
          }
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0.3, 1.3, 7.6], fov: 32, near: 0.1, far: 50 }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15,
              powerPreference: 'high-performance',
            }}
            style={{ pointerEvents: 'none' }}
          >
            <LightingRig preset="studio" showShadow={true} shadowY={-2.05} />
            <ExplodedRig progressRef={progressRef} />
          </Canvas>
        </Suspense>
      </ExplodedErrorBoundary>
    </div>
  );
}
