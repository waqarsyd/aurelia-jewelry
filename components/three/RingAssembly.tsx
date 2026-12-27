"use client";

import { MeshRefractionMaterial, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import {
  BufferGeometry, CanvasTexture, CatmullRomCurve3, DoubleSide, Float32BufferAttribute,
  Group, MathUtils, Mesh, MeshPhysicalMaterial, Vector3, type Texture,
} from "three";
import { designQuery, metals, stones, type Configuration } from "../../data/products";
import { partNames, separation, type MotionFrame, type PartName } from "../story/choreography";
import { buildRingShankGeometry } from "./maisonGeometry";
import { createMetalMaterial } from "./maisonMaterials";
import type { MetalId } from "../../data/maison-reference";
import { gemGeometry, gemOutline, outlineSegments } from "./gemGeometry";

type XYZ = [number, number, number];
export type PartNodes = Partial<Record<PartName, Group>>;
type AssemblyProps = {
  config: Configuration;
  environment: Texture;
  frame: RefObject<MotionFrame>;
  nodes: RefObject<PartNodes>;
  modelUrl?: string;
  modelNames?: Partial<Record<PartName, string>>;
  story?: boolean;
  maison?: boolean;
};

const displacement: Record<PartName, { offset: XYZ; rotation: XYZ; delay: number; pivot: XYZ }> = {
  CenterDiamond: { offset: [.10, .88, .24], rotation: [.32, -.27, .25], delay: 0, pivot: [0, 1.12, 0] },
  Prongs: { offset: [.18, .37, .05], rotation: [0, .19, .10], delay: .028, pivot: [0, 1.02, 0] },
  BasketGallery: { offset: [.69, -.37, .37], rotation: [.38, .29, -.21], delay: .060, pivot: [0, .93, 0] },
  SideAccentStones: { offset: [.46, .08, .43], rotation: [-.18, -.12, .22], delay: .042, pivot: [0, .55, 0] },
  BandShank: { offset: [-.19, -.52, -.31], rotation: [.45, -.24, -.21], delay: .075, pivot: [0, 0, 0] },
  InnerEngravingRing: { offset: [-.55, -.28, .67], rotation: [-.27, .56, .25], delay: .09, pivot: [0, -.16, 0] },
};

const radius = .9;
const steps = 96;
const crossSteps = 20;
const pull = (amount: number, distance: number) => MathUtils.lerp(0, distance, amount);

function pointFromAngle(angle: number, radial: number, z = 0): XYZ {
  return [Math.cos(angle) * radial, Math.sin(angle) * radial, z];
}

function shankGeometry(inner = false) {
  const positions: number[] = [], indices: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const angle = i * Math.PI * 2 / steps;
    const shoulder = Math.pow(Math.max(0, Math.sin(angle)), 2);
    for (let j = 0; j <= crossSteps; j++) {
      const edge = j * Math.PI * 2 / crossSteps;
      const center = inner ? radius - .078 : radius;
      const width = inner ? .019 : .087 + shoulder * .009;
      const height = inner ? .080 : .131 + shoulder * .028;
      positions.push(...pointFromAngle(angle, center + Math.cos(edge) * width, Math.sin(edge) * height));
      if (i < steps && j < crossSteps) {
        const a = i * (crossSteps + 1) + j;
        const b = a + crossSteps + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function Tube({ points, width, material, segments = 18, closed = false }: {
  points: XYZ[]; width: number; material: MeshPhysicalMaterial; segments?: number; closed?: boolean;
}) {
  const path = useMemo(() => new CatmullRomCurve3(points.map((point) => new Vector3(...point)), closed), [closed, points]);
  return <mesh material={material}><tubeGeometry args={[path, segments, width, 9, closed]} /></mesh>;
}

function Engraving({ text }: { text: string }) {
  const geometry = useMemo(() => {
    const vertices: number[] = [], uvs: number[] = [], indices: number[] = [];
    for (let index = 0; index <= 44; index++) {
      const u = index / 44;
      const theta = Math.PI * 1.5 + (u - .5) * 1.68;
      vertices.push(...pointFromAngle(theta, radius - .098, -.049), ...pointFromAngle(theta, radius - .098, .049));
      uvs.push(u, 0, u, 1);
      if (index < 44) {
        const p = index * 2;
        indices.push(p, p + 2, p + 1, p + 1, p + 2, p + 3);
      }
    }
    const result = new BufferGeometry();
    result.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    result.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
    result.setIndex(indices);
    return result;
  }, []);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 64;
    const context = canvas.getContext("2d");
    if (context) {
      context.font = `500 37px Georgia`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "#382211";
      context.fillText(text, 320, 32, 610);
    }
    return new CanvasTexture(canvas);
  }, [text]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh geometry={geometry}>
    <meshBasicMaterial transparent depthWrite={false} map={texture} side={DoubleSide} opacity={.84} polygonOffset polygonOffsetFactor={-1} />
  </mesh>;
}

const clawAngles = Array.from({ length: 6 }, (_, index) => (index + .5) * Math.PI / 3);
const galleryArches: XYZ[][] = [-1, 1].flatMap((side) => [-1, 1].map((edge): XYZ[] => [
  [side * .45, -.22, edge * .14], [side * .28, -.075, edge * .12], [side * .23, .035, edge * .135], [side * .26, .13, edge * .19],
]));

function clawPath(angle: number): XYZ[] {
  const polar = (r: number, y: number): XYZ => [Math.cos(angle) * r, y, Math.sin(angle) * r];
  return [polar(.178, -.108), polar(.234, -.016), polar(.321, .102), polar(.354, .166), polar(.316, .206)];
}

const clawPaths = clawAngles.map(clawPath);

function useProceduralParts({ config, environment, gold, center, accent, prongs, wings }: {
  config: Configuration; environment: Texture; gold: MeshPhysicalMaterial; center: MeshPhysicalMaterial; accent: MeshPhysicalMaterial;
  prongs: RefObject<(Group | null)[]>; wings: RefObject<(Group | null)[]>;
}) {
  const knife = config.setting === "Knife-Edge";
  const shank = useMemo(() => knife ? buildRingShankGeometry(.815, .27, .165, true) : shankGeometry(), [knife]);
  const inner = useMemo(() => shankGeometry(true), []);
  const mainGem = useMemo(() => gemGeometry(config.shape), [config.shape]);
  const smallGem = useMemo(() => gemGeometry("Round"), []);
  useEffect(() => () => { shank.dispose(); inner.dispose(); smallGem.dispose(); }, [shank, inner, smallGem]);
  useEffect(() => () => mainGem.dispose(), [mainGem]);

  const scale = 1 + (config.size - 6) * .023;
  const stone = stones[config.stone];
  const caratScale = Math.cbrt(config.carat);
  const seatLift = config.setting === "Cathedral" ? .155 : config.setting === "Trilogy" ? .05 : 0;
  const headScale = [caratScale, .85 + .15 * caratScale, caratScale] satisfies XYZ;
  const contour = useMemo(() => Array.from({ length: outlineSegments(config.shape) }, (_, index): XYZ => {
    const [x, z] = gemOutline(config.shape, index);
    return [x * .357, .132, z * .357];
  }), [config.shape]);
  const claws = useMemo(() => clawPaths.map((path, index) => {
    const angle = clawAngles[index];
    const xScale = config.shape === "Pear" ? 1.1 : 1;
    const zScale = config.shape === "Round" || config.shape === "Cushion" ? 1 : config.shape === "Pear" ? .81 * (1 - Math.cos(angle) * .23) : .79;
    return path.map(([x, y, z]): XYZ => [x * xScale, y, z * zScale]);
  }), [config.shape]);
  const arches = useMemo(() => galleryArches.map((arch) =>
    arch.map(([x, y, z]): XYZ => [x, y + .155, z])), []);
  return {
    CenterDiamond: <mesh name="BrilliantCrown" key={`${config.shape}-${config.stone}`} geometry={mainGem}
      position={[0, seatLift, 0]} scale={.37 * caratScale} material={center}>
      <MeshRefractionMaterial envMap={environment} color={stone.color} ior={stone.ior} bounces={3}
        aberrationStrength={config.stone === "Diamond" ? .017 : .007} fresnel={.24} fastChroma />
    </mesh>,
    Prongs: <group position={[0, seatLift, 0]} scale={headScale}>
      {config.setting === "Bezel" ? <Tube points={contour} width={.042} material={gold} segments={64} closed />
        : claws.map((points, i) => <group key={i} name={`Prong_${i + 1}`} ref={(node) => { prongs.current[i] = node; }}>
          <Tube points={points} width={.031} material={gold} />
          <mesh position={points[4]} material={gold}><sphereGeometry args={[.035, 12, 8]} /></mesh>
        </group>)}
    </group>,
    BasketGallery: <>
      <group position={[0, seatLift, 0]} scale={headScale}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, .115, 0]} material={gold}><torusGeometry args={[.275, .033, 12, 48]} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -.022, 0]} material={gold}><torusGeometry args={[.192, .028, 12, 40]} /></mesh>
      </group>
      {(seatLift ? arches : galleryArches).map((points, i) => <Tube key={i} points={points} width={.035} material={gold} />)}
    </>,
    SideAccentStones: <>
      {config.setting === "Micro-Pavé Halo" && <group position={[0, .55, 0]} scale={headScale}>
        <mesh material={gold} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.424, .021, 9, 60]} /></mesh>
        {Array.from({ length: 18 }, (_, index) => {
          const phi = index * Math.PI / 9;
          return <mesh key={index} geometry={smallGem} material={accent} position={[.424 * Math.cos(phi), .026, .424 * Math.sin(phi)]} scale={.039} />;
        })}
      </group>}
      {config.setting === "Trilogy" && [-1, 1].map((side) => <group key={side} position={[side * .51 * caratScale, .26, 0]} rotation={[0, 0, -side * .43]}>
        <mesh geometry={smallGem} material={accent} scale={[.18, .22, .16]} />
        <mesh material={gold} rotation={[Math.PI / 2, 0, 0]} position={[0, -.013, 0]}><torusGeometry args={[.15, .026, 9, 30]} /></mesh>
      </group>)}
      {[-1, 1].map((side, wing) => <group key={side} name={side < 0 ? "Accent_Left" : "Accent_Right"} ref={(node) => { wings.current[wing] = node; }}>
      <group position={[0, -.55, 0]}>
        {Array.from({ length: 6 }, (_, index) => {
          const angle = Math.PI / 2 + side * (.34 + index * .139);
          const [x, y] = pointFromAngle(angle, (radius + .09) * scale);
          return <group key={index} position={[x, .9 + (y - .9 * scale), .046]} rotation={[0, 0, angle - Math.PI / 2]}>
            <mesh geometry={smallGem} material={accent} scale={.050 - index * .0018} />
            {[-1, 1].map((sign) => <mesh key={sign} position={[sign * .038, -.007, .009]} material={gold}><sphereGeometry args={[.014, 8, 7]} /></mesh>)}
          </group>;
        })}
      </group>
    </group>)}</>,
    BandShank: <group position={[0, .9 * (1 - scale), 0]} scale={[scale, scale, 1]}><mesh geometry={shank} material={gold} /></group>,
    InnerEngravingRing: <group position={[0, .9 * (1 - scale) + .16, 0]} scale={[scale, scale, 1]}>
      <mesh geometry={inner} material={gold} />
      {!knife && <Engraving text={config.engraving.trim() || (config.metal === "Platinum" ? "AURELIA  ·  PT950" : "AURELIA  ·  18K")} />}
    </group>,
  } satisfies Record<PartName, ReactNode>;
}

