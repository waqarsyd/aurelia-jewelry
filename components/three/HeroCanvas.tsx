'use client';

import React, { Component, Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { useIsClient } from '@/components/ui/useIsClient';
import { JewelryModel } from './JewelryModel';
import { LightingRig } from './LightingRig';
import type { GemstoneId, MetalId } from '@/data/products';

interface HeroCanvasProps {
  metal?: MetalId;
  gemstone?: GemstoneId;
}

class CanvasErrorBoundary extends Component<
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

function HeroCenterpiece({
  metal = 'yellow-gold',
  gemstone = 'diamond',
  reducedMotion,
}: HeroCanvasProps & { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const scrollProgress = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      scrollProgress.current = Math.min(1, y / (window.innerHeight * 0.9 || 800));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;

    if (!reducedMotion) {
      // Gentle luxury turntable + mouse parallax + scroll-depth tilt
      groupRef.current.rotation.y += delta * 0.24;
      const targetX = 0.28 + pointerY * -0.14 + scrollProgress.current * 0.35;
      const targetZ = -0.1 + pointerX * 0.12;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.045);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetZ, 0.045);

      const targetY = -0.05 + scrollProgress.current * 0.42 + Math.sin(t * 0.8) * 0.04;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.05);
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.1}
      rotationIntensity={reducedMotion ? 0 : 0.15}
      floatIntensity={reducedMotion ? 0 : 0.28}
    >
      <group ref={groupRef} scale={0.96} position={[0.12, -0.22, 0]}>
        <JewelryModel
          modelType="ring"
          metal={metal}
          gemstone={gemstone}
          shape="round"
          carat={2.0}
          setting="cathedral"
        />
      </group>
    </Float>
  );
}

function HeroFallback() {
  return (
    <div className="relative h-full w-full flex items-center justify-center">
      <img
        src="/images/ring.jpg"
        alt="Aurelia Céleste Cathedral Solitaire Ring"
        className="h-full w-full object-cover opacity-80"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-transparent to-[#0B0A09]/40" />
    </div>
  );
}

export function HeroCanvas({ metal = 'yellow-gold', gemstone = 'diamond' }: HeroCanvasProps) {
  const mounted = useIsClient();
  const reducedMotion = React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false
  );

  if (!mounted) {
    return <div className="h-full w-full canvas-skeleton rounded-none" aria-label="Loading 3D Showcase" />;
  }

  return (
    <div className="relative h-full w-full touch-pan-y select-none">
      <CanvasErrorBoundary fallback={<HeroFallback />}>
        <Suspense
          fallback={
            <div className="h-full w-full flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 rounded-full border border-[#C9A86A]/30 border-t-[#C9A86A] animate-spin" />
              <span className="editorial-kicker text-[10px]">Preparing Atelier 3D</span>
            </div>
          }
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0.3, 0.95, 6.35], fov: 32, near: 0.1, far: 50 }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15,
              powerPreference: 'high-performance',
            }}
            style={{ pointerEvents: 'none' }}
          >
            <LightingRig preset="studio" showShadow={true} shadowY={-1.55} />
            <HeroCenterpiece metal={metal} gemstone={gemstone} reducedMotion={reducedMotion} />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  );
}
