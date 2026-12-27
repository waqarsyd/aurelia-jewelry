'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import type {
  CutShape,
  GemstoneId,
  MetalId,
  SettingStyle,
} from '@/data/products';
import { buildGemstoneGeometry, buildRingShankGeometry } from './geometry';
import {
  createEngravingTexture,
  createGemCoreMaterial,
  createGemstoneMaterial,
  createMeleeDiamondMaterial,
  createMetalMaterial,
} from './materials';

export interface JewelryModelProps {
  modelType?: 'ring' | 'necklace' | 'earrings' | 'bracelet';
  metal: MetalId;
  gemstone: GemstoneId;
  shape: CutShape;
  carat: number;
  setting: SettingStyle;
  engraving?: string;
  glbUrl?: string;
  explode?: number;
  explodeRef?: React.MutableRefObject<number>;
}

/**
 * Optional external GLB/glTF loader wrapper configured for Draco-compressed assets (< 4 MB target).
 * When no `glbUrl` is provided, renders the procedural haute joaillerie Three.js model directly.
 */
function ExternalGlbModel({
  glbUrl,
  metal,
  gemstone,
}: {
  glbUrl: string;
  metal: MetalId;
  gemstone: GemstoneId;
}) {
  // Draco decoder CDN path (standard Google Draco decoder for optimized .glb models)
  const gltf = useGLTF(glbUrl, 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  const metalMat = useMemo(() => createMetalMaterial(metal), [metal]);
  const gemMat = useMemo(() => createGemstoneMaterial(gemstone), [gemstone]);

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const lower = mesh.name.toLowerCase();
        if (lower.includes('gem') || lower.includes('diamond') || lower.includes('stone')) {
          mesh.material = gemMat;
        } else if (lower.includes('metal') || lower.includes('band') || lower.includes('prong') || lower.includes('gold')) {
          mesh.material = metalMat;
        }
      }
    });
    return clone;
  }, [gltf.scene, metalMat, gemMat]);

  useEffect(() => {
    return () => {
      metalMat.dispose();
      gemMat.dispose();
    };
  }, [metalMat, gemMat]);

  return <primitive object={clonedScene} />;
}

/**
 * Reusable dual-layer faceted gemstone (outer refractive shell + inner brilliance core).
 */
function FacetedGemstone({
  shape,
  radius,
  gemMat,
  coreMat,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  shape: CutShape;
  radius: number;
  gemMat: THREE.MeshPhysicalMaterial;
  coreMat: THREE.MeshPhysicalMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const geo = useMemo(() => buildGemstoneGeometry(shape, radius), [shape, radius]);

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={gemMat} renderOrder={2} />
      <mesh geometry={geo} material={coreMat} scale={[0.84, 0.84, 0.84]} renderOrder={1} />
    </group>
  );
}

/**
 * Sculptural ring model with cathedral/halo/bezel/trilogy/knife-edge settings,
 * tapered curved prongs, micro-pavé shoulders, and live curved inner engraving.
 */