function ImportedParts({ modelUrl, modelNames, gold, center, accent, children }: {
  modelUrl: string; modelNames?: AssemblyProps["modelNames"]; gold: MeshPhysicalMaterial; center: MeshPhysicalMaterial; accent: MeshPhysicalMaterial;
  children: (parts: Record<PartName, ReactNode>) => ReactNode;
}) {
  const { scene } = useGLTF(modelUrl, "/decoders/draco/");
  const parts = useMemo(() => {
    scene.updateMatrixWorld(true);
    return Object.fromEntries(partNames.map((name) => {
      const source = scene.getObjectByName(modelNames?.[name] ?? name);
      if (!source) throw new Error(`Missing assembly node ${name}`);
      const node = source.clone(true);
      source.matrixWorld.decompose(node.position, node.quaternion, node.scale);
      node.position.sub(new Vector3(...displacement[name].pivot));
      node.traverse((child) => {
        if (child instanceof Mesh) child.material = name === "CenterDiamond" ? center : name === "SideAccentStones" ? accent : gold;
      });
      return [name, <primitive key={name} object={node} />];
    })) as Record<PartName, ReactNode>;
  }, [scene, modelNames, center, accent, gold]);
  return children(parts);
}

class AssetBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function RingAssembly({ config, environment, frame, nodes, modelUrl, modelNames, story = false, maison = false }: AssemblyProps) {
  const root = useRef<Group>(null);
  const prongs = useRef<(Group | null)[]>([]);
  const wings = useRef<(Group | null)[]>([]);
  const { gold, center, accent } = useMemo(() => ({
    gold: maison ? createMetalMaterial(designQuery(config).get("metal") as MetalId) : new MeshPhysicalMaterial({ color: metals[config.metal].color, metalness: 1, roughness: .165, clearcoat: .28, clearcoatRoughness: .12, envMapIntensity: 1.28 }),
    center: new MeshPhysicalMaterial({ color: stones[config.stone].color, metalness: 0, roughness: .06, transmission: .96, ior: stones[config.stone].ior, thickness: .44, dispersion: .06 }),
    accent: new MeshPhysicalMaterial({ color: "#e6eef8", metalness: .61, roughness: .088, clearcoat: 1, ior: 2.417, envMapIntensity: 2.2 }),
  }), [config.metal, config.stone, maison]);
  useEffect(() => () => { gold.dispose(); center.dispose(); accent.dispose(); }, [gold, center, accent]);

