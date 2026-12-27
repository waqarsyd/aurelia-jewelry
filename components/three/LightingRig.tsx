'use client';

import React from 'react';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type { LightingPreset } from '@/data/products';

interface LightingRigProps {
  preset?: LightingPreset;
  showShadow?: boolean;
  shadowY?: number;
}

export const LIGHTING_CONFIG: Record<
  LightingPreset,
  {
    bg: string;
    label: string;
    sublabel: string;
    envIntensity: number;
    keyColor: string;
    keyIntensity: number;
    rimColor: string;
    rimIntensity: number;
    fillColor: string;
    fillIntensity: number;
    ambientIntensity: number;
    shadowOpacity: number;
  }
> = {
  studio: {
    bg: '#11100E',
    label: 'Studio',
    sublabel: 'Balanced Gallery Softbox',
    envIntensity: 1.45,
    keyColor: '#FFF7E8',
    keyIntensity: 2.6,
    rimColor: '#E5EEFF',
    rimIntensity: 2.2,
    fillColor: '#D6C9B6',
    fillIntensity: 1.0,
    ambientIntensity: 0.42,
    shadowOpacity: 0.55,
  },
  day: {
    bg: '#E8E2D7',
    label: 'Daylight',
    sublabel: 'Natural North Window',
    envIntensity: 1.75,
    keyColor: '#FFFFFF',
    keyIntensity: 3.1,
    rimColor: '#DDEBFF',
    rimIntensity: 1.8,
    fillColor: '#F7F1E6',
    fillIntensity: 1.6,
    ambientIntensity: 0.72,
    shadowOpacity: 0.34,
  },
  evening: {
    bg: '#090706',
    label: 'Evening',
    sublabel: 'Candlelit Salon Glow',
    envIntensity: 1.35,
    keyColor: '#FFCF8B',
    keyIntensity: 2.9,
    rimColor: '#E89D60',
    rimIntensity: 1.9,
    fillColor: '#5B4635',
    fillIntensity: 0.65,
    ambientIntensity: 0.25,
    shadowOpacity: 0.68,
  },
};

/**
 * Procedural HDR Studio Lighting using Drei Lightformers — renders instantaneously
 * with zero external CDN HDR downloads while delivering razor-sharp metallic reflections
 * and vivid diamond scintillation flashes.
 */
export function LightingRig({
  preset = 'studio',
  showShadow = true,
  shadowY = -1.35,
}: LightingRigProps) {
  const cfg = LIGHTING_CONFIG[preset];
  const isWarm = preset === 'evening';
  const isDay = preset === 'day';

  return (
    <>
      <ambientLight intensity={cfg.ambientIntensity} color={cfg.fillColor} />

      <directionalLight
        position={[4.5, 6.5, 5]}
        intensity={cfg.keyIntensity}
        color={cfg.keyColor}
        castShadow={false}
      />
      <directionalLight
        position={[-5, 3, -4]}
        intensity={cfg.rimIntensity}
        color={cfg.rimColor}
      />
      <pointLight
        position={[0, 4.5, 2.5]}
        intensity={isWarm ? 18 : 14}
        color={isWarm ? '#FFD9A0' : '#FFFFFF'}
        distance={12}
      />
      <pointLight
        position={[0, -3.5, 2]}
        intensity={isDay ? 9 : 4.5}
        color={isWarm ? '#C8894B' : '#DCE4F0'}
        distance={10}
      />

      <Environment resolution={256} frames={1} environmentIntensity={cfg.envIntensity}>
        {/* Overhead gallery canopy */}
        <Lightformer
          form="rect"
          intensity={isDay ? 4.2 : 3.4}
          position={[0, 8, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 6, 1]}
          color={isWarm ? '#FFE1B0' : '#FFFFFF'}
        />
        {/* Crisp left & right jewellery bounce strips for sharp metallic curvature */}
        <Lightformer
          form="rect"
          intensity={isWarm ? 5.2 : 4.6}
          position={[7, 2.5, 3]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[2.2, 10, 1]}
          color={isWarm ? '#FFCA7F' : '#FFF8EC'}
        />
        <Lightformer
          form="rect"
          intensity={4.2}
          position={[-7, 3, 2]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[1.8, 10, 1]}
          color={isDay ? '#EEF5FF' : '#DCEBFF'}
        />
        {/* Sparkle pin-light rings directly above gemstone crown */}
        <Lightformer
          form="ring"
          intensity={isDay ? 3.2 : 3.6}
          position={[0, 6.5, 3.5]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={5.5}
          color="#FFFFFF"
        />
        <Lightformer
          form="circle"
          intensity={6.5}
          position={[3.5, 4.8, 5.5]}
          scale={1.4}
          color="#FFFFFF"
        />
        <Lightformer
          form="circle"
          intensity={5.5}
          position={[-3.2, 5.2, 4.8]}
          scale={1.1}
          color={isWarm ? '#FFE5B4' : '#EBF2FF'}
        />
        {/* Lower warm velvet bounce */}
        <Lightformer
          form="rect"
          intensity={isDay ? 2.2 : 0.8}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[18, 18, 1]}
          color={isDay ? '#ECE4D8' : isWarm ? '#3B2818' : '#26231F'}
        />
        {/* Rear rim edge strip */}
        <Lightformer
          form="rect"
          intensity={3.8}
          position={[0, 1.5, -7]}
          rotation={[0, 0, 0]}
          scale={[12, 2.2, 1]}
          color={isWarm ? '#FFB973' : '#F6F2EA'}
        />
      </Environment>

      {showShadow && (
        <ContactShadows
          position={[0, shadowY, 0]}
          opacity={cfg.shadowOpacity}
          scale={6.5}
          blur={2.4}
          far={4.5}
          resolution={512}
          color={isDay ? '#3D352B' : '#000000'}
        />
      )}
    </>
  );
}
