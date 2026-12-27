"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { designQuery, type Configuration, type Product } from "../../data/products";
import type { CutShape, GemstoneId, MetalId, SettingStyle } from "../../data/maison-reference";
import { buildGemstoneGeometry, buildRingShankGeometry } from "./maisonGeometry";
import { createMetalMaterial, createGemstoneMaterial, createGemCoreMaterial, createMeleeDiamondMaterial, createEngravingTexture } from "./maisonMaterials";

type ModelOptions = { metal: MetalId; gemstone: GemstoneId; shape: CutShape; carat: number; setting: SettingStyle };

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

function ProceduralNecklace({
  metal,
  gemstone,
  shape,
  carat,
  setting,
}: ModelOptions) {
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
}: ModelOptions) {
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
}: ModelOptions) {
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


function Inscription({ config, metal, category }: { config: Configuration; metal: MetalId; category: Product["category"] }) {
  const texture = useMemo(() => {
    const map = createEngravingTexture(config.engraving, metal);
    if (map) map.flipY = true;
    return map;
  }, [config.engraving, metal]);
  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;
  return <group position={category === "Necklaces" ? [0, -.89, -.045] : [0, -.79, -.68]} rotation={[0, Math.PI, 0]}>
    <mesh>
      <planeGeometry args={category === "Necklaces" ? [.47, .075] : [.52, .082]} />
      <meshBasicMaterial map={texture} side={THREE.DoubleSide} transparent depthWrite={false} />
    </mesh>
  </group>;
}

export function MaisonJewelry({ product, config }: { product: Product; config: Configuration }) {
  const options = designQuery(config);
  const props: ModelOptions = {
    metal: options.get("metal") as MetalId,
    gemstone: options.get("gemstone") as GemstoneId,
    shape: options.get("shape") as CutShape,
    setting: options.get("setting") as SettingStyle,
    carat: config.carat,
  };
  const fits = product.maison?.sizes ?? [];
  const difference = fits.indexOf(config.fit ?? "") - fits.indexOf(product.maison?.defaultSize ?? "");
  const scale = product.category === "Earrings" ? config.fit === "Petite" ? .82 : 1 : 1 + difference * .07;
  return <group scale={scale}>
    {product.category === "Necklaces" ? <ProceduralNecklace {...props} /> : product.category === "Earrings"
      ? <ProceduralEarrings {...props} /> : <ProceduralBracelet {...props} />}
    <Inscription config={config} metal={props.metal} category={product.category} />
  </group>;
}