  const procedural = useProceduralParts({ config, environment, gold, center, accent, prongs, wings });

  useLayoutEffect(() => {
    const part = nodes.current;
    return () => { for (const name of partNames) delete part[name]; };
  }, [nodes]);

  useFrame(() => {
    const { progress, seconds, reduced } = frame.current;
    if (!root.current) return;
    const active = story && reduced ? 0 : progress;
    const intro = !story || reduced ? 0 : 1 - MathUtils.smoothstep(active, .12, .36);
    const final = story && !reduced ? MathUtils.smoothstep(active, .75, .95) : 0;
    root.current.rotation.set(.37 + .10 * final, (story ? -.49 : -.22) + Math.sin(seconds * .30) * intro * .16 + final * .22, -.31 + final * .23);
    root.current.position.y = Math.sin(seconds * 1.15) * .025 * intro;
    for (const name of partNames) {
      const node = nodes.current[name];
      if (!node) continue;
      const { offset, rotation, delay, pivot } = displacement[name];
      const spread = separation(active, delay);
      node.position.set(pivot[0] + pull(spread, offset[0]), pivot[1] + pull(spread, offset[1]), pivot[2] + pull(spread, offset[2]));
      node.rotation.set(pull(spread, rotation[0]), pull(spread, rotation[1]), pull(spread, rotation[2]));
    }
    const clawSpread = separation(active, .028);
    prongs.current.forEach((part, i) => {
      if (!part) return;
      const a = clawAngles[i];
      part.position.set(Math.cos(a) * clawSpread * .25, clawSpread * (.13 + .05 * Math.sin(a)), Math.sin(a) * clawSpread * .23);
      part.rotation.set(Math.sin(a) * clawSpread * .57, 0, -Math.cos(a) * clawSpread * .57);
    });
    const accentSpread = separation(active, .042);
    wings.current.forEach((part, i) => {
      if (!part) return;
      const sign = i === 0 ? -1 : 1;
      part.position.set(sign * accentSpread * .85, accentSpread * (.08 + i * .15), accentSpread * .16);
      part.rotation.z = sign * accentSpread * .34;
    });
  });

  function renderParts(parts: Record<PartName, ReactNode>) {
    return partNames.map((name) => <group key={name} name={name} position={displacement[name].pivot} ref={(node) => {
      if (node) nodes.current[name] = node;
      else delete nodes.current[name];
    }}>{parts[name]}</group>);
  }

  return <group ref={root}>
    {modelUrl && config.size === 6 && config.shape === "Round" && config.carat === 1 && config.setting === "Classic prong" && !config.engraving.trim() ?
      <AssetBoundary key={modelUrl} fallback={renderParts(procedural)}>
        <Suspense fallback={renderParts(procedural)}>
          <ImportedParts modelUrl={modelUrl} modelNames={modelNames} gold={gold} center={center} accent={accent}>{renderParts}</ImportedParts>
        </Suspense>
      </AssetBoundary> : renderParts(procedural)}
  </group>;
}
