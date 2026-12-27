"use client";

import { Component, Suspense, useLayoutEffect, useMemo, useEffect, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import { useGLTF, MeshRefractionMaterial } from "@react-three/drei";
import { KTX2Loader } from "three-stdlib";
import {
  Mesh,
  MeshStandardMaterial, MeshPhysicalMaterial, type Texture, type ColorRepresentation,
} from "three";
import { metals, stones, type Configuration, type Product } from "../../data/products";

import { gemGeometry } from "./gemGeometry";

type JewelryProps = { config: Configuration; product: Product; environment: Texture };
type Position = [number, number, number];


function Gem({ config, environment, position, scale, rotation = [0, 0, 0] }: {
  config: Configuration; environment: Texture; position: Position; scale: number; rotation?: Position;
}) {
  const geometry = useMemo(() => gemGeometry(config.shape), [config.shape]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const stone = stones[config.stone];
  return (
    <mesh key={`${config.shape}-${config.stone}`} geometry={geometry} position={position} scale={scale} rotation={rotation}>
      <MeshRefractionMaterial envMap={environment} color={stone.color} ior={stone.ior} bounces={3} aberrationStrength={config.stone === "Diamond" ? .012 : .005} fresnel={.12} fastChroma />
    </mesh>
  );
}

function Band({ radius, thickness = .1, color, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, .7] }: {
  radius: number; thickness?: number; color: ColorRepresentation; position?: Position; rotation?: Position; scale?: Position;
}) {
  return <mesh position={position} rotation={rotation} scale={scale}>
    <torusGeometry args={[radius, thickness, 16, 96]} />
    <meshStandardMaterial color={color} metalness={1} roughness={.19} />
  </mesh>;
}

function ProceduralJewelry({ config, product, environment }: JewelryProps) {
  const color = metals[config.metal].color;
  const stoneSize = .37 * Math.cbrt(config.carat);

  if (product.category === "Necklaces") {
    const nodes = 56;
    return <group position={[0, .32, 0]}>
      {Array.from({ length: nodes }, (_, index) => {
        const t = (index / (nodes - 1)) * 2 - 1;
        return <Band key={index} radius={.033} thickness={.011} color={color} position={[t * 1.26, Math.abs(t) ** 1.45 * 1.24 - .48, -.08]} rotation={[0, index % 2 ? .88 : -.65, t * .6]} />;
      })}
      <Band radius={.105} thickness={.027} color={color} position={[0, -.62, -.04]} />
      <Band radius={stoneSize * .92} thickness={.039} color={color} position={[0, -.92, -.065]} />
      <Gem config={config} environment={environment} position={[0, -.92, 0]} scale={stoneSize} rotation={[Math.PI / 2, 0, 0]} />
    </group>;
  }

  if (product.category === "Earrings" || product.category === "Bracelets") {
    const isPair = product.category === "Earrings";
    return <group rotation={[isPair ? .38 : .8, 0, -.12]}>
      {(isPair ? [-.66, .66] : [0]).map((x, index) => {
        const r = isPair ? .51 : 1.04;
        const count = isPair ? 8 : 24;
        return <group key={x} position={[x, index * .13, 0]} rotation={[0, isPair ? (index ? -.56 : .49) : .1, 0]} scale={[1, isPair ? 1.18 : .84, 1]}>
          <Band radius={r} thickness={isPair ? .09 : .08} color={color} />
          {Array.from({ length: count }, (_, i) => {
            const angle = (i / count) * (isPair ? Math.PI : 2 * Math.PI);
            return <Gem key={i} config={config} environment={environment} position={[Math.cos(angle) * r, Math.sin(angle) * r, .066]} scale={stoneSize * (isPair ? .19 : .22)} rotation={[Math.PI / 2, 0, angle]} />;
          })}
        </group>;
      })}
    </group>;
  }

  return null;
}

function ImportedJewelry({ config, product }: Omit<JewelryProps, "environment">) {
  const gl = useThree((state) => state.gl);
  const loader = useMemo(() => new KTX2Loader().setTranscoderPath("/decoders/basis/").detectSupport(gl), [gl]);
  const source = useGLTF(product.model!.glb, "/decoders/draco/", true, (gltf) => gltf.setKTX2Loader(loader));
  const scene = useMemo(() => source.scene.clone(true), [source.scene]);
  const replacement = useMemo(() => ({
    metal: new MeshStandardMaterial({ metalness: 1, roughness: .19, color: metals[config.metal].color }),
    gemstone: new MeshPhysicalMaterial({ roughness: .07, ior: stones[config.stone].ior, color: stones[config.stone].color, transmission: .96, thickness: .55 }),
  }), [config.metal, config.stone]);

  useLayoutEffect(() => {
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const role: unknown = object.userData.materialRole;
      if (role === "metal" || role === "gemstone") object.material = replacement[role];
    });
    return () => { replacement.metal.dispose(); replacement.gemstone.dispose(); };
  }, [replacement, scene]);
  useEffect(() => () => { loader.dispose(); }, [loader]);
  return <primitive object={scene} scale={product.model?.scale ?? 1} />;
}

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function Jewelry(props: JewelryProps) {
  const procedural = <ProceduralJewelry {...props} />;
  if (!props.product.model) return procedural;
  // Shape, sizing, and engraving edits use the procedural model unless a matching asset is supplied.
  const { product, config } = props;
  if (config.shape !== product.shape || config.carat !== product.carat || config.size !== 6 || config.setting !== "Classic prong" || config.engraving.trim()) return procedural;
  return <ModelBoundary key={product.sku} fallback={procedural}><Suspense fallback={procedural}><ImportedJewelry {...props} /></Suspense></ModelBoundary>;
}