function ProceduralRing({
  metal,
  gemstone,
  shape,
  carat,
  setting,
  engraving = '',
  explode = 0,
  explodeRef,
}: Omit<JewelryModelProps, 'modelType' | 'glbUrl'>) {
  const shankGroupRef = useRef<THREE.Group>(null);
  const engravingGroupRef = useRef<THREE.Group>(null);
  const galleryGroupRef = useRef<THREE.Group>(null);
  const prongsGroupRef = useRef<THREE.Group>(null);
  const gemGroupRef = useRef<THREE.Group>(null);
  const haloGroupRef = useRef<THREE.Group>(null);
  const currentExplode = useRef(0);

  useFrame(() => {
    const target = explodeRef ? explodeRef.current : explode;
    currentExplode.current = THREE.MathUtils.lerp(currentExplode.current, target, 0.12);
    const e = currentExplode.current;

    if (shankGroupRef.current) {
      shankGroupRef.current.position.y = -e * 0.42;
    }
    if (engravingGroupRef.current) {
      engravingGroupRef.current.position.y = -e * 0.72;
    }
    if (galleryGroupRef.current) {
      galleryGroupRef.current.position.y = e * 0.16;
    }
    if (prongsGroupRef.current) {
      prongsGroupRef.current.position.y = e * 0.62;
    }
    if (haloGroupRef.current) {
      haloGroupRef.current.position.y = e * 0.88;
    }
    if (gemGroupRef.current) {
      gemGroupRef.current.position.y = e * 1.28;
      gemGroupRef.current.rotation.y = e * 0.4;
    }
  });

  const metalMat = useMemo(() => createMetalMaterial(metal), [metal]);
  const gemMat = useMemo(() => createGemstoneMaterial(gemstone), [gemstone]);
  const coreMat = useMemo(() => createGemCoreMaterial(gemstone), [gemstone]);
  const meleeMat = useMemo(() => createMeleeDiamondMaterial(), []);
  const meleeGeo = useMemo(() => buildGemstoneGeometry('round', 0.048), []);

  const innerRadius = 0.94;
  const bandThickness = setting === 'knife-edge' ? 0.16 : 0.135;
  const bandWidth =
    setting === 'trilogy' ? 0.25 : setting === 'bezel' ? 0.27 : setting === 'pave-halo' ? 0.24 : 0.22;

  const shankGeo = useMemo(
    () => buildRingShankGeometry(innerRadius, bandWidth, bandThickness, setting === 'knife-edge'),
    [innerRadius, bandWidth, bandThickness, setting]
  );

  // Carat scales the center stone diameter realistically (approx cube root of carat weight)
  const stoneScale = useMemo(() => 0.82 + Math.cbrt(carat) * 0.26, [carat]);
  const stoneRadius = 0.34 * stoneScale;
  const stoneCenterY = innerRadius + bandThickness + stoneRadius * 0.72;

  // Live engraving texture rendered inside lower inner arch
  const engravingTexture = useMemo(
    () => createEngravingTexture(engraving, metal),
    [engraving, metal]
  );

  useEffect(() => {
    return () => {
      metalMat.dispose();
      gemMat.dispose();
      coreMat.dispose();
      meleeMat.dispose();
      meleeGeo.dispose();
      shankGeo.dispose();
    };
  }, [metalMat, gemMat, coreMat, meleeMat, meleeGeo, shankGeo]);

  useEffect(() => {
    return () => {
      engravingTexture?.dispose();
    };
  }, [engravingTexture]);

  // Curved claw prongs wrapping the center gemstone
  const prongCount = shape === 'emerald-cut' || shape === 'cushion' ? 4 : 6;
  const prongs = useMemo(() => {
    const aspectX = shape === 'oval' ? 0.84 : shape === 'emerald-cut' ? 0.9 : 1;
    const aspectZ = shape === 'oval' ? 1.2 : shape === 'emerald-cut' ? 1.15 : shape === 'pear' ? 1.12 : 1;

    return Array.from({ length: prongCount }, (_, i) => {
      const offset = prongCount === 4 ? Math.PI / 4 : Math.PI / 6;
      const angle = (i / prongCount) * Math.PI * 2 + offset;
      const baseR = stoneRadius * 0.56;
      const midR = stoneRadius * 1.04;
      const tipR = stoneRadius * 0.88;

      const pts = [
        new THREE.Vector3(
          Math.cos(angle) * baseR * aspectX,
          innerRadius + bandThickness * 0.65,
          Math.sin(angle) * baseR * aspectZ
        ),
        new THREE.Vector3(
          Math.cos(angle) * midR * aspectX,
          stoneCenterY - stoneRadius * 0.04,
          Math.sin(angle) * midR * aspectZ
        ),
        new THREE.Vector3(
          Math.cos(angle) * tipR * aspectX,
          stoneCenterY + stoneRadius * 0.24,
          Math.sin(angle) * tipR * aspectZ
        ),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 16, 0.026 * Math.min(1.25, stoneScale), 10, false);
    });
  }, [prongCount, shape, stoneRadius, innerRadius, bandThickness, stoneCenterY, stoneScale]);

  useEffect(() => {
    return () => {
      prongs.forEach((p) => p.dispose());
    };
  }, [prongs]);

  // Cathedral shoulder arch curves
  const cathedralArches = useMemo(() => {
    if (setting !== 'cathedral' && setting !== 'trilogy') return [];
    const arches: THREE.TubeGeometry[] = [];
    for (const side of [-1, 1]) {
      for (const zSign of [-1, 1]) {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.72, 0.82, zSign * 0.045),
          new THREE.Vector3(side * 0.48, stoneCenterY - stoneRadius * 0.44, zSign * 0.07),
          new THREE.Vector3(side * 0.26, stoneCenterY - stoneRadius * 0.28, zSign * 0.095),
        ]);
        arches.push(new THREE.TubeGeometry(curve, 20, 0.032, 10, false));
      }
    }
    return arches;
  }, [setting, stoneCenterY, stoneRadius]);

  useEffect(() => {
    return () => {
      cathedralArches.forEach((g) => g.dispose());
    };
  }, [cathedralArches]);

  // Micro-pavé melee coordinates along halo & shoulders
  const haloStones = useMemo(() => {
    if (setting !== 'pave-halo') return [];
    const count = 18;
    const rx = stoneRadius * (shape === 'oval' ? 1.02 : shape === 'emerald-cut' ? 1.12 : 1.18);
    const rz = stoneRadius * (shape === 'oval' ? 1.38 : shape === 'emerald-cut' ? 1.36 : 1.18);
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return [Math.cos(a) * rx, stoneCenterY - stoneRadius * 0.06, Math.sin(a) * rz] as [
        number,
        number,
        number
      ];
    });
  }, [setting, stoneRadius, shape, stoneCenterY]);

  const shoulderPave = useMemo(() => {
    if (setting !== 'pave-halo' && setting !== 'cathedral') return [];
    const positions: { pos: [number, number, number]; rotZ: number }[] = [];
    const steps = setting === 'pave-halo' ? 7 : 5;
    for (const side of [-1, 1]) {
      for (let i = 0; i < steps; i++) {
        const theta = Math.PI / 2 - side * (0.42 + i * 0.125);
        const r = innerRadius + bandThickness * 0.99;
        positions.push({
          pos: [Math.cos(theta) * r, Math.sin(theta) * r, 0],
          rotZ: theta - Math.PI / 2,
        });
      }
    }
    return positions;
  }, [setting, innerRadius, bandThickness]);

  return (
    <group position={[0, -0.18, 0]}>
      {/* Layer 1: Main solid gold/platinum shank + shoulder pavé */}
      <group ref={shankGroupRef}>
        <mesh geometry={shankGeo} material={metalMat} />
        {shoulderPave.map((item, idx) => (
          <mesh
            key={`sh-${idx}`}
            geometry={meleeGeo}
            material={meleeMat}
            position={item.pos}
            rotation={[0, 0, item.rotZ]}
            scale={[0.82, 0.82, 0.82]}
          />
        ))}
      </group>

      {/* Layer 2: Live Inner Engraving Band (sits cleanly along 6 o'clock lower inner arch facing viewer) */}
      {engravingTexture && setting !== 'knife-edge' && (
        <group ref={engravingGroupRef}>
          <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry
              args={[
                innerRadius - 0.0025,
                innerRadius - 0.0025,
                bandWidth * 0.74,
                64,
                1,
                true,
                -Math.PI * 0.42,
                Math.PI * 0.84,
              ]}
            />
            <meshBasicMaterial
              map={engravingTexture}
              transparent
              depthWrite={false}
              side={THREE.BackSide}
            />
          </mesh>
        </group>
      )}

      {/* Layer 3: Solid gallery base connecting shank cleanly into center stone head + cathedral arches */}
      <group ref={galleryGroupRef}>
        <mesh
          position={[0, innerRadius + bandThickness * 0.85, 0]}
          material={metalMat}
        >
          <cylinderGeometry
            args={[
              stoneRadius * (setting === 'bezel' ? 0.96 : 0.62),
              stoneRadius * 0.36,
              Math.max(0.24, stoneCenterY - innerRadius - bandThickness * 0.72),
              setting === 'bezel' ? 48 : 32,
              1,
              false,
            ]}
          />
        </mesh>
        <mesh
          position={[0, stoneCenterY - stoneRadius * 0.45, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={metalMat}
        >
          <torusGeometry args={[stoneRadius * 0.62, 0.032, 16, 48]} />
        </mesh>
        <mesh
          position={[0, stoneCenterY - stoneRadius * 0.18, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={metalMat}
        >
          <torusGeometry args={[stoneRadius * 0.86, 0.025, 16, 48]} />
        </mesh>

        {/* Cathedral sculpted shoulders */}
        {cathedralArches.map((archGeo, idx) => (
          <mesh key={idx} geometry={archGeo} material={metalMat} />
        ))}
      </group>

      {/* Layer 4: Atelier Bezel / Sculptural claw prongs & trilogy side stones */}
      <group ref={prongsGroupRef}>
        {setting === 'bezel' && (
          <group>
            <mesh
              position={[0, stoneCenterY - stoneRadius * 0.01, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[
                shape === 'oval' ? 0.86 : 1,
                shape === 'oval' ? 1.24 : shape === 'emerald-cut' ? 1.18 : 1,
                1.55,
              ]}
              material={metalMat}
            >
              <torusGeometry args={[stoneRadius * 1.01, 0.07, 20, 64]} />
            </mesh>
            <mesh
              position={[0, stoneCenterY - stoneRadius * 0.25, 0]}
              scale={[
                shape === 'oval' ? 0.86 : 1,
                1,
                shape === 'oval' ? 1.24 : shape === 'emerald-cut' ? 1.18 : 1,
              ]}
              material={metalMat}
            >
              <cylinderGeometry
                args={[stoneRadius * 1.01, stoneRadius * 0.72, stoneRadius * 0.56, 48, 1, false]}
              />
            </mesh>
          </group>
        )}

        {setting !== 'bezel' &&
          prongs.map((prongGeo, i) => (
            <mesh key={i} geometry={prongGeo} material={metalMat} />
          ))}

        {setting !== 'bezel' &&
          Array.from({ length: prongCount }, (_, i) => {
            const offset = prongCount === 4 ? Math.PI / 4 : Math.PI / 6;
            const angle = (i / prongCount) * Math.PI * 2 + offset;
            const tipR = stoneRadius * 0.88;
            const aspectX = shape === 'oval' ? 0.84 : shape === 'emerald-cut' ? 0.9 : 1;
            const aspectZ = shape === 'oval' ? 1.2 : shape === 'emerald-cut' ? 1.15 : shape === 'pear' ? 1.12 : 1;
            return (
              <mesh
                key={`tip-${i}`}
                position={[
                  Math.cos(angle) * tipR * aspectX,
                  stoneCenterY + stoneRadius * 0.24,
                  Math.sin(angle) * tipR * aspectZ,
                ]}
                material={metalMat}
              >
                <sphereGeometry args={[0.032 * Math.min(1.25, stoneScale), 12, 12]} />
              </mesh>
            );
          })}

        {setting === 'trilogy' && (
          <>
            {[-1, 1].map((side) => (
              <group
                key={`tri-${side}`}
                position={[side * (stoneRadius + 0.22), stoneCenterY - 0.16, 0]}
                rotation={[0, 0, -side * 0.34]}
              >
                <FacetedGemstone
                  shape="round"
                  radius={stoneRadius * 0.56}
                  gemMat={meleeMat}
                  coreMat={coreMat}
                />
                <mesh
                  position={[0, -stoneRadius * 0.22, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  material={metalMat}
                >
                  <torusGeometry args={[stoneRadius * 0.44, 0.025, 12, 32]} />
                </mesh>
              </group>
            ))}
          </>
        )}
      </group>

      {/* Layer 5: Micro-Pavé Halo ring + melee stones */}
      {setting === 'pave-halo' && (
        <group ref={haloGroupRef}>
          <mesh
            position={[0, stoneCenterY - stoneRadius * 0.12, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[
              shape === 'oval' ? 0.95 : shape === 'emerald-cut' ? 1.05 : 1,
              shape === 'oval' ? 1.28 : shape === 'emerald-cut' ? 1.26 : 1,
              1,
            ]}
            material={metalMat}
          >
            <torusGeometry args={[stoneRadius * 1.18, 0.048, 16, 64]} />
          </mesh>
          {haloStones.map((pos, idx) => (
            <mesh
              key={`halo-${idx}`}
              geometry={meleeGeo}
              material={meleeMat}
              position={pos}
              scale={[1.1, 1.1, 1.1]}
            />
          ))}
        </group>
      )}

      {/* Layer 6: Center Faceted Gemstone */}
      <group ref={gemGroupRef}>
        <FacetedGemstone
          shape={shape}
          radius={stoneRadius}
          gemMat={gemMat}
          coreMat={coreMat}
          position={[0, stoneCenterY, 0]}
        />
      </group>
    </group>
  );
}

/**
 * Sculptural Pendant Necklace with flowing fine chain, sculpted bail, and halo/solitaire drop.
 */
function ProceduralNecklace({
  metal,
  gemstone,
  shape,
  carat,
  setting,
}: Omit<JewelryModelProps, 'modelType' | 'glbUrl' | 'engraving'>) {
  const metalMat = useMemo(() => createMetalMaterial(metal), [metal]);
  const gemMat = useMemo(() => createGemstoneMaterial(gemstone), [gemstone]);
  const coreMat = useMemo(() => createGemCoreMaterial(gemstone), [gemstone]);
  const meleeMat = useMemo(() => createMeleeDiamondMaterial(), []);
  const meleeGeo = useMemo(() => buildGemstoneGeometry('round', 0.044), []);

  const stoneScale = 0.85 + Math.cbrt(carat) * 0.28;
  const stoneRadius = 0.42 * stoneScale;

  const chainGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, 1.48, -0.35),
      new THREE.Vector3(-0.78, 0.56, -0.1),
      new THREE.Vector3(-0.18, 0.16, 0.0),
      new THREE.Vector3(0, 0.12, 0.0),
      new THREE.Vector3(0.18, 0.16, 0.0),
      new THREE.Vector3(0.78, 0.56, -0.1),
      new THREE.Vector3(1.35, 1.48, -0.35),
    ]);
    return new THREE.TubeGeometry(curve, 96, 0.022, 12, false);
  }, []);

  useEffect(() => {
    return () => {
      metalMat.dispose();
      gemMat.dispose();
      coreMat.dispose();
      meleeMat.dispose();
      meleeGeo.dispose();
      chainGeo.dispose();
    };
  }, [metalMat, gemMat, coreMat, meleeMat, meleeGeo, chainGeo]);

  return (
    <group position={[0, -0.1, 0]}>
      {/* Fine sculpted chain */}
      <mesh geometry={chainGeo} material={metalMat} />

      {/* Articulated bail */}
      <mesh position={[0, 0.04, 0.02]} material={metalMat}>
        <torusGeometry args={[0.11, 0.024, 14, 32]} />
      </mesh>
      <mesh position={[0, -0.16, 0.04]} material={metalMat}>
        <cylinderGeometry args={[0.045, 0.065, 0.22, 16]} />
      </mesh>

      {/* Pendant head oriented upright facing forward */}
      <group position={[0, -0.62, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <FacetedGemstone shape={shape} radius={stoneRadius} gemMat={gemMat} coreMat={coreMat} />
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={metalMat}>
          <torusGeometry args={[stoneRadius * 0.96, setting === 'bezel' ? 0.072 : 0.045, 18, 48]} />
        </mesh>

        {/* Pavé halo around pendant */}
        {setting === 'pave-halo' &&
          Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const r = stoneRadius * 1.12;
            return (
              <mesh
                key={i}
                geometry={meleeGeo}
                material={meleeMat}
                position={[
                  Math.cos(a) * r * (shape === 'emerald-cut' ? 0.95 : 1),
                  -0.02,
                  Math.sin(a) * r * (shape === 'emerald-cut' ? 1.24 : 1),
                ]}
              />
            );
          })}
      </group>
    </group>
  );
}

/**
 * Paired Architectural Drop Earrings balanced symmetrically.
 */
function ProceduralEarrings({
  metal,
  gemstone,
  shape,
  carat,
  setting,
}: Omit<JewelryModelProps, 'modelType' | 'glbUrl' | 'engraving'>) {
  const metalMat = useMemo(() => createMetalMaterial(metal), [metal]);
  const gemMat = useMemo(() => createGemstoneMaterial(gemstone), [gemstone]);
  const coreMat = useMemo(() => createGemCoreMaterial(gemstone), [gemstone]);
  const meleeMat = useMemo(() => createMeleeDiamondMaterial(), []);
  const meleeGeo = useMemo(() => buildGemstoneGeometry('round', 0.055), []);

  const stoneRadius = 0.28 + Math.cbrt(carat) * 0.1;

  useEffect(() => {
    return () => {
      metalMat.dispose();
      gemMat.dispose();
      coreMat.dispose();
      meleeMat.dispose();
      meleeGeo.dispose();
    };
  }, [metalMat, gemMat, coreMat, meleeMat, meleeGeo]);

  return (
    <group position={[0, 0.05, 0]}>
      {[-0.68, 0.68].map((x, sideIdx) => (
        <group key={x} position={[x, sideIdx === 0 ? 0.06 : -0.06, 0]} rotation={[0, sideIdx === 0 ? 0.16 : -0.16, 0]}>
          {/* Geometric top stud */}
          <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, Math.PI / 4]} material={metalMat}>
            <torusGeometry args={[0.16, 0.032, 12, 4]} />
          </mesh>
          <mesh geometry={meleeGeo} material={meleeMat} position={[0, 0.85, 0.06]} rotation={[Math.PI / 2, 0, 0]} />

          {/* Articulated drop bar */}
          <mesh position={[0, 0.42, 0]} material={metalMat}>
            <cylinderGeometry args={[0.025, 0.025, 0.6, 12]} />
          </mesh>
          <mesh geometry={meleeGeo} material={meleeMat} position={[0, 0.34, 0.05]} rotation={[Math.PI / 2, 0, 0]} />

          {/* Sculptural open geometric frame */}
          <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]} material={metalMat}>
            <torusGeometry args={[stoneRadius * 1.15, setting === 'bezel' ? 0.048 : 0.028, 12, 6]} />
          </mesh>

          {/* Drop focal gemstone */}
          <group position={[0, -0.24, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <FacetedGemstone shape={shape} radius={stoneRadius} gemMat={gemMat} coreMat={coreMat} />
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Articulated High-Jewelry Emerald & Diamond Tennis Bracelet / Cuff.
 */
function ProceduralBracelet({
  metal,
  gemstone,
  shape,
  carat,
}: Omit<JewelryModelProps, 'modelType' | 'glbUrl' | 'engraving' | 'setting'>) {
  const metalMat = useMemo(() => createMetalMaterial(metal), [metal]);
  const gemMat = useMemo(() => createGemstoneMaterial(gemstone), [gemstone]);
  const coreMat = useMemo(() => createGemCoreMaterial(gemstone), [gemstone]);
  const meleeMat = useMemo(() => createMeleeDiamondMaterial(), []);
  const shankGeo = useMemo(() => buildRingShankGeometry(1.18, 0.24, 0.1, false), []);

  const stationCount = 14;
  const stationRadius = 0.15 + Math.cbrt(carat) * 0.032;

  useEffect(() => {
    return () => {
      metalMat.dispose();
      gemMat.dispose();
      coreMat.dispose();
      meleeMat.dispose();
      shankGeo.dispose();
    };
  }, [metalMat, gemMat, coreMat, meleeMat, shankGeo]);

  return (
    <group rotation={[Math.PI / 2.6, 0.25, 0]} position={[0, -0.05, 0]}>
      <mesh geometry={shankGeo} material={metalMat} />
      {Array.from({ length: stationCount }, (_, i) => {
        const angle = (i / stationCount) * Math.PI * 2;
        const r = 1.29;
        const isPrimary = i % 2 === 0;
        return (
          <group
            key={i}
            position={[Math.cos(angle) * r, Math.sin(angle) * r, 0]}
            rotation={[0, 0, angle - Math.PI / 2]}
          >
            <mesh material={metalMat} position={[0, -0.02, 0]}>
              <boxGeometry args={[stationRadius * 1.9, 0.09, 0.24]} />
            </mesh>
            <FacetedGemstone
              shape={isPrimary ? shape : 'round'}
              radius={isPrimary ? stationRadius : stationRadius * 0.8}
              gemMat={isPrimary ? gemMat : meleeMat}
              coreMat={coreMat}
              position={[0, 0.04, 0]}
            />
          </group>
        );
      })}
    </group>
  );
}

export function JewelryModel(props: JewelryModelProps) {
  const { modelType = 'ring', glbUrl } = props;

  if (glbUrl) {
    return <ExternalGlbModel glbUrl={glbUrl} metal={props.metal} gemstone={props.gemstone} />;
  }

  switch (modelType) {
    case 'necklace':
      return <ProceduralNecklace {...props} />;
    case 'earrings':
      return <ProceduralEarrings {...props} />;
    case 'bracelet':
      return <ProceduralBracelet {...props} />;
    case 'ring':
    default:
      return <ProceduralRing {...props} />;
  }
}
